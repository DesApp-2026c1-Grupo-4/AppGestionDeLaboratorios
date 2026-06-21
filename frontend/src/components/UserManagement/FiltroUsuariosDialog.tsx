import { useState } from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  FormControlLabel,
  Radio,
  RadioGroup,
  Typography,
} from "@mui/material";

interface Props {
  open: boolean;
  onClose: () => void;
  onApply: (rol: string | undefined, estado: string | undefined) => void;
  onClear?: () => void;
  initialRol?: string;
  initialEstado?: string;
  lastActiveElementRef?: React.RefObject<HTMLElement | null>;
}

export function FiltroUsuariosDialog({
  open,
  onClose,
  onApply,
  onClear,
  initialRol,
  initialEstado,
  lastActiveElementRef,
}: Props) {
  const [rolInput, setRolInput] = useState<string>(initialRol ?? "");
  const [estadoInput, setEstadoInput] = useState<string>(initialEstado ?? "");

  const handleAplicar = () => {
    const rol = rolInput || undefined;
    const estado = estadoInput || undefined;
    onApply(rol, estado);
  };

  const handleLimpiar = () => {
    setRolInput("");
    setEstadoInput("");
    if (onClear) onClear();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="xs"
      slotProps={{
        transition: {
          onExited: () => {
            const lastActive = lastActiveElementRef?.current;
            if (lastActive && document.contains(lastActive)) {
              lastActive.focus();
            }
          },
        },
      }}
    >
      <DialogTitle>Filtrar usuarios</DialogTitle>
      <Divider />
      <DialogContent sx={{ pt: 3 }}>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Seleccione los filtros a aplicar
        </Typography>

        <FormControl component="fieldset" fullWidth>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            Filtrar por rol
          </Typography>
          <RadioGroup
            row
            value={rolInput}
            onChange={(e) => setRolInput(e.target.value)}
          >
            <FormControlLabel value="Docente" control={<Radio />} label="Docente" />
            <FormControlLabel value="Mantenimiento" control={<Radio />} label="Mantenimiento" />
            <FormControlLabel value="Gestor" control={<Radio />} label="Gestor" />
          </RadioGroup>
        </FormControl>

        <Divider sx={{ mb: 2, mt: 2 }} />

        <FormControl component="fieldset" fullWidth>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            Filtrar por estado
          </Typography>
          <RadioGroup
            row
            value={estadoInput}
            onChange={(e) => setEstadoInput(e.target.value)}
          >
            <FormControlLabel value="activo" control={<Radio />} label="Activo" />
            <FormControlLabel value="inactivo" control={<Radio />} label="Inactivo" />
          </RadioGroup>
        </FormControl>
      </DialogContent>
      <Divider />
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} color="inherit" sx={{ textTransform: "none" }}>
          Cancelar
        </Button>
        <Button onClick={handleLimpiar} color="inherit" sx={{ textTransform: "none" }}>
          Limpiar
        </Button>
        <Button
          onClick={handleAplicar}
          variant="contained"
          sx={{ textTransform: "none" }}
          disabled={!rolInput && !estadoInput}
        >
          Aplicar
        </Button>
      </DialogActions>
    </Dialog>
  );
}
