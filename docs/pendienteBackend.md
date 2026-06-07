# Pendientes Backend - Página Post-Clase

## 1. MovimientoStock — pedidoId opcional, sin duplicados por material

- Agregar `pedidoId` como columna **opcional** (nullable) en la tabla `movimiento_stock`.
- Crear una **unique constraint** compuesta por `(recursoId, pedidoId, tipo)` para que exista un único registro de `expirado` y/o `rotura` por cada material en un mismo pedido (usando los tipos ya existentes).
- Al crear un movimiento de tipo `rotura` o `expirado` con `pedidoId` presente, debe **actualizarse el stock** del recurso (descontar la cantidad).
- Si el movimiento ya existe (mismo recursoId + pedidoId + tipo), debe **rechazarse la creación** (409 Conflict) o mejor: usar **UPSERT** para que directamente actualice la cantidad.

### Paso a paso — Item 1

1. **Migración BD**: Agregar columna `pedidoId` nullable + unique constraint `(recursoId, pedidoId, tipo)` en `movimiento_stock`.
2. **Entity**: Actualizar `MovimientoStockEntity` agregando `pedidoId?: number` y la anotación `@Unique`.
3. **DTO**: Agregar `pedidoId?: number` opcional en el DTO de creación de movimiento.
4. **Service — crear**: En `stock.service.ts`, al recibir tipo `rotura` o `expirado` con `pedidoId`:
   - Buscar si ya existe un movimiento con ese `(recursoId, pedidoId, tipo)`.
   - Si existe → lanzar `ConflictException` o actualizar la cantidad (UPSERT).
   - Si no existe → crear y descontar del stock.
5. **Controller**: El endpoint `POST /stock/movimiento` ya existe, validar que funciona con el nuevo campo.

### Middlewares — Item 1

Los middlewares existentes del módulo Stock ya cubren `POST /stock/movimiento`:
- `ValidateStockRecursoMiddleware` — valida que el recurso existe y tiene stock configurado
- `ValidateMovimientoStockMiddleware` — valida `cantidad > 0` y `tipo` válido
- `ValidateStockSuficienteMiddleware` — valida stock suficiente para movimientos de consumo

Además, si se decide validar la FK de `pedidoId`:
- Agregar en `stock.middleware.ts` un `ValidatePedidoIdMiddleware` que extienda `ValidateForeignKeyMiddleware` con `(pedidoRepository, 'pedidoId', 'Pedido')`.
- Aplicarlo a `POST /stock/movimiento` en `stock.module.ts`.

## 2. Editar cantidad de MovimientoStock — actualizar stock

- Implementar un endpoint `PUT /stock/movimiento/:id` (o `PATCH`) que permita actualizar la `cantidad` de un movimiento de stock.
- Al actualizar la cantidad, debe **recalcular el stock** del recurso:
  - Si la nueva cantidad es **mayor**, descontar la diferencia del stock.
  - Si la nueva cantidad es **menor**, reponer la diferencia al stock.
- No debe permitir cambiar el `tipo` ni el `recursoId` del movimiento.

### Paso a paso — Item 2

1. **DTO**: Crear `UpdateMovimientoStockDto` con `cantidad: number` (solo ese campo).
2. **Service — editar**: En `stock.service.ts`, agregar método `updateMovimiento(id, dto)`:
   - Obtener el movimiento existente con su `recursoId` y `cantidad` anterior.
   - Calcular diferencia: `diferencia = dto.cantidad - cantidadAnterior`.
   - Si `diferencia > 0` → descontar `diferencia` del stock.
   - Si `diferencia < 0` → reponer `abs(diferencia)` al stock.
   - Actualizar `cantidad` en el movimiento.
   - No permitir cambiar `tipo` ni `recursoId` (ignorarlos en el update).
3. **Controller**: Agregar endpoint `PUT /stock/movimiento/:id` que use el nuevo método.
4. **Validar**: Solo actualizable si el movimiento tiene `pedidoId` presente (movimientos sin pedido no se editan).

### Middlewares — Item 2

Para `PUT /stock/movimiento/:id`:
- **`MovimientoStockExistsMiddleware`**: Extender `ValidateEntityExistsMiddleware` con `(movimientoStockRepository, 'MovimientoStock')` para validar que el movimiento existe.
- **`ValidateMovimientoStockMiddleware`** (ya existe): Reutilizar para validar `cantidad > 0`.
- **`ValidateStockSuficienteMiddleware`** (ya existe): Reutilizar para validar stock suficiente si la nueva cantidad es mayor.
- Aplicarlos en `stock.module.ts` para `{ path: 'stock/movimiento/:id', method: RequestMethod.PUT }`.

## 3. Tabla historial_equipos — registro de cambios de estado de equipos

- Crear tabla `historial_equipos` (o `equipo_historial`) con las siguientes columnas:
  - `id` (PK, autoincremental)
  - `equipoId` (FK → equipos.id, NOT NULL)
  - `pedidoId` (FK → pedidos.id, **nullable**) — opcional; `NULL` cuando el cambio es automático por usosRestantes = 0
  - `estadoNuevo` (VARCHAR, NOT NULL) — estado al cual cambió
  - `createdAt` (timestamp, default now)
  - `updatedAt` (timestamp, on update)
- **Unique constraint** compuesta por `(equipoId, pedidoId)`. Dado que `pedidoId` es nullable, en PostgreSQL se permiten múltiples registros con `pedidoId = NULL` para el mismo equipo (porque NULL != NULL en SQL).
- Al crear un registro en esta tabla:
  - Se debe **actualizar el estado** del equipo en la tabla `equipos` al valor de `estadoNuevo`.
  - Se deben **reiniciar los usos restantes** del equipo (`usosRestantes`) a su valor original (ej. el definido en el recurso).
  - Si ya existe un registro para ese `(equipoId, pedidoId)` con `pedidoId` no nulo, rechazar la creación (409) o implementar UPSERT.
- **Cambio automático por usosRestantes**: Cuando `usosRestantes` de un equipo llegue a 0 (al actualizar el equipo o en un proceso programado), se debe:
  1. Crear un registro en `historial_equipos` con `pedidoId = NULL`, `estadoAnterior` = estado actual, `estadoNuevo = 'mantenimiento'`.
  2. Actualizar `equipos.estado = 'mantenimiento'`.
  3. Reiniciar `equipos.usosRestantes` al valor original del recurso.
- Endpoints necesarios:
  - `POST /equipos/historial` — Crear registro (actualiza estado del equipo automáticamente)
  - `PUT /equipos/historial/:id` — Editar registro (actualiza `estadoNuevo` y el estado del equipo en `equipos`; también reinicia los usos restantes)
  - `GET /equipos/historial?pedidoId=:id` — Obtener historial de equipos de un pedido
  - `GET /equipos/:equipoId/historial` — Obtener todo el historial de un equipo específico (para mostrar en Gestión de Recursos)

### Paso a paso — Item 3

1. **Crear entities**: Crear `EquipoHistorialEntity` con columnas `id`, `equipoId`, `pedidoId` nullable, `estadoAnterior`, `estadoNuevo`, `createdAt`, `updatedAt` + unique constraint `(equipoId, pedidoId)`.
2. **Crear módulo**: `historial-equipo/` con entity, service, controller, module.
3. **Service — crear (con pedidoId)**:
   - Buscar si ya existe registro para `(equipoId, pedidoId)`.
   - Si existe → `ConflictException` o UPSERT.
   - Guardar el historial con el `estadoNuevo` recibido.
   - Actualizar `equipos.estado` = `estadoNuevo`.
   - Reiniciar `equipos.usosRestantes` al valor del recurso asociado (`equipo.recurso.usosMaximos` o similar).
4. **Service — crear automático (sin pedidoId)**:
   - Cuando `usosRestantes` llegue a 0 (en la lógica de negocio al actualizar equipo):
     - Crear historial con `pedidoId = NULL`.
     - Actualizar `equipos.estado = 'mantenimiento'`.
     - Reiniciar `usosRestantes`.
   - No hay validación de duplicado porque `pedidoId = NULL` permite múltiples registros.
5. **Service — editar**:
   - Buscar el historial por id.
   - Actualizar `estadoNuevo`.
   - Actualizar `equipos.estado` al nuevo `estadoNuevo`.
   - Reiniciar `usosRestantes` nuevamente.
6. **Service — listar**:
   - Por `pedidoId` → solo registros con ese `pedidoId` (excluye los automáticos con NULL).
   - Por `equipoId` → todos los registros del equipo (incluye automáticos y de pedidos).
7. **Controller**: Exponer `POST`, `PUT /:id`, `GET ?pedidoId=`, `GET /equipos/:equipoId/historial`.
8. **Registrar módulo**: Importar en el módulo principal de la aplicación.

### Middlewares — Item 3

Para `POST /equipos/historial`:
- **`ValidateEquipoExistsMiddleware`**: Extender `ValidateForeignKeyMiddleware` con `(equipoRepository, 'equipoId', 'Equipo')`.
- **`ValidatePedidoExistsMiddleware`** (condicional): Validar la FK de `pedidoId` **solo si está presente** en el body. Si `pedidoId` es null/undefined, omitir la validación. Crear un middleware custom que extienda `ValidateForeignKeyMiddleware` pero que saltee la validación si el campo no está presente.
- Aplicar ambos en `historial-equipo.module.ts` para `{ path: 'equipos/historial', method: RequestMethod.POST }`.

Para `PUT /equipos/historial/:id`:
- **`HistorialEquipoExistsMiddleware`**: Extender `ValidateEntityExistsMiddleware` con `(historialEquipoRepository, 'HistorialEquipo')`.
- Aplicar en `historial-equipo.module.ts` para `{ path: 'equipos/historial/:id', method: RequestMethod.PUT }`.

Para `GET /equipos/historial?pedidoId=:id`:
- **`ValidatePedidoExistsMiddleware`** (condicional): Validar que el `pedidoId` query param corresponde a un pedido existente **solo si está presente**. Si no se envía `pedidoId`, devolver todos los registros (sin filtro).
- Aplicar en `historial-equipo.module.ts` para `{ path: 'equipos/historial', method: RequestMethod.GET }`.

Para `GET /equipos/:equipoId/historial`:
- **`EquipoExistsMiddleware`** (ya existe): Validar que el equipo existe. Si el middleware existente usa `:id`, ajustar para que funcione con `:equipoId` o crear uno específico `ValidateEquipoPathMiddleware` que extienda `ValidateEntityExistsMiddleware` contra `EquipoRepository`.
- Aplicar en `historial-equipo.module.ts` para `{ path: 'equipos/:equipoId/historial', method: RequestMethod.GET }`.
