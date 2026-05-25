Corrección: comportamiento del endpoint de *aprobar pedido*
--------------------------------------------

- **Ruta**: `POST /pedidos/:id/aprobar`

- **Regla**: al aprobar un pedido, el stock solo debe descontarse en los recursos **no reutilizables**.
- **Acción requerida**: el endpoint de aprobación debe registrar el uso de los recursos reutilizables sin modificar `stock.cantidadActual`, y descontar stock únicamente cuando corresponda a descarte de recursos no reutilizables.
- **Aclaración**: no se debe modificar el body de `req` ni de `res`; la corrección debe limitarse a la lógica del endpoint.
- **Campo requerido**: se debe implementar el campo `esReutilizable`, ya que actualmente no existe en el backend y es necesario para diferenciar si materiales y reactivos generan uso o descarte.
- **Criterio de uso**: los **equipos** siempre generan uso. Los **materiales y reactivos** generan uso si son reutilizables y generan descarte si no lo son; solo estos últimos deben restar stock.
- **Razonamiento**: la aprobación deja trazabilidad del consumo o descarte previsto. El descuento real del stock debe aplicarse únicamente en los recursos no reutilizables; el caso de uso se registra sin bajar stock.

Corrección: cálculo actual de recursos reservados y propuesta de simplificación
--------------------------------------------

- **Situación actual**: para calcular los recursos reservados, el backend debe obtener los compromisos desde las tablas de reservas asociadas al pedido.
- **Aclaración**: no se debe modificar el body de `req` ni de `res`; la corrección debe limitarse a la lógica de cálculo y verificación.
- **Materiales / Reactivos**: la disponibilidad actual se calcula como `disponible = stock.cantidadActual - comprometido`, donde `comprometido` se obtiene sumando `rr.cantidad` en `reserva_recurso` para los pedidos de la misma `fecha` y `jornada`.

- **Equipos**: se cuentan las instancias físicas en `equipo` con `estado = 'disponible'` y se resta el número de filas comprometidas en `reserva_equipo` para la misma `fecha` y `jornada`. El resultado es `cantidadDisponible = cantidadTotal - cantidadComprometida`.

- **Verificación actual (ejemplos SQL)**:

	Materiales / Reactivos:

			SELECT rr.recursoId, SUM(rr.cantidad) AS comprometido
			FROM reserva_recurso rr
			JOIN pedido p ON rr.pedidoId = p.id
			WHERE p.fecha = 'YYYY-05-20' AND p.jornada = 'Mañana'
			GROUP BY rr.recursoId;

	Equipos:

			SELECT e.recursoId, COUNT(*) AS comprometido
			FROM reserva_equipo re
			JOIN equipo e ON re.equipoId = e.id
			JOIN pedido p ON re.pedidoId = p.id
			WHERE p.fecha = 'YYYY-05-20' AND p.jornada = 'Mañana'
			GROUP BY e.recursoId;

- **Propuesta para simplificar la consulta**: agregar `fecha DATE` y `jornada VARCHAR(16)` a `reserva_recurso` y `reserva_equipo`, de modo que la consulta pueda hacerse directamente sobre las tablas de reserva sin hacer `JOIN` con `pedido`.

Corrección: listado de pedidos por docente
--------------------------------------------

- **Ruta**: `GET /pedidos`
- **Aclaración**: no se debe modificar el body de `req` ni de `res`; la corrección debe limitarse al filtro por query `docenteId` en el endpoint.
- **Observación**: el listado de pedidos que usa `ListaPedidos` todavía recibe todos los pedidos y luego filtra en el frontend por `docenteId`.
- **Acción requerida**: el endpoint debe aceptar el parámetro de query `docenteId` para devolver directamente solo los pedidos de ese docente.
- **Impacto**: así se elimina el `filter` local en la UI y se reduce la cantidad de datos que se transfieren y procesan en el cliente.
- **Ejemplo de uso propuesto**: `GET /pedidos?page=1&limit=10&docenteId=5`

---

Estado de implementación
========================

## ✅ Implementado (Backend)

### 1. Aprobar pedido

| Archivo | Cambio |
|---------|--------|
| `backend/src/modules/recurso/recurso.entity.ts` | Agregado `@Column({ default: true }) esReutilizable!: boolean` |
| `backend/src/modules/recurso/dto/recurso.dto.ts` | Agregado `esReutilizable?: boolean` a `CreateRecursoDto` y `UpdateRecursoDto` |
| `backend/src/modules/stock/stock.service.ts` | `TipoMovimiento.USO` ya no descuenta `stock.cantidadActual` (solo `DESCARTE` e `INGRESO` lo hacen) |
| `backend/src/modules/pedido/pedido.service.ts` | `aprobar()`, `getRecursosConStock()` y `getPrevistaStock()` usan `pr.recurso?.esReutilizable` para decidir: equipos → `'uso'`, materiales/reactivos reutilizables → `'uso'`, no reutilizables → `'descarte'` |
| `backend/seed.ts` | Valores `esReutilizable` asignados a los 14 recursos del seed |

### 2. Simplificación consultas de reservas

| Archivo | Cambio |
|---------|--------|
| `backend/src/modules/reserva/entities/reserva-recurso.entity.ts` | Agregados `fecha DATE` y `jornada VARCHAR(16)` |
| `backend/src/modules/reserva/entities/reserva-equipo.entity.ts` | Agregados `fecha DATE` y `jornada VARCHAR(16)` |
| `backend/src/modules/reserva/reserva.service.ts` | `create()` y `createFromPedido()` populaan `fecha`/`jornada` en reservas de recursos y equipos |
| `backend/src/modules/reserva/reserva.service.ts` | `getEquiposDisponibles()`, `getMaterialesDisponibles()`, `getReactivosDisponibles()` consultan directamente sobre `reserva_equipo.fecha`/`reserva_recurso.fecha` sin JOIN a `pedido` |
| `backend/seed.ts` | Incluye `fecha`/`jornada` al insertar reservas de recursos y equipos |

### 3. Filtro `docenteId` server-side

| Archivo | Cambio |
|---------|--------|
| `backend/src/modules/pedido/dto/pedido.dto.ts` | Agregado `@IsOptional() @IsNumber() @Type(() => Number) docenteId?: number` a `QueryPedidoDto` |
| `backend/src/modules/pedido/pedido.service.ts` | `findAll()` aplica `qb.andWhere('pedido.docenteId = :docenteId', { docenteId })` si se provee |

### Schema Sync (seed)

| Archivo | Cambio |
|---------|--------|
| `backend/seed.ts` | Agregados `ALTER TABLE ... ADD COLUMN IF NOT EXISTS` para `esReutilizable`, `fecha`, `jornada`, para soportar el fallback a `synchronize: false` |

---

## ❌ Pendiente (Frontend)

### 1. Tipos de TypeScript (`frontend/src/types.ts`)

Agregar `esReutilizable?: boolean` a las interfaces:

- `Recurso` (línea 22)
- `RecursoInput` (línea 349)

### 2. API service (`frontend/src/services/api.ts`)

- `apiPedidos.getAll` debe aceptar `docenteId` como parámetro opcional y enviarlo en el query string

### 3. Componente `ListaPedidos` (`frontend/src/pages/ListaPedidos.tsx`)

- Eliminar el filtro cliente: `response.data.filter((pedido) => pedido.docente.id === docenteId)` (líneas 90-92)
- Eliminar el forzado de `page=1` y `limit=1000` cuando `docenteId` está presente (líneas 81-82)
- Pasar `docenteId` directamente al llamado de `apiPedidos.getAll`
- Eliminar la paginación cliente condicional (línea 232): `docenteId ? pedidos.slice((page - 1) * limit, page * limit) : pedidos`
- Usar `total` del server en lugar de `listaFiltrada.length` (línea 96)


