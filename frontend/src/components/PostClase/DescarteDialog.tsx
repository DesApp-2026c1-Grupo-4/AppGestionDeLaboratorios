import { useState } from "react";
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { DeleteSweep, Edit } from "@mui/icons-material";

interface EntradaDescarte {
  movimientoId: number;
  cantidad:     number;
}

interface DescarteDialogProps {
  open:           boolean;
  recursoNombre:  string;
  recursoUnidad:  string;
  tipo:           "expirado" | "rotura";
  cantidadMaxima: number;
  existente:      EntradaDescarte | null;
  onClose:        () => void;
  onConfirmar:    (cantidad: number) => void;
}

export function DescarteDialog({
  open,
  recursoNombre,
  recursoUnidad,
  tipo,
  cantidadMaxima,
  existente,
  onClose,
  onConfirmar,
}: DescarteDialogProps) {
  const esEdicion = !!existente;
  const [cantidad, setCantidad] = useState(existente ? String(existente.cantidad) : "");

  const cantNum  = parseInt(cantidad) || 0;
  const isValid  = cantNum >= 1 && cantNum <= cantidadMaxima;
  const errorMsg = cantNum > cantidadMaxima
    ? `Máximo ${cantidadMaxima}`
    : cantNum < 1 && cantidad !== ""
    ? "Mínimo 1"
    : "";

  const handleClose = () => { setCantidad(""); onClose(); };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        {esEdicion ? <Edit color="primary" /> : <DeleteSweep color={tipo === "rotura" ? "error" : "action"} />}
        {esEdicion ? "Editar descarte" : "Registrar descarte"} —{" "}
        <Chip
          label={tipo === "expirado" ? "Expirado" : "Rotura"}
          size="small"
          color={tipo === "rotura" ? "error" : "default"}
          sx={{ ml: 0.5 }}
        />
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2.5} sx={{ mt: 1 }}>
          <Box sx={{ p: 1.5, bgcolor: "grey.50", borderRadius: 1 }}>
            <Typography variant="caption" color="text.secondary">Recurso</Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>{recursoNombre}</Typography>
            <Typography variant="caption" color="text.secondary">
              Cantidad pedida: {cantidadMaxima} {recursoUnidad}
            </Typography>
          </Box>

          <TextField
            label="Cantidad"
            type="number"
            fullWidth
            size="small"
            value={cantidad}
            onChange={(e) => setCantidad(e.target.value)}
            error={!!errorMsg}
            helperText={errorMsg || `Máximo ${cantidadMaxima} ${recursoUnidad}`}
            slotProps={{ htmlInput: { min: 1, max: cantidadMaxima } }}
            autoFocus
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} color="inherit">Cancelar</Button>
        <Button
          onClick={() => { if (isValid) { onConfirmar(cantNum); handleClose(); } }}
          variant="contained"
          color={esEdicion ? "primary" : tipo === "rotura" ? "error" : "inherit"}
          disabled={!isValid}
        >
          {esEdicion ? "Guardar cambios" : "Registrar"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
