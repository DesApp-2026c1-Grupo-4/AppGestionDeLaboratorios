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
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { format, parse } from "date-fns";
import { estados } from "../types";

interface Props {
  open: boolean;
  onClose: () => void;
  onApply: (fecha: string | undefined, estado: string | undefined) => void;
  onClear?: () => void;
  initialFecha?: string; // yyyy-MM-dd
  initialEstado?: string;
  lastActiveElementRef?: React.RefObject<HTMLElement | null>;
  hideEstadoControl?: boolean;
  hiddenEstadoOption?: string; // hide a specific estado option (e.g. "Aceptado")
}

export default function FiltroPedidosDialog({ open, onClose, onApply, onClear, initialFecha, initialEstado, lastActiveElementRef, hideEstadoControl, hiddenEstadoOption }: Props) {
  const [fechaInput, setFechaInput] = useState<Date | null>(() => (initialFecha ? parse(initialFecha, "yyyy-MM-dd", new Date()) : null));
  const [estadoInput, setEstadoInput] = useState<string>(initialEstado ?? "");

  const handleAplicar = () => {
    const fecha = fechaInput ? format(fechaInput, "yyyy-MM-dd") : undefined;
    const estado = estadoInput || undefined;
    onApply(fecha, estado);
  };

  const handleLimpiar = () => {
    setFechaInput(null);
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
      <DialogTitle>Filtrar pedidos</DialogTitle>
      <Divider />
      <DialogContent sx={{ pt: 3 }}>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Seleccione los filtros a aplicar
        </Typography>

        <DatePicker
          value={fechaInput}
          onChange={(newValue) => setFechaInput(newValue)}
          format="dd/MM/yyyy"
          slotProps={{ textField: { size: "small", fullWidth: true } }}
          shouldDisableDate={(date) => date?.getDay() === 0}
          minDate={new Date()}
        />

        <Divider sx={{ mb: 2, mt: 2 }} />

        {!hideEstadoControl && (
          <FormControl component="fieldset" fullWidth>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              Filtrar por estado
            </Typography>
            <RadioGroup
              row
              value={estadoInput}
              onChange={(e) => setEstadoInput(e.target.value)}
            >
              {estados
                .filter((s) => s !== hiddenEstadoOption)
                .map((estado) => (
                  <FormControlLabel key={estado} value={estado} control={<Radio />} label={estado} />
              ))}
            </RadioGroup>
          </FormControl>
        )}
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
          disabled={!fechaInput && !estadoInput}
        >
          Aplicar
        </Button>
      </DialogActions>
    </Dialog>
  );
}
