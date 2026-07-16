# Plan: Botón "Reportar como fuera de servicio" en Editar Equipo

## Objetivo

Agregar un botón dentro del modal de edición de equipo (`EquipoDialog`) que permita reportar un equipo como "fuera de servicio", utilizando la misma lógica de negocio que el flujo de PostClase (mantenimiento) y revirtiendo todos los pedidos aceptados asociados a **Pendiente**.

## Comportamiento del backend al marcar "fuera de servicio"

### `HistorialEquipoService.create()` (historial-equipo.service.ts:29)

Al crear un historial con `estadoNuevo = "fuera_servicio"`:

1. Guarda el registro historial con `tipo = "desperfecto"` (o auto-detectado si hay `pedidoId`)
2. Actualiza `equipo.estado` a `FUERA_SERVICIO` mediante `actualizarEstadoEquipo()` (línea 96)
3. Llama a `pedidoService.reportarProblemasPorEquipoFueraDeServicio(equipoId, pedidoId)` (línea 98-103)

### `reportarProblemasPorEquipoFueraDeServicio()` (pedido.service.ts:1163)

Busca **todas las reservas** del equipo y para cada pedido **Aceptado** con fecha >= hoy:

1. Elimina movimientos de stock del pedido
2. Elimina reservas del pedido
3. Elimina tareas del pedido (hard delete)
4. Resetea `personalMantenimientoId` a null
5. Revierte estado del pedido a `"Pendiente"`
6. Registra en historial del pedido: `"El equipo {nombre} se encuentra fuera de servicio."`

Si se llama **sin** `pedidoId` (como en GestionRecursos), afecta **todos** los pedidos Aceptado que tengan el equipo reservado. Si se llama **con** `pedidoId` (como en PostClase), excluye ese pedido del procesamiento.

## Archivos a modificar

### 1. `frontend/src/hooks/useGestionRecursos.ts`

#### Nueva función: `reportarEquipoFueraServicio(id, comentario?)`

```typescript
const reportarEquipoFueraServicio = async (id: number, comentario?: string | null) => {
  const comentarioFinal = comentario
    ? `Equipo #${id} - ${comentario}`
    : `Equipo #${id} reportado como fuera de servicio`;

  await apiEquipos.createHistorial({
    equipoId: id,
    estadoNuevo: "fuera_servicio" as EstadoEquipo,
    comentario: comentarioFinal,
    tipo: "desperfecto",
  });

  setEquiposDetallados(prev =>
    prev.map(e => e.id === id ? { ...e, estado: "fuera_servicio" as EstadoEquipo } : e)
  );
  setEquipos(prev =>
    prev.map(e => e.id === id ? { ...e, estado: "fuera_servicio" as EstadoEquipo } : e)
  );
  mostrarSnackbar(`Equipo #${id} reportado como fuera de servicio`, "success");
  await refreshEquiposDetallados();
};
```

#### Fix: `editarEquipo()` — incluir ID en comentario y tipo correcto

Actual:
```typescript
await apiEquipos.createHistorial({
  equipoId: id,
  estadoNuevo: data.estado,
  comentario,
  tipo: "arreglo", // ❌ Bug: siempre "arreglo" incluso para fuera_servicio
});
```

Nuevo:
```typescript
const comentarioFinal = comentario
  ? `Equipo #${id} - ${comentario}`
  : `Equipo #${id} cambiado a "${estadoLabelMap[data.estado] ?? data.estado}"`;

await apiEquipos.createHistorial({
  equipoId: id,
  estadoNuevo: data.estado,
  comentario: comentarioFinal,
  tipo: data.estado === "fuera_servicio" ? "desperfecto" : "arreglo",
});
```

### 2. `frontend/src/hooks/usePostClase.ts`

#### Modificar `handleConfirmarCambioEstado()` — incluir ID en comentario

Actual:
```typescript
nuevo = await apiEquipos.createHistorial({
  equipoId: equipoTarget.id,
  pedidoId: pedido.id,
  estadoNuevo: estado,
  comentario,
  tipo: "desperfecto",
});
```

Nuevo:
```typescript
const comentarioFinal = comentario
  ? `Equipo #${equipoTarget.id} - ${comentario}`
  : `Equipo #${equipoTarget.id} reportado como "${estado === "mantenimiento" ? "Mantenimiento" : "Fuera de servicio"}"`;

nuevo = await apiEquipos.createHistorial({
  equipoId: equipoTarget.id,
  pedidoId: pedido.id,
  estadoNuevo: estado,
  comentario: comentarioFinal,
  tipo: "desperfecto",
});
```

### 3. `frontend/src/components/GestionRecursos/EquipoDialog.tsx`

- Agregar prop `onReportarFueraServicio?: (id: number, comentario?: string | null) => void`
- Agregar estado `confirmDialogOpen: boolean` y `reportComentario: string`
- Agregar botón **"Reportar como fuera de servicio"** en el área de acciones, visible solo cuando `isEdit`
- Al clickear el botón → abrir `Dialog` de confirmación con:
  - Título: "Reportar como fuera de servicio"
  - Mensaje de advertencia:  
    _"¿Estás seguro? Todos los pedidos aceptados que tengan este equipo reservado serán revertidos a **Pendiente** y se eliminarán sus reservas, tareas y movimientos de stock."_
  - `TextField` multiline para comentario opcional
  - Botón "Cancelar" (variant="outlined")
  - Botón "Confirmar" (color="error")
- Al confirmar → llamar `onReportarFueraServicio(equipo.id, comentario)` y cerrar el diálogo principal
- Al cancelar → cerrar solo el diálogo de confirmación

### 4. `frontend/src/components/GestionRecursos/EquiposTabla.tsx`

- Agregar `onReportarFueraServicio?: (id: number, comentario?: string | null) => void` a `EquiposTablaProps`
- Pasarlo a `<EquipoDialog>`

### 5. `frontend/src/pages/GestionRecursos.tsx`

- Pasar `reportarEquipoFueraServicio` como `onReportarFueraServicio` a `<EquiposTablaComp>`

## Flujo completo

```
Usuario abre Editar Equipo
  → Ve botón "Reportar como fuera de servicio"
  → Click → Dialog de confirmación con advertencia
    → Opcional: escribe comentario
    → Click "Confirmar"
      → useGestionRecursos.reportarEquipoFueraServicio(id, comentario)
        → apiEquipos.createHistorial({ equipoId, estadoNuevo: "fuera_servicio", comentario, tipo: "desperfecto" })
          → Backend:
            1. Guarda historial con comentario "Equipo #ID - ..."
            2. Actualiza equipo.estado = "fuera_servicio"
            3. reportarProblemasPorEquipoFueraDeServicio(equipoId, undefined)
               → Para cada pedido Aceptado con reserva del equipo:
                 - Elimina stock movements
                 - Elimina reservas
                 - Elimina tareas
                 - Resetea personalMantenimientoId
                 - Revierte a Pendiente
                 - Registra historial del pedido
        → Refresca tabla + snackbar
      → Cierra EquipoDialog
```

## Backend: sin cambios necesarios

El backend ya maneja:
- `POST /equipos/historial` con `estadoNuevo = "fuera_servicio"` → actualiza estado + revierte pedidos
- `PUT /equipos/:id` con `estado = "fuera_servicio"` → revierte pedidos

Solo se usa `createHistorial` (no PUT), que es la misma ruta que usa PostClase.
