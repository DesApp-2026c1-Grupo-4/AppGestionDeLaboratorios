# Pendientes Backend - Página Post-Clase

## 1. MovimientoStock — pedidoId opcional, sin duplicados por material ✅

- [x] Agregar `pedidoId` como columna **opcional** (nullable) en la tabla `movimiento_stock`.
- [x] Crear una **unique constraint** compuesta por `(recursoId, pedidoId, tipo)` para que exista un único registro de `expirado` y/o `rotura` por cada material en un mismo pedido (usando los tipos ya existentes).
- [x] Al crear un movimiento de tipo `rotura` o `expirado` con `pedidoId` presente, debe **actualizarse el stock** del recurso (descontar la cantidad).
- [x] Si el movimiento ya existe (mismo recursoId + pedidoId + tipo), se implementó **UPSERT** (actualiza la cantidad existente y ajusta stock por diferencia).
- [x] Se agregó `ValidatePedidoIdMiddleware` que valida que el `pedidoId` exista en la tabla `pedidos`.
- [x] Se ajustó `ValidateStockSuficienteMiddleware` para que saltee el check de stock en `rotura`/`expirado` con `pedidoId` (la validación la hace el service con la diferencia).
- [x] Se registró `Pedido` en `TypeOrmModule.forFeature` del módulo Stock.
- [x] Se agregaron decoradores Swagger (`@ApiPropertyOptional` en DTO, ejemplo en `@ApiBody`).
- [x] Se actualizaron los tests (`stock.service.spec.ts`) agregando mock de `PedidoRepository`.
- [x] **CORRECCIÓN: Al aprobar pedido, los movimientos `en_uso` deben incluir `pedidoId`**. Se agregó `pedidoId: id` en la llamada a `createMovimiento` dentro de `aprobar()` en `pedido.service.ts`.
- [x] **NUEVO: Obtener movimientos `en_uso` de un pedido**. El endpoint `GET /stock/movimientos?pedidoId=:id&tipo=en_uso` ahora acepta el query param `tipo` opcional para filtrar. Además se agregaron las relaciones `edificio` y `recurso` en la respuesta.
- [x] **NUEVO: back — unique constraint ampliada a `(recursoId, pedidoId, tipo, edificioId)`**. Para permitir un descarte por edificio.
- [x] **NUEVO: back — endpoint `PUT /stock/movimiento/:id`**. Agregado para actualizar cantidad y tipo de un movimiento existente.
- [x] **NUEVO: back — `getMovimientosByPedido` soporta filtro `tipo` y devuelve relaciones `edificio` y `recurso`**.

## 2. Editar cantidad de MovimientoStock — actualizar stock ✅

- [x] Endpoint `PUT /stock/movimiento/:id` existe y funciona.
- [x] Calcula diferencia y actualiza stock.
- [x] **No permite cambiar el `tipo`**: El DTO ya no incluye `tipo` y el service usa `movimiento.tipo` original para el ajuste de stock.
- [x] **No permite cambiar `recursoId`**: No está en el DTO.

### DTO — Service

- [x] `UpdateMovimientoStockDto`: eliminado `tipo`, solo `cantidad: number`.
- [x] `stock.service.ts` `updateMovimiento`: usa `movimiento.tipo` original para el ajuste de stock. Eliminado `movimiento.tipo = dto.tipo`.
- [x] Valida que el movimiento tenga `pedidoId` presente antes de actualizar.

### Middlewares — Item 2 ✅

Para `PUT /stock/movimiento/:id`:
- [x] **`MovimientoStockExistsMiddleware`**: Creado en `stock.middleware.ts`, valida que el movimiento existe por `:id`.
- [x] **`ValidateMovimientoStockMiddleware`**: Aplicado también a PUT (con validación de `tipo` opcional para soportar ambos endpoints).
- [x] **`ValidateStockSuficienteMiddleware`**: Aplicado también a PUT (no bloquea porque falta `recursoId`/`tipo` en body; la validación real la hace el service).
- [x] Aplicados todos en `stock.module.ts` para `{ path: 'stock/movimiento/:id', method: RequestMethod.PUT }`.

## 3. Tabla historial_equipos — registro de cambios de estado de equipos ✅

### Entities y módulo

- [x] Crear tabla `historial_equipos` con columnas: `id`, `equipoId`, `pedidoId` (nullable), `estadoNuevo`, `comentario` (nullable, opcional), `createdAt`, `updatedAt`.
- [x] **Unique constraint** compuesta por `(equipoId, pedidoId)`.
- [x] Crear módulo `historial-equipo/` con entity, service, controller, module.

### Lógica de negocio

- [x] Al crear un registro en esta tabla:
  - Actualizar el estado del equipo en `equipos` al valor de `estadoNuevo`.
  - Reiniciar `equipos.usosRestantes` al valor original.
  - Si ya existe registro para `(equipoId, pedidoId)` con `pedidoId` no nulo → 409 Conflict.
- [x] **Cambio automático por usosRestantes**: Cuando `usosRestantes` llegue a 0, crear registro con `pedidoId = NULL`, `estadoNuevo = 'mantenimiento'`, reiniciar `usosRestantes`.
- [x] **Columna `usosRestantes`** agregada a la entidad: captura el valor actual del equipo al momento del cambio.
- [x] **Al crear**: captura automáticamente `usosRestantes` actual del equipo.
- [x] **Al crear automático (usos=0)**: guarda `usosRestantes: 0`.
- [x] **Al editar estado**: captura `usosRestantes` actual antes de cambiar.
- [x] **Al eliminar un registro**: revierte el equipo a `disponible` y restaura el `usosRestantes` almacenado en el historial.

### Endpoints necesarios

- [x] `POST /equipos/historial` — Crear registro (actualiza estado del equipo automáticamente)
- [x] `PUT /equipos/historial/:id` — Editar registro (actualiza `estadoNuevo` y estado del equipo)
- [x] `GET /equipos/historial?pedidoId=:id` — Obtener historial de equipos de un pedido
- [x] `GET /equipos/:equipoId/historial` — Obtener todo el historial de un equipo
- [x] `DELETE /equipos/historial/:id` — Eliminar registro de historial (revierte equipo a disponible y restaura usosRestantes)

### Paso a paso — Item 3

1. [x] **Crear entities**: `EquipoHistorialEntity` con unique constraint `(equipoId, pedidoId)`.
2. [x] **Crear módulo**: `historial-equipo/` con entity, service, controller, module.
3. [x] **Service — crear (con pedidoId)**: Buscar duplicado, guardar, actualizar estado equipo, reiniciar usosRestantes.
4. [x] **Service — crear automático (sin pedidoId)**: Cuando usosRestantes = 0, crear historial con NULL, cambiar estado a mantenimiento.
5. [x] **Service — editar**: Actualizar `estadoNuevo`, actualizar estado equipo, reiniciar usosRestantes.
6. [x] **Service — listar**: Por `pedidoId` y por `equipoId` (todos).
7. [x] **Controller**: Exponer `POST`, `PUT /:id`, `GET ?pedidoId=`, `GET /equipos/:equipoId/historial`.
8. [x] **Registrar módulo**: Importar en el módulo principal.

### Middlewares — Item 3

Para `POST /equipos/historial`:
- [x] **`ValidateEquipoExistsMiddleware`**: Validar FK `equipoId`.
- [x] **`ValidatePedidoExistsMiddleware`** (condicional): Validar FK `pedidoId` solo si está presente.

Para `PUT /equipos/historial/:id`:
- [x] **`HistorialEquipoExistsMiddleware`**: Validar que el historial existe.

Para `GET /equipos/historial?pedidoId=:id`:
- [x] **`ValidatePedidoExistsMiddleware`** (condicional): Validar `pedidoId` solo si está presente.

Para `GET /equipos/:equipoId/historial`:
- [x] **`EquipoExistsMiddleware`**: Validar que el equipo existe.

## 4. Documentación Swagger — items nuevos (1, 2, 3) ✅ 

### Item 1 (MovimientoStock) ✅
- [x] `@ApiTags('Stock')` en el controlador.
- [x] `@ApiOperation` y `@ApiResponse` en cada método del módulo Stock.
- [x] `@ApiBody` en POST/PUT cuando corresponda.
- [x] `@ApiParam` para parámetros de ruta.
- [x] `@ApiQuery` para query params (`?pedidoId=`, `?tipo=`, etc.).
- [x] `@ApiProperty` en DTOs nuevos o modificados.

### Item 2 (Editar cantidad) ✅
- [x] El endpoint `PUT /stock/movimiento/:id` ya tiene decoradores Swagger (`@ApiOperation`, `@ApiParam`, `@ApiBody`, `@ApiResponse`).

### Item 3 (historial_equipos) ✅
- [x] Agregar decoradores Swagger a los nuevos endpoints del módulo `historial-equipo`.
- [x] Verificar que la UI de Swagger esté accesible en `/api/docs`.
- [x] Agregar `EquipoHistorial` al listado de entidades del seeder y al truncate.
- [x] Seedear registro "Ingreso del equipo" para cada equipo al inicializar, más entrada adicional para equipos en MANTENIMIENTO.

## 5. PUT /reactivos-sustancias/:id — actualizar cantidad de vínculo ✅

**Implementado en sesión actual.**

- [x] `UpdateReactivoSustanciaDto` en `dto/reactivo-sustancia.dto.ts` — solo `cantidad`
- [x] `update(id, data)` en `reactivo-sustancia.service.ts` — busca entidad por ID y actualiza cantidad
- [x] `@Put(':id')` en `reactivo-sustancia.controller.ts` — endpoint con decoradores Swagger
- [x] Registro del middleware `ReactivoSustanciaExistsMiddleware` para PUT en `reactivo-sustancia.module.ts`

---

## 6. ⏳ Stock decimal para sustancias básicas

El endpoint `POST /stock/movimiento` acepta decimales (usa `@IsNumber()` no `@IsInt()`), y la BD almacena como `decimal(10,3)`. Sin embargo hay dos problemas:

### 6.1 DTO — @Min(1) impide valores < 1

**Archivo:** `backend/src/modules/stock/dto/stock.dto.ts`

```typescript
@Min(1)
cantidad!: number;
```

`@Min(1)` rechaza valores como `0.5`. Para sustancias básicas debería permitirse `@Min(0.01)` (o un mínimo más pequeño).

**Posible solución:** Agregar un campo opcional `esSustanciaBasica` al DTO o crear un DTO separado para sustancias básicas.

### 6.2 GET endpoints — Math.floor() y parseInt() truncan decimales

Múltiples endpoints de lectura aplican `Math.floor()` o `parseInt()` sobre `cantidadActual`, perdiendo la parte fraccionaria. Ejemplos:

| Archivo | Línea | Código |
|---------|-------|--------|
| `stock.service.ts` | 52 | `entry.cantidadActual = Math.floor(entry.cantidadActual);` |
| `stock.service.ts` | 400 | `Math.floor(entry.cantidadActual)` |
| `stock.service.ts` | 616 | `Math.floor(item.cantidadActual)` |
| `stock.service.ts` | 439, 497, 558, 561 | `parseInt(row.total, 10) \|\| 0` |

**Impacto:** Aunque el POST almacene correctamente `1.5`, los GET devuelven `1`.

**Posible solución:** Reemplazar `Math.floor()` por `Math.trunc()` o `Number()` en los endpoints de lectura, o aplicar `Math.floor()` solo cuando el recurso NO sea `sustancia_basica`.

### 6.3 Frontend — @Min(1) en StockByEdificioDialog

Ya se actualizó el frontend para enviar decimales (`step=0.01`, `min=0.01`) para sustancias básicas. El backend debe validar correctamente.

### 6.4 Nota: Math.floor() en reactivos con preparación es intencional

En `getStockConDetalles` (línea ~349), `Math.floor()` se usa para:
- `cantidadActual` del reactivo derivado
- `stockActual` de cada sustancia en la composición

Para reactivos con preparación esto es correcto (no tiene sentido tener 0.5 unidades de un reactivo preparado). El problema documentado en §6.2 aplica solo a sustancias básicas y otros recursos con stock continuo.

---

## 7. ✅ getStockConDetalles — reactivos con preparación siempre por ruta derivada

**Implementado.**

`getStockConDetalles` se reestructuró para priorizar el tipo de recurso sobre la existencia de entradas directas en `stock`.

### Antes
```typescript
const stocks = await this.stockRepository.find({ where, relations: [...] });
if (stocks.length === 0) {
  // solo si no hay entradas directas → reactivo con preparación
}
return stocks.map(...);
```

**Problema:** Si un reactivo con preparación tenía entradas directas en `stock` (por migraciones o carga manual), se saltaba la ruta derivada y se devolvían entradas de stock sin `esDerivado` ni `sustancias`, rompiendo la composición en el frontend.

### Después
```typescript
const [stocks, recurso] = await Promise.all([
  this.stockRepository.find({ where, relations: [...] }),
  this.recursoRepository.findOne({ where: { id: recursoId }, relations: ['tipo'] }),
]);
if (recurso?.tipo?.nombre === 'reactivo' && recurso.requierePreparacion) {
  // siempre por ruta derivada, independientemente de stocks.length
  return [{ esDerivado: true, sustancias: [...], ... }];
}
if (stocks.length === 0) return [];
return stocks.map(...);
```

### Number() en operaciones aritméticas de stock

PostgreSQL pg driver devuelve `decimal` como string. Se agregó `Number()` en todas las operaciones aritméticas de `createMovimiento`, `updateMovimiento` y `deleteMovimiento`:

```typescript
// Antes (string concatenation risk)
stock.cantidadActual += dto.cantidad;

// Después
stock.cantidadActual = Number(stock.cantidadActual) + dto.cantidad;
```

Además, después de `stockRepository.save()`, se asigna:
```typescript
stock.cantidadActual = Number(stock.cantidadActual) || 0;
```

**Archivo modificado:** `backend/src/modules/stock/stock.service.ts`

---

## 8. ⏳ Stock decimal para reactivos con preparación y sustancias básicas

Tanto los **reactivos con preparación** como las **sustancias básicas** deben trabajar con cantidades decimales exactas (ej. `1.5` litros, `0.75` kg). Actualmente el backend trunca estos valores en múltiples puntos. A continuación se listan todos los cambios necesarios.

### 8.1 Backend — GET endpoints: remover Math.floor() también en reactivos con preparación

A diferencia de lo documentado en §6.4 (que decía que el truncamiento era intencional para reactivos), ahora también deben devolverse valores exactos. Eliminar `Math.floor()` en:

| Archivo | Ubicación | Cambio |
|---------|-----------|--------|
| `stock.service.ts` | `getStockConDetalles` (~349) | `Math.floor(stock.cantidadActual)` → `Number(stock.cantidadActual)` |
| `stock.service.ts` | `getStockConDetalles` (~349) | `Math.floor(sustancia.stockActual)` → `Number(sustancia.stockActual)` |

### 8.2 Backend — DTO: @Min(0.01) para todos los tipos

**Archivo:** `backend/src/modules/stock/dto/stock.dto.ts`

Cambiar `@Min(1)` → `@Min(0.01)` para permitir decimales en cualquier movimiento de stock, independientemente del tipo de recurso.

### 8.3 Backend — seed con valores decimales

El seeder (`seed.ts`) debe usar valores decimales de ejemplo (ej. `5.5`, `0.75`) para los stocks de sustancias básicas y reactivos con preparación, para verificar el flujo decimal end-to-end.

### 8.4 Backend — DTO de creación/edición de recursos

El DTO de `POST /recursos` y `PUT /recursos/:id` no debe tener `@IsInt()` en campos de stock/cantidad. Verificar que `cantidadActual` acepte `number` con decimales.

### 8.5 Frontend — StockByEdificioDialog: extender a reactivos con preparación

Ya tiene `step=0.01`, `min=0.01` para sustancias básicas. Extender la misma lógica condicional a reactivos con preparación:

```typescript
const permitirDecimales = tipo === 'sustancia_basica' || recurso?.requierePreparacion;
```

### 8.6 Frontend — RecursoDialog: stock inicial decimal

El formulario de crear/editar recurso debe aceptar decimales en el campo de stock inicial cuando el tipo es `sustancia_basica` o `reactivo` con preparación.

### 8.7 Frontend — mostrar decimales sin redondeo

En todos los componentes que muestren `cantidadActual` o `stockActual`:

- **SeccionRecursos.tsx** / **SeccionRecursosForm.tsx**: Mostrar `{cantidad.toFixed(2)}` cuando corresponda.
- **HistorialStockView.tsx**: La columna de cantidad debe mostrar decimales exactos.
- **PanelDisponibilidad.tsx**: Mostrar cantidades disponibles exactas.
- **DetallePedido.tsx** / **ListaPedidos.tsx**: Cualquier badge o columna con stock debe respetar decimales.

### 8.8 Frontend — formateo condicional

Para recursos tipo `equipo` o `material` (no divisibles) se puede seguir mostrando enteros. El formateo debe ser condicional:

```typescript
const formatearCantidad = (cantidad: number, tipo?: string, requierePrep?: boolean) => {
  if (tipo === 'sustancia_basica' || requierePrep) {
    return cantidad.toFixed(2);
  }
  return Math.round(cantidad).toString();
};
```
