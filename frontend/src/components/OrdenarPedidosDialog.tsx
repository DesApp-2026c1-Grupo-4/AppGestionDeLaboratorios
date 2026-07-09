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
import SortIcon from "@mui/icons-material/SortOutlined";

export type SortField = "docente" | "fecha" | "laboratorio" | "creadoEn";
export type SortDirection = "asc" | "desc";

export interface SortConfig {
  field: SortField;
  direction: SortDirection;
}

const fieldLabels: Record<SortField, string> = {
  docente: "Docente",
  fecha: "Fecha",
  laboratorio: "Laboratorio",
  creadoEn: "Creación",
};

interface Props {
  open: boolean;
  onClose: () => void;
  onApply: (config: SortConfig) => void;
  onClear?: () => void;
  initialField?: SortField;
  initialDirection?: SortDirection;
  lastActiveElementRef?: React.RefObject<HTMLElement | null>;
  hideDocenteOption?: boolean;
}

export function OrdenarPedidosDialog({
  open,
  onClose,
  onApply,
  onClear,
  initialField = "creadoEn",
  initialDirection = "desc",
  lastActiveElementRef,
  hideDocenteOption = false,
}: Props) {
  const [field, setField] = useState<SortField>(initialField);
  const [direction, setDirection] = useState<SortDirection>(initialDirection);

  const handleAplicar = () => {
    onApply({ field, direction });
  };

  const handleLimpiar = () => {
    setField("creadoEn");
    setDirection("desc");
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
      <DialogTitle>Ordenar pedidos</DialogTitle>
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
            onChange={(e) => setField(e.target.value as SortField)}
          >
            {(Object.keys(fieldLabels) as SortField[]).filter((f) => !hideDocenteOption || f !== "docente").map((f) => (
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
            onChange={(e) => setDirection(e.target.value as SortDirection)}
          >
            <FormControlLabel value="asc" control={<Radio />} label="Ascendente (A-Z / más antiguo)" />
            <FormControlLabel value="desc" control={<Radio />} label="Descendente (Z-A / más reciente)" />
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
