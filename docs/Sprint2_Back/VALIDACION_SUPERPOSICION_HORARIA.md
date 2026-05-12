# Validación de Superposición Horaria

## Descripción
Esta funcionalidad controla que no existan dos pedidosapproved que ocupen el mismo laboratorio en la misma fecha y jornada. La validación se ejecuta al evaluar un pedido (cuando cambia de estado Pendiente a En Curso).

## Ubicación
- **Servicio**: `backend/src/modules/pedido/pedido.service.ts`
- **Método afectado**: `updateEstado()`
- **Servicio auxiliar**: `backend/src/modules/reserva/reserva.service.ts` (para consultas de disponibilidad)

## Lógica de Implementación

### Nuevo método en `reserva.service.ts`:
```typescript
async verificarDisponibilidadLaboratorio(
  laboratorioId: number,
  fecha: string,
  jornada: string
): Promise<boolean>
```
- Consulta la tabla `ReservaLaboratorio`
- Busca registros con mismo `laboratorioId`, `fecha`, `jornada`
- Retorna `true` si hay conflicto (ya existe reserva), `false` si está libre

### En método `updateEstado()` del `pedido.service.ts`:
1. Cuando se intenta cambiar estado a "En Curso" (o "Aceptado"):
   - Obtener el `laboratorioId` asignado al pedido
   - Obtener `fecha` y `jornada` del pedido
   - Llamar a `reservaService.verificarDisponibilidadLaboratorio()`
2. Si retorna true (ya hay reserva):
   - Lanzar `BadRequestException` con mensaje: `"El laboratorio ya está reservado para el [fecha] en la jornada [jornada]. Seleccione otro laboratorio o horario."`

## Validaciones
- Solo se valida si el pedido tiene laboratorio asignado
- Solo se valida al evaluar (transición Pendiente → En Curso → Aceptado)
- La validación consulta solo reservas existentes (pedidos aceptados)

## Estados
- Si pasa: Se permite cambiar el estado del pedido
- Si falla: Se lanza excepción y NO se cambia el estado

## Consideraciones
- Esta validación es crítica para evitar doble-booking
- Se debe ejecutar antes de crear las reservas en `reservaService.createFromPedido()`
- Requiere que el pedido tenga laboratorio asignado previamente