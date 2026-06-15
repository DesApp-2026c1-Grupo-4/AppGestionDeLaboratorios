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

## 6. ✅ getStockConDetalles — reactivos con preparación siempre por ruta derivada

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

## 7. ✅ Stock decimal para reactivos y sustancias básicas

Todos los **reactivos** y **sustancias básicas** deben trabajar con cantidades decimales exactas (ej. `1.5` litros, `0.75` kg). Actualmente el backend trunca estos valores en múltiples puntos. A continuación se listan todos los cambios necesarios.

**Criterio general:** Reactivos y sustancias básicas → decimales exactos (múltiplo de 0.25). Equipos y materiales → enteros (sin cambios).

---

### 7.1 Backend — remover Math.floor() discriminando por tipo de recurso

Hay **9 usos de `Math.floor()`** en `stock.service.ts`. La estrategia no es borrarlos todos, sino aplicar el criterio por tipo de recurso:

| # | Método | Línea | Contexto | Acción |
|---|--------|-------|----------|--------|
| 1 | `findAll()` | 52 | Suma agrupada de todo tipo | Quitar floor. Reactivos/sustancias → decimal. Equipos/materiales → floor |
| 2 | `getCantidadDisponible()` | 89 | Reactivo preparado (derivado) | **Quitar floor** — devolver valor exacto del derivado |
| 3 | `getCantidadDisponible()` | 92 | Suma genérica (no-reactivos) | **Mantener floor** — equipos/materiales son enteros |
| 4 | `getCantidadDerivadaReactivo()` | 106 | Cálculo interno `min(stockSustancia / cantidad)` | **Quitar floor** — devolver `minStock` exacto. Sin esto, si una sustancia tiene 0.6L y el reactivo necesita 0.25L por unidad, `floor(0.6/0.25) = floor(2.4) = 2` en vez de `2.4` |
| 5 | `getStockConDetalles()` | 346 | Reactivo derivado (GET) | Quitar floor |
| 6 | `getStockConDetalles()` | 354 | Sustancia `stockActual` (GET) | Quitar floor |
| 7 | `getStockConDetalles()` | 371 | Stocks normales (GET) | Mantener floor (materiales/equipos) |
| 8 | `getStockWithRelations()` | 405 | Misma lógica que findAll | Quitar floor para reactivos |
| 9 | `getAgrupadosPorTipo()` | 621 | Stock agrupado (GET) | Quitar floor para reactivos |

**Importante:** `getCantidadDerivadaReactivo()` alimenta a `getCantidadDisponible()`, que a su vez se usa en `aprobar()` (pedido.service.ts). Si queda el floor en cascada, un reactivo con 0.75L derivado se reporta como 0 y bloquea pedidos válidos.

✅ **Implementado.** Se eliminaron Math.floor donde correspondía (reactivos/sustancias conservan decimales exactos, equipos/materiales mantienen floor). Los 3 `Math.floor` restantes en `stock.service.ts` (líneas 54, 434, 653) están acotados exclusivamente a equipos/materiales.

**Cambios adicionales en esta sesión:**

| Archivo | Línea original | Cambio |
|---------|---------------|--------|
| `stock.service.ts:findByRecursoId` | (sin floor antes) | Se removió el `Math.floor` que truncaba `cantidadActual` al retornar stocks (quedó solo `Number()`) |
| `stock.service.ts:getCantidadDisponible` | 92 (`Math.floor` sobre suma genérica) | Se eliminó `Math.floor` — ahora retorna `sum + Number(cantidadActual)` exacto |
| `reserva.service.ts:getMaterialesDisponibles` | 656 (`Math.floor`) | Se eliminó `Math.floor` — retorna valores exactos |
| `reserva.service.ts:getReactivosDisponibles` | 730-734 (`Math.floor`) | Se eliminó `Math.floor` — retorna valores exactos |
| `formatearCantidad.ts` | (con `toFixed(n)`) | Simplificado a `Number(cantidad).toString()` — muestra decimales solo cuando existen |

---

### 7.2 Backend — DTO: @Min(0.01) + validación por tipo en service

**Archivo:** `backend/src/modules/stock/dto/stock.dto.ts`

**No** se cambia `@Min(1)` → `@Min(0.01)` globalmente porque equipos y materiales no tienen sentido con decimales (ej. `0.5 pipetas`).

**En DTO:**
- `CreateMovimientoStockDto.cantidad`: `@Min(0.01)` + `@IsMultiploDe025()`
- `UpdateMovimientoStockDto.cantidad`: `@Min(0.01)` + `@IsMultiploDe025()`

**En service** (`createMovimiento`, `updateMovimiento`):
- Validar que si el recurso es `equipo` o `material` → la cantidad sea entera (`cantidad % 1 === 0`)
- Si el recurso es `reactivo` o `sustancia_basica` → `@IsMultiploDe025` ya lo valida
- Lanzar `BadRequestException` si no cumple

Esto mantiene los DTOs simples y centraliza la lógica de negocio en el service.

✅ **Implementado.** `CreateMovimientoStockDto.cantidad` y `UpdateMovimientoStockDto.cantidad` tienen `@Min(0.01)` + `@IsMultiploDe025()`. El service valida que equipos/materiales sean enteros (`cantidad % 1 === 0`).

---

### 7.3 Backend — seed con valores decimales

El seeder (`seed.ts`) debe usar valores decimales (ej. `5.5`, `0.75`) para los stocks de sustancias básicas:

```typescript
// Stock (líneas 421-425)
{ recursoId: sustanciasBasicas[0].id, cantidadActual: 5.5 },   // Agua destilada (litros)
{ recursoId: sustanciasBasicas[1].id, cantidadActual: 0.75 },  // Glucosa (kg)
{ recursoId: sustanciasBasicas[2].id, cantidadActual: 8 },     // Ácido clorhídrico
{ recursoId: sustanciasBasicas[3].id, cantidadActual: 3 },     // Fenolftaleína

// Movimientos ingreso (líneas 443-447) — mismos valores
{ recursoId: sustanciasBasicas[0].id, cantidad: 5.5 },
{ recursoId: sustanciasBasicas[1].id, cantidad: 0.75 },
```

Además actualizar la cantidad de Cloruro de sodio (recurso 10, stock inicial 10) a `10` (entero, no cambia), y Etanol (recurso 13) de `12` a `12`.

✅ **Implementado.** Seed actualizado con decimales (`5.5`, `0.75`) para sustancias básicas.

---

### 7.4 Backend — DTO de creación/edición de recursos

**Archivo:** `backend/src/modules/recurso/dto/recurso.dto.ts`

✅ **No requiere cambios.** `CreateRecursoDto` y `UpdateRecursoDto` no tienen campos de cantidad/stock. No hay `@IsInt()` que remover.

---

### 7.5 Backend — Custom validator @IsMultiploDe025

**Archivo nuevo:** `backend/src/common/validators/is-multiplo-de-025.validator.ts`

Crear decorator que valide `value % 0.25 === 0`:

```typescript
export function IsMultiploDe025(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      name: 'isMultiploDe025',
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: {
        validate(value: any) {
          return typeof value === 'number' && Number.isFinite(value) && value % 0.25 === 0;
        },
        defaultMessage() {
          return `La cantidad debe ser múltiplo de 0.25`;
        },
      },
    });
  };
}
```

**Aplicar en:**
1. `CreateMovimientoStockDto.cantidad` — junto con `@Min(0.01)`
2. `UpdateMovimientoStockDto.cantidad` — junto con `@Min(0.01)`
3. `RecursoReactivoDto.cantidad` (DTO nuevo, ver 7.6)
4. `UpdateCantidadRecursoDto.cantidad` — ya tiene `@IsPositive()`, agregar `@IsMultiploDe025()`

✅ **Implementado.** Creado en `common/validators/is-multiplo-de-025.validator.ts`. Aplicado en todos los DTOs listados.

---

### 7.6 Backend — DTOs separados por tipo de recurso para pedidos

**Archivo:** `backend/src/modules/pedido/dto/pedido.dto.ts`

`RecursoPedidoDto` es compartido entre equipos, materiales y reactivos, pero las validaciones difieren. Crear DTOs separados:

```typescript
export class RecursoEquipoDto {
  @IsNumber()
  recursoId!: number;
  @IsInt()
  @Min(1)
  cantidad!: number;
}

export class RecursoMaterialDto {
  @IsNumber()
  recursoId!: number;
  @IsInt()
  @Min(1)
  cantidad!: number;
}

export class RecursoReactivoDto {
  @IsNumber()
  recursoId!: number;
  @Min(0.01)
  @IsMultiploDe025()
  cantidad!: number;
}
```

Actualizar `CreatePedidoDto` y `UpdatePedidoDto` para usar los DTOs específicos en lugar de `RecursoPedidoDto`:

```typescript
export class CreatePedidoDto {
  // ... resto igual
  equipos!: RecursoEquipoDto[];
  materiales!: RecursoMaterialDto[];
  reactivos!: RecursoReactivoDto[];
}
```

**UpdateCantidadRecursoDto** (evaluación):
```typescript
export class UpdateCantidadRecursoDto {
  @IsNumber()
  @IsPositive()
  @IsMultiploDe025()  // agregar
  cantidad!: number;
}
```

> Nota: Se usa para equipos, materiales y reactivos. `@IsMultiploDe025` no rompe los enteros (1 % 0.25 = 0 ✅, 2 % 0.25 = 0 ✅). Pero agregar validación extra en `pedido.service.ts` → `updateCantidadRecurso()` para rechazar explícitamente decimales en equipos/materiales.

✅ **Implementado.** `RecursoEquipoDto`, `RecursoMaterialDto`, `RecursoReactivoDto` creados y aplicados en `CreatePedidoDto`/`UpdatePedidoDto`. `updateCantidadRecurso()` rechaza decimales en equipos/materiales.

---

### 7.7 Backend — pedido-recurso.entity.ts: @Column() debe ser decimal

**Archivo:** `backend/src/modules/pedido-recurso/pedido-recurso.entity.ts:25`

```typescript
// Antes (int implícito — trunca decimales):
@Column()
cantidad!: number;

// Después:
@Column({ type: 'decimal', precision: 10, scale: 3 })
cantidad!: number;
```

Sin este cambio, si el frontend envía `1.25` para un reactivo, PostgreSQL lo trunca a `1` al guardar.

✅ **Implementado.** También se actualizó `reserva-recurso.entity.ts` (mismo cambio a `decimal(10,3)`).

---

### 7.8 Backend — getEstadisticas: parseInt → Number/parseFloat

**Archivo:** `backend/src/modules/stock/stock.service.ts`

| Línea | Código actual | Cambio |
|-------|---------------|--------|
| 444 | `parseInt(row.total, 10)` | `Number(row.total) || 0` |
| 502 | `parseInt(row.total, 10)` | `Number(row.total) || 0` |
| 556 | `parseInt(row.recursoId, 10)` | Mantener (es ID, no cantidad) |
| 563 | `parseInt(row[tipo], 10)` | `Number(row[tipo]) || 0` |
| 566 | `parseInt(row[t], 10) \|\| 0` | `Number(row[t]) || 0` |

Las estadísticas de movimientos pueden sumar decimales si hay movimientos de reactivos/sustancias con cantidades fraccionarias.

✅ **Implementado.** Todos los `parseInt` de cantidades → `Number() || 0`. IDs mantienen `parseInt`.

---

### 7.9 Frontend — inputs y displays con decimales

**Archivos involucrados** (aproximados):

| Componente | Cambio | Estado |
|------------|--------|--------|
| `FormPedidoYEditarPedido/InformacionPedido.tsx` | Inputs de reactivos: `step={0.25}` | N/A — es solo lectura, no tiene inputs de recursos |
| `EvaluacionPedido/RecursosEditables.tsx` | Inputs de reactivos: `step={0.25}` + validación múltiplo con sugerencia de redondeo | ✅ |
| `PanelDisponibilidad.tsx` | Mostrar decimales en cantidades de reactivos | ✅ |
| `hooks/useRecursosForm.ts` | Validación: decimales múltiplo de 0.25 en reactivos, enteros en equipos/materiales | ✅ |
| `SeccionRecursosForm.tsx` | step=0.25, parseFloat, validación múltiplo con sugerencia | ✅ |
| `FormPedidoYEditarPedido/ModalAgregarRecurso.tsx` | min/step condicional, validación múltiplo | ✅ |
| `HistorialStock/HistorialStockView.tsx` | Sin Math.trunc en cantidades | ✅ |
| `GestionRecursos/RecursosTabla.tsx` | getStock sin trunc, formatearCantidad en Chip | ✅ |
| `GestionRecursos/StockDialog.tsx` | min/step condicional, validación múltiplo | ✅ |
| `GestionRecursos/StockByEdificioDialog.tsx` | min/step 0.25, validación múltiplo | ✅ |
| `PostClase/DescarteDialog.tsx` | min/step condicional, validación múltiplo | ✅ |

---

### 7.10 Orden de implementación sugerido

| Paso | Descripción | Dependencias | Estado |
|------|-------------|--------------|--------|
| 1 | Crear `common/validators/is-multiplo-de-025.validator.ts` | — | ✅ |
| 2 | `stock.service.ts`: quitar Math.floor discriminado + validar enteros en createMovimiento/updateMovimiento | — | ✅ |
| 3 | `stock.dto.ts`: @Min(0.01) + @IsMultiploDe025 | Paso 1 | ✅ |
| 4 | `pedido-recurso.entity.ts`: @Column a decimal(10,3) | — | ✅ |
| 5 | `pedido.dto.ts`: DTOs separados + @IsMultiploDe025 | Paso 1, 4 | ✅ |
| 6 | `pedido.service.ts`: validación extra en updateCantidadRecurso | Paso 5 | ✅ |
| 7 | `stock.service.ts`: parseInt → Number en estadísticas | — | ✅ |
| 8 | `seed.ts`: valores decimales para sustancias | Paso 2, 4 | ✅ |
| 9 | Frontend: step=0.25 para reactivos + validación + displays | Paso 5, 6 | ✅ |
| 10 | Tests: ajustar existentes + agregar casos decimales | Todos | ✅ |

---

## Estado de Tests

```
Test Suites: 2 failed, 4 passed, 6 total
Tests:       20 failed, 81 passed, 101 total
```

- ✅ `stock.service.spec.ts` — 13/13 pasan
- ✅ `pedido.service.spec.ts` — 14/14 pasan
- ✅ `stock.middleware.spec.ts` — 27/27 pasan
- ✅ `stock.module.spec.ts` — 1/1 pasa
- ❌ `reserva.service.spec.ts` — 11 fallas (pre-existentes, no relacionadas con cambios)
- ❌ `tarea.service.spec.ts` — 9 fallas (pre-existentes, no relacionadas con cambios)
---

## 5. ✅ Historial equipos — permitir 2 registros por (equipoId, pedidoId)

### Problema
La unique constraint `@Unique(['equipoId', 'pedidoId'])` en `historial_equipos` solo permite 1 registro por equipo+pedido, pero pueden existir 2:

1. **Reporte**: creado desde PostClase con `estadoNuevo = "mantenimiento"` o `"fuera_servicio"` (asociado al pedido).
2. **Mantenimiento completado**: creado por `completarMantenimiento` con `estadoNuevo = "disponible"`.

### Cambios necesarios

#### 5.1 `historial-equipo.entity.ts` — Quitar unique constraint

- [x] Eliminar `@Unique(['equipoId', 'pedidoId'])` de la entidad.
- Se mantiene la lógica por software para evitar duplicados de reportes (ver 5.2).
- **Impacto**: `GET /equipos/historial?pedidoId=:id` ahora puede devolver hasta 2 registros por `(equipoId, pedidoId)` (1 reporte + 1 mantenimiento completado), en lugar de máximo 1.

#### 5.2 `historial-equipo.service.ts` — `create()` validar duplicado por tipo

Puede haber como máximo 2 registros por `(equipoId, pedidoId)`:
- **1 reporte** con `estadoNuevo IN ("mantenimiento", "fuera_servicio")`
- **1 mantenimiento completado** con `estadoNuevo = "disponible"`

- [x] En `create()`, buscar duplicado con el mismo `(equipoId, pedidoId)` y filtrar por tipo según el `estadoNuevo` que se está creando:
  - Si `estadoNuevo IN ("mantenimiento", "fuera_servicio")` → rechazar si ya existe un registro con `estadoNuevo IN ("mantenimiento", "fuera_servicio")` para ese `(equipoId, pedidoId)`.
  - Si `estadoNuevo = "disponible"` → rechazar si ya existe un registro con `estadoNuevo = "disponible"` para ese `(equipoId, pedidoId)`.

#### 5.3 `equipo.controller.ts` — `completarMantenimiento` aceptar `pedidoId` opcional

- [x] Agregar `@Query('pedidoId') pedidoId?: string` opcional al endpoint `PATCH /equipos/:id/completar-mantenimiento`.
- [x] Pasar `+pedidoId` al service solo si está presente.

#### 5.4 `equipo.service.ts` — `completarMantenimiento` pasar `pedidoId` al historial

- [x] Modificar `completarMantenimiento(equipoId, pedidoId?: number)`.
- [x] Al llamar `historialEquipoService.create()`, pasar `pedidoId` si está disponible.

### Resumen de cambios

| Archivo | Cambio | Estado |
|---------|--------|--------|
| `historial-equipo.entity.ts` | Eliminar `@Unique(['equipoId', 'pedidoId'])` | ✅ |
| `historial-equipo.service.ts` | `create()` — rechazar duplicado según tipo: reporte (`mantenimiento`/`fuera_servicio`) o completado (`disponible`) | ✅ |
| `equipo.controller.ts` | `completarMantenimiento` — query param `pedidoId` opcional | ✅ |
| `equipo.service.ts` | `completarMantenimiento` — pasar `pedidoId` a historial | ✅ |

---

## 6. Columna `tipo` en historial_equipos — clasificación de cambios

### Objetivo
Agregar una columna `tipo` a la tabla `historial_equipos` con 3 valores posibles:
- **`uso`** — Registro de uso del equipo. Se crea al completar una tarea de preparación relacionada al equipo.
- **`desperfecto`** — Reporte de problema/falla. Se crea desde PostClase al reportar un equipo.
- **`mantenimiento`** — Acción de mantenimiento. Se crea al completar mantenimiento desde PostClase o automáticamente cuando `usosRestantes` llega a 0.

### 6.1 Entity (`historial-equipo.entity.ts`)

- [x] Agregar columna `tipo` de tipo `varchar(20)`, **requerido** (no nullable):
  ```typescript
  @ApiProperty({ description: 'Tipo de cambio', enum: ['uso', 'desperfecto', 'mantenimiento'] })
  @Column({ length: 20 })
  tipo!: 'uso' | 'desperfecto' | 'mantenimiento';
  ```
- [x] Agregar **unique constraint** `@Unique(['tipo', 'pedidoId', 'equipoId'])` para máximo 1 registro de cada tipo por `(equipoId, pedidoId)`. Los registros `uso` (sin `pedidoId`) no se ven afectados porque NULLs son distintos en unique constraints.

### 6.2 DTO (`historial-equipo.dto.ts`)

- [x] `CreateEquipoHistorialDto`: Agregar `tipo` opcional (`@IsOptional()`, `@IsString()`, `@IsIn()`). Si no se envía, el service lo auto-detecta según `estadoNuevo` y `pedidoId`:
  - `estadoNuevo IN ("mantenimiento", "fuera_servicio")` con `pedidoId` presente → `"desperfecto"`
  - `estadoNuevo = "disponible"` con `pedidoId` presente → `"mantenimiento"`
- [x] `UpdateEquipoHistorialDto`: Agregar `tipo` opcional

### 6.3 Service (`historial-equipo.service.ts`)

#### `create(dto)`:
- [x] Aceptar `tipo` en el DTO. Si no se provee, auto-detectar:
  ```typescript
  if (!dto.tipo) {
    if (dto.pedidoId != null) {
      if (dto.estadoNuevo === 'mantenimiento' || dto.estadoNuevo === 'fuera_servicio') {
        dto.tipo = 'desperfecto';
      } else if (dto.estadoNuevo === 'disponible') {
        dto.tipo = 'mantenimiento';
      }
    }
  }
  ```
- [x] Guardar `tipo` en el registro.

#### `createAutomatico(equipoId)` (auto cuando usosRestantes = 0):
- [x] Agregar `tipo: 'mantenimiento'` al crear el registro.

#### `createUso(equipoId)` — **NUEVO MÉTODO**:
- [x] Crear método `createUso(equipoId: number, usosRestantes: number): Promise<EquipoHistorial>`.
- [x] Guarda directamente en el repositorio con `tipo: 'uso'`, `estadoNuevo: EstadoEquipo.DISPONIBLE`, `usosRestantes`, **sin** llamar a `actualizarEstadoEquipo` (para no resetear `usosRestantes` del equipo).
- [x] **No tiene validación de duplicados** (pueden existir múltiples registros de uso del mismo equipo).

#### `remove(id)` — **reemplazar lógica**:
- [x] **Nueva lógica**: Al eliminar un registro:
  1. Eliminar el registro de historial.
  2. Buscar el **registro más reciente** para ese `equipoId` (ordenado por `createdAt DESC`).
  3. Si existe un registro más reciente → actualizar `equipo.estado` a ese `estadoNuevo` y `equipo.usosRestantes` a ese `usosRestantes`.
  4. Si no existe ningún registro → resetear a `EstadoEquipo.DISPONIBLE` y `usosRestantes = cantidadUsos`.
- [x] Ya no es necesario buscar reportes asociados por `estadoNuevo`. La lógica se simplifica a "revertir al estado anterior más reciente".

### 6.4 Equipo Service (`equipo.service.ts`)

#### `decrementarUsos(equipoId)`:
- [x] Después de decrementar `usosRestantes`, llamar `historialEquipoService.createUso(equipoId, usosRestantes después del decrement)`.
- [x] El orden debe ser: decrementar → crear `uso` → si llegó a 0, crear auto-mantenimiento (existente).
- [x] La creación de `uso` debe hacerse **directamente** sin pasar por `create()` para evitar que `actualizarEstadoEquipo` reseteé `usosRestantes`.

#### `completarMantenimiento(equipoId, pedidoId?)`:
- [x] En la llamada a `historialEquipoService.create()`, agregar `tipo: 'mantenimiento'`:
  ```typescript
  await this.historialEquipoService.create({
    equipoId,
    pedidoId,
    estadoNuevo: EstadoEquipo.DISPONIBLE,
    comentario: 'Mantenimiento completado',
    tipo: 'mantenimiento',
  });
  ```

### 6.5 Seed — historial_equipos

- [x] Al seedear registros de historial (Item 3/4), agregar `tipo: 'mantenimiento'` según corresponda.

### 6.6 Documentación Swagger

- [x] Agregar `@ApiProperty` con `enum` en entity y DTO.
- [x] Agregar `@ApiBody` en endpoint POST (existente desde Item 3).

### 6.7 Unique constraint

- [x] Agregar `@Unique(['tipo', 'pedidoId', 'equipoId'])` en la entity. Permite múltiples `uso` (sin `pedidoId`) y máximo 1 `desperfecto`/`mantenimiento` por `(equipoId, pedidoId)`.

### Paso a paso — Item 6

1. [x] Entity: Agregar columna `tipo` y unique constraint `(tipo, pedidoId, equipoId)`.
2. [x] DTO: Agregar `tipo` opcional en ambos DTOs.
3. [x] Service: Auto-detectar `tipo` en `create()` si no se provee.
4. [x] Service: Nuevo método `createUso()` que no actualiza estado del equipo.
5. [x] Service: `createAutomatico()` → agregar `tipo: 'mantenimiento'`.
6. [x] Equipo Service: `decrementarUsos()` → llamar `createUso()` después de decrementar.
7. [x] Equipo Service: `completarMantenimiento()` → pasar `tipo: 'mantenimiento'`.
8. [x] Seed: Agregar `tipo` en registros seedeados.
9. [x] Swagger: Decoradores en entity y DTO.

---

### Resumen de cambios — Item 6

| Archivo | Cambio | Estado |
|---------|--------|--------|
| `historial-equipo.entity.ts` | Columna `tipo` + unique `(tipo, pedidoId, equipoId)` | ✅ |
| `historial-equipo.dto.ts` | `tipo` opcional en Create y Update DTOs | ✅ |
| `historial-equipo.service.ts` | Auto-detect `tipo`, nuevo `createUso()`, `tipo` en `createAutomatico()`, rewrite `remove()` | ✅ |
| `equipo.service.ts` | `decrementarUsos()` → crear `uso`, `completarMantenimiento()` → pasar `tipo` | ✅ |
| `seed.ts` | Agregar `tipo` en registros de historial seedeados | ✅ |

---

## 7. Columna `tipo` — nuevos valores `arreglo` e `ingreso`

### Objetivo
Agregar dos nuevos valores al enum `tipo` de `historial_equipos`:
- **`arreglo`** — Cambio manual de estado a "disponible" desde Gestión de Recursos (cuando se repara un equipo en "fuera_servicio").
- **`ingreso`** — Registro de ingreso de un nuevo equipo al sistema.

### 7.1 Entity (`historial-equipo.entity.ts`)
- [x] Actualizar tipo union a `'uso' | 'desperfecto' | 'mantenimiento' | 'arreglo' | 'ingreso'`
- [x] Actualizar `@ApiProperty` enum

### 7.2 DTO (`historial-equipo.dto.ts`)
- [x] Agregar `'arreglo'` e `'ingreso'` al array `TIPOS_HISTORIAL`
- [x] Actualizar `@ApiProperty` enum en Create y Update DTOs
- [x] Actualizar tipo union en `@IsIn()`

### 7.3 Service (`historial-equipo.service.ts`)
- [x] Auto-detect: cuando `pedidoId` es `null` y no se envía `tipo`, default a `'ingreso'`
- [x] El resto de los tipos (`arreglo`) se envían explícitamente desde el frontend

### 7.4 Resumen de cambios — Item 7

| Archivo | Cambio | Estado |
|---------|--------|--------|
| `historial-equipo.entity.ts` | Agregar `'arreglo'` e `'ingreso'` al tipo union + enum Swagger | ✅ |
| `historial-equipo.dto.ts` | Agregar nuevos valores a `TIPOS_HISTORIAL`, `@IsIn()` y `@ApiProperty` | ✅ |
| `historial-equipo.service.ts` | Auto-detect: fallback a `'ingreso'` cuando no hay `pedidoId` | ✅ |
