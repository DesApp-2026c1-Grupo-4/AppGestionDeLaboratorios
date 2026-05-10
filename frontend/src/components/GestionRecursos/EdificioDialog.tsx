import { useState, useEffect, useRef } from "react";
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
  const emptyForm = { nombre: "", ubicacion: "" };
  const [form, setForm] = useState(isEdit ? { nombre: edificio.nombre, ubicacion: edificio.ubicacion } : emptyForm);
  const [touched, setTouched] = useState(false);
  const wasOpen = useRef(false);

  useEffect(() => {
    if (open && !wasOpen.current) {
      setForm(edificio ? { nombre: edificio.nombre, ubicacion: edificio.ubicacion } : emptyForm);
      setTouched(false);
    }
    wasOpen.current = open;
  }, [open, edificio]);

  const errors = { nombre: !form.nombre.trim(), ubicacion: !form.ubicacion.trim() };
  const hasErrors = Object.values(errors).some(Boolean);

  const handleGuardar = () => {
    setTouched(true);
    if (hasErrors) return;
    onGuardar(form, edificio?.id);
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth fullScreen={isMobile}>
      <DialogTitle>{isEdit ? "Editar Edificio" : "Nuevo Edificio"}</DialogTitle>
      <DialogContent>
        <Stack spacing={2.5} sx={{ mt: 1 }}>
          <TextField
            label="Nombre"
            fullWidth
            value={form.nombre}
            onChange={e => setForm(f => ({ ...f, nombre: e.target.value }))}
            error={touched && errors.nombre}
            helperText={touched && errors.nombre ? "Requerido" : ""}
          />
          <TextField
            label="Ubicación"
            fullWidth
            placeholder="ej: Planta baja, ala norte"
            value={form.ubicacion}
            onChange={e => setForm(f => ({ ...f, ubicacion: e.target.value }))}
            error={touched && errors.ubicacion}
            helperText={touched && errors.ubicacion ? "Requerido" : ""}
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