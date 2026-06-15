# Fix: usosRestantes se reduce al togglear checkbox de tarea

## Bug
Al marcar/desmarcar el checkbox de una tarea, usosRestantes del equipo se decrementa cada vez que se marca pero **nunca se restaura** al desmarcar. Tras N toggles, el equipo pierde ~N/2 usos de más.

## Causa raíz
En ackend/src/modules/tarea/tarea.service.ts:
- update() (línea 167) y updateEstado() (línea 202): solo decrementan usosRestantes cuando la tarea pasa a completada.
- **No hay lógica inversa** cuando la tarea se desmarca (vuelve a pendiente).

## Cambios

### 1. EquipoService — nuevo método incrementarUsos()
**Archivo:** ackend/src/modules/equipo/equipo.service.ts

Método inverso a decrementarUsos():
- Incrementa usosRestantes en 1 (sin superar cantidadUsos)
- Si el equipo estaba en MANTENIMIENTO por llegar a 0 usos, lo restaura a DISPONIBLE

### 2. TareaService.update() — agregar re-incremento al desmarcar
**Archivo:** ackend/src/modules/tarea/tarea.service.ts (línea 175)

Después del bloque if (updateDto.estado === COMPLETADA), agregar else if para cuando estadoAnterior === COMPLETADA y el nuevo estado no es COMPLETADA.

### 3. TareaService.updateEstado() — agregar re-incremento al desmarcar
**Archivo:** ackend/src/modules/tarea/tarea.service.ts (línea 210)

Misma lógica: cuando estadoAnterior === COMPLETADA y estado !== COMPLETADA, incrementar.

### 4. TareaService — nuevo método incrementarEquiposPorTarea()
**Archivo:** ackend/src/modules/tarea/tarea.service.ts

Similar a decrementarEquiposPorTarea() pero llama a equipoService.incrementarUsos().

## Escenarios cubiertos

| Acción | Antes (bug) | Después (fix) |
|--------|-------------|---------------|
| Marcar tarea (pendiente → completada) | Decrementa ✓ | Decrementa ✓ |
| Desmarcar tarea (completada → pendiente) | No hace nada ✗ | Incrementa ✓ |
| Marcar/desmarcar repetidamente | Pierde usos ✗ | Mantiene cuenta correcta ✓ |
| Equipo llega a 0 usos por última tarea | Se pone MANTENIMIENTO ✓ | Se pone MANTENIMIENTO ✓ |
| Desmarcar esa última tarea | Sigue en MANTENIMIENTO ✗ | Vuelve a DISPONIBLE ✓ |
