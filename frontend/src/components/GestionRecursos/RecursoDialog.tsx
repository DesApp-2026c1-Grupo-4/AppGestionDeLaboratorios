import { useState, useEffect, useRef, useMemo } from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  MenuItem,
  Stack,
  Switch,
  TextField,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import type { Recurso, Edificio, RecursoSinId } from "../../utils/transformaciones";

interface RecursoDialogProps {
  open: boolean;
  tipoId: "material" | "reactivo";
  recurso: Recurso | null;
  edificios: Edificio[];
  onClose: () => void;
  onGuardar: (data: RecursoSinId, id?: number) => void;
}

export function RecursoDialog({ open, tipoId, recurso, edificios, onClose, onGuardar }: RecursoDialogProps) {
  const isEdit = !!recurso;
  const tipoLabel = tipoId === "material" ? "Material" : "Reactivo";
  const isMobile = useMediaQuery(useTheme().breakpoints.down("sm"));

  const emptyForm = useMemo(() => ({ nombre: "", edificio_id: 0, requiere_preparacion: false, es_reutilizable: false, unidad: "" }), []);
  const [form, setForm] = useState(isEdit ? { nombre: recurso!.nombre, edificio_id: recurso!.edificio_id, requiere_preparacion: recurso!.requiere_preparacion, es_reutilizable: recurso!.es_reutilizable, unidad: recurso!.unidad } : emptyForm);
  const [touched, setTouched] = useState({ nombre: false, unidad: false, edificio_id: false });
  const wasOpen = useRef(false);
  const lastActiveRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (open && !wasOpen.current) lastActiveRef.current = document.activeElement as HTMLElement | null;
  }, [open]);

  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | null = null;
    if (open && !wasOpen.current) {
      t = setTimeout(() => {
        if (recurso) {
          setForm({
            nombre: recurso.nombre,
            edificio_id: recurso.edificio_id,
            requiere_preparacion: recurso.requiere_preparacion,
            es_reutilizable: recurso.es_reutilizable,
            unidad: recurso.unidad,
          });
        } else {
          setForm(emptyForm);
        }
        setTouched({ nombre: false, unidad: false, edificio_id: false });
      }, 0);
    }
    wasOpen.current = open;
    return () => { if (t) clearTimeout(t); };
  }, [open, recurso, emptyForm]);

  const errors = {
    nombre: !form.nombre.trim(),
    unidad: !form.unidad.trim(),
    edificio_id: form.edificio_id === 0,
  };
  const hasErrors = Object.values(errors).some(Boolean);

  const handleGuardar = () => {
    setTouched({ nombre: true, unidad: true, edificio_id: true });
    if (hasErrors) return;
    onGuardar({ ...form, tipo_nombre: tipoId }, recurso?.id);
    onClose();
  };

  const handleBlur = (field: keyof typeof touched) => {
    setTouched(prev => ({ ...prev, [field]: true }));
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      fullScreen={isMobile}
      slotProps={{ transition: { onExited: () => { const lastActive = lastActiveRef.current; if (lastActive && document.contains(lastActive)) lastActive.focus(); } } }}
    >
      <DialogTitle>
        {isEdit ? `Editar ${tipoLabel}` : `Nuevo ${tipoLabel}`}
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2.5} sx={{ mt: 1 }}>
          <TextField
            label="Nombre"
            fullWidth
            value={form.nombre}
            onChange={e => setForm(f => ({ ...f, nombre: e.target.value }))}
            onBlur={() => handleBlur('nombre')}
            error={touched.nombre && errors.nombre}
            helperText={touched.nombre && errors.nombre ? "Requerido" : ""}
          />
          <TextField
            label="Unidad de medida"
            fullWidth
            placeholder="ej: litro, gramo, unidad, caja…"
            value={form.unidad}
            onChange={e => setForm(f => ({ ...f, unidad: e.target.value }))}
            onBlur={() => handleBlur('unidad')}
            error={touched.unidad && errors.unidad}
            helperText={touched.unidad && errors.unidad ? "Requerido" : ""}
          />
          <TextField
            select
            label="Edificio"
            fullWidth
            value={form.edificio_id || ""}
            onChange={e => setForm(f => ({ ...f, edificio_id: Number(e.target.value) }))}
            onBlur={() => handleBlur('edificio_id')}
            error={touched.edificio_id && errors.edificio_id}
            helperText={touched.edificio_id && errors.edificio_id ? "Requerido" : ""}
          >
            <MenuItem value={0}>Seleccionar edificio...</MenuItem>
            {edificios.map(e => (
              <MenuItem key={e.id} value={e.id}>{e.nombre} — {e.ubicacion}</MenuItem>
            ))}
          </TextField>
          <FormControlLabel
            control={
              <Switch
                checked={form.requiere_preparacion}
                onChange={e => setForm(f => ({ ...f, requiere_preparacion: e.target.checked }))}
                color="warning"
              />
            }
            label="Requiere preparación previa"
          />
          <FormControlLabel
            control={
              <Switch
                checked={form.es_reutilizable}
                onChange={e => setForm(f => ({ ...f, es_reutilizable: e.target.checked }))}
                color="primary"
              />
            }
            label="Es reutilizable"
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} variant="outlined">Cancelar</Button>
        <Button onClick={handleGuardar} variant="contained">
          {isEdit ? "Guardar cambios" : "Crear"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}