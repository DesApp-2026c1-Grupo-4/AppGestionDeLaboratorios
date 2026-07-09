import { useState, useEffect, useRef, useMemo } from "react";
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField, useMediaQuery, useTheme } from "@mui/material";
import type { Edificio } from "../../utils/transformaciones";

interface EdificioDialogProps {
  open: boolean;
  edificio: Edificio | null;
  onClose: () => void;
  onGuardar: (data: Omit<Edificio, "id">, id?: number) => void;
}

export function EdificioDialog({ open, edificio, onClose, onGuardar }: EdificioDialogProps) {
  const isEdit = !!edificio;
  const isMobile = useMediaQuery(useTheme().breakpoints.down("sm"));
  const emptyForm = useMemo(() => ({ nombre: "", ubicacion: "" }), []);
  const [form, setForm] = useState(isEdit ? { nombre: edificio!.nombre, ubicacion: edificio!.ubicacion } : emptyForm);
  const [touched, setTouched] = useState({ nombre: false, ubicacion: false });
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
        if (edificio) {
          setForm({ nombre: edificio.nombre, ubicacion: edificio.ubicacion });
        } else {
          setForm(emptyForm);
        }
        setTouched({ nombre: false, ubicacion: false });
      }, 0);
    }
    wasOpen.current = open;
    return () => { if (t) clearTimeout(t); };
  }, [open, edificio, emptyForm]);

  const errors = { nombre: !form.nombre.trim(), ubicacion: !form.ubicacion.trim() };
  const hasErrors = Object.values(errors).some(Boolean);

  const handleGuardar = () => {
    setTouched({ nombre: true, ubicacion: true });
    if (hasErrors) return;
    onGuardar(form, edificio?.id);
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
      <DialogTitle>{isEdit ? "Editar Edificio" : "Nuevo Edificio"}</DialogTitle>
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
            label="Ubicación"
            fullWidth
            placeholder="ej: Planta baja, ala norte"
            value={form.ubicacion}
            onChange={e => setForm(f => ({ ...f, ubicacion: e.target.value }))}
            onBlur={() => handleBlur('ubicacion')}
            error={touched.ubicacion && errors.ubicacion}
            helperText={touched.ubicacion && errors.ubicacion ? "Requerido" : ""}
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