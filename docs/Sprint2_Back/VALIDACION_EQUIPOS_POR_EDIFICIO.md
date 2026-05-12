# Validación de Disponibilidad de Equipos por Edificio

## Descripción
Esta funcionalidad verifica que los equipos físicos solicitados existan en el edificio correspondiente al laboratorio asignado. Si los equipos están en otro edificio y no son movibles, el sistema bloquea el pedido.

## Ubicación
- **Servicio**: `backend/src/modules/pedido/pedido.service.ts`
- **Método afectado**: `updateEstado()`
- **Servicios auxiliares**:
  - `backend/src/modules/reserva/reserva.service.ts`
  - `backend/src/modules/equipo/equipo.service.ts`
  - `backend/src/modules/recurso/recurso.service.ts`

## Lógica de Implementación

### Nuevo método en `reserva.service.ts` o crear en `equipo.service.ts`:
```typescript
async verificarEquiposPorEdificio(
  laboratorioId: number,
  pedidoRecursos: PedidoRecurso[]
): Promise<{ valido: boolean; errores: string[] }>
```

**Pasos:**
1. Obtener el edificio del laboratorio asignado:
   - `laboratorio = await laboratorioRepository.findOne({ where: { id: laboratorioId }, relations: ['edificio'] })`
   - `edificioId = laboratorio.edificioId`

2. Por cada recurso de tipo "equipo" en el pedido:
   - Obtener el recurso: `recurso = await recursoRepository.findOne({ where: { id: recursoId }, relations: ['edificio'] })`
   - Obtener los equipos físicos: `equipos = await equipoRepository.find({ where: { recursoId }, relations: ['recurso'] })`

3. Clasificar equipos:
   - **En mismo edificio**: equipo donde `equipo.recurso.edificioId === edificioId`
   - **En otro edificio**: equipo donde `equipo.recurso.edificioId !== edificioId`
   - **Movibles**: equipo con `esMovible = true` (pueden usarse en cualquier edificio)

4. Si la cantidad de equipos disponibles en el edificio (incluyendo movibles) < cantidad solicitada:
   - Registrar error
   - En el mensaje incluir: en qué edificios está disponible el equipo

### En método `updateEstado()` del `pedido.service.ts`:
1. Cuando se intenta cambiar estado a "En Curso" o "Aceptado":
   - Obtener los `pedidoRecursos` del pedido
   - Llamar al método de verificación
2. Si hay errores:
   - Lanzar `BadRequestException` con el mensaje de error detallando los edificios donde está disponible cada equipo

## Validaciones
- Solo se valida para recursos de tipo "equipo"
- Los equipos con `esMovible = true` se consideran disponibles para cualquier edificio
- El mensaje de error debe indicar en qué edificios está disponible el equipo

## Mensaje de Error
Formato:
```
El equipo [nombre] no está disponible en el edificio del laboratorio. Disponible en: [edificio1], [edificio2]
```

## Estados
- Si pasa: Se permite cambiar el estado del pedido
- Si falla: Se lanza excepción y NO se cambia el estado

## Consideraciones
- Esta validación es crítica para garantizar que los equipos estén físicamente donde se necesitan
- Debe ejecutarse después de validar superposición horaria
- Requiere que el pedido tenga laboratorio asignado y recursos de tipo equipo