# Eliminación de Endpoints No Utilizados

Este documento detalla todos los endpoints del backend que **no son consumidos por el frontend** y pueden eliminarse, junto con las funciones correspondientes en `api.ts` que tampoco tienen uso.

---

## 1. Endpoints CRUD sin uso (Frontend solo lee)

### 1.1. Docentes — POST, PUT, DELETE

| Método | Endpoint | Archivo | Líneas |
|--------|----------|---------|--------|
| POST | `/docentes` | `modules/docente/docente.controller.ts` | 42–56 |
| PUT | `/docentes/:id` | `modules/docente/docente.controller.ts` | 58–72 |
| DELETE | `/docentes/:id` | `modules/docente/docente.controller.ts` | 74–81 |

**Eliminar también en service:**
- `docente.service.ts` — métodos `create()` (L21), `update()` (L26), `delete()` (L35)
- `dto/docente.dto.ts` — clases `CreateDocenteDto`, `UpdateDocenteDto`

**Dependencias externas:** Ninguna. Nadie importa `DocenteService`.

---

### 1.2. Tipos de Recurso — POST, PUT, DELETE

| Método | Endpoint | Archivo | Líneas |
|--------|----------|---------|--------|
| POST | `/tipos-recurso` | `modules/tipo-recurso/tipo-recurso.controller.ts` | 39–53 |
| PUT | `/tipos-recurso/:id` | `modules/tipo-recurso/tipo-recurso.controller.ts` | 55–69 |
| DELETE | `/tipos-recurso/:id` | `modules/tipo-recurso/tipo-recurso.controller.ts` | 71–78 |

**Eliminar también en service:**
- `tipo-recurso.service.ts` — métodos `create()` (L21), `update()` (L26), `delete()` (L35)
- `dto/tipo-recurso.dto.ts` — clases `CreateTipoRecursoDto`, `UpdateTipoRecursoDto`

**Dependencias externas:** Ninguna.

---

### 1.3. Personal Mantenimiento — POST, PUT, DELETE

| Método | Endpoint | Archivo | Líneas |
|--------|----------|---------|--------|
| POST | `/personal-mantenimiento` | `modules/personal-mantenimiento/personal-mantenimiento.controller.ts` | 53–67 |
| PUT | `/personal-mantenimiento/:id` | `modules/personal-mantenimiento/personal-mantenimiento.controller.ts` | 69–92 |
| DELETE | `/personal-mantenimiento/:id` | `modules/personal-mantenimiento/personal-mantenimiento.controller.ts` | 94–107 |

**Eliminar también en service:**
- `personal-mantenimiento.service.ts` — métodos `create()` (L21), `update()` (L28), `delete()` (L42)
- `dto/personal-mantenimiento.dto.ts` — clases `CreatePersonalMantenimientoDto`, `UpdatePersonalMantenimientoDto`

**Dependencias externas:** Ninguna.

---

## 2. Endpoints GET sin ningún uso en frontend

### 2.1. `GET /laboratorios/disponibles?cantidadAlumnos=:n`

**Controller:** `modules/laboratorio/laboratorio.controller.ts` — L57–87

**Service:** `laboratorio.service.ts` — método `getDisponiblesPorCapacidad()` (L58–71)

**Dependencias externas:** Ninguna. Solo llamado desde el controller.

**Acción:** Eliminar endpoint + método del service.

---

### 2.2. `GET /equipos/disponibilidad?laboratorioId=:n&recursoId=:n&cantidad=:n`

**Controller:** `modules/equipo/equipo.controller.ts` — L131–166

**Service:** `equipo.service.ts` — método `verificarDisponibilidadPorEdificio()` (L216–282)

**Dependencias externas:** Ninguna. Solo llamado desde el controller.

**⚠️ Cuidado:** El service `equipo.service.ts` tiene otro método `contarDisponibles()` (L99–113) que **SÍ** es usado por `pedido.service.ts` (L1322). No eliminarlo.

**Acción:** Eliminar endpoint + método `verificarDisponibilidadPorEdificio()`.

---

### 2.3. `GET /equipos/historial/estadisticas/equipos?tipo=:string`

**Controller:** `modules/historial-equipo/historial-equipo.controller.ts` — L111–125

**Service:** `historial-equipo.service.ts` — método `getEstadisticasPorEquipo()` (L240–261)

**Dependencias externas:** Ninguna. Solo llamado desde el controller.

**⚠️ No confundir** con `GET /equipos/historial/estadisticas/tipos?equipoId=:n` (L96–109 del mismo controller) que **SÍ** es usado por el frontend (`HistorialEquipo.tsx` L97).

**Acción:** Eliminar endpoint + método `getEstadisticasPorEquipo()`.

---

### 2.4. `GET /pedidos/cantidad?fecha=:str&jornada=:str&personalMantenimientoId=:n`

**Controller:** `modules/pedido/pedido.controller.ts` — L120–160

**Service:** `pedido.service.ts` — método `contarPorFechaYJornada()` (L458–469)

**Dependencias externas:** Ninguna. Solo llamado desde el controller.

**Acción:** Eliminar endpoint + método del service.

---

### 2.5. `GET /reservas/fecha/:fecha/detallada`

**Controller:** `modules/reserva/reserva.controller.ts` — L54–93

**Service:** `reserva.service.ts` — método `findByFechaDetallada()` (L127–193)

**Dependencias externas:** Ninguna. Solo llamado desde el controller.

**Acción:** Eliminar endpoint + método del service.

---

### 2.6. `GET /reservas/laboratorio/disponibilidad?laboratorioId=:n&fecha=:str&jornada=:str`

**Controller:** `modules/reserva/reserva.controller.ts` — L392–429

**Service:** `reserva.service.ts` — método `verificarDisponibilidadLaboratorio()` (L58–67)

**⚠️ El método `verificarDisponibilidadLaboratorio()` ES usado internamente por `pedido.service.ts` L1140.**

**Acción:** Eliminar SOLO el endpoint del controller. **Conservar el método en el service.**

---

### 2.7. `GET /reactivos-sustancias` (findAll)

**Controller:** `modules/reactivo-sustancia/reactivo-sustancia.controller.ts` — L27–32

**Service:** `reactivo-sustancia.service.ts` — método `findAll()` (L21–25)

**Dependencias externas:** Ninguna. Solo llamado desde el controller.

**Acción:** Eliminar endpoint + método `findAll()`.

---

### 2.8. `GET /reactivos-sustancias/:id` (findOne)

**Controller:** `modules/reactivo-sustancia/reactivo-sustancia.controller.ts` — L41–47

**Service:** `reactivo-sustancia.service.ts` — método `findOne()` (L27–32)

**⚠️ El método `findOne()` es usado internamente por el mismo service en `update()` (L93) y `delete()` (L102).**

**Acción:** Eliminar SOLO el endpoint del controller. **Conservar el método en el service.**

---

### 2.9. `GET /usuarios/:id`

**Controller:** `modules/usuario/usuario.controller.ts` — L34–41

**Service:** `usuario.service.ts` — método `findOne()` (L31–33)

**⚠️ El método `findOne()` es usado internamente por `update()` (L101), `updateStatus()` (L168), y por `jwt.strategy.ts`.**

**Acción:** Eliminar SOLO el endpoint del controller. **Conservar el método en el service.**

---

## 3. Funciones en `api.ts` definidas pero nunca llamadas

| Función | Endpoint | Línea en `api.ts` |
|---------|----------|-------------------|
| `apiDocentes.getById` | `GET /docentes/:id` | L10 |
| `apiTiposRecurso.getById` | `GET /tipos-recurso/:id` | L43 |
| `apiPersonalMantenimiento.getById` | `GET /personal-mantenimiento/:id` | L198 |
| `apiStock.getAll` | `GET /stock` | L204 |
| `apiPedidos.delete` | `DELETE /pedidos/:id` | L123–124 |

**Acción:** Eliminar estas 5 funciones de `api.ts`.

---

## 4. Resumen de acciones

### Backend — Endpoints a eliminar completos (controller + service + DTOs)

| # | Endpoints | Archivos |
|---|-----------|----------|
| 1 | POST/PUT/DELETE `/docentes/:id` | `docente.controller.ts`, `docente.service.ts`, `docente.dto.ts` |
| 2 | POST/PUT/DELETE `/tipos-recurso/:id` | `tipo-recurso.controller.ts`, `tipo-recurso.service.ts`, `tipo-recurso.dto.ts` |
| 3 | POST/PUT/DELETE `/personal-mantenimiento/:id` | `personal-mantenimiento.controller.ts`, `personal-mantenimiento.service.ts`, `personal-mantenimiento.dto.ts` |
| 4 | GET `/laboratorios/disponibles` | `laboratorio.controller.ts`, `laboratorio.service.ts` (`getDisponiblesPorCapacidad`) |
| 5 | GET `/equipos/disponibilidad` | `equipo.controller.ts`, `equipo.service.ts` (`verificarDisponibilidadPorEdificio`) |
| 6 | GET `/equipos/historial/estadisticas/equipos` | `historial-equipo.controller.ts`, `historial-equipo.service.ts` (`getEstadisticasPorEquipo`) |
| 7 | GET `/pedidos/cantidad` | `pedido.controller.ts`, `pedido.service.ts` (`contarPorFechaYJornada`) |
| 8 | GET `/reservas/fecha/:fecha/detallada` | `reserva.controller.ts`, `reserva.service.ts` (`findByFechaDetallada`) |
| 9 | GET `/reactivos-sustancias` | `reactivo-sustancia.controller.ts`, `reactivo-sustancia.service.ts` (`findAll`) |

### Backend — Endpoints a eliminar SOLO del controller (conservar método en service)

| # | Endpoint | Controlador | Método a conservar |
|---|----------|-------------|-------------------|
| 10 | GET `/reservas/laboratorio/disponibilidad` | `reserva.controller.ts` L392–429 | `reservaService.verificarDisponibilidadLaboratorio()` |
| 11 | GET `/reactivos-sustancias/:id` | `reactivo-sustancia.controller.ts` L41–47 | `reactivoSustanciaService.findOne()` |
| 12 | GET `/usuarios/:id` | `usuario.controller.ts` L34–41 | `usuarioService.findOne()` |

### Frontend — Funciones a eliminar de `api.ts`

| # | Función | Línea |
|---|---------|-------|
| 13 | `apiDocentes.getById` | L10 |
| 14 | `apiTiposRecurso.getById` | L43 |
| 15 | `apiPersonalMantenimiento.getById` | L198 |
| 16 | `apiStock.getAll` | L204 |
| 17 | `apiPedidos.delete` | L123–124 |

---

## 5. Orden sugerido de ejecución

### Fase 1 — Frontend (`api.ts`)
Eliminar las 5 funciones no llamadas. No tiene impacto porque ningún componente las invoca.

### Fase 2 — Backend (endpoints + service methods orphaned)
1. Docentes (CRUD completo)
2. Tipos de Recurso (CRUD completo)
3. Personal Mantenimiento (CRUD completo)
4. `GET /laboratorios/disponibles`
5. `GET /equipos/disponibilidad`
6. `GET /equipos/historial/estadisticas/equipos`
7. `GET /pedidos/cantidad`
8. `GET /reservas/fecha/:fecha/detallada`
9. `GET /reactivos-sustancias` (findAll)

### Fase 3 — Backend (solo eliminar ruta del controller, conservar método)
10. `GET /reservas/laboratorio/disponibilidad`
11. `GET /reactivos-sustancias/:id`
12. `GET /usuarios/:id`

---

---

## 6. Análisis de Middlewares y Dependencias

Se verificaron los 10 controladores involucrados. **Ninguno** usa `@UseGuards()`, `@UseInterceptors()`, o `@UseFilters()` a nivel clase o método. Toda la seguridad es vía middlewares configurados por módulo.

### Resultado por controlador

| # | Controller | Endpoints a eliminar | ¿Middlewares compartidos? | ¿Riesgo? |
|---|-----------|----------------------|--------------------------|----------|
| 1 | `Docente` | POST, PUT, DELETE | `DocentesExistsMiddleware` sobre GET/PUT/DELETE `:id` (rutas independientes) | ✅ **Seguro** |
| 2 | `TipoRecurso` | POST, PUT, DELETE | `TiposRecursoExistsMiddleware` sobre GET/PUT/DELETE `:id` (rutas independientes) | ✅ **Seguro** |
| 3 | `PersonalMantenimiento` | POST, PUT, DELETE | `PersonalMantenimientoExistsMiddleware` sobre GET/PUT/DELETE `:id` (rutas independientes) | ✅ **Seguro** |
| 4 | `Laboratorio` | `GET /disponibles` | `LaboratoriosExistsMiddleware` sobre `laboratorios/:id` (no matchea `disponibles` — el middleware tiene guard `isNaN`) | ✅ **Seguro** |
| 5 | `Equipo` | `GET /disponibilidad` | `EquiposExistsMiddleware` **excluye explícitamente** la ruta `/disponibilidad` | ✅ **Seguro** |
| 6 | `HistorialEquipo` | `GET /historial/estadisticas/equipos` | Ningún middleware matchea una ruta de 3 segmentos de profundidad | ✅ **Seguro** |
| 7 | `Pedido` | `GET /cantidad` | ⚠️ `ValidatePedidoExistsMiddleware` matchea `pedidos/:id` (GET), y **`pedidos/cantidad` coincide con ese patrón** → el endpoint está **ROTO** (siempre responde 404) | ✅ **Seguro de eliminar (ya está caído)** |
| 8 | `Reserva` | `GET /fecha/:fecha/detallada`, `GET /laboratorio/disponibilidad` | **Sin middlewares** en `ReservaModule` | ✅ **Seguro** |
| 9 | `ReactivoSustancia` | `GET /`, `GET /:id` | `ReactivoSustanciaExistsMiddleware` sobre `:id` (GET/PUT/DELETE) — rutas independientes | ✅ **Seguro** |
| 10 | `Usuario` | `GET /:id` | **Sin middlewares** en `UsuarioModule`. Cada método llama manualmente a `verificarGestor()` inline | ✅ **Seguro** |

### Hallazgo importante: `GET /pedidos/cantidad` ya está roto

El middleware `ValidatePedidoExistsMiddleware` en `pedido.module.ts:96–102` se aplica a `pedidos/:id` (GET). La ruta `pedidos/cantidad` matchea ese patrón con `id = 'cantidad'`. El middleware ejecuta:

```ts
const exists = await this.pedidoRepository.findOneBy({ id: Number('cantidad') });
// Number('cantidad') → NaN → findOneBy devuelve null → throw NotFoundException
```

**Resultado:** `GET /pedidos/cantidad` siempre responde `404`. Para hacerlo funcional habría que excluirlo explícitamente:

```ts
.apply(ValidatePedidoExistsMiddleware)
.exclude({ path: 'pedidos/cantidad', method: RequestMethod.GET })
.forRoutes(...)
```

Como no se usa desde el frontend, eliminarlo directamente es lo correcto.

### Dependencias entre servicios

| Endpoint a eliminar | Método service | ¿Usado por otro service? | Acción |
|---------------------|---------------|------------------------|--------|
| POST/PUT/DELETE `/docentes` | `create/update/delete` | ❌ No | Eliminar todo |
| POST/PUT/DELETE `/tipos-recurso` | `create/update/delete` | ❌ No | Eliminar todo |
| POST/PUT/DELETE `/personal-mantenimiento` | `create/update/delete` | ❌ No | Eliminar todo |
| `GET /laboratorios/disponibles` | `getDisponiblesPorCapacidad` | ❌ No | Eliminar todo |
| `GET /equipos/disponibilidad` | `verificarDisponibilidadPorEdificio` | ❌ No. Pero `contarDisponibles()` sí es usado por `pedido.service.ts:1322` | Eliminar solo el endpoint + método `verificarDisponibilidadPorEdificio`. **Conservar `contarDisponibles()`** |
| `GET /equipos/historial/estadisticas/equipos` | `getEstadisticasPorEquipo` | ❌ No | Eliminar todo |
| `GET /pedidos/cantidad` | `contarPorFechaYJornada` | ❌ No | Eliminar todo |
| `GET /reservas/fecha/:fecha/detallada` | `findByFechaDetallada` | ❌ No | Eliminar todo |
| `GET /reservas/laboratorio/disponibilidad` | `verificarDisponibilidadLaboratorio` | ✅ **Sí** — usado por `pedido.service.ts:1140` | Eliminar solo el endpoint. **Conservar método** |
| `GET /reactivos-sustancias` | `findAll` | ❌ No | Eliminar todo |
| `GET /reactivos-sustancias/:id` | `findOne` | ✅ **Sí** — usado internamente por `update()` y `delete()` del mismo service | Eliminar solo el endpoint. **Conservar método** |
| `GET /usuarios/:id` | `findOne` | ✅ **Sí** — usado por `update()`, `updateStatus()`, y `jwt.strategy.ts` | Eliminar solo el endpoint. **Conservar método** |

---

## 7. Swagger — Decoradores a eliminar

Cada endpoint utiliza decoradores de `@nestjs/swagger` (`@ApiOperation`, `@ApiResponse`, `@ApiQuery`, `@ApiParam`, `@ApiBody`) que deben eliminarse junto con el método. También deben eliminarse los `import` correspondientes si quedan sin uso.

### 7.1. Docentes (`docente.controller.ts`)

| Decoradores a eliminar | Líneas |
|------------------------|--------|
| `@ApiOperation({ summary: 'Crear un nuevo docente' })` | 44 |
| `@ApiResponse({ status: 201, description: 'Docente creado' })` | 45 |
| `@ApiBody({ schema: { ... } })` | 46–53 |
| `@ApiOperation({ summary: 'Actualizar un docente' })` | 59 |
| `@ApiResponse({ status: 200, description: 'Docente actualizado' })` | 60 |
| `@ApiResponse({ status: 404, description: 'Docente no encontrado' })` | 61 |
| `@ApiBody({ schema: { ... } })` | 62–69 |
| `@ApiOperation({ summary: 'Eliminar un docente' })` | 76 |
| `@ApiResponse({ status: 204, description: 'Docente eliminado' })` | 77 |
| `@ApiResponse({ status: 404, description: 'Docente no encontrado' })` | 78 |

Si tras la limpieza `@ApiBody` y `@ApiResponse` quedan sin uso en el archivo, remover del import:
```ts
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
// → solo si es necesario mantener: import { ApiTags, ApiOperation } from '@nestjs/swagger';
```

---

### 7.2. Tipos de Recurso (`tipo-recurso.controller.ts`)

| Decoradores a eliminar | Líneas |
|------------------------|--------|
| `@ApiOperation({ summary: 'Crear un nuevo tipo de recurso' })` | 41 |
| `@ApiResponse({ status: 201, description: 'Tipo de recurso creado' })` | 42 |
| `@ApiBody({ schema: { ... } })` | 43–50 |
| `@ApiOperation({ summary: 'Actualizar un tipo de recurso' })` | 56 |
| `@ApiResponse({ status: 200, description: 'Tipo de recurso actualizado' })` | 57 |
| `@ApiResponse({ status: 404, description: 'Tipo de recurso no encontrado' })` | 58 |
| `@ApiBody({ schema: { ... } })` | 59–66 |
| `@ApiOperation({ summary: 'Eliminar un tipo de recurso' })` | 73 |
| `@ApiResponse({ status: 204, description: 'Tipo de recurso eliminado' })` | 74 |
| `@ApiResponse({ status: 404, description: 'Tipo de recurso no encontrado' })` | 75 |

---

### 7.3. Personal Mantenimiento (`personal-mantenimiento.controller.ts`)

| Decoradores a eliminar | Líneas |
|------------------------|--------|
| `@ApiOperation({ summary: 'Crear nuevo personal de mantenimiento' })` | 55 |
| `@ApiResponse({ status: 201, description: 'Personal de mantenimiento creado' })` | 56 |
| `@ApiBody({ schema: { ... } })` | 57–64 |
| `@ApiOperation({ summary: 'Actualizar personal de mantenimiento' })` | 70 |
| `@ApiResponse({ status: 200, description: 'Personal de mantenimiento actualizado' })` | 71–72 |
| `@ApiResponse({ status: 404, description: 'Personal de mantenimiento no encontrado' })` | 75–78 |
| `@ApiBody({ schema: { ... } })` | 79–86 |
| `@ApiOperation({ summary: 'Eliminar personal de mantenimiento' })` | 96 |
| `@ApiResponse({ status: 204, description: 'Personal de mantenimiento eliminado' })` | 97–98 |
| `@ApiResponse({ status: 404, description: 'Personal de mantenimiento no encontrado' })` | 101–104 |

---

### 7.4. Laboratorios (`laboratorio.controller.ts`)

| Decoradores a eliminar | Líneas |
|------------------------|--------|
| `@ApiOperation({ summary: 'Obtener laboratorios con capacidad suficiente...' })` | 58–61 |
| `@ApiQuery({ name: 'cantidadAlumnos', ... })` | 62–67 |
| `@ApiResponse({ status: 200, description: 'Lista de laboratorios disponibles', schema: { ... } })` | 68–82 |

---

### 7.5. Equipos (`equipo.controller.ts`)

| Decoradores a eliminar | Líneas |
|------------------------|--------|
| `@ApiOperation({ summary: 'Verificar disponibilidad de equipos por edificio' })` | 132 |
| `@ApiQuery({ name: 'laboratorioId', ... })` | 133–137 |
| `@ApiQuery({ name: 'recursoId', ... })` | 138 |
| `@ApiQuery({ name: 'cantidad', ... })` | 139–143 |
| `@ApiResponse({ status: 200, description: 'Disponibilidad del equipo', schema: { ... } })` | 144–155 |

---

### 7.6. Historial Equipo (`historial-equipo.controller.ts`)

| Decoradores a eliminar | Líneas |
|------------------------|--------|
| `@ApiOperation({ summary: 'Obtener cantidad de registros agrupados por equipo...' })` | 112–115 |
| `@ApiQuery({ name: 'tipo', required: false, enum: [...], description: ... })` | 116–121 |
| `@ApiResponse({ status: 200, description: 'Estadísticas por equipo' })` | 122 |

---

### 7.7. Pedidos (`pedido.controller.ts`)

| Decoradores a eliminar | Líneas |
|------------------------|--------|
| `@ApiOperation({ summary: 'Obtener cantidad de pedidos asignados...' })` | 121–124 |
| `@ApiQuery({ name: 'fecha', required: true, ... })` | 125–131 |
| `@ApiQuery({ name: 'jornada', required: true, ... })` | 132–138 |
| `@ApiQuery({ name: 'personalMantenimientoId', required: false, ... })` | 139–145 |
| `@ApiResponse({ status: 200, description: 'Cantidad de pedidos', schema: { ... } })` | 146–150 |

---

### 7.8. Reservas (`reserva.controller.ts`)

**`GET /fecha/:fecha/detallada`:**

| Decoradores a eliminar | Líneas |
|------------------------|--------|
| `@ApiOperation({ summary: 'Obtener reservas detalladas por fecha' })` | 55 |
| `@ApiParam({ name: 'fecha', ... })` | 56–60 |
| `@ApiResponse({ status: 200, description: 'Reservas detalladas obtenidas', schema: { ... } })` | 61–89 |
| `@ApiResponse({ status: 400, description: 'Formato de fecha inválido' })` | 90 |

**`GET /laboratorio/disponibilidad`:**

| Decoradores a eliminar | Líneas |
|------------------------|--------|
| `@ApiOperation({ summary: 'Verificar disponibilidad de laboratorio...' })` | 393–395 |
| `@ApiQuery({ name: 'laboratorioId', ... })` | 396–401 |
| `@ApiQuery({ name: 'fecha', ... })` | 402–406 |
| `@ApiQuery({ name: 'jornada', ... })` | 407–411 |
| `@ApiResponse({ status: 200, description: 'Disponibilidad del laboratorio', schema: { ... } })` | 412–416 |

---

### 7.9. Reactivo-Sustancia (`reactivo-sustancia.controller.ts`)

**`GET /` (findAll):**

| Decoradores a eliminar | Líneas |
|------------------------|--------|
| `@ApiOperation({ summary: 'Obtener todos los vínculos reactivo-sustancia' })` | 28 |
| `@ApiResponse({ status: 200, description: 'Lista de vínculos' })` | 29 |

**`GET /:id` (findOne):**

| Decoradores a eliminar | Líneas |
|------------------------|--------|
| `@ApiOperation({ summary: 'Obtener un vínculo por ID' })` | 42 |
| `@ApiResponse({ status: 200, description: 'Vínculo encontrado' })` | 43 |
| `@ApiResponse({ status: 404, description: 'Vínculo no encontrado' })` | 44 |

---

### 7.10. Usuarios (`usuario.controller.ts`)

| Decoradores a eliminar | Líneas |
|------------------------|--------|
| `@ApiOperation({ summary: 'Obtener un usuario por ID' })` | 35 |
| `@ApiResponse({ status: 200, description: 'Usuario encontrado' })` | 36 |
| `@ApiResponse({ status: 404, description: 'Usuario no encontrado' })` | 37 |

---

## 8. Total de líneas eliminables

| Ámbito | Endpoints | Archivos a modificar | Líneas aproximadas |
|--------|-----------|---------------------|--------------------|
| Backend | 9 endpoints completos + 3 rutas | ~15 archivos | ~250 líneas |
| Frontend | 5 funciones | 1 archivo (`api.ts`) | ~10 líneas |
| **Total** | **17 endpoints eliminados** | **~16 archivos** | **~260 líneas** |

---

## 9. Resultado de la ejecución

Todos los cambios fueron aplicados y verificados con `tsc --noEmit` (backend y frontend compilan sin errores nuevos).

### Cambios realizados

#### Frontend (`api.ts`)
- **Eliminadas**: `apiDocentes.getById`, `apiTiposRecurso.getById`, `apiPersonalMantenimiento.getById`, `apiStock.getAll`, `apiPedidos.delete`

#### Backend — Endpoints + Service Methods + DTOs eliminados
| Archivo | Cambio |
|---------|--------|
| `docente.controller.ts` | Eliminados POST, PUT, DELETE + Swagger decorators |
| `docente.service.ts` | Eliminados `create()`, `update()`, `delete()` |
| `docente.dto.ts` | **Archivo eliminado** |
| `docente.module.ts` | Middleware simplificado a solo GET `:id` |
| `tipo-recurso.controller.ts` | Eliminados POST, PUT, DELETE + Swagger decorators |
| `tipo-recurso.service.ts` | Eliminados `create()`, `update()`, `delete()` |
| `tipo-recurso.dto.ts` | **Archivo eliminado** |
| `tipo-recurso.module.ts` | Middleware simplificado a solo GET `:id` |
| `personal-mantenimiento.controller.ts` | Eliminados POST, PUT, DELETE + Swagger decorators |
| `personal-mantenimiento.service.ts` | Eliminados `create()`, `update()`, `delete()` |
| `personal-mantenimiento.dto.ts` | **Archivo eliminado** |
| `personal-mantenimiento.module.ts` | Middleware simplificado a solo GET `:id` |
| `laboratorio.controller.ts` | Eliminado GET `/disponibles` + imports `Query`, `ParseIntPipe`, `ApiQuery` |
| `laboratorio.service.ts` | Eliminado `getDisponiblesPorCapacidad()` |
| `equipo.controller.ts` | Eliminado GET `/disponibilidad` |
| `equipo.service.ts` | Eliminado `verificarDisponibilidadPorEdificio()` |
| `historial-equipo.controller.ts` | Eliminado GET `/historial/estadisticas/equipos` |
| `historial-equipo.service.ts` | Eliminado `getEstadisticasPorEquipo()` |
| `pedido.controller.ts` | Eliminado GET `/cantidad` |
| `pedido.service.ts` | Eliminado `contarPorFechaYJornada()` |
| `pedido.dto.ts` | Eliminada clase `CantidadPedidosQueryDto` |
| `reserva.controller.ts` | Eliminados GET `/fecha/:fecha/detallada` y GET `/laboratorio/disponibilidad` |
| `reserva.service.ts` | Eliminado `findByFechaDetallada()` (mantuvo `verificarDisponibilidadLaboratorio()`) |
| `reactivo-sustancia.controller.ts` | Eliminados GET `/` (findAll) y GET `/:id` (findOne) |
| `reactivo-sustancia.service.ts` | Eliminado `findAll()` (mantuvo `findOne()`) |
| `usuario.controller.ts` | Eliminado GET `/:id` |

### Notas
- El endpoint `GET /pedidos/cantidad` ya estaba roto por el middleware `ValidatePedidoExistsMiddleware` (respondía siempre 404). Su eliminación no tiene impacto.
- Los métodos `reservaService.verificarDisponibilidadLaboratorio()`, `reactivoSustanciaService.findOne()` y `usuarioService.findOne()` se conservaron porque tienen dependencias internas.
- Los errores de compilación en `reserva.service.spec.ts` y `stock.service.spec.ts` son **preexistentes** y no relacionados con estos cambios.

---

## 10. Segunda tanda: Funciones en `api.ts` definidas pero no usadas por hooks/componentes

Tras un análisis exhaustivo de todo el frontend (hooks, componentes, páginas), se identificaron **16 funciones adicionales** en `api.ts` que **ningún hook ni componente** utiliza. Solo son referenciadas en archivos de test (`test/services/api.test.ts` y/o tests de páginas).

### 10.1. Funciones con endpoint único (sin uso en app code)

| # | Función | Endpoint | Línea `api.ts` | Método service | ¿Usado internamente? | Acción |
|---|---------|----------|----------------|---------------|---------------------|--------|
| 1 | `apiEdificios.getById` | `GET /edificios/:id` | 63 | `EdificioService.findOne()` | ✅ **Sí** — usado internamente por `update()` (L44, L49) del mismo service | Eliminar solo api.ts + endpoint del controller. **Conservar método en service** |
| 2 | `apiLaboratorios.getById` | `GET /laboratorios/:id` | 79 | `LaboratorioService.findOne()` | ✅ **Sí** — usado internamente por `update()` (L57, L62) del mismo service | Eliminar solo api.ts + endpoint del controller. **Conservar método en service** |
| 3 | `apiPedidos.getRecursosStock` | `GET /pedidos/:id/recursos-stock` | 245–246 | `PedidoService.getRecursosConStock()` | ❌ No | Eliminar api.ts + controller + service |
| 4 | `apiPedidos.getPrevistaStock` | `GET /pedidos/:id/prevista-stock` | 248–249 | `PedidoService.getPrevistaStock()` | ❌ No | Eliminar api.ts + controller + service |
| 5 | `apiStock.getByTipo` | `GET /stock/tipo/:tipo` | 272–273 | `StockService.findByTipo()` | ❌ No | Eliminar api.ts + controller + service |
| 6 | `apiStock.getEstadisticasPorTipo` | `GET /stock/movimientos/estadisticas/tipos` | 286–289 | `StockService.getEstadisticasPorTipo()` | ❌ No | Eliminar api.ts + controller + service |
| 7 | `apiStock.getEstadisticasPorRecursoEdificio` | `GET /stock/movimientos/estadisticas/recursos-edificio` | 296–299 | `StockService.getEstadisticasPorRecursoEdificio()` | ❌ No | Eliminar api.ts + controller + service |
| 8 | `apiTareas.getById` | `GET /tareas/:id` | 344–345 | `TareaService.findOne()` | ❌ No | Eliminar api.ts + controller + service |
| 9 | `apiTareas.create` | `POST /tareas` | 347–348 | `TareaService.create()` | ❌ No | Eliminar api.ts + controller + service |
| 10 | `apiTareas.updateEstado` | `PATCH /tareas/:id/estado` | 356–357 | `TareaService.updateEstado()` | ❌ No | Eliminar api.ts + controller + service |
| 11 | `apiReservas.getByFecha` | `GET /reservas/fecha/:fecha` | 371–372 | `ReservaService.findByFecha()` | ❌ No | Eliminar api.ts + controller + service |
| 12 | `apiReservas.getAgenda` | `GET /reservas/agenda` | 383–384 | `ReservaService.getAgenda()` | ❌ No | Eliminar api.ts + controller + service |
| 13 | `apiReservas.create` | `POST /reservas/crear` | 386–387 | `ReservaService.create()` | ❌ No | Eliminar api.ts + controller + service |
| 14 | `apiReservas.deleteByPedido` | `DELETE /reservas/pedido/:pedidoId` | 389–390 | `ReservaService.deleteByPedido()` | ✅ **Sí** — usado por `pedido.service.ts:515` | Eliminar solo api.ts + endpoint del controller. **Conservar método en service** |

### 10.2. Funciones redundantes (wrappers para endpoints ya usados)

| # | Función | Endpoint | Línea `api.ts` | ¿Por qué es redundante? | Acción |
|---|---------|----------|----------------|------------------------|--------|
| 15 | `apiEquipos.getAll` | `GET /equipos` | 114 | `apiEquipos.getAllPaginated()` usa el mismo endpoint y SÍ es usado por hooks | Eliminar solo de `api.ts` |
| 16 | `apiEquipos.updateEstado` | `PUT /equipos/:id` | 122–123 | `apiEquipos.update()` usa el mismo endpoint y SÍ es usado por hooks | Eliminar solo de `api.ts` |

### 10.3. Análisis de Middlewares y Dependencias (segunda tanda)

Se verificaron los 6 controladores adicionales involucrados.

| # | Controller | Endpoints | ¿Middlewares compartidos? | ¿Riesgo? |
|---|-----------|-----------|--------------------------|----------|
| 1 | `Edificio` | `GET /:id` | `EdificiosExistsMiddleware` sobre `edificios/:id` (GET, PUT, DELETE) — al eliminar solo el endpoint GET el middleware sigue activo para PUT/DELETE | ✅ **Seguro** — solo se elimina la ruta, no el middleware |
| 2 | `Laboratorio` | `GET /:id` | `LaboratoriosExistsMiddleware` sobre `laboratorios/:id` (GET, PUT, DELETE) — igual que edificio | ✅ **Seguro** — solo se elimina la ruta, no el middleware |
| 3 | `Pedido` | `GET /:id/recursos-stock`, `GET /:id/prevista-stock` | `ValidatePedidoExistsMiddleware` se aplica a todas las rutas `pedidos/:id*` | ✅ **Seguro** — los endpoints existen de forma independiente |
| 4 | `Stock` | `GET /tipo/:tipo`, `GET /movimientos/estadisticas/tipos`, `GET /movimientos/estadisticas/recursos-edificio` | **Sin middlewares** en `StockModule` | ✅ **Seguro** |
| 5 | `Tarea` | `GET /:id`, `POST /`, `PATCH /:id/estado` | **Sin middlewares** en `TareaModule` | ✅ **Seguro** |
| 6 | `Reserva` | `GET /fecha/:fecha`, `GET /agenda`, `POST /crear`, `DELETE /pedido/:pedidoId` | **Sin middlewares** en `ReservaModule` | ✅ **Seguro** |

### 10.4. Dependencias entre servicios (segunda tanda)

| Endpoint a eliminar | Método service | ¿Usado por otro service? | Acción |
|---------------------|---------------|------------------------|--------|
| `GET /edificios/:id` | `EdificioService.findOne()` | ❌ No de otros services, pero ⚠️ **usado internamente** por `update()` (L44, L49) del mismo service | Eliminar solo endpoint. **Conservar método** |
| `GET /laboratorios/:id` | `LaboratorioService.findOne()` | ❌ No de otros services, pero ⚠️ **usado internamente** por `update()` (L57, L62) del mismo service | Eliminar solo endpoint. **Conservar método** |
| `GET /pedidos/:id/recursos-stock` | `PedidoService.getRecursosConStock()` | ❌ No | Eliminar todo |
| `GET /pedidos/:id/prevista-stock` | `PedidoService.getPrevistaStock()` | ❌ No | Eliminar todo |
| `GET /stock/tipo/:tipo` | `StockService.findByTipo()` | ❌ No | Eliminar todo |
| `GET /stock/movimientos/estadisticas/tipos` | `StockService.getEstadisticasPorTipo()` | ❌ No | Eliminar todo |
| `GET /stock/movimientos/estadisticas/recursos-edificio` | `StockService.getEstadisticasPorRecursoEdificio()` | ❌ No | Eliminar todo |
| `GET /tareas/:id` | `TareaService.findOne()` | ❌ No | Eliminar todo |
| `POST /tareas` | `TareaService.create()` | ❌ No (⚠️ `PedidoService` usa `tareaService.createFromPedido()`, que es otro método) | Eliminar todo |
| `PATCH /tareas/:id/estado` | `TareaService.updateEstado()` | ❌ No | Eliminar todo |
| `GET /reservas/fecha/:fecha` | `ReservaService.findByFecha()` | ❌ No | Eliminar todo |
| `GET /reservas/agenda` | `ReservaService.getAgenda()` | ❌ No | Eliminar todo |
| `POST /reservas/crear` | `ReservaService.create()` | ❌ No (⚠️ `PedidoService` usa `reservaService.createFromPedido()`, que es otro método) | Eliminar todo |
| `DELETE /reservas/pedido/:pedidoId` | `ReservaService.deleteByPedido()` | ✅ **Sí** — usado por `pedido.service.ts:515` | Eliminar solo endpoint. **Conservar método** |

### 10.5. Resumen de acciones (segunda tanda)

#### Frontend — Funciones a eliminar de `api.ts`

| # | Función | Línea |
|---|---------|-------|
| 1 | `apiEdificios.getById` | 63 |
| 2 | `apiLaboratorios.getById` | 79 |
| 3 | `apiEquipos.getAll` | 114 |
| 4 | `apiEquipos.updateEstado` | 122–123 |
| 5 | `apiPedidos.getRecursosStock` | 245–246 |
| 6 | `apiPedidos.getPrevistaStock` | 248–249 |
| 7 | `apiStock.getByTipo` | 272–273 |
| 8 | `apiStock.getEstadisticasPorTipo` | 286–289 |
| 9 | `apiStock.getEstadisticasPorRecursoEdificio` | 296–299 |
| 10 | `apiTareas.getById` | 344–345 |
| 11 | `apiTareas.create` | 347–348 |
| 12 | `apiTareas.updateEstado` | 356–357 |
| 13 | `apiReservas.getByFecha` | 371–372 |
| 14 | `apiReservas.getAgenda` | 383–384 |
| 15 | `apiReservas.create` | 386–387 |
| 16 | `apiReservas.deleteByPedido` | 389–390 |

#### Frontend — Tipos huérfanos a remover de imports/re-exports de `api.ts`

⚠️ `tsconfig.app.json` y `tsconfig.node.json` tienen `noUnusedLocals: true`. Al eliminar las funciones, los siguientes tipos quedarán sin uso y deben removerse de la import (L3) y re-export (L4) de `api.ts`:

| Tipo | Línea en import | Línea en re-export | ¿Solo se usaba en función eliminada? |
|------|----------------|-------------------|--------------------------------------|
| `EstadisticasMovimientoStockPorTipo` | L3 | L4 | ✅ Solo en `apiStock.getEstadisticasPorTipo` |
| `EstadisticasMovimientoStockPorRecursoEdificio` | L3 | L4 | ✅ Solo en `apiStock.getEstadisticasPorRecursoEdificio` |
| `AgendaResponse` | L3 | ❌ No re-exportado | ✅ Solo en `apiReservas.getAgenda` |
| `CreateReservaPayload` | L3 | ❌ No re-exportado | ✅ Solo en `apiReservas.create` |
| `CreateTareaPayload` | L3 | ❌ No re-exportado | ✅ Solo en `apiTareas.create` |

**Total:** 5 tipos a limpiar de la import y 2 de la re-export.

#### Backend — DTOs huérfanos a eliminar

Al eliminar los métodos del controller y service, los siguientes DTOs quedan sin uso y deben eliminarse de sus respectivos archivos:

| DTO | Archivo | Líneas | ¿Usado por otro endpoint/servicio? |
|-----|---------|--------|-----------------------------------|
| `CreateTareaDto` | `modules/tarea/dto/tarea.dto.ts` | 20–48 | ❌ Solo usado por `POST /tareas` |
| `UpdateEstadoTareaDto` | `modules/tarea/dto/tarea.dto.ts` | 119–128 | ❌ Solo usado por `PATCH /tareas/:id/estado` |
| `CreateReservaDto` | `modules/reserva/dto/reserva.dto.ts` | 4–16 | ❌ Solo usado por `POST /reservas/crear` |
| `CreateReservaResponseDto` | `modules/reserva/dto/reserva.dto.ts` | 157–170 | ❌ Solo usado por `POST /reservas/crear` |
| `AgendaResponseDto` | `modules/reserva/dto/reserva.dto.ts` | 194–204 | ❌ Solo usado por `ReservaService.getAgenda()` |
| `AgendaItemDto` | `modules/reserva/dto/reserva.dto.ts` | 180–192 | ❌ Solo usado dentro de `AgendaResponseDto` |

**Nota:** `DeleteReservaResponseDto`, `OcupacionFechaDto`, `ReservaResponseDto`, `QueryReservaRangoDto` y `ReservaPorPedidoResponseDto` NO se eliminan porque son usados por métodos que se conservan en el service/controller.

#### Frontend — Tests a eliminar en `test/services/api.test.ts`

Cada función eliminada tiene un test correspondiente en el archivo de tests. Al eliminar las 16 funciones, los siguientes tests quedan huérfanos y deben eliminarse:

| # | Describe block | Test (`it()`) | Líneas |
|---|---------------|---------------|--------|
| 1 | `describe("apiEdificios")` | `"getById llama GET /edificios/:id"` | 80–84 |
| 2 | `describe("apiLaboratorios")` | `"getById llama GET /laboratorios/:id"` | 119–123 |
| 3 | `describe("apiEquipos")` | `"getAll llama GET /equipos via fetchAllPaginated"` | 200–205 |
| 4 | `describe("apiEquipos")` | `"updateEstado llama PUT /equipos/:id"` | 231–235 |
| 5 | `describe("apiPedidos")` | `"getRecursosStock llama GET"` | 387–391 |
| 6 | `describe("apiPedidos")` | `"getPrevistaStock llama GET"` | 427–431 |
| 7 | `describe("apiStock")` | `"getByTipo llama GET /stock/tipo/:tipo"` | 480–484 |
| 8 | `describe("apiStock")` | `"getEstadisticasPorTipo llama GET"` | 512–516 |
| 9 | `describe("apiStock")` | `"getEstadisticasPorRecursoEdificio llama GET"` | 524–528 |
| 10 | `describe("apiTareas")` | `"getById llama GET /tareas/:id"` | 603–607 |
| 11 | `describe("apiTareas")` | `"create llama POST /tareas"` | 579–583 |
| 12 | `describe("apiTareas")` | `"updateEstado llama PATCH /tareas/:id/estado"` | 622–626 |
| 13 | `describe("apiReservas")` | `"getByFecha llama GET /reservas/fecha/:fecha"` | 651–655 |
| 14 | `describe("apiReservas")` | `"getAgenda llama GET /reservas/agenda"` | 683–687 |
| 15 | `describe("apiReservas")` | `"create llama POST /reservas/crear"` | 657–661 |
| 16 | `describe("apiReservas")` | `"deleteByPedido llama DELETE /reservas/pedido/:pedidoId"` | 689–693 |

**Total:** 16 tests a eliminar (~48 líneas).

#### Backend — Endpoints a eliminar completos (controller + service)

| # | Endpoint | Controller |
|---|----------|------------|
| 1 | `GET /pedidos/:id/recursos-stock` | `pedido.controller.ts` |
| 2 | `GET /pedidos/:id/prevista-stock` | `pedido.controller.ts` |
| 3 | `GET /stock/tipo/:tipo` | `stock.controller.ts` |
| 4 | `GET /stock/movimientos/estadisticas/tipos` | `stock.controller.ts` |
| 5 | `GET /stock/movimientos/estadisticas/recursos-edificio` | `stock.controller.ts` |
| 6 | `GET /tareas/:id` | `tarea.controller.ts` |
| 7 | `POST /tareas` | `tarea.controller.ts` |
| 8 | `PATCH /tareas/:id/estado` | `tarea.controller.ts` |
| 9 | `GET /reservas/fecha/:fecha` | `reserva.controller.ts` |
| 10 | `GET /reservas/agenda` | `reserva.controller.ts` |
| 11 | `POST /reservas/crear` | `reserva.controller.ts` |

#### Backend — Endpoints a eliminar SOLO del controller (conservar método en service)

| # | Endpoint | Controlador | Método a conservar |
|---|----------|-------------|-------------------|
| 12 | `GET /edificios/:id` | `edificio.controller.ts` | `edificioService.findOne()` ⚠️ usado por `update()` |
| 13 | `GET /laboratorios/:id` | `laboratorio.controller.ts` | `laboratorioService.findOne()` ⚠️ usado por `update()` |
| 14 | `DELETE /reservas/pedido/:pedidoId` | `reserva.controller.ts` | `reservaService.deleteByPedido()` ⚠️ usado por `pedido.service.ts` |

### 10.6. Orden sugerido de ejecución (segunda tanda)

#### Fase 1 — Frontend
1. `api.ts` — Eliminar las 16 funciones + 5 tipos huérfanos de import/re-export.
2. `test/services/api.test.ts` — Eliminar los 16 tests correspondientes.

#### Fase 2 — Backend (endpoints + service methods + DTOs)
1. `GET /pedidos/:id/recursos-stock` — eliminar + `PedidoService.getRecursosConStock()`
2. `GET /pedidos/:id/prevista-stock` — eliminar + `PedidoService.getPrevistaStock()`
3. `GET /stock/tipo/:tipo` — eliminar + `StockService.findByTipo()`
4. `GET /stock/movimientos/estadisticas/tipos` — eliminar + `StockService.getEstadisticasPorTipo()`
5. `GET /stock/movimientos/estadisticas/recursos-edificio` — eliminar + `StockService.getEstadisticasPorRecursoEdificio()`
6. `GET /tareas/:id` — eliminar + `TareaService.findOne()` + DTO (ninguno)
7. `POST /tareas` — eliminar + `TareaService.create()` + DTO `CreateTareaDto`
8. `PATCH /tareas/:id/estado` — eliminar + `TareaService.updateEstado()` + DTO `UpdateEstadoTareaDto`
9. `GET /reservas/fecha/:fecha` — eliminar + `ReservaService.findByFecha()`
10. `GET /reservas/agenda` — eliminar + `ReservaService.getAgenda()` + DTOs `AgendaResponseDto`, `AgendaItemDto`
11. `POST /reservas/crear` — eliminar + `ReservaService.create()` + DTOs `CreateReservaDto`, `CreateReservaResponseDto`

#### Fase 3 — Backend (solo eliminar ruta del controller, conservar método en service)
12. `GET /edificios/:id` — conservar `EdificioService.findOne()` (usado por `update()`)
13. `GET /laboratorios/:id` — conservar `LaboratorioService.findOne()` (usado por `update()`)
14. `DELETE /reservas/pedido/:pedidoId` — conservar `ReservaService.deleteByPedido()` (usado por `pedido.service.ts`)

### 10.7. Total de líneas eliminables (segunda tanda)

| Ámbito | Endpoints | Archivos a modificar | Líneas aproximadas |
|--------|-----------|---------------------|--------------------|
| Frontend | 16 funciones + 5 tipos huérfanos + 16 tests | 2 archivos (`api.ts`, `api.test.ts`) | ~68 líneas |
| Backend | 11 endpoints completos + 3 rutas (controller only) + 6 DTOs huérfanos | ~12 archivos | ~150 líneas |
| **Total** | **30 elementos** | **~14 archivos** | **~218 líneas** |

### 10.8. Swagger — Decoradores a eliminar (segunda tanda)

#### Edificios (`edificio.controller.ts`) — SOLO ruta (conservar método en service)

| Decoradores a eliminar | Líneas |
|------------------------|--------|
| `@ApiOperation({ summary: 'Obtener un edificio por ID' })` | — |
| `@ApiResponse({ status: 200, description: 'Edificio encontrado' })` | — |
| `@ApiResponse({ status: 404, description: 'Edificio no encontrado' })` | — |
| `@ApiParam({ name: 'id', description: 'ID del edificio', type: Number })` | — |
| Toda la sección `@Get(':id')` + método `findOne()` | L66–81 |

#### Laboratorios (`laboratorio.controller.ts`) — SOLO ruta (conservar método en service)

| Decoradores a eliminar | Líneas |
|------------------------|--------|
| `@ApiOperation({ summary: 'Obtener un laboratorio por ID' })` | — |
| `@ApiResponse({ status: 200, description: 'Laboratorio encontrado' })` | — |
| `@ApiResponse({ status: 404, description: 'Laboratorio no encontrado' })` | — |
| `@ApiParam({ name: 'id', description: 'ID del laboratorio', type: Number })` | — |
| Toda la sección `@Get(':id')` + método `findOne()` | L72–87 |

#### Pedidos (`pedido.controller.ts`)

| Decoradores a eliminar | Líneas |
|------------------------|--------|
| `@ApiOperation({ summary: ... })` y `@ApiResponse(...)` para `GET /:id/recursos-stock` | — |
| `@ApiOperation({ summary: ... })` y `@ApiResponse(...)` para `GET /:id/prevista-stock` | — |

#### Stock (`stock.controller.ts`)

| Decoradores a eliminar | Líneas |
|------------------------|--------|
| Decoradores de `GET /tipo/:tipo` | — |
| Decoradores de `GET /movimientos/estadisticas/tipos` | — |
| Decoradores de `GET /movimientos/estadisticas/recursos-edificio` | — |

#### Tareas (`tarea.controller.ts`)

| Decoradores a eliminar | Líneas |
|------------------------|--------|
| Decoradores de `GET /:id` | — |
| Decoradores de `POST /` | — |
| Decoradores de `PATCH /:id/estado` | — |

#### Reservas (`reserva.controller.ts`)

| Decoradores a eliminar | Líneas |
|------------------------|--------|
| Decoradores de `GET /fecha/:fecha` | — |
| Decoradores de `GET /agenda` | — |
| Decoradores de `POST /crear` | — |
| Decoradores de `DELETE /pedido/:pedidoId` | — |

---

## 11. Ajuste post-eliminación: Swagger en `main.ts`

Al eliminar endpoints del controller, el documento Swagger generado por `SwaggerModule.createDocument()` ya no incluye esas rutas o métodos HTTP. Sin embargo, `main.ts` tenía asignaciones directas como:

```ts
p['/edificios/{id}']['get']['responses']['200'] = { ... };
```

### Problema
- `/edificios/{id}` y `/laboratorios/{id}` siguen existiendo en el documento Swagger porque conservan métodos PUT/DELETE, pero al eliminar el `@Get(':id')` del controller, ya **no tienen método GET**.
- `p['/edificios/{id}']['get']` es `undefined` → `TypeError: Cannot read properties of undefined (reading 'responses')`.
- Lo mismo para laboratorios.

### Solución aplicada (`main.ts`)
Cambiar el guard de `if (p['/edificios/{id}'])` a `if (p['/edificios/{id}']?.['get'])` para verificar que el método GET exista antes de asignar la respuesta de ejemplo:

```ts
if (p['/edificios/{id}']?.['get']) {
  p['/edificios/{id}']['get']['responses']['200'] = { ... };
}
```

Lo mismo para `/laboratorios/{id}`.

### Archivos involucrados
| Archivo | Cambio |
|---------|--------|
| `main.ts` | Guard con `?.['get']` para `/edificios/{id}` y `/laboratorios/{id}` |

### Estado: ✅ Aplicado
