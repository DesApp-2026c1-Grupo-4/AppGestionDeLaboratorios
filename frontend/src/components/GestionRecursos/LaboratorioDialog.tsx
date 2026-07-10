import { useState, useEffect, useRef, useMemo } from "react";
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, InputAdornment, MenuItem, Stack, TextField, useMediaQuery, useTheme } from "@mui/material";
import type { Laboratorio, Edificio } from "../../utils/transformaciones";

interface LaboratorioDialogProps {
  open: boolean;
  laboratorio: Laboratorio | null;
  edificios: Edificio[];
  onClose: () => void;
  onGuardar: (data: Omit<Laboratorio, "id">, id?: number) => void;
}

export function LaboratorioDialog({ open, laboratorio, edificios, onClose, onGuardar }: LaboratorioDialogProps) {
  const isEdit = !!laboratorio;
  const isMobile = useMediaQuery(useTheme().breakpoints.down("sm"));
  const emptyForm = useMemo(() => ({ nombre: "", capacidad: 0, edificio_id: 0 }), []);
  const [form, setForm] = useState(isEdit ? { nombre: laboratorio!.nombre, capacidad: laboratorio!.capacidad, edificio_id: laboratorio!.edificio_id } : emptyForm);
  const [touched, setTouched] = useState({ nombre: false, capacidad: false, edificio_id: false });
  const wasOpen = useRef(false);
  const lastActiveRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (open && !wasOpen.current) {
      const active = document.activeElement as HTMLElement | null;
      if (active) active.blur();
      lastActiveRef.current = active;
    }
  }, [open]);

  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | null = null;
    if (open && !wasOpen.current) {
      t = setTimeout(() => {
        if (laboratorio) {
          setForm({ nombre: laboratorio.nombre, capacidad: laboratorio.capacidad, edificio_id: laboratorio.edificio_id });
        } else {
          setForm(emptyForm);
        }
        setTouched({ nombre: false, capacidad: false, edificio_id: false });
      }, 0);
    }
    wasOpen.current = open;
    return () => { if (t) clearTimeout(t); };
  }, [open, laboratorio, emptyForm]);

  const errors = { nombre: !form.nombre.trim(), capacidad: form.capacidad <= 0, edificio_id: form.edificio_id === 0 };
  const hasErrors = Object.values(errors).some(Boolean);

  const handleGuardar = () => {
    setTouched({ nombre: true, capacidad: true, edificio_id: true });
    if (hasErrors) return;
    onGuardar(form, laboratorio?.id);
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
      <DialogTitle>{isEdit ? "Editar Laboratorio" : "Nuevo Laboratorio"}</DialogTitle>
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
            label="Capacidad (alumnos)"
            type="number"
            fullWidth
            value={form.capacidad || ""}
            onChange={e => setForm(f => ({ ...f, capacidad: Number(e.target.value) }))}
            onBlur={() => handleBlur('capacidad')}
            error={touched.capacidad && errors.capacidad}
            helperText={touched.capacidad && errors.capacidad ? "Debe ser mayor a 0" : ""}
            slotProps={{
              input: { endAdornment: <InputAdornment position="end">alumnos</InputAdornment> },
            }}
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