# Auto-expiracion de pedidos vencidos ✅ IMPLEMENTADO

## Problema

Pedidos en estado `Pendiente` o `En Curso` cuya fecha ya pasó no se actualizan automáticamente, quedando como "activos" cuando ya no tienen sentido.

## Solución

Método `autoExpiarVencidos()` en `PedidoService` que se ejecuta al inicio de los endpoints de listado.

### Método

```typescript
private async autoExpiarVencidos(): Promise<void> {
  const hoy = new Date().toISOString().split('T')[0];

  const vencidos = await this.pedidoRepository.find({
    where: [
      { estado: EstadoPedido.PENDIENTE },
      { estado: EstadoPedido.EN_CURSO },
    ],
  });

  for (const pedido of vencidos) {
    if (pedido.fecha < hoy) {
      const estadoAnterior = pedido.estado;
      await this.pedidoRepository.update(pedido.id, {
        estado: EstadoPedido.RECHAZADO,
        justificacion: 'Rechazado automáticamente por fecha vencida',
      });

      await this.historialService.registrarCambio(
        pedido.id,
        EventoPedido.CAMBIO_ESTADO,
        `Estado cambiado de ${estadoAnterior} → Rechazado (fecha vencida).`,
      );
    }
  }
}
```

### Donde se llama

| Método del service | Endpoint | Ubicación |
|--------------------|----------|-----------|
| `findAll()` | `GET /pedidos` | Al inicio, antes del QueryBuilder |
| `contarPorFechaYJornada()` | `GET /pedidos/cantidad` | Al inicio, antes del count |

## Archivos modificados (1)

| Archivo | Cambio |
|---------|--------|
| `pedido.service.ts` | + método `autoExpiarVencidos()` + llamado en `findAll()` y `contarPorFechaYJornada()` |

## Sin cambios

- Controllers, DTOs, entities, frontend
- Se reusa `EventoPedido.CAMBIO_ESTADO` existente para el historial

## Comportamiento esperado

1. Usuario abre "Mis pedidos", "Pedidos (mantenimiento)" o calendario
2. Antes de devolver la lista, el backend busca pedidos Pendiente/EnCurso con fecha pasada
3. Los cambia a Rechazado con justificacion y registra en historial
4. La respuesta de `GET /pedidos` ya refleja el cambio
