# Validaciones Pendientes - Evaluación de Pedidos

## Estado Actual

Las siguientes validaciones ya están implementadas en el módulo de evaluación de pedidos:

### ✅ Implementado

1. **Stock disponible** (`pedido.service.ts` - método `updateCantidadRecurso`)
   - Valida que la cantidad solicitada no exceda el stock disponible
   - Lanza error si `cantidad > stockDisponible`

2. **Asignación de laboratorio** (`PUT /pedidos/:id/evaluacion/laboratorio`)
   - Permite asignar un laboratorio específico al pedido

3. **Gestión de recursos** (evaluación)
   - Endpoints para agregar/editar/eliminar equipos, materiales y reactivos
   - Validación de tipo de recurso al eliminar

---

## Pendientes

### 1. Verificación de Conflicto de Laboratorio

**Descripción:** Verificar que el laboratorio no esté ocupado en la fecha y jornada seleccionadas.

**Ubicación:** `pedido.service.ts` - método `updateLaboratorio()`

**Lógica requerida:**
```typescript
async verificarDisponibilidadLaboratorio(laboratorioId: number, fecha: string, jornada: string): Promise<boolean> {
  // Verificar si existe alguna reserva/pedido aceptado con:
  // - mismo laboratorioId
  // - misma fecha
  // - misma jornada
  // Retornar true si está disponible, false si hay conflicto
}
```

**Trigger:** Al intentar asignar un laboratorio en la evaluación (`PUT /pedidos/:id/evaluacion/laboratorio`).

**Comportamiento:** Si hay conflicto, lanzar error indicando que el laboratorio ya está reservado en esa fecha y jornada.

---

### 2. Verificación de Disponibilidad de Equipos

**Descripción:** Verificar que haya suficientes equipos físicos disponibles para el recurso solicitado.

**Ubicación:** `pedido.service.ts` - método `updateCantidadRecurso()` o nuevo método

**Lógica requerida:**
```typescript
async verificarDisponibilidadEquipos(recursoId: number, cantidad: number): Promise<boolean> {
  // Contar equipos con:
  // - mismo recursoId
  // - estado: 'disponible'
  // - laboratorioId: null O mismo laboratorio del pedido
  // Retornar true si cantidad <= equipos disponibles
}
```

**Trigger:** Al agregar o actualizar cantidad de equipos en la evaluación.

**Comportamiento:** Si no hay suficientes equipos, lanzar error indicando cuántos equipos disponibles hay.

---

## Consideraciones Futuras

- La verificación de conflicto podría reutilizarse en el módulo de reservas
- La verificación de equipos podría expandirse para considerar ubicación (laboratorio específico)
- Posible integración con módulo de disponibilidad (pendiente en backlog)