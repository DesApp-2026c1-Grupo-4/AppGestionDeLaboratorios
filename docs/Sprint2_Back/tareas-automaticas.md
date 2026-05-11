# Plan - Punto 1: Asignación automática de tareas al aprobar pedido

## Objetivo
Generar tareas de preparación automáticamente cuando un pedido cambia su estado a "Aceptado".

## Análisis de la Situación Actual

### Estados del sistema:
- **Pedido**: tiene estados `Pendiente` → `En Curso` → `Aceptado` o `Rechazado`
- **Reserva**: se crea automáticamente cuando el pedido pasa a "Aceptado"
- **Tareas**: ya están relacionadas con el Pedido (relación OneToMany)

### Flujo actual:
1. El docente crea un pedido (estado: Pendiente)
2. El personal de gestión evalúa el pedido (cambia a: En Curso)
3. Al aprobar, el estado pasa a "Aceptado" y se crea la reserva automáticamente
4. Las tareas actualmente se crean manualmente

## Implementación

### 1. Modificar `PedidoService.updateEstado()`
**Archivo**: `backend/src/modules/pedido/pedido.service.ts`

Ubicación: método `updateEstado()` (líneas 204-230)

Cambio: Cuando el estado cambie a `Aceptado`, invocar al `TareaService` para crear las tareas automáticamente.

```typescript
// Agregar al import
import { TareaService } from '../tarea/tarea.service';

// En updateEstado(), después de crear la reserva:
if (estado === EstadoPedido.ACEPTADO && estadoAnterior !== EstadoPedido.ACEPTADO) {
  await this.reservaService.createFromPedido(id);
  await this.tareaService.createFromPedido(id); // <-- NUEVO
}
```

### 2. Crear método en `TareaService`
**Archivo**: `backend/src/modules/tarea/tarea.service.ts`

Nuevo método `createFromPedido(pedidoId: number)`:

- Obtener el pedido con sus `pedidoRecursos` (equipos, materiales, reactivos)
- Por cada recurso, generar una tarea de preparación
- Las tareas se crean con estado "pendiente"

**Lógica de generación:**
- Recorrer los `pedidoRecursos` del pedido
- Para cada recurso, crear una tarea con descripción: "Preparar [nombre] ([cantidad] [unidad])"
- Solo generar tareas para materiales y reactivos (los equipos no requieren preparación)

### 3. No es necesario modificar la entidad Tarea
La entidad `Tarea` ya tiene la relación con `Pedido` (campo `pedidoId`), por lo que las tareas quedan asociadas al pedido automáticamente.

## Notas
- Las tareas se generan solo cuando el pedido pasa a "Aceptado"
- No se generan tareas para equipos (solo materiales y reactivos requieren preparación)
- Cada tarea se registra en el historial del pedido