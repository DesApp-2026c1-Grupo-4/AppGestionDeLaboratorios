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

## Pasos de implementación

### Paso 1: DTO para cambio de estado

**Archivo:** `backend/src/modules/pedido/dto/pedido.dto.ts`

Agregar:
```typescript
export class UpdateEstadoPedidoDto {
  @ApiProperty({ description: 'Nuevo estado', enum: EstadoPedido })
  @IsEnum(EstadoPedido)
  estado!: EstadoPedido;
}
```

### Paso 2: Actualizar controller

**Archivo:** `pedido.controller.ts` (línea 94)

Cambiar:
```typescript
// Antes:
@Body() body: { estado: string }

// Después:
@Body() updateDto: UpdateEstadoPedidoDto
```

### Paso 3: Validar transiciones en service

**Archivo:** `pedido.service.ts` - Método `updateEstado()`

Validaciones:
1. Obtener pedido actual
2. Si es **Pendiente**: solo permitir → **En Curso**
3. Si es **En Curso**: permitir → **Aceptado** o **Rechazado**
4. Otras combinaciones: error 400

**Mensajes de error:**
- `"El pedido debe estar en En Curso para ser aceptado o rechazado"`
- `"Solo se puede transicionar desde En Curso"`

### Paso 4: Validar edición

**Archivo:** `pedido.service.ts` - Método `update()`

Solo permitir edición si el pedido está en estado **Pendiente** o **En Curso**.

**Mensaje de error:**
- `"No se puede editar un pedido que ya fue aceptado o rechazado"`

**Validaciones adicionales:**
- Verificar que `pedido` no sea `null` antes de acceder a sus propiedades
- Verificar `recursos` existen antes de iterar (el DTO usa `equipos`, `materiales`, `reactivos`)

## Resumen de archivos a modificar

| Archivo | Cambio |
|--------|--------|
| `pedido/dto/pedido.dto.ts` | Agregar `UpdateEstadoPedidoDto` |
| `pedido/pedido.controller.ts` | Usar DTO validado |
| `pedido/pedido.service.ts` | Validar transiciones + edición |

## Pendiente (siguientes sprints)
- Punto 3: Asignación y reservas