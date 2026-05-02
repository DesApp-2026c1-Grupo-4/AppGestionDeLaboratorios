# Plan: Evaluación de Pedidos (Punto 2)

## Objetivo
Implementar la máquina de estados y edición de pedidos según FICHA_SPRINT punto 2.

## Endpoints existentes a modificar

| Método | Ruta | Acción |
|--------|------|--------|
| PATCH | `/pedidos/:id/estado` | Cambiar estado |
| PUT | `/pedidos/:id` | Editar pedido |

## Máquina de Estados

```
Pendiente → En Curso → Aceptado
                 ↘ Rechazado
```

### Transiciones válidas

| Estado Actual | Nuevo Estado | ¿Permitida? |
|--------------|--------------|-------------|
| Pendiente | En Curso | ✓ Sí |
| En Curso | Aceptado | ✓ Sí |
| En Curso | Rechazado | ✓ Sí |
| Cualquiera | Aceptado directo | ✗ No |
| Cualquiera | Rechazado directo | ✗ No |
| Cualquiera | Pendiente | ✗ No |

### Edición válida

| Estado | ¿Editable? |
|--------|------------|
| Pendiente | ✓ Sí |
| En Curso | ✓ Sí |
| Aceptado | ✗ No |
| Rechazado | ✗ No |

## Middlewares Implementados

### Archivo único en `backend/src/modules/pedido/`

| Middleware | Función |
|------------|---------|
| `pedido.middlewares.ts` | Un solo archivo con 4 middlewares específicos de Pedido |

```typescript
// contenido del archivo
export class ValidatePedidoExistsMiddleware { ... }   // Verifica existencia del pedido
export class ValidatePedidoEditableMiddleware { ... }  // Valida edición según estado
export class ValidateTransicionEstadoMiddleware { ... }  // Valida transiciones de estado
export class ValidateRecursosMiddleware { ... }         // Valida recursos existen
```

### Rutas de aplicación en PedidoModule

```typescript
// pedido.module.ts
.apply(PedidoDocenteIdMiddleware)         // POST, PUT /pedidos
.apply(PedidoLaboratorioIdMiddleware)    // POST, PUT /pedidos
.apply(ValidateRecursosMiddleware)        // POST, PUT /pedidos
.apply(ValidatePedidoExistsMiddleware)   // GET, PUT, PATCH, DELETE /pedidos/:id
.apply(ValidatePedidoEditableMiddleware)   // PUT /pedidos/:id
.apply(ValidateTransicionEstadoMiddleware)   // PATCH /pedidos/:id/estado
```

## Pasos de implementación

### Paso 1: DTO para cambio de estado

**Archivo:** `backend/src/modules/pedido/dto/pedido.dto.ts`

```typescript
export class UpdateEstadoPedidoDto {
  @ApiProperty({ description: 'Nuevo estado', enum: EstadoPedido })
  @IsEnum(EstadoPedido)
  estado!: EstadoPedido;
}
```

### Paso 2: Crear Middlewares

**Archivo único:** `backend/src/modules/pedido/pedido.middlewares.ts`

| Middleware | Propósito |
|----------|----------|
| `ValidatePedidoExistsMiddleware` | Verifica existencia del pedido |
| `ValidatePedidoEditableMiddleware` | Valida edición según estado |
| `ValidateTransicionEstadoMiddleware` | Valida transiciones de estado |
| `ValidateRecursosMiddleware` | Valida recursos existen |

### Paso 3: Registrar en PedidoModule

**Archivo:** `backend/src/modules/pedido/pedido.module.ts`

Configurar las rutas de aplicación de los middlewares.

### Paso 4: Simplificar Service

El service queda simplificado:
- `update()`: Solo lógica de recursos
- `updateEstado()`: Solo actualización de estado

---

## Resumen de archivos modificados

| Archivo | Cambio |
|--------|--------|
| `pedido/dto/pedido.dto.ts` | Agregar `UpdateEstadoPedidoDto` |
| `pedido/pedido.controller.ts` | Usar DTO validado |
| `pedido/pedido.service.ts` | Simplificado |
| `pedido/pedido.middlewares.ts` | Nuevo (un solo archivo con 4 middlewares) |

## Pendiente (siguientes sprints)
- Punto 3: Asignación y reservas