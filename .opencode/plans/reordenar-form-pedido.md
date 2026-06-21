# Plan: Reordenar formulario de pedido y fix nombres de recursos

## Problemas

1. **Orden incorrecto del form**: El RadioGroup de modo de creación está en un `Paper` separado ANTES de `InformacionPedido`, cuando debe ir en el flujo normal (entre Docente y Laboratorio).

2. **Nombres de recursos vacíos**: Al seleccionar una actividad predefinida, los items de recursos se crean con `nombre: ""`, mostrando solo "Cantidad: 10" sin el nombre del recurso.

## Cambios requeridos

### 1. `frontend/src/components/FormPedidoYEditarPedido/InformacionPedido.tsx`

**Nuevas props:**

| Prop | Tipo | Descripción |
|------|------|-------------|
| `modoActividad` | `"desde_cero" \| "predefinida"` | Modo actual de creación |
| `onModoActividadChange` | `(val: "desde_cero" \| "predefinida") => void` | Handler cambio de modo |
| `actividades` | `Actividad[]` | Lista de actividades predefinidas |
| `selectedActividadId` | `number` | ID de actividad seleccionada |
| `onActividadChange` | `(id: number) => void` | Handler selección de actividad |

**Nuevo UI entre Docente y Laboratorio:**

```tsx
{/* RadioGroup: modo de creación */}
<FormControl component="fieldset">
  <RadioGroup row value={modoActividad} onChange={...}>
    <FormControlLabel value="desde_cero" control={<Radio />} label="Actividad nueva" />
    <FormControlLabel value="predefinida" control={<Radio />} label="Actividad Predefinida" />
  </RadioGroup>
</FormControl>

{/* Campo condicional de actividad */}
{modoActividad === "desde_cero" ? (
  <Controller name="actividad" control={control} ...>
    <TextField ... />  {/* existente */}
  </Controller>
) : (
  <FormControl fullWidth>
    <InputLabel>Actividad</InputLabel>
    <Select value={selectedActividadId} onChange={...}>
      {actividades.map(a => <MenuItem key={a.id} value={a.id}>{a.nombre}</MenuItem>)}
    </Select>
  </FormControl>
)}
```

Esto elimina la necesidad del `Controller` para `actividad` cuando se usa modo predefinida (el Select actualiza el nombre vía `onActividadChange`).

### 2. `frontend/src/pages/FormPedido/FormPedido.tsx`

**a) Eliminar el `Paper` separado del RadioGroup** (actualmente antes del `InformacionPedido`). Ya no es necesario porque el RadioGroup vive dentro de `InformacionPedido`.

**b) Fix `handleActividadChange`** para poblar nombres desde `recursosAgrupados`:

```typescript
const handleActividadChange = (actividadId: number) => {
  const actividad = actividades.find((a) => a.id === actividadId);
  if (!actividad) return;

  // Construir lookup de nombre por recursoId
  const recursoMap = new Map<number, string>();
  if (recursosAgrupados) {
    for (const r of recursosAgrupados.equipos) recursoMap.set(r.id, r.nombre);
    for (const r of recursosAgrupados.materiales) recursoMap.set(r.id, r.nombre);
    for (const r of recursosAgrupados.reactivos) recursoMap.set(r.id, r.nombre);
  }

  setValue("actividad", actividad.nombre);
  if (actividad.laboratorioId) setValue("laboratorioId", actividad.laboratorioId);

  const equipos: RecursoItemForm[] = [];
  const materiales: RecursoItemForm[] = [];
  const reactivos: RecursoItemForm[] = [];

  for (const r of actividad.recursos) {
    const item: RecursoItemForm = {
      recursoId: r.recursoId,
      nombre: recursoMap.get(r.recursoId) ?? "",
      cantidad: Number(r.cantidad),
    };
    if (r.tipoId === 1) equipos.push(item);
    else if (r.tipoId === 2) materiales.push(item);
    else if (r.tipoId === 3) reactivos.push(item);
  }
  ...
};
```

**c) Pasar nuevas props a `<InformacionPedido>`:**

```tsx
<InformacionPedido
  control={control}
  errors={errors}
  laboratorios={laboratorios}
  docentes={docentes}
  modo="crear"
  modoActividad={modoActividad}
  onModoActividadChange={(val) => {
    setModoActividad(val);
    if (val === "desde_cero") {
      setValue("actividad", "");
      setSelectedActividadId(0);
      setEquipos([]);
      setMateriales([]);
      setReactivos([]);
    }
  }}
  actividades={actividades}
  selectedActividadId={selectedActividadId}
  onActividadChange={handleActividadChange}
/>
```

### 3. Importaciones

`InformacionPedido.tsx` debe importar:
- `RadioGroup`, `FormControlLabel`, `Radio` desde `@mui/material`
- `Actividad` desde `../../types`
- Ya tiene `FormControl`, `InputLabel`, `Select`, `MenuItem`

## Archivos a modificar (2)

| Archivo | Líneas aprox. | Cambio |
|---------|--------------|--------|
| `frontend/src/components/FormPedidoYEditarPedido/InformacionPedido.tsx` | ~250 | +15 props, +40 UI (RadioGroup + condicional) |
| `frontend/src/pages/FormPedido/FormPedido.tsx` | ~380 | -20 (eliminar Paper), +10 (fix handler), +5 (nuevas props) |

## Comportamiento final

1. Usuario elige "Actividad nueva" → se muestra TextField para escribir actividad manualmente
2. Usuario elige "Actividad Predefinida" → se oculta TextField, aparece Select con lista de actividades
3. Al seleccionar actividad predefinida → se autocompletan actividad (nombre), laboratorio, equipos/materiales/reactivos con **nombres reales** y cantidades mínimas
4. Usuario puede modificar cantidades y eliminar/agregar recursos como antes
