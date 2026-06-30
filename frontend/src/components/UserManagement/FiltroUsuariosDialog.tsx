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
      <DialogTitle sx={{ fontWeight: 700, pb: 1 }}>Filtrar usuarios</DialogTitle>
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
            sx={{ '& .MuiFormControlLabel-label': { fontWeight: 500, color: 'grey.600' } }}
          >
            <FormControlLabel value="Docente" control={<Radio size="small" sx={{ '&.Mui-checked': { color: 'primary.main' } }} />} label="Docente" />
            <FormControlLabel value="Mantenimiento" control={<Radio size="small" sx={{ '&.Mui-checked': { color: 'primary.main' } }} />} label="Mantenimiento" />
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
            sx={{ '& .MuiFormControlLabel-label': { fontWeight: 500, color: 'grey.600' } }}
          >
            <FormControlLabel value="activo" control={<Radio size="small" sx={{ '&.Mui-checked': { color: 'primary.main' } }} />} label="Activo" />
            <FormControlLabel value="inactivo" control={<Radio size="small" sx={{ '&.Mui-checked': { color: 'primary.main' } }} />} label="Inactivo" />
          </RadioGroup>
        </FormControl>
      </DialogContent>
      <Divider />
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button
          onClick={onClose}
          variant="outlined"
          sx={{ fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'error.main', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' } }}
        >
          Cancelar
        </Button>
        <Button
          onClick={handleLimpiar}
          variant="outlined"
          sx={{ fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'grey.700', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' } }}
        >
          Limpiar
        </Button>
        <Button
          onClick={handleAplicar}
          variant="outlined"
          disabled={!rolInput && !estadoInput}
          sx={{ fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'primary.main', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' } }}
        >
          Aplicar
        </Button>
      </DialogActions>
    </Dialog>
  );
}
