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

### 3. `pedido.service.ts`

Nuevo método `reportarProblema(id, descripcion)` — Opción A (final):

```
1. Validar pedido existe y estado === "Aceptado"
2. Obtener movimientos stock del pedido (getMovimientosByPedido)
3. Por cada movimiento:
   - deleteMovimiento(mov.id) → restaura stock si es desecho, borra registro si es en_uso
4. reservaService.deleteByPedido(id)
5. tareaService.hardDeleteByPedido(id)
6. pedidoRepository.update(id, { personalMantenimientoId: null, estado: Pendiente })
7. historialService.registrarCambio(id, REPORTE_PROBLEMA, descripción)
```

**Traza:** Solo en `historial_pedido`. `movimiento_stock` queda limpio del pedido.

### 4. `pedido.controller.ts`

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
| Stock `desecho` | Consumido | Restaurado vía `deleteMovimiento` |
| Stock `en_uso` | Sin cambios | Solo se borra el registro |
| `movimiento_stock` | `desecho`, `en_uso` | Vacío (sin registros del pedido) |
| `historial_pedido` | — | Entrada "Reporte Problema" |
| Reservas | Ocupadas | Liberadas |
| Tareas pre/post-clase | Activas | Borrado físico directo |
| Personal mantenimiento | Asignado | `null` (disponible para otros pedidos) |
| Visibilidad en Mantenimiento | Aparece en su listado | Ya no aparece |

---

## Correcciones posteriores

### 1. Bug en `reserva.service.ts` — `deleteByPedido` seteaba `laboratorioId = null` en equipos

**Problema:** Al eliminar reservas se ejecutaba `UPDATE equipo SET laboratorioId = null` sobre cada equipo reservado. El `laboratorioId` representa la asignación física del equipo (solo editable desde Gestión de Recursos), no un dato transitorio de la reserva.

**Fix:** Se eliminó el bloque completo (líneas 446-453):

```diff
-    const reservasEquipo = await this.reservaEquipoRepo.find({
-      where: { pedidoId },
-    });
-
-    for (const re of reservasEquipo) {
-      await this.equipoRepository
-        .createQueryBuilder()
-        .update(Equipo)
-        .set({ laboratorioId: null as any })
-        .where('id = :id', { id: re.equipoId })
-        .execute();
-    }
-
     await this.reservaRecursoRepo.delete({ pedidoId });
     await this.reservaEquipoRepo.delete({ pedidoId });
```

### 2. Bug en `pedido.service.ts` — `reportarProblemasPorEquipoFueraDeServicio`

**Problema:** El método (usado desde PostClase cuando un equipo pasa a `fuera_servicio`):
- Afectaba al **pedido actual** (el que originó el reporte), cuando no debería modificarlo
- No consideraba la **jornada** para pedidos del mismo día, revertiendo pedidos que ya ocurrieron

**Fix:** Se agregó parámetro opcional `pedidoActualId` con lógica de filtrado:

```diff
  async reportarProblemasPorEquipoFueraDeServicio(
    equipoId: number,
+   pedidoActualId?: number,
  ): Promise<{ pedidosAfectados: number }> {
```

Reglas aplicadas por pedido afectado:
| Condición | Acción |
|-----------|--------|
| `pedidoId === pedidoActualId` | **Skip** — no se modifica |
| `fecha < today` | **Skip** — ya pasó |
| `fecha == today` y `jornada <= jornada_actual` | **Skip** — ya pasó o está ocurriendo |
| `fecha == today` y `jornada > jornada_actual` | **Revierte** — aún no ocurrió |
| `fecha > today` | **Revierte** — futuro |

Orden de jornadas: `Mañana (0) < Tarde (1) < Noche (2)`.

### 3. Caller en `historial-equipo.service.ts`

Se actualizó la llamada para pasar el `pedidoId` del reporte:

```diff
  await this.pedidoService.reportarProblemasPorEquipoFueraDeServicio(
    dto.equipoId,
+   dto.pedidoId,
  );
```

### 4. Nota: Eliminación del reporte de fuera de servicio

`DELETE /equipos/historial/:id` solo restaura el **estado del equipo** al historial anterior (o `disponible` si no hay más registros). Los pedidos revertidos quedan en **Pendiente** y deben re-evaluarse manualmente por un Gestor. No se puede restaurar automáticamente porque los hard-deletes de reservas, stock y tareas son irreversibles.
