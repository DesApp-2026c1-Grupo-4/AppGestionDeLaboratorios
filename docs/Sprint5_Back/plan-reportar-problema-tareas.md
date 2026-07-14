# Plan: Botón "Reportar Problema" en Tareas Pre-Clase (Mantenimiento)

## Workflow

1. Mantenimiento está en TareasPedido (pestaña pre-clase, pedido estado "Aceptado")
2. Hace clic en "Reportar Problema"
3. Dialog con textarea (mín 5 caracteres)
4. Confirma → `POST /pedidos/:id/reportar-problema { descripcion }`
5. Backend procesa y devuelve pedido actualizado
6. Snackbar + navigate a `/mantenimiento/pedidos`

## Backend

### 1. `historial-pedido.entity.ts`

Agregar al enum `EventoPedido`:

```ts
REPORTE_PROBLEMA = 'reporte_problema'
```

### 2. `tarea.service.ts`

Nuevo método — borrado físico directo (sin historial individual):

```ts
async hardDeleteByPedido(pedidoId: number): Promise<number> {
  const result = await this.tareaRepository.delete({ pedidoId });
  return result.affected ?? 0;
}
```

### 3. `pedido.service.ts`

Nuevo método `reportarProblema(id, descripcion)`:

```
1. Validar pedido existe y estado === "Aceptado"
2. Obtener movimientos stock del pedido (getMovimientosByPedido)
3. Por cada movimiento tipo 'desecho':
   - Si recurso.requierePreparacion → skip (stock derivado de sustancias)
   - Sino → createMovimiento({ mismo recurso/edificio/cantidad, tipo: 'ingreso', pedidoId: id })
4. reservaService.deleteByPedido(id) → libera laboratorio + recursos + equipos
5. tareaService.hardDeleteByPedido(id) → borrado físico de todas las tareas
6. pedidoRepository.update(id, { personalMantenimientoId: null, estado: Pendiente })
7. historialService.registrarCambio(id, REPORTE_PROBLEMA, descripción)
```

### 4. `pedido.controller.ts`

```ts
@Post(':id/reportar-problema')
@HttpCode(HttpStatus.OK)
@ApiOperation({ summary: 'Reportar problema en pedido aprobado y revertir a Pendiente' })
reportarProblema(@Param('id') id: string, @Body() body: { descripcion: string }) {
  return this.pedidoService.reportarProblema(+id, body.descripcion);
}
```

## Frontend

### 5. `api.ts`

```ts
apiPedidos.reportarProblema = (id: number, descripcion: string) =>
  api.post(`/pedidos/${id}/reportar-problema`, { descripcion }).then(r => r.data)
```

### 6. `TareasPedido.tsx`

**Condiciones del botón:**
```
esMantenimiento === true
&& pedido.estado === "Aceptado"
&& tipoActivo === "pre-clase"
```

**Elementos a agregar:**
- `esMantenimiento` derivado de `currentUser?.role`
- Estado: `reportModalOpen`, `descripcionReporte`, `reportando`
- Botón `<Button color="error" variant="outlined">Reportar Problema</Button>` en encabezado de pre-clase
- `<Dialog>` con `<TextField multiline minRows={3} />`, contador, validación >= 5 chars
- On submit: loading → `apiPedidos.reportarProblema(id, descripcion)` → snackbar → navigate(`/mantenimiento/pedidos`)

## Efectos del reporte

| Aspecto | Antes (Aceptado) | Después (Pendiente) |
|---|---|---|
| Stock `desecho` | Consumido | Restaurado (vía `ingreso`) — con trazabilidad |
| Stock `en_uso` | Sin cambios | Sin cambios |
| Reservas | Ocupadas | Liberadas |
| Tareas pre/post-clase | Activas | Borrado físico directo |
| Personal mantenimiento | Asignado | `null` (disponible para otros pedidos) |
| Visibilidad en Mantenimiento | Aparece en su listado | Ya no aparece |
