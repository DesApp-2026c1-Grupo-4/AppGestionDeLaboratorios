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
import { DeleteOutlined, BuildOutlined, WarningOutlined } from "@mui/icons-material";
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

  if (!instancia) return null;

  const esEdicion = !!historialEditando;

  const handleConfirmar = () => {
    onConfirmar(estado, comentario || null);
  };

  const handleClose = () => {
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap", fontWeight: 700 }}>
        <WarningOutlined color="warning" />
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
              <BuildOutlined fontSize="small" />
              Mantenimiento
            </ToggleButton>
            <ToggleButton value="fuera_servicio" sx={{ textTransform: "none", gap: 0.5 }}>
              <WarningOutlined fontSize="small" />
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
      <DialogActions sx={{ flexDirection: { xs: "column", sm: "row" }, gap: 1 }}>
        <Box sx={{ width: { xs: "100%", sm: "auto" } }}>
          {esEdicion && (
            <Button
              onClick={() => { onEliminar(historialEditando!.id); handleClose(); }}
              color="error"
              variant="outlined"
              startIcon={<DeleteOutlined fontSize="small" />}
              fullWidth
              sx={{ textTransform: "none", fontWeight: 700, bgcolor: "white", borderColor: "grey.300" }}
            >
              Eliminar reporte
            </Button>
          )}
        </Box>
        <Box sx={{ display: "flex", gap: 1, width: { xs: "100%", sm: "auto" }, justifyContent: "flex-end" }}>
          <Button onClick={handleClose} color="inherit" variant="outlined" sx={{ flex: { xs: 1, sm: "none" }, textTransform: "none", fontWeight: 700, bgcolor: "white", borderColor: "grey.300" }}>Cancelar</Button>
          <Button onClick={handleConfirmar} variant="contained" color="warning" sx={{ flex: { xs: 1, sm: "none" }, textTransform: "none", fontWeight: 700 }}>
            {esEdicion ? "Guardar cambios" : "Confirmar"}
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
  );
}
