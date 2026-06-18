# Plan: Vista Gestor en Tareas de Preparación

## Objetivo
El rol Gestor puede acceder a `/pedidos/:id/tareas` pero con una vista de solo lectura.
El rol Mantenimiento mantiene la checklist interactiva actual.

## Cambios

### Único archivo: `frontend/src/pages/TareasPedido.tsx`

Detectar `currentUser.role`:

#### Mantenimiento (sin cambios)
- Progress bar con LinearProgress
- Chips de conteo (completadas/pendientes)
- Botón "Nueva tarea"
- Botón "Guardar cambios"
- Tabs de filtro (Todas/Pendientes/Completadas)
- Buscador de tareas
- Checkbox individual por tarea
- Botón eliminar por tarea

#### Gestor (nuevo)
**Ocultar:**
- Progress bar
- Chips `3 completadas` / `2 pendientes`
- Botón "Nueva tarea"
- Botón "Guardar cambios"
- Tabs de filtro
- Buscador
- Checkbox individual
- Botón eliminar

**Mostrar:**
- Chip global arriba de la lista: `success` "Completado" si todas las tareas están en `"completada"`, o `warning` "Pendiente" si falta al menos una
- Lista plana de descripciones numeradas, sin interactividad
