import { useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import { Delete, Build, Warning } from "@mui/icons-material";
import { type EquipoInstancia, type EstadoEquipo, type EquipoHistorial } from "../../services/api";

interface EstadoEquipoDialogProps {
  open:            boolean;
  instancia:       EquipoInstancia | null;
  nombreTipo:      string;
  historialEditando?: EquipoHistorial | null;
  onClose:         () => void;
  onConfirmar:     (estado: EstadoEquipo, comentario?: string | null) => void;
  onEliminar:      (historialId: number) => void;
}

export function EstadoEquipoDialog({
  open,
  instancia,
  nombreTipo,
  historialEditando,
  onClose,
  onConfirmar,
  onEliminar,
}: EstadoEquipoDialogProps) {
  const estadoInicial = historialEditando ? (historialEditando.estadoNuevo as EstadoEquipo) : "mantenimiento";
  const comentarioInicial = historialEditando?.comentario ?? "";
  const [estado, setEstado] = useState<EstadoEquipo>(estadoInicial);
  const [comentario, setComentario] = useState(comentarioInicial);

  const dialogKey = `${open}-${historialEditando?.id ?? "nuevo"}-${instancia?.id ?? "none"}`;

  if (!instancia) return null;

  const esEdicion = !!historialEditando;

  const handleConfirmar = () => {
    onConfirmar(estado, comentario || null);
  };

  const handleClose = () => {
    onClose();
  };

  return (
    <Dialog key={dialogKey} open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <Warning color="warning" />
        {esEdicion ? "Editar reporte" : "Reportar estado"} — {nombreTipo} #{instancia.id}
      </DialogTitle>
      <DialogContent>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 1 }}>
          <Typography variant="body2" color="text.secondary">
            Seleccioná el nuevo estado y agregá un comentario opcional:
          </Typography>
          <ToggleButtonGroup
            value={estado}
            exclusive
            onChange={(_, v) => v && setEstado(v)}
            fullWidth
            size="small"
          >
            <ToggleButton value="mantenimiento" sx={{ textTransform: "none", gap: 0.5 }}>
              <Build fontSize="small" />
              Mantenimiento
            </ToggleButton>
            <ToggleButton value="fuera_servicio" sx={{ textTransform: "none", gap: 0.5 }}>
              <Warning fontSize="small" />
              Fuera de servicio
            </ToggleButton>
          </ToggleButtonGroup>
          <TextField
            label="Comentario (opcional)"
            value={comentario}
            onChange={(e) => setComentario(e.target.value)}
            multiline
            rows={2}
            size="small"
            fullWidth
            placeholder="Ej: Ruido extraño al encender, necesita revisión técnica"
          />
        </Box>
      </DialogContent>
      <DialogActions sx={{ justifyContent: "space-between" }}>
        <Box>
          {esEdicion && (
            <Button
              onClick={() => { onEliminar(historialEditando!.id); handleClose(); }}
              color="error"
              variant="outlined"
              startIcon={<Delete fontSize="small" />}
            >
              Eliminar reporte
            </Button>
          )}
        </Box>
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button onClick={handleClose} color="inherit">Cancelar</Button>
          <Button onClick={handleConfirmar} variant="contained" color="warning">
            {esEdicion ? "Guardar cambios" : "Confirmar"}
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
  );
}
