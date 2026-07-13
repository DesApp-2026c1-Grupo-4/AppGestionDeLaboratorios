# Correcciones Swagger — Seguimiento

## Leyenda

| Símbolo | Significado |
|---------|-------------|
| ❌ | Falta — debe agregarse |
| ✅ | Presente |
| ⚠️ | Incompleto / mejorable |
| ➖ | No aplica |

---

## Contexto Global

Antes de evaluar cada módulo, hay que considerar los siguientes elementos **globales** que afectan a **todos los endpoints**:

### 1. Global ValidationPipe (`main.ts`)
```typescript
app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
```
- **HTTP Status:** **400 Bad Request**
- **Cuándo se dispara:** Cuando el body de la request no cumple con las validaciones del DTO (campos requeridos, tipos inválidos, valores de enum inválidos, etc.)
- **Documentación:** Ningún endpoint documenta esto explícitamente (no es necesario porque es global, pero Swagger lo captura automáticamente si los DTOs tienen `@ApiProperty`).

### 2. Global JWT Auth Guard (`auth.module.ts`, `jwt-auth.guard.ts`)
```typescript
// APP_GUARD con JwtAuthGuard
```
- **HTTP Status:** **401 Unauthorized**
- **Cuándo se dispara:** Token JWT faltante, expirado, malformado, o usuario no encontrado / inactivo en BD
- **Excepciones:** Rutas marcadas con `@Public()` (solo las de Auth)
- **Documentación:** Ningún endpoint (excepto los `@Public()`) debería tener `@ApiResponse` 401 porque el guard es global. Sin embargo, Swagger lo agregará si se configura el `bearerAuth` en Swagger.

### 3. Excepciones nativas `Error` (500 Internal Server Error)
- **Módulo `reserva.service.ts`:** 6 lugares donde se lanza `throw new Error(...)` en lugar de `NotFoundException`/`BadRequestException`
- **Esto es un bug:** Deberían ser `BadRequestException` o `NotFoundException`. Actualmente devuelven **500 Internal Server Error**.

---

## ⚠️ ESTADO REAL DEL BACKEND — Autenticación

**IMPORTANTE:** El backend **SOLO** tiene autenticación JWT (JwtAuthGuard global).

- **JWT Auth** → 401 si token inválido/expirado/ausente
- **Roles** → **NO se validan en el backend** (excepto `/usuarios` que tiene check manual en controlador)
- **Frontend** → `ProtectedRoute` hace el check de roles, pero **el backend no lo valida**

---

## Formato de cada módulo

Para cada módulo se detalla:

- **Decoradores Swagger presentes/faltantes** en el controlador
- **Middlewares que afectan** al módulo (con posibles status codes adicionales)
- **Endpoint por endpoint:**
  - `@ApiOperation`
  - `@ApiBody`
  - `@ApiResponse` documentados
  - `@ApiParam` / `@ApiQuery`
  - **Respuestas posibles reales** (considerando middlewares + servicio + pipes + guards)

---

## 1. Auth (`/auth`) ✅ Corregido

**Tag:** `Auth`
**Estado general:** ✅ Corregido

### Controlador: `auth.controller.ts`
**Importa decoradores:** `ApiTags`, `ApiOperation`, `ApiBody`, `ApiResponse`

### Middlewares que afectan:
- Ninguno (es `@Public()`, bypass del JWT guard)

### POST `/auth/login`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | `summary: 'Iniciar sesión'` |
| `@ApiBody` | ✅ | `type: LoginDto` |
| `@ApiResponse` 200 | ✅ | Token + user data |
| `@ApiResponse` 401 | ✅ | Credenciales inválidas |
| `@ApiParam` | ➖ | |
| `@ApiQuery` | ➖ | |
| Schema `LoginDto` | ✅ | `email`, `password` con `@ApiProperty` |

**Respuestas posibles reales:** 200 (éxito), 400 (ValidationPipe), 401 (credenciales inválidas)



### POST `/auth/forgot-password`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiBody` | ✅ | `type: ForgotPasswordDto` |
| `@ApiResponse` 200 | ✅ | Mensaje genérico por seguridad |
| `@ApiResponse` 404 | ✅ | No documentado porque siempre devuelve 200 (seguridad) |
| `@ApiParam` | ➖ | |
| `@ApiQuery` | ➖ | |
| Schema | ✅ | `email` con `@ApiProperty` |

**Respuestas posibles reales:** 200 (éxito, siempre), 400 (ValidationPipe)



### POST `/auth/reset-password`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiBody` | ✅ | `type: ResetPasswordDto` |
| `@ApiResponse` 200 | ✅ | Contraseña actualizada |
| `@ApiResponse` 400 | ✅ | Validación password (min 6) |
| `@ApiResponse` 404 | ✅ | Usuario no encontrado |
| `@ApiParam` | ➖ | |
| `@ApiQuery` | ➖ | |
| Schema | ✅ | `email`, `newPassword` con `@ApiProperty` |

**Respuestas posibles reales:** 200 (éxito), 400 (ValidationPipe), 404 (email no encontrado)



---

## 2. Usuarios (`/usuarios`) ✅ Corregido

**Tag:** `Usuarios`
**Estado general:** ✅ Corregido

### Controlador: `usuario.controller.ts`
**Importa decoradores:** `ApiTags`, `ApiOperation`, `ApiResponse`, `ApiBody`, `ApiParam`

### Middlewares que afectan:
- Ninguno directo

### GET `/usuarios`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | `type: [Usuario]` |
| `@ApiParam` | ➖ | |

**Respuestas posibles reales:** 200 (éxito), 401 (JWT guard)



### POST `/usuarios`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiBody` | ✅ | `type: CreateUsuarioDto` |
| `@ApiResponse` 201 | ✅ | `type: Usuario` |
| `@ApiResponse` 400 | ✅ | Validación |
| `@ApiResponse` 409 | ✅ | Email duplicado |

**Respuestas posibles reales:** 201 (creado), 400 (ValidationPipe), 401 (JWT guard), 409 (email duplicado)



### PUT `/usuarios/:id`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiBody` | ✅ | `type: UpdateUsuarioDto` |
| `@ApiResponse` 200 | ✅ | `type: Usuario` |
| `@ApiResponse` 400 | ✅ | |
| `@ApiResponse` 404 | ✅ | |
| `@ApiResponse` 409 | ✅ | Email duplicado |
| `@ApiParam` | ✅ | |

**Respuestas posibles reales:** 200 (actualizado), 400 (ValidationPipe), 401 (JWT guard), 404 (usuario no encontrado), 409 (email duplicado)



### PATCH `/usuarios/:id/status`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiBody` | ✅ | Schema inline `{ activo: boolean }` |
| `@ApiResponse` 200 | ✅ | `type: Usuario` |
| `@ApiResponse` 400 | ✅ | |
| `@ApiResponse` 404 | ✅ | |
| `@ApiParam` | ✅ | |

**Respuestas posibles reales:** 200 (actualizado), 400 (ValidationPipe), 401 (JWT guard), 404 (usuario no encontrado)



---

## 3. Docentes (`/docentes`) ✅ Corregido

**Tag:** `Docentes`
**Estado general:** ✅ Corregido

### Controlador: `docente.controller.ts`
**Importa decoradores:** `ApiTags`, `ApiOperation`, `ApiResponse`, `ApiParam`

### Middlewares que afectan:
- **DocentesExistsMiddleware** sobre `GET /docentes/:id` → 404

### GET `/docentes`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | `type: [Docente], isArray: true` |

**Respuestas posibles reales:** 200 (éxito), 401 (JWT guard)



### GET `/docentes/:id`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | `type: Docente` |
| `@ApiResponse` 404 | ✅ | |
| `@ApiParam` | ✅ | |

**Respuestas posibles reales:** 200 (éxito), 401 (JWT guard), 404 (docente no encontrado)



---

## 4. Edificios (`/edificios`) ✅ Corregido

**Tag:** `Edificios`
**Estado general:** ✅ Corregido

### Controlador: `edificio.controller.ts`
**Importa decoradores:** `ApiTags`, `ApiOperation`, `ApiResponse`, `ApiBody`, `ApiQuery`, `ApiParam`

### Middlewares que afectan:
- **EdificiosExistsMiddleware** sobre `GET/PUT/DELETE /edificios/:id` → 404

### GET `/edificios`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | Schema con example |
| `@ApiQuery` | ✅ | |

**Respuestas posibles reales:** 200 (éxito), 401 (JWT guard)



### GET `/edificios/:id`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | `type: Edificio` |
| `@ApiResponse` 404 | ✅ | |
| `@ApiParam` | ✅ | |

**Respuestas posibles reales:** 200 (éxito), 401 (JWT guard), 404 (edificio no encontrado)



### POST `/edificios`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiBody` | ✅ | Schema con example |
| `@ApiResponse` 201 | ✅ | `type: Edificio` |
| `@ApiResponse` 400 | ✅ | Validación |

**Respuestas posibles reales:** 201 (creado), 400 (ValidationPipe), 401 (JWT guard)



### PUT `/edificios/:id`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiBody` | ✅ | |
| `@ApiResponse` 200 | ✅ | `type: Edificio` |
| `@ApiResponse` 400 | ✅ | |
| `@ApiResponse` 404 | ✅ | |
| `@ApiParam` | ✅ | |

**Respuestas posibles reales:** 200 (actualizado), 400 (ValidationPipe), 401 (JWT guard), 404 (edificio no encontrado)



### DELETE `/edificios/:id`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 204 | ✅ | |
| `@ApiResponse` 404 | ✅ | |
| `@ApiParam` | ✅ | |

**Respuestas posibles reales:** 204 (eliminado), 401 (JWT guard), 404 (edificio no encontrado)



---

## 5. Laboratorios (`/laboratorios`) ✅ Corregido

**Tag:** `Laboratorios`
**Estado general:** ✅ Corregido

### Controlador: `laboratorio.controller.ts`
**Importa decoradores:** `ApiTags`, `ApiOperation`, `ApiResponse`, `ApiBody`, `ApiQuery`, `ApiParam`

### Middlewares que afectan:
- **LaboratoriosExistsMiddleware** sobre `GET/PUT/DELETE /laboratorios/:id` → 404
- **LaboratorioEdificioIdMiddleware** sobre `POST /laboratorios` y `PUT /laboratorios/:id` → 404 (edificioId FK no encontrado)

### GET `/laboratorios`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | Schema con example |
| `@ApiQuery` | ✅ | |

**Respuestas posibles reales:** 200 (éxito), 401 (JWT guard)



### GET `/laboratorios/:id`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | Schema con example |
| `@ApiResponse` 404 | ✅ | |
| `@ApiParam` | ✅ | |

**Respuestas posibles reales:** 200 (éxito), 401 (JWT guard), 404 (laboratorio no encontrado)



### POST `/laboratorios`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiBody` | ✅ | |
| `@ApiResponse` 201 | ✅ | Schema con example |
| `@ApiResponse` 400 | ✅ | Validación |
| `@ApiResponse` 404 | ✅ | Edificio FK no encontrado |

**Respuestas posibles reales:** 201 (creado), 400 (ValidationPipe), 401 (JWT guard), 404 (edificio FK no encontrado)



### PUT `/laboratorios/:id`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiBody` | ✅ | |
| `@ApiResponse` 200 | ✅ | Schema con example |
| `@ApiResponse` 404 | ✅ | |
| `@ApiParam` | ✅ | |

**Respuestas posibles reales:** 200 (actualizado), 400 (ValidationPipe), 401 (JWT guard), 404 (laboratorio o edificio FK no encontrado)



### DELETE `/laboratorios/:id`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 204 | ✅ | |
| `@ApiResponse` 404 | ✅ | |
| `@ApiParam` | ✅ | |

**Respuestas posibles reales:** 204 (eliminado), 401 (JWT guard), 404 (laboratorio no encontrado)



---

## 6. Tipos de Recurso (`/tipos-recurso`) ✅ Corregido

**Tag:** `Tipos de Recurso`
**Estado general:** ✅ Corregido

### Controlador: `tipo-recurso.controller.ts`
**Importa decoradores:** `ApiTags`, `ApiOperation`, `ApiResponse`, `ApiParam`

### Middlewares que afectan:
- **TiposRecursoExistsMiddleware** sobre `GET /tipos-recurso/:id` → 404

### GET `/tipos-recurso`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | `type: [TipoRecurso]` |

**Respuestas posibles reales:** 200 (éxito), 401 (JWT guard)



### GET `/tipos-recurso/:id`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | `type: TipoRecurso` |
| `@ApiResponse` 404 | ✅ | |
| `@ApiParam` | ✅ | |

**Respuestas posibles reales:** 200 (éxito), 401 (JWT guard), 404 (tipo de recurso no encontrado)



---

## 7. Recursos (`/recursos`) ✅ Corregido

**Tag:** `Recursos`
**Estado general:** ✅ Corregido

### Controlador: `recurso.controller.ts`
**Importa decoradores:** `ApiTags`, `ApiOperation`, `ApiResponse`, `ApiBody`, `ApiQuery`, `ApiParam`

### Middlewares que afectan:
- **RecursosExistsMiddleware** sobre `GET/PUT/DELETE /recursos/:id` → 404
- **RecursoTipoIdMiddleware** sobre `POST /recursos` y `PUT /recursos/:id` → 404 (tipoId FK no encontrado)

### GET `/recursos`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | Schema con example |
| `@ApiQuery` | ✅ | |

**Respuestas posibles reales:** 200 (éxito), 401 (JWT guard)



### GET `/recursos/agrupados`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | Schema con example |

**Respuestas posibles reales:** 200 (éxito), 401 (JWT guard)



### GET `/recursos/:id`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | Schema con example |
| `@ApiResponse` 404 | ✅ | |
| `@ApiParam` | ✅ | |

**Respuestas posibles reales:** 200 (éxito), 401 (JWT guard), 404 (recurso no encontrado)



### POST `/recursos`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiBody` | ✅ | |
| `@ApiResponse` 201 | ✅ | |
| `@ApiResponse` 400 | ✅ | Validación |
| `@ApiResponse` 404 | ✅ | Tipo FK no encontrado (middleware) |
| `@ApiResponse` 409 | ✅ | Nombre duplicado (servicio) |

**Respuestas posibles reales:** 201 (creado), 400 (ValidationPipe), 401 (JWT guard), 404 (tipo FK no encontrado), 409 (nombre duplicado)



### PUT `/recursos/:id`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiBody` | ✅ | |
| `@ApiResponse` 200 | ✅ | |
| `@ApiResponse` 400 | ✅ | Validación + requierePreparacion sin sustancias |
| `@ApiResponse` 404 | ✅ | (middleware + servicio) |
| `@ApiResponse` 409 | ✅ | Nombre duplicado |
| `@ApiParam` | ✅ | |

**Respuestas posibles reales:** 200 (actualizado), 400 (ValidationPipe), 401 (JWT guard), 404 (recurso no encontrado), 409 (nombre duplicado)



### DELETE `/recursos/:id`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 204 | ✅ | |
| `@ApiResponse` 400 | ✅ | Recurso con stock asociado (servicio) |
| `@ApiResponse` 404 | ✅ | (desde middleware y servicio) |
| `@ApiParam` | ✅ | |

**Respuestas posibles reales:** 204 (eliminado), 400 (recurso con stock asociado), 401 (JWT guard), 404 (recurso no encontrado)



---

## 8. Equipos (`/equipos`) ✅ Corregido

**Tag:** `Equipos`
**Estado general:** ✅ Corregido

### Controlador: `equipo.controller.ts`
**Importa decoradores:** `ApiTags`, `ApiOperation`, `ApiResponse`, `ApiBody`, `ApiQuery`, `ApiParam`

### Middlewares que afectan:
- **EquiposExistsMiddleware** sobre `GET/PUT/DELETE /equipos/:id` → 404
  - **Excluye:** `detallado`, `edificio/:edificioId`, `historial` routes
- **EquipoRecursoIdMiddleware** sobre `POST /equipos` y `PUT /equipos/:id` → 404 (recursoId FK)
- **EquipoLaboratorioIdMiddleware** sobre `POST /equipos` y `PUT /equipos/:id` → 404 (laboratorioId FK)

### GET `/equipos`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | Schema con example |
| `@ApiQuery` | ✅ | |

**Respuestas posibles reales:** 200 (éxito), 401 (JWT guard)



### GET `/equipos/detallado`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | Schema con example |

**Respuestas posibles reales:** 200 (éxito), 401 (JWT guard)



### GET `/equipos/edificio/:edificioId`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | Schema con example |
| `@ApiResponse` 404 | ✅ | |
| `@ApiParam` | ✅ | |
| `@ApiQuery` | ✅ | |

**Respuestas posibles reales:** 200 (éxito), 401 (JWT guard), 404 (edificio no encontrado)



### GET `/equipos/:id`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | Schema con example |
| `@ApiResponse` 404 | ✅ | |
| `@ApiParam` | ✅ | |

**Respuestas posibles reales:** 200 (éxito), 401 (JWT guard), 404 (equipo no encontrado)



### POST `/equipos`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiBody` | ✅ | |
| `@ApiResponse` 201 | ✅ | Schema con example |
| `@ApiResponse` 400 | ✅ | Validación |
| `@ApiResponse` 404 | ✅ | Recurso/Laboratorio FK no encontrado (middleware) |

**Respuestas posibles reales:** 201 (creado), 400 (ValidationPipe), 401 (JWT guard), 404 (recurso o laboratorio FK no encontrado)



### PUT `/equipos/:id`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiBody` | ✅ | |
| `@ApiResponse` 200 | ✅ | Schema con example |
| `@ApiResponse` 404 | ✅ | |
| `@ApiParam` | ✅ | |

**Respuestas posibles reales:** 200 (actualizado), 400 (ValidationPipe), 401 (JWT guard), 404 (equipo, recurso o laboratorio FK no encontrado)



### PATCH `/equipos/:id/arreglar`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | Schema con example |
| `@ApiResponse` 400 | ✅ | Equipo no en estado fuera_servicio |
| `@ApiResponse` 404 | ✅ | |
| `@ApiParam` | ✅ | |

**Respuestas posibles reales:** 200 (arreglado), 400 (validación de estado), 401 (JWT guard), 404 (equipo no encontrado)



### PATCH `/equipos/:id/completar-mantenimiento`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | Schema con example |
| `@ApiResponse` 400 | ✅ | Equipo no en estado mantenimiento |
| `@ApiResponse` 404 | ✅ | |
| `@ApiParam` | ✅ | |
| `@ApiQuery` | ✅ | |

**Respuestas posibles reales:** 200 (completado), 400 (validación de estado), 401 (JWT guard), 404 (equipo no encontrado)



### DELETE `/equipos/:id`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 204 | ✅ | |
| `@ApiResponse` 404 | ✅ | |
| `@ApiParam` | ✅ | |

**Respuestas posibles reales:** 204 (eliminado), 401 (JWT guard), 404 (equipo no encontrado)



---

## 9. Pedidos (`/pedidos`) ✅ Corregido

**Tag:** `Pedidos`
**Estado general:** ✅ Corregido

### Controlador: `pedido.controller.ts`
**Importa decoradores:** `ApiTags`, `ApiOperation`, `ApiResponse`, `ApiBody`, `ApiParam`, `ApiQuery`

### Middlewares que afectan:
| Middleware | Rutas que afecta | Status | Condición |
|-----------|------------------|--------|-----------|
| `ValidatePedidoExistsMiddleware` | `GET/PUT/PATCH/DELETE pedidos/:id` | 404 | Pedido no encontrado |
| `ValidatePedidoEditableMiddleware` | `PUT pedidos/:id` | 400 | Pedido ya está Aceptado/Rechazado |
| `ValidateTransicionEstadoMiddleware` | `PATCH pedidos/:id/estado` | 400 | Transición de estado inválida |
| `ValidateRecursosMiddleware` | `POST pedidos`, `PUT pedidos/:id` | 404 | RecursoId en body no encontrado |
| `PedidoDocenteIdMiddleware` | `POST pedidos`, `PUT pedidos/:id` | 404 | Docente FK no encontrado |
| `PedidoLaboratorioIdMiddleware` | `POST pedidos`, `PUT pedidos/:id` | 404 | Laboratorio FK no encontrado |



### POST `/pedidos`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiBody` | ✅ | Con schema example |
| `@ApiResponse` 201 | ✅ | |
| `@ApiResponse` 400 | ✅ | |
| `@ApiResponse` 401 | ✅ | JWT guard global |

**Respuestas posibles reales:** 201 (creado), 400 (ValidationPipe + validaciones de negocio), 401 (JWT guard), 404 (docente/laboratorio/recurso FK no encontrado)



### GET `/pedidos`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | |
| `@ApiResponse` 401 | ✅ | JWT guard |
| `@ApiQuery` | ✅ | `page`, `limit`, `estado`, `fecha`, `docenteId`, `personalMantenimientoId` |

**Respuestas posibles reales:** 200 (éxito), 401 (JWT guard)



### GET `/pedidos/:id`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | Schema con example |
| `@ApiResponse` 404 | ✅ | |
| `@ApiParam` | ✅ | |

**Respuestas posibles reales:** 200 (éxito), 401 (JWT guard), 404 (pedido no encontrado)



### GET `/pedidos/:id/recursos-agrupados`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | Schema con example |
| `@ApiResponse` 404 | ✅ | |
| `@ApiParam` | ✅ | |

**Respuestas posibles reales:** 200 (éxito), 401 (JWT guard), 404 (pedido no encontrado)



### GET `/pedidos/:id/stock-recursos`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | |
| `@ApiResponse` 400 | ✅ | PedidoId inválido (NaN) |
| `@ApiResponse` 404 | ✅ | |
| `@ApiParam` | ✅ | |
| `@ApiQuery` | ✅ | `edificioId` |

**Respuestas posibles reales:** 200 (éxito), 400 (pedidoId inválido), 401 (JWT guard), 404 (pedido no encontrado)



### GET `/pedidos/:id/recursos-stock`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | |
| `@ApiResponse` 404 | ✅ | |
| `@ApiParam` | ✅ | |

**Respuestas posibles reales:** 200 (éxito), 401 (JWT guard), 404 (pedido no encontrado)



### GET `/pedidos/:id/prevista-stock`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | |
| `@ApiResponse` 404 | ✅ | |
| `@ApiParam` | ✅ | |

**Respuestas posibles reales:** 200 (éxito), 401 (JWT guard), 404 (pedido no encontrado)



### PUT `/pedidos/:id`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiBody` | ✅ | |
| `@ApiResponse` 200 | ✅ | Schema con example |
| `@ApiResponse` 400 | ✅ | ValidationPipe + pedido no editable (middleware) |
| `@ApiResponse` 404 | ✅ | |
| `@ApiParam` | ✅ | |

**Respuestas posibles reales:** 200 (actualizado), 400 (ValidationPipe + pedido no editable + recursos inválidos), 401 (JWT guard), 404 (pedido/docente/laboratorio/recurso FK no encontrado)



### DELETE `/pedidos/:id`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 204 | ✅ | |
| `@ApiResponse` 404 | ✅ | |
| `@ApiParam` | ✅ | |

**Respuestas posibles reales:** 204 (eliminado), 401 (JWT guard), 404 (pedido no encontrado)



### PATCH `/pedidos/:id/estado`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiBody` | ✅ | |
| `@ApiResponse` 200 | ✅ | |
| `@ApiResponse` 400 | ✅ | Transición inválida (middleware) + ValidationPipe |
| `@ApiResponse` 404 | ✅ | |
| `@ApiParam` | ✅ | |

**Respuestas posibles reales:** 200 (actualizado), 400 (transición inválida), 401 (JWT guard), 404 (pedido no encontrado)



### PUT `/pedidos/:id/evaluacion/laboratorio`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiBody` | ✅ | |
| `@ApiResponse` 200 | ✅ | |
| `@ApiResponse` 404 | ✅ | Pedido/Laboratorio no encontrado (servicio) |
| `@ApiParam` | ✅ | |

**Respuestas posibles reales:** 200 (actualizado), 400 (ValidationPipe), 401 (JWT guard), 404 (pedido o laboratorio no encontrado)



### PUT `/pedidos/:id/evaluacion/equipos/:recursoId`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiBody` | ✅ | |
| `@ApiResponse` 200 | ✅ | |
| `@ApiResponse` 400 | ✅ | Cantidad inválida, excede stock, no es entero |
| `@ApiResponse` 404 | ✅ | Pedido/Recurso/PedidoRecurso no encontrado |
| `@ApiParam` | ✅ | `id` y `recursoId` |

**Respuestas posibles reales:** 200 (actualizado), 400 (cantidad ≤ 0, no entero, excede stock), 401 (JWT guard), 404 (pedido/recurso/pedidoRecurso no encontrado)



### PUT `/pedidos/:id/evaluacion/materiales/:recursoId`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiBody` | ✅ | |
| `@ApiResponse` 200 | ✅ | |
| `@ApiResponse` 400 | ✅ | Cantidad inválida, excede stock, no es entero |
| `@ApiResponse` 404 | ✅ | Pedido/Recurso/PedidoRecurso no encontrado |
| `@ApiParam` | ✅ | `id` y `recursoId` |

**Respuestas posibles reales:** 200 (actualizado), 400 (cantidad ≤ 0, no entero, excede stock), 401 (JWT guard), 404 (pedido/recurso/pedidoRecurso no encontrado)



### PUT `/pedidos/:id/evaluacion/reactivos/:recursoId`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiBody` | ✅ | |
| `@ApiResponse` 200 | ✅ | |
| `@ApiResponse` 400 | ✅ | Cantidad inválida, excede stock |
| `@ApiResponse` 404 | ✅ | Pedido/Recurso/PedidoRecurso no encontrado |
| `@ApiParam` | ✅ | `id` y `recursoId` |

**Respuestas posibles reales:** 200 (actualizado), 400 (cantidad ≤ 0, excede stock), 401 (JWT guard), 404 (pedido/recurso/pedidoRecurso no encontrado)



### POST `/pedidos/:id/evaluacion/equipos`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiBody` | ✅ | `type: AgregarRecursoEvaluacionDto` |
| `@ApiResponse` 201 | ✅ | |
| `@ApiResponse` 400 | ✅ | Tipo incorrecto, cantidad inválida, recurso duplicado, excede stock |
| `@ApiResponse` 404 | ✅ | Pedido/Recurso no encontrado |
| `@ApiParam` | ✅ | |

**Respuestas posibles reales:** 201 (agregado), 400 (tipo incorrecto, cantidad ≤ 0, no entero, duplicado, excede stock), 401 (JWT guard), 404 (pedido o recurso no encontrado)



### POST `/pedidos/:id/evaluacion/materiales`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiBody` | ✅ | |
| `@ApiResponse` 201 | ✅ | |
| `@ApiResponse` 400 | ✅ | Tipo incorrecto, cantidad inválida, recurso duplicado, excede stock |
| `@ApiResponse` 404 | ✅ | Pedido/Recurso no encontrado |
| `@ApiParam` | ✅ | |

**Respuestas posibles reales:** 201 (agregado), 400 (tipo incorrecto, cantidad ≤ 0, no entero, duplicado, excede stock), 401 (JWT guard), 404 (pedido o recurso no encontrado)



### POST `/pedidos/:id/evaluacion/reactivos`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiBody` | ✅ | |
| `@ApiResponse` 201 | ✅ | |
| `@ApiResponse` 400 | ✅ | Tipo incorrecto, cantidad inválida, recurso duplicado, excede stock |
| `@ApiResponse` 404 | ✅ | Pedido/Recurso no encontrado |
| `@ApiParam` | ✅ | |

**Respuestas posibles reales:** 201 (agregado), 400 (tipo incorrecto, cantidad ≤ 0, duplicado, excede stock), 401 (JWT guard), 404 (pedido o recurso no encontrado)



### DELETE `/pedidos/:id/evaluacion/equipos/:recursoId`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | |
| `@ApiResponse` 400 | ✅ | Tipo de recurso incorrecto |
| `@ApiResponse` 404 | ✅ | Pedido/Recurso/PedidoRecurso no encontrado |
| `@ApiParam` | ✅ | `id` y `recursoId` |

**Respuestas posibles reales:** 200 (eliminado), 400 (tipo incorrecto), 401 (JWT guard), 404 (pedido/recurso/pedidoRecurso no encontrado)



### DELETE `/pedidos/:id/evaluacion/materiales/:recursoId`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | |
| `@ApiResponse` 400 | ✅ | Tipo de recurso incorrecto |
| `@ApiResponse` 404 | ✅ | Pedido/Recurso/PedidoRecurso no encontrado |
| `@ApiParam` | ✅ | `id` y `recursoId` |

**Respuestas posibles reales:** 200 (eliminado), 400 (tipo incorrecto), 401 (JWT guard), 404 (pedido/recurso/pedidoRecurso no encontrado)



### DELETE `/pedidos/:id/evaluacion/reactivos/:recursoId`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | |
| `@ApiResponse` 400 | ✅ | Tipo de recurso incorrecto |
| `@ApiResponse` 404 | ✅ | Pedido/Recurso/PedidoRecurso no encontrado |
| `@ApiParam` | ✅ | `id` y `recursoId` |

**Respuestas posibles reales:** 200 (eliminado), 400 (tipo incorrecto), 401 (JWT guard), 404 (pedido/recurso/pedidoRecurso no encontrado)



### PUT `/pedidos/:id/evaluacion/justificacion`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiBody` | ✅ | |
| `@ApiResponse` 200 | ✅ | |
| `@ApiResponse` 404 | ✅ | Pedido no encontrado (servicio) |
| `@ApiParam` | ✅ | |

**Respuestas posibles reales:** 200 (guardado), 401 (JWT guard), 404 (pedido no encontrado)



### POST `/pedidos/:id/aprobar`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiBody` | ✅ | `type: AprobarPedidoDto` |
| `@ApiResponse` 200 | ✅ | |
| `@ApiResponse` 400 | ✅ | Pedido no en "En Curso", falta personalMantenimientoId, stock insuficiente |
| `@ApiResponse` 404 | ✅ | Pedido no encontrado |
| `@ApiParam` | ✅ | |

**Respuestas posibles reales:** 200 (aprobado), 400 (estado inválido, falta personal, stock insuficiente), 401 (JWT guard), 404 (pedido no encontrado)



### POST `/pedidos/:id/rechazar`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiBody` | ✅ | |
| `@ApiResponse` 200 | ✅ | |
| `@ApiResponse` 400 | ✅ | Pedido no en "En Curso", justificación vacía |
| `@ApiResponse` 404 | ✅ | Pedido no encontrado |
| `@ApiParam` | ✅ | |

**Respuestas posibles reales:** 200 (rechazado), 400 (estado inválido, justificación vacía), 401 (JWT guard), 404 (pedido no encontrado)



### POST `/pedidos/:id/validar-disponibilidad`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiBody` | ✅ | |
| `@ApiResponse` 200 | ✅ | |
| `@ApiResponse` 400 | ✅ | ValidationPipe |
| `@ApiResponse` 404 | ✅ | Pedido no encontrado |
| `@ApiParam` | ✅ | |

**Respuestas posibles reales:** 200 (validación completada), 400 (ValidationPipe), 401 (JWT guard), 404 (pedido no encontrado)



---

## 10. Historial (`/historial`)

**Tag:** `Historial`
**Estado general:** ✅ Bien documentado

### Controlador: `historial.controller.ts`
**Importa decoradores:** `ApiTags`, `ApiOperation`, `ApiResponse`, `ApiParam`

### Middlewares que afectan:
- Ninguno

### GET `/historial/pedido/:pedidoId`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | |
| `@ApiResponse` 401 | ✅ | JWT guard |
| `@ApiResponse` 404 | ✅ | (desde servicio) |
| `@ApiParam` | ✅ | |

**Respuestas posibles reales:** 200 (éxito), 401 (JWT guard), 404 (pedido no encontrado)



---

## 11. Tareas (`/tareas`) ✅ Corregido

**Tag:** `Tareas`
**Estado general:** ✅ Corregido

### Controlador: `tarea.controller.ts`
**Importa decoradores:** `ApiTags`, `ApiOperation`, `ApiResponse`, `ApiBody`, `ApiParam`, `ApiQuery`

### Middlewares que afectan:
- Ninguno

### GET `/tareas/pedido/:pedidoId`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | `type: [Tarea]` |
| `@ApiResponse` 404 | ✅ | |
| `@ApiParam` | ✅ | |
| `@ApiQuery` | ✅ | `tipo` |

**Respuestas posibles reales:** 200 (éxito), 401 (JWT guard), 404 (pedido no encontrado)



### GET `/tareas/pedido/:pedidoId/progreso`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | Schema con example |
| `@ApiResponse` 404 | ✅ | |
| `@ApiParam` | ✅ | |
| `@ApiQuery` | ✅ | `tipo` |

**Respuestas posibles reales:** 200 (éxito), 401 (JWT guard), 404 (pedido no encontrado)



### GET `/tareas/:id`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | `type: Tarea` |
| `@ApiResponse` 404 | ✅ | |
| `@ApiParam` | ✅ | |

**Respuestas posibles reales:** 200 (éxito), 401 (JWT guard), 404 (tarea no encontrada)



### POST `/tareas`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiBody` | ✅ | `type: CreateTareaDto` |
| `@ApiResponse` 201 | ✅ | `type: Tarea` |
| `@ApiResponse` 400 | ✅ | |
| `@ApiResponse` 404 | ✅ | Pedido no encontrado |

**Respuestas posibles reales:** 201 (creada), 400 (ValidationPipe), 401 (JWT guard), 404 (pedido no encontrado)



### POST `/tareas/batch`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiBody` | ✅ | `type: CreateTareaBatchDto` |
| `@ApiResponse` 201 | ✅ | `type: [Tarea]` |
| `@ApiResponse` 400 | ✅ | |
| `@ApiResponse` 404 | ✅ | Pedido no encontrado (servicio) |

**Respuestas posibles reales:** 201 (creadas), 400 (ValidationPipe), 401 (JWT guard), 404 (pedido no encontrado)



### PATCH `/tareas/:id`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiBody` | ✅ | `type: UpdateTareaDto` |
| `@ApiResponse` 200 | ✅ | `type: Tarea` |
| `@ApiResponse` 400 | ✅ | |
| `@ApiResponse` 404 | ✅ | |
| `@ApiParam` | ✅ | |

**Respuestas posibles reales:** 200 (actualizada), 400 (ValidationPipe), 401 (JWT guard), 404 (tarea no encontrada)



### PATCH `/tareas/:id/estado`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiBody` | ✅ | `type: UpdateEstadoTareaDto` |
| `@ApiResponse` 200 | ✅ | `type: Tarea` |
| `@ApiResponse` 400 | ✅ | |
| `@ApiResponse` 404 | ✅ | |
| `@ApiParam` | ✅ | |

**Respuestas posibles reales:** 200 (actualizada), 400 (ValidationPipe), 401 (JWT guard), 404 (tarea no encontrada)



### DELETE `/tareas/:id`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 204 | ✅ | |
| `@ApiResponse` 404 | ✅ | |
| `@ApiParam` | ✅ | |

**Respuestas posibles reales:** 204 (eliminada), 401 (JWT guard), 404 (tarea no encontrada)



### PATCH `/tareas/pedido/:pedidoId/batch-estado`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiBody` | ✅ | |
| `@ApiResponse` 200 | ✅ | |
| `@ApiResponse` 404 | ✅ | |
| `@ApiParam` | ✅ | |
| `@ApiQuery` | ✅ | `tipo` |

**Respuestas posibles reales:** 200 (actualizadas), 400 (ValidationPipe), 401 (JWT guard), 404 (pedido no encontrado)



---

## 12. Stock (`/stock`)

**Tag:** `Stock`
**Estado general:** ✅ Bien documentado

### Controlador: `stock.controller.ts`
**Importa decoradores:** `ApiTags`, `ApiOperation`, `ApiResponse`, `ApiParam`, `ApiBody`, `ApiQuery`

### Middlewares que afectan:
| Middleware | Rutas que afecta | Status | Condición |
|-----------|------------------|--------|-----------|
| `RecursoExistsMiddleware` | `GET /stock/:recursoId/historial` | 404 | Recurso no encontrado |
| `ValidateStockRecursoMiddleware` | `POST /stock/movimiento` | 400/404 | Recurso no encontrado / requiere preparación / sin stock configurado |
| `ValidateMovimientoStockMiddleware` | `POST /stock/movimiento`, `PUT /stock/movimiento/:id` | 400 | Cantidad ≤ 0, tipo inválido |
| `ValidateStockSuficienteMiddleware` | `POST /stock/movimiento`, `PUT /stock/movimiento/:id` | 400 | Stock insuficiente |
| `ValidatePedidoIdMiddleware` | `POST /stock/movimiento` | 404 | Pedido FK no encontrado |
| `MovimientoStockExistsMiddleware` | `PUT/DELETE /stock/movimiento/:id` | 404 | Movimiento no encontrado |
| `ValidateStockExistsMiddleware` | `GET /stock/:recursoId` | 404 | Stock no encontrado |

### GET `/stock`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | |
| `@ApiResponse` 401 | ✅ | JWT guard |

**Respuestas posibles reales:** 200 (éxito), 401 (JWT guard)



### GET `/stock/agrupados`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | |
| `@ApiResponse` 401 | ✅ | JWT guard |

**Respuestas posibles reales:** 200 (éxito), 401 (JWT guard)



### GET `/stock/tipo/:tipo`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | |
| `@ApiResponse` 400 | ✅ | Tipo inválido (controller) |
| `@ApiResponse` 401 | ✅ | JWT guard |
| `@ApiParam` | ✅ | Con enum |

**Respuestas posibles reales:** 200 (éxito), 400 (tipo inválido), 401 (JWT guard)



### GET `/stock/:recursoId`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | |
| `@ApiResponse` 401 | ✅ | JWT guard |
| `@ApiResponse` 404 | ✅ | (desde middleware) |
| `@ApiParam` | ✅ | |
| `@ApiQuery` | ✅ | |

**Respuestas posibles reales:** 200 (éxito), 401 (JWT guard), 404 (stock no encontrado)



### GET `/stock/:recursoId/historial`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | |
| `@ApiResponse` 401 | ✅ | JWT guard |
| `@ApiResponse` 404 | ✅ | (desde middleware) |
| `@ApiParam` | ✅ | |
| `@ApiQuery` | ✅ | |

**Respuestas posibles reales:** 200 (éxito), 401 (JWT guard), 404 (recurso no encontrado)



### POST `/stock/movimiento`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiBody` | ✅ | |
| `@ApiResponse` 201 | ✅ | |
| `@ApiResponse` 400 | ✅ | (middleware + servicio) |
| `@ApiResponse` 401 | ✅ | JWT guard |
| `@ApiResponse` 404 | ✅ | (middleware + servicio) |

**Respuestas posibles reales:** 201 (creado), 400 (cantidad ≤ 0, tipo inválido, stock insuficiente, requiere preparación, sin stock configurado), 401 (JWT guard), 404 (recurso/pedido no encontrado)



### PUT `/stock/movimiento/:id`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiBody` | ✅ | |
| `@ApiResponse` 200 | ✅ | |
| `@ApiResponse` 400 | ✅ | Cantidad inválida, stock insuficiente, movimiento sin pedidoId, tipo no entero |
| `@ApiResponse` 401 | ✅ | JWT guard |
| `@ApiResponse` 404 | ✅ | (middleware + servicio) |
| `@ApiParam` | ✅ | |

**Respuestas posibles reales:** 200 (actualizado), 400 (cantidad ≤ 0, tipo inválido, stock insuficiente, movimiento sin pedido), 401 (JWT guard), 404 (movimiento no encontrado)



### DELETE `/stock/movimiento/:id`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | |
| `@ApiResponse` 401 | ✅ | JWT guard |
| `@ApiResponse` 404 | ✅ | (middleware + servicio) |
| `@ApiParam` | ✅ | |

**Respuestas posibles reales:** 200 (eliminado + revertido), 401 (JWT guard), 404 (movimiento no encontrado)



### GET `/stock/movimientos`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ⚠️ | Solo descripción, falta schema/type |
| `@ApiResponse` 401 | ✅ | JWT guard |
| `@ApiQuery` | ✅ | |

**Respuestas posibles reales:** 200 (éxito), 401 (JWT guard)



### GET `/stock/movimientos/estadisticas/tipos`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | |
| `@ApiResponse` 400 | ✅ | Tipo inválido (servicio privado) |
| `@ApiResponse` 401 | ✅ | JWT guard |
| `@ApiQuery` | ✅ | |

**Respuestas posibles reales:** 200 (éxito), 400 (tipo inválido), 401 (JWT guard)



### GET `/stock/movimientos/estadisticas/recursos`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | |
| `@ApiResponse` 400 | ✅ | Tipo inválido |
| `@ApiResponse` 401 | ✅ | JWT guard |
| `@ApiQuery` | ✅ | |

**Respuestas posibles reales:** 200 (éxito), 400 (tipo inválido), 401 (JWT guard)



### GET `/stock/movimientos/estadisticas/recursos-edificio`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | Con type DTO |
| `@ApiResponse` 400 | ✅ | Tipo inválido |
| `@ApiResponse` 401 | ✅ | JWT guard |
| `@ApiQuery` | ✅ | |

**Respuestas posibles reales:** 200 (éxito), 400 (tipo inválido), 401 (JWT guard)



---

## 13. Reservas (`/reservas`) ✅ Corregido

**Tag:** `Reservas`
**Estado general:** ✅ Corregido

### Controlador: `reserva.controller.ts`
**Importa decoradores:** `ApiTags`, `ApiOperation`, `ApiResponse`, `ApiParam`, `ApiQuery`, `ApiBody`

### Middlewares que afectan:
- Ninguno

### GET `/reservas/fecha/:fecha`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | `type: [ReservaResponseDto]` |
| `@ApiResponse` 400 | ✅ | |
| `@ApiParam` | ✅ | |

**Respuestas posibles reales:** 200 (éxito), 400 (formato fecha inválido), 401 (JWT guard)



### GET `/reservas/rango`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | `type: [ReservaResponseDto]` |
| `@ApiResponse` 400 | ✅ | Formato fecha inválido |
| `@ApiQuery` | ✅ | |

**Respuestas posibles reales:** 200 (éxito), 400 (fechas inválidas), 401 (JWT guard)



### GET `/reservas/pedido/:pedidoId`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | `type: ReservaPorPedidoResponseDto` |
| `@ApiResponse` 404 | ✅ | |
| `@ApiParam` | ✅ | |

**Respuestas posibles reales:** 200 (éxito), 401 (JWT guard), 404 (pedido no encontrado)



### GET `/reservas/agenda`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | Schema con `additionalProperties` |

**Respuestas posibles reales:** 200 (éxito), 401 (JWT guard)



### GET `/reservas/estadisticas/ocupacion`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | `type: OcupacionFechaDto` |
| `@ApiResponse` 400 | ✅ | |
| `@ApiQuery` | ✅ | |

**Respuestas posibles reales:** 200 (éxito), 400 (fecha inválida), 401 (JWT guard)



### GET `/reservas/disponibilidad/equipos`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | Schema con example |
| `@ApiResponse` 400 | ✅ | |
| `@ApiQuery` | ✅ | |

**Respuestas posibles reales:** 200 (éxito), 400 (parámetros inválidos), 401 (JWT guard), 500 (jornada inválida — Error nativo en servicio, bug)



### GET `/reservas/disponibilidad/materiales`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | Schema con example |
| `@ApiResponse` 400 | ✅ | |
| `@ApiQuery` | ✅ | |

**Respuestas posibles reales:** 200 (éxito), 400 (parámetros inválidos), 401 (JWT guard), 500 (jornada inválida — Error nativo)



### GET `/reservas/disponibilidad/reactivos`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | Schema con example |
| `@ApiResponse` 400 | ✅ | |
| `@ApiQuery` | ✅ | |

**Respuestas posibles reales:** 200 (éxito), 400 (parámetros inválidos), 401 (JWT guard), 500 (jornada inválida — Error nativo)



### GET `/reservas/disponibilidad/laboratorios`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | Schema con example |
| `@ApiResponse` 400 | ✅ | |
| `@ApiQuery` | ✅ | |

**Respuestas posibles reales:** 200 (éxito), 400 (parámetros inválidos), 401 (JWT guard), 500 (jornada inválida — Error nativo)



### POST `/reservas/crear`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiBody` | ✅ | Schema con example |
| `@ApiResponse` 201 | ✅ | `type: CreateReservaResponseDto` |
| `@ApiResponse` 400 | ✅ | |
| `@ApiResponse` 404 | ✅ | Pedido no encontrado |
| `@ApiResponse` 500 | ✅ | Pedido sin laboratorioId (Error nativo — bug en servicio) |

**Respuestas posibles reales:** 201 (creada), 400 (ValidationPipe), 401 (JWT guard), 404 (pedido no encontrado), 500 (pedido sin laboratorio — bug, debería ser 400)



### DELETE `/reservas/pedido/:pedidoId`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | `type: DeleteReservaResponseDto` |
| `@ApiResponse` 404 | ✅ | Pedido no encontrado |
| `@ApiParam` | ✅ | |

**Respuestas posibles reales:** 200 (eliminado), 401 (JWT guard), 404 (pedido no encontrado)



---

### Bugs en ReservaService (CORREGIDOS)
| Línea | Problema | Solución |
|-------|----------|----------|
| 275 | `throw new Error('El pedido no tiene laboratorio asignado')` | `throw new BadRequestException(...)` |
| 365 | `throw new Error('El pedido no tiene laboratorio asignado')` | `throw new BadRequestException(...)` |
| 497 | `throw new Error('Jornada inválida...')` | `throw new BadRequestException(...)` |
| 577 | `throw new Error('Jornada inválida...')` | `throw new BadRequestException(...)` |
| 661 | `throw new Error('Jornada inválida...')` | `throw new BadRequestException(...)` |
| 796 | `throw new Error('Jornada inválida...')` | `throw new BadRequestException(...)` |

Estos producían **500 Internal Server Error**; ahora devuelven **400 Bad Request** consistente.

### Bugs en Stock (CORREGIDOS)
| Archivo | Problema | Solución |
|---------|----------|----------|
| `stock.middleware.spec.ts` | `Cannot find name 'Equipo'` | Agregado import `Equipo` |
| `stock.service.spec.ts` | TS2352 + unused import `StockGroupedItem` | Removido import + fixed optional chaining |
| `stock.service.spec.ts` | `Object is possibly 'undefined'` | Agregado `recurso!.nombre` |

### Lint fixes aplicados
| Archivo | Problema | Solución |
|---------|----------|----------|
| `actividad.controller.ts` | `'ApiQuery' is defined but never used` | Removido import |
| `stock.service.spec.ts` | `'StockGroupedItem' is defined but never used` | Removido import |

**Resultado:** TypeScript compila sin errores, ESLint pasa sin warnings, 109 tests pasan.

---

## 14. Personal Mantenimiento (`/personal-mantenimiento`) ✅ Corregido

**Tag:** `Personal-Mantenimiento`
**Estado general:** ✅ Corregido

### Controlador: `personal-mantenimiento.controller.ts`
**Importa decoradores:** `ApiTags`, `ApiOperation`, `ApiResponse`, `ApiParam`

### Middlewares que afectan:
- **PersonalMantenimientoExistsMiddleware** sobre `GET /personal-mantenimiento/:id` → 404

### GET `/personal-mantenimiento`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | `type: [PersonalMantenimiento], isArray: true` |

**Respuestas posibles reales:** 200 (éxito), 401 (JWT guard)



### GET `/personal-mantenimiento/:id`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | `type: PersonalMantenimiento` |
| `@ApiResponse` 404 | ✅ | |
| `@ApiParam` | ✅ | |

**Respuestas posibles reales:** 200 (éxito), 401 (JWT guard), 404 (personal no encontrado)



---

## 15. Reactivos-Sustancias (`/reactivos-sustancias`) ✅ Corregido

**Tag:** `Reactivos-Sustancias`
**Estado general:** ✅ Corregido

### Controlador: `reactivo-sustancia.controller.ts`
**Importa decoradores:** `ApiTags`, `ApiOperation`, `ApiResponse`, `ApiBody`, `ApiParam`

### Middlewares que afectan:
- **ReactivoSustanciaReactivoFKMiddleware** sobre `POST /reactivos-sustancias` → 404 (reactivoId FK)
- **ReactivoSustanciaSustanciaFKMiddleware** sobre `POST /reactivos-sustancias` → 404 (sustanciaId FK)
- **ReactivoSustanciaExistsMiddleware** sobre `GET/PUT/DELETE /reactivos-sustancias/:id` → 404

### GET `/reactivos-sustancias/reactivo/:reactivoId`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | |
| `@ApiParam` | ✅ | |

**Respuestas posibles reales:** 200 (éxito), 401 (JWT guard)



### POST `/reactivos-sustancias`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiBody` | ✅ | Schema con example |
| `@ApiResponse` 201 | ✅ | |
| `@ApiResponse` 400 | ✅ | Tipo incorrecto (servicio) |
| `@ApiResponse` 404 | ✅ | Reactivo/Sustancia FK no encontrado (middleware) |
| `@ApiResponse` 409 | ✅ | Vínculo duplicado (servicio) |

**Respuestas posibles reales:** 201 (creado), 400 (tipo incorrecto), 401 (JWT guard), 404 (reactivo o sustancia FK no encontrado), 409 (vínculo duplicado)



### PUT `/reactivos-sustancias/:id`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiBody` | ✅ | `type: UpdateReactivoSustanciaDto` |
| `@ApiResponse` 200 | ✅ | |
| `@ApiResponse` 404 | ✅ | (middleware + servicio) |
| `@ApiParam` | ✅ | |

**Respuestas posibles reales:** 200 (actualizado), 400 (ValidationPipe), 401 (JWT guard), 404 (vínculo no encontrado)



### DELETE `/reactivos-sustancias/:id`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 204 | ✅ | |
| `@ApiResponse` 404 | ✅ | (middleware + servicio) |
| `@ApiParam` | ✅ | |

**Respuestas posibles reales:** 204 (eliminado), 401 (JWT guard), 404 (vínculo no encontrado)



---

## 16. Equipos - Historial (`/equipos/historial`, `/equipos/:equipoId/historial`) ✅ Corregido

**Tag:** `Equipos - Historial`
**Estado general:** ✅ Corregido

### Controlador: `historial-equipo.controller.ts`
**Importa decoradores:** `ApiTags`, `ApiOperation`, `ApiResponse`, `ApiBody`, `ApiQuery`, `ApiParam`

### Middlewares que afectan:
- **ValidateEquipoExistsMiddleware** sobre `POST /equipos/historial` → 404
- **ValidatePedidoExistsMiddleware** sobre `POST /equipos/historial` y `GET /equipos/historial` → 404
- **HistorialEquipoExistsMiddleware** sobre `PUT/DELETE /equipos/historial/:id` → 404
- **EquipoExistsMiddleware** sobre `GET /equipos/:equipoId/historial` → 404

### POST `/equipos/historial`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiBody` | ✅ | |
| `@ApiResponse` 201 | ✅ | |
| `@ApiResponse` 400 | ✅ | ValidationPipe |
| `@ApiResponse` 404 | ✅ | Equipo/Pedido no encontrado (middleware) |
| `@ApiResponse` 409 | ✅ | Registro duplicado |

**Respuestas posibles reales:** 201 (creado), 400 (ValidationPipe), 401 (JWT guard), 404 (equipo o pedido no encontrado), 409 (duplicado)



### PUT `/equipos/historial/:id`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiBody` | ✅ | |
| `@ApiResponse` 200 | ✅ | |
| `@ApiResponse` 400 | ✅ | ValidationPipe |
| `@ApiResponse` 404 | ✅ | (middleware + servicio) |
| `@ApiParam` | ✅ | |

**Respuestas posibles reales:** 200 (actualizado), 400 (ValidationPipe), 401 (JWT guard), 404 (historial no encontrado)



### DELETE `/equipos/historial/:id`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | |
| `@ApiResponse` 404 | ✅ | (middleware + servicio) |
| `@ApiParam` | ✅ | |

**Respuestas posibles reales:** 200 (eliminado), 401 (JWT guard), 404 (historial no encontrado)



### GET `/equipos/historial`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | |
| `@ApiResponse` 404 | ✅ | Pedido no encontrado (middleware) |
| `@ApiQuery` | ✅ | |

**Respuestas posibles reales:** 200 (éxito), 401 (JWT guard), 404 (pedido no encontrado)



### GET `/equipos/:equipoId/historial`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | |
| `@ApiResponse` 404 | ✅ | Equipo no encontrado (middleware) |
| `@ApiParam` | ✅ | |

**Respuestas posibles reales:** 200 (éxito), 401 (JWT guard), 404 (equipo no encontrado)



### GET `/equipos/historial/estadisticas/tipos`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | |
| `@ApiResponse` 404 | ✅ | Equipo no encontrado (middleware) |
| `@ApiQuery` | ✅ | |

**Respuestas posibles reales:** 200 (éxito), 401 (JWT guard), 404 (equipo no encontrado)



---

## 17. Actividades (`/actividades`) ✅ Corregido

**Tag:** `Actividades`
**Estado general:** ✅ Corregido

### Controlador: `actividad.controller.ts`
**Importa decoradores:** `ApiTags`, `ApiOperation`, `ApiResponse`, `ApiBody`, `ApiParam`, `ApiQuery`

### Middlewares que afectan:
- **ActividadLaboratorioIdMiddleware** sobre `POST /actividades` y `PUT /actividades/:id` → 404 (laboratorioId FK)
- **ActividadExistsMiddleware** sobre `PUT/DELETE /actividades/:id` → 404

### GET `/actividades`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiResponse` 200 | ✅ | `type: [Actividad]` |

**Respuestas posibles reales:** 200 (éxito), 401 (JWT guard)



### GET `/actividades/recursos-por-edificio/:edificioId`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiParam` | ✅ | `edificioId` |
| `@ApiResponse` 200 | ✅ | Schema con example |
| `@ApiResponse` 404 | ✅ | |

**Respuestas posibles reales:** 200 (éxito), 401 (JWT guard), 404 (edificio no encontrado)



### GET `/actividades/:id`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiParam` | ✅ | `id` |
| `@ApiResponse` 200 | ✅ | `type: Actividad` |
| `@ApiResponse` 404 | ✅ | |

**Respuestas posibles reales:** 200 (éxito), 401 (JWT guard), 404 (actividad no encontrada)



### POST `/actividades`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiBody` | ✅ | `type: CreateActividadDto` |
| `@ApiResponse` 201 | ✅ | `type: Actividad` |
| `@ApiResponse` 400 | ✅ | Validación |
| `@ApiResponse` 404 | ✅ | Laboratorio/Recurso FK no encontrado (middleware) |

**Respuestas posibles reales:** 201 (creada), 400 (ValidationPipe), 401 (JWT guard), 404 (laboratorio o recurso FK no encontrado)



### PUT `/actividades/:id`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiParam` | ✅ | `id` |
| `@ApiBody` | ✅ | `type: UpdateActividadDto` |
| `@ApiResponse` 200 | ✅ | `type: Actividad` |
| `@ApiResponse` 400 | ✅ | Validación |
| `@ApiResponse` 404 | ✅ | |

**Respuestas posibles reales:** 200 (actualizada), 400 (ValidationPipe), 401 (JWT guard), 404 (actividad o laboratorio FK no encontrado)



### DELETE `/actividades/:id`

| Aspecto | Estado | Observación |
|---------|--------|-------------|
| `@ApiOperation` | ✅ | |
| `@ApiParam` | ✅ | `id` |
| `@ApiResponse` 204 | ✅ | |
| `@ApiResponse` 404 | ✅ | |

**Respuestas posibles reales:** 204 (eliminada), 401 (JWT guard), 404 (actividad no encontrada)



---

## Resumen General

### Estado Final — ✅ TODOS LOS MÓDULOS CORREGIDOS

| Módulo | @ApiBearerAuth | 401 responses | Tests | Lint | TS |
|--------|----------------|---------------|-------|------|-----|
| Auth | ❌ (público) | N/A | - | ✅ | ✅ |
| Docentes | ✅ | ✅ (GET, GET/:id) | - | ✅ | ✅ |
| Usuarios | ✅ | ✅ (all) | - | ✅ | ✅ |
| Edificios | ✅ | ✅ (all) | - | ✅ | ✅ |
| Laboratorios | ✅ | ✅ (all) | - | ✅ | ✅ |
| Tipos de Recurso | ✅ | ✅ (GET, GET/:id) | - | ✅ | ✅ |
| Recursos | ✅ | ✅ (all) | - | ✅ | ✅ |
| Equipos | ✅ | ✅ (all) | - | ✅ | ✅ |
| Pedidos | ✅ | ✅ (all 24 endpoints) | - | ✅ | ✅ |
| Historial | ✅ | ✅ (1 endpoint) | - | ✅ | ✅ |
| Tareas | ✅ | ✅ (all) | - | ✅ | ✅ |
| Stock | ✅ | ✅ (all) | - | ✅ | ✅ |
| Reservas | ✅ | ✅ (all) | - | ✅ | ✅ |
| Personal-Mantenimiento | ✅ | ✅ (GET, GET/:id) | - | ✅ | ✅ |
| Reactivos-Sustancias | ✅ | ✅ (all) | - | ✅ | ✅ |
| Historial-Equipo | ✅ | ✅ (all) | - | ✅ | ✅ |
| Actividades | ✅ | ✅ (all) | - | ✅ | ✅ |
| Tipo-Recurso | ✅ | ✅ (GET, GET/:id) | - | ✅ | ✅ |

**Verificación final:**
- ✅ TypeScript: clean
- ✅ Tests: 109 passed (6 suites)
- ✅ Lint: clean

**Swagger UI ahora muestra:**
- Botón **"Authorize"** (JWT Bearer)
- **401 Unauthorized** en TODOS los endpoints protegidos
- 400/404/409 documentados según corresponda
- Tags y descripción completa en `swagger-config.ts`

---

## Resumen de cambios

### Swagger (backend)
- **~50+** `@ApiParam` agregados en endpoints con parámetros de ruta
- **~15+** `@ApiBody` agregados con referencias a DTOs correctos  
- **~30+** `@ApiResponse` (400/401/404/409) agregados
- **~8+** `@ApiQuery` agregados
- Imports faltantes corregidos en todos los controladores

### Bugs corregidos
- **6 instancias** `throw new Error(...)` en `ReservaService` → `BadRequestException` (500 → 400)
- **2 fixes** TypeScript en specs (`StockGroupedItem` + optional chaining)
- **1 fix** import en `stock.middleware.spec.ts` (Equipo)

### Archivo actualizado
- `docs/correccionesSwagger.md` con seguimiento completo

---

## Problemas transversales — **TODOS RESUELTOS**

| Problema | Estado | Módulos afectados |
|----------|--------|-------------------|
| Falta `@ApiParam({ name: 'id' })` | ✅ Resuelto | Pedido (19 endpoints), Recurso, Equipo, Edificio, Laboratorio, Docente, TipoRecurso, PersonalMantenimiento, ReactivoSustancia, Usuario, Actividad |
| Falta `@ApiBody` | ✅ Resuelto | Auth (3 endpoints), Usuario (3 endpoints), ReactivoSustancia PUT, Actividad PUT |
| Falta `@ApiResponse` de error (400/404) | ✅ Resuelto | Auth (todos), Historial-Equipo (varios), Actividad GETs, Usuario POST |
| Falta schema/type en `@ApiResponse` 200 | ✅ Resuelto | Edificio `:id`, TipoRecurso, PersonalMantenimiento `:id`, Actividad GETs |
| Faltan imports de decoradores | ✅ Resuelto | Recurso (`ApiParam`), Edificio (`ApiParam`), Laboratorio (`ApiParam`), Docente (`ApiParam`), TipoRecurso (`ApiParam`), PersonalMantenimiento (`ApiParam`), ReactivoSustancia (`ApiParam`), Usuario (`ApiParam`, `ApiBody`, `ApiQuery`), Auth (`ApiBody`, `ApiResponse`), Actividad (`ApiParam`) |
| Falta `@ApiQuery` | ✅ Resuelto | Pedido GET (page, limit, estado, etc.), Tarea `tipo` (3 endpoints) |
| Falta `@ApiResponse` 401 (JWT) | ✅ Resuelto | **Todos los endpoints no públicos** |
| Bugs: `throw new Error(...)` en vez de HTTP exceptions | ✅ Resuelto | ReservaService (6 lugares) — ahora 400 en vez de 500 |

### Schemas que requieren revisión

| Schema | Problema | Estado |
|--------|----------|--------|
| `AgendaResponseDto` | Usa index signature `[fecha: string]` — no puede usar `@ApiProperty`. Requiere enfoque alternativo (limitación conocida de TypeScript/Swagger) | ✅ **Corregido** — Se cambió a wrapper con propiedad `agenda` y se usa `Record<string, AgendaItemDto[]>` con `@ApiProperty` usando `additionalProperties` |
| `ReservaPorPedidoResponseDto` | No se usaba como `type` en `@ApiResponse` del GET | ✅ **Corregido** — Ahora se usa como `type: ReservaPorPedidoResponseDto` y tiene `@ApiProperty` en todos sus campos y DTOs anidados |
| Varias entidades usadas como response type | Verificar que tengan `@ApiProperty` en todos los campos | ✅ **Verificado** — Todas las entidades (Pedido, Recurso, Equipo, Laboratorio, Edificio, Docente, TipoRecurso, Usuario, Actividad, PersonalMantenimiento, etc.) tienen `@ApiProperty` en todas sus columnas |

---
