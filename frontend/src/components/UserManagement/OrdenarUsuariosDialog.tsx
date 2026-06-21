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
import SortIcon from "@mui/icons-material/Sort";

export type UsuarioSortField = "nombre" | "apellido" | "rol" | "estado" | "creadoEn";
export type UsuarioSortDirection = "asc" | "desc";

export interface UsuarioSortConfig {
  field: UsuarioSortField;
  direction: UsuarioSortDirection;
}

const fieldLabels: Record<UsuarioSortField, string> = {
  nombre: "Nombre",
  apellido: "Apellido",
  rol: "Rol",
  estado: "Estado",
  creadoEn: "Creación",
};

interface Props {
  open: boolean;
  onClose: () => void;
  onApply: (config: UsuarioSortConfig) => void;
  onClear?: () => void;
  initialField?: UsuarioSortField;
  initialDirection?: UsuarioSortDirection;
  lastActiveElementRef?: React.RefObject<HTMLElement | null>;
}

export function OrdenarUsuariosDialog({
  open,
  onClose,
  onApply,
  onClear,
  initialField = "creadoEn",
  initialDirection = "asc",
  lastActiveElementRef,
}: Props) {
  const [field, setField] = useState<UsuarioSortField>(initialField);
  const [direction, setDirection] = useState<UsuarioSortDirection>(initialDirection);

  const handleAplicar = () => {
    onApply({ field, direction });
  };

  const handleLimpiar = () => {
    setField("creadoEn");
    setDirection("asc");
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
      <DialogTitle>Ordenar usuarios</DialogTitle>
      <Divider />
      <DialogContent sx={{ pt: 3 }}>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Seleccione el campo y dirección de ordenamiento
        </Typography>

        <FormControl component="fieldset" fullWidth>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            Ordenar por
          </Typography>
          <RadioGroup
            value={field}
            onChange={(e) => setField(e.target.value as UsuarioSortField)}
          >
            {(Object.keys(fieldLabels) as UsuarioSortField[]).map((f) => (
              <FormControlLabel key={f} value={f} control={<Radio />} label={fieldLabels[f]} />
            ))}
          </RadioGroup>
        </FormControl>

        <Divider sx={{ mb: 2, mt: 2 }} />

        <FormControl component="fieldset" fullWidth>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            Dirección
          </Typography>
          <RadioGroup
            value={direction}
            onChange={(e) => setDirection(e.target.value as UsuarioSortDirection)}
          >
            <FormControlLabel value="asc" control={<Radio />} label="Ascendente (A-Z)" />
            <FormControlLabel value="desc" control={<Radio />} label="Descendente (Z-A)" />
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
          startIcon={<SortIcon />}
          sx={{ textTransform: "none" }}
        >
          Ordenar
        </Button>
      </DialogActions>
    </Dialog>
  );
}
