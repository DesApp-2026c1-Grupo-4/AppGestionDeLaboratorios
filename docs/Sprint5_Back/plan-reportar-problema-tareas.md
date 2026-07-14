# Plan: Botón "Reportar Problema" en Tareas Pre-Clase (Mantenimiento)

## Workflow

1. Mantenimiento está en TareasPedido (pestaña pre-clase, pedido estado "Aceptado")
2. Hace clic en "Reportar Problema"
3. Dialog con textarea (mín 5 caracteres)
4. Confirma → `POST /pedidos/:id/reportar-problema { descripcion }`
5. Backend procesa y devuelve pedido actualizado
6. Snackbar "Problema reportado." + navigate a `/mantenimiento/pedidos`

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

### 3. `stock.service.ts`

Nuevo método — borrar registro de `movimiento_stock` sin modificar stock:

```ts
async eliminarRegistroMovimiento(id: number): Promise<{ success: boolean }> {
  const movimiento = await this.movimientoStockRepository.findOneBy({ id });
  if (!movimiento) {
    throw new NotFoundException(`Movimiento con ID ${id} no encontrado`);
  }
  await this.movimientoStockRepository.remove(movimiento);
  return { success: true };
}
```

### 4. `pedido.service.ts`

Nuevo método `reportarProblema(id, descripcion)`:

```
1. Validar pedido existe y estado === "Aceptado"
2. Obtener movimientos stock del pedido (getMovimientosByPedido)
3. Por cada movimiento tipo 'desecho':
   - Si recurso.requierePreparacion → skip (stock derivado de sustancias)
   - Sino → createMovimiento({ mismo recurso/edificio/cantidad, tipo: 'ingreso', pedidoId: id })
4. Por cada movimiento (todos, desecho y en_uso):
   - eliminarRegistroMovimiento(mov.id) → borra el registro original sin modificar stock
5. reservaService.deleteByPedido(id) → libera laboratorio + recursos + equipos
6. tareaService.hardDeleteByPedido(id) → borrado físico de todas las tareas
7. pedidoRepository.update(id, { personalMantenimientoId: null, estado: Pendiente })
8. historialService.registrarCambio(id, REPORTE_PROBLEMA, descripción)
```

**Traza en `movimiento_stock`:**

| Paso | Registros |
|---|---|
| Al aprobar | `desecho -10` (recursos no reutilizables), `en_uso -2` (equipos/reutilizables) |
| Al reportar | Se crea `ingreso +10` (restaura stock). Se borran los registros originales `desecho` y `en_uso` |
| Resultado final | Solo queda `ingreso +10` como evidencia del reingreso |
| Al re-aprobar | Se crean movimientos frescos sin conflictos de unicidad |

### 5. `pedido.controller.ts`

```ts
@Post(':id/reportar-problema')
@HttpCode(HttpStatus.OK)
@ApiOperation({ summary: 'Reportar problema en pedido aprobado y revertir a Pendiente' })
reportarProblema(@Param('id') id: string, @Body() body: { descripcion: string }) {
  return this.pedidoService.reportarProblema(+id, body.descripcion);
}
```

### 6. `types.ts` (frontend)

Agregar al union type `TipoCambio`:

```ts
| "reporte_problema"
```

### 7. `HistorialCambios.tsx`

Agregar entrada en `tipoCambioConfig`:

```ts
reporte_problema: {
  label:     "Reporte Problema",
  icon:      <WarningAmberOutlined fontSize="small" />,
  chipColor: "error",
  dotColor:  "#c62828",
},
```

## Frontend

### 8. `api.ts`

```ts
apiPedidos.reportarProblema = (id: number, descripcion: string) =>
  api.post(`/pedidos/${id}/reportar-problema`, { descripcion }).then(r => r.data)
```

### 9. `TareasPedido.tsx`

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
- On submit: loading → `apiPedidos.reportarProblema(id, descripcion)` → snackbar "Problema reportado." → navigate(`/mantenimiento/pedidos`)

## Efectos del reporte

| Aspecto | Antes (Aceptado) | Después (Pendiente) |
|---|---|---|
| Stock `desecho` | Consumido | Restaurado (vía `ingreso` + borrado original) |
| Stock `en_uso` | Sin cambios | Sin cambios (solo se borra el registro) |
| `movimiento_stock` | `desecho`, `en_uso` | Solo `ingreso` como evidencia |
| `historial_pedido` | — | Entrada "Reporte Problema" |
| Reservas | Ocupadas | Liberadas |
| Tareas pre/post-clase | Activas | Borrado físico directo |
| Personal mantenimiento | Asignado | `null` (disponible para otros pedidos) |
| Visibilidad en Mantenimiento | Aparece en su listado | Ya no aparece |
