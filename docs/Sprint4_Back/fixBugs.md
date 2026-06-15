# Fix: estadística del calendario no considera turnos

## Bug
En el panel de métricas del calendario, `totalLaboratorios` era simplemente la cantidad de laboratorios registrados (ej: 10). No consideraba que cada laboratorio puede usarse en múltiples turnos (Mañana, Tarde, Noche). La ocupación real debería calcularse sobre la **capacidad total del día** = laboratorios × turnos.

## Causa raíz
En `backend/src/modules/reserva/reserva.service.ts:756`:
- `totalLaboratorios = laboratorioRepository.count()` — solo cuenta labs
- `laboratoriosOcupados` cuenta labs únicos con al menos una reserva en el día
- No se multiplica por la cantidad de turnos para obtener la capacidad real

## Cambios

### 1. Backend — getOcupacion() ahora calcula capacidad total
**Archivo:** `backend/src/modules/reserva/reserva.service.ts`

- `totalCapacidad = totalLabs * 3` (Mañana, Tarde, Noche)
- `laboratoriosOcupados` suma los ocupados de cada jornada (no únicos del día)
- `laboratoriosLibres = totalCapacidad - laboratoriosOcupados`
- Ocupación por jornada sigue usando `totalLabs` como base

### 2. Frontend — etiqueta actualizada
**Archivo:** `frontend/src/components/CalendarioReservas/PanelMetricasDia.tsx`

- `"TOTAL LABORATORIOS"` → `"CAPACIDAD TOTAL"`

## Escenarios cubiertos

| Escenario | Antes (bug) | Después (fix) |
|-----------|-------------|---------------|
| 10 labs, 0 reservas | 0/10 = 0% | 0/30 = 0% |
| 10 labs, 5 labs ocupados en 1 turno | 5/10 = 50% | 5/30 = 16.67% |
| 10 labs, 5 en Mañana + 3 en Tarde + 2 en Noche | 5/10 = 50% (solo únicos) | 10/30 = 33.33% |
| 10 labs, 10 labs ocupados en los 3 turnos | 10/10 = 100% | 30/30 = 100% |

✅ Implementado.

---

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

✅ Implementado.
