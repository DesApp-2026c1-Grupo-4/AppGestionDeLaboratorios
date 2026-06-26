# Pendientes Backend

## Implementado

- **Corregir usosRestantes en historial de equipos**: En `equipo.service.ts::decrementarUsos`, se llamaba a `createUso(equipoId, pedidoId)` pero la firma de `createUso` es `(equipoId, usosRestantes, pedidoId?)`. El `pedidoId` se pasaba como `usosRestantes`, guardando el ID del pedido (ej: 22) en vez del valor real de usos restantes (ej: 7). Se corrigió a `createUso(equipoId, equipo.usosRestantes, pedidoId)`.
- **Agregar tarea "Preparar" para equipos del mismo laboratorio**: En `tarea.service.ts::createFromPedido`, se agregó un bloque que cuenta los equipos cuyo `laboratorioId` coincide con `pedido.laboratorioId` y genera una tarea `pre-clase` con descripción `"Preparar {nombre} ({count} unidades)"` y el `recursoId` correspondiente. Al completarla, `decrementarEquiposPorTarea` descuenta los usos del equipo (igual que "Recoger equipo"). Solo aplica a tareas pre-clase.