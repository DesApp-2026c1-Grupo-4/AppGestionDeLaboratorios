import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from "@mui/material";
import { CheckCircle, Delete, Undo } from "@mui/icons-material";
import { type EquipoInstancia } from "../../services/api";

interface ConfirmarMantenimientoDialogProps {
  open: boolean;
  instancia: EquipoInstancia | null;
  nombreTipo: string;
  modo: "completar" | "deshacer";
  onConfirmar: (equipoId: number) => void;
  onEliminar: (equipoId: number) => void;
  onClose: () => void;
}

export function ConfirmarMantenimientoDialog({
  open,
  instancia,
  nombreTipo,
  modo,
  onConfirmar,
  onEliminar,
  onClose,
}: ConfirmarMantenimientoDialogProps) {
  if (!instancia) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        {modo === "completar" ? <CheckCircle color="success" /> : <Undo color="secondary" />}
        {modo === "completar" ? "Completar mantenimiento" : "Deshacer mantenimiento"}
      </DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary">
          {modo === "completar"
            ? `¿Confirmás que el mantenimiento del equipo ${nombreTipo} #${instancia.id} fue realizado?`
            : `¿Eliminar el registro de mantenimiento completado del equipo ${nombreTipo} #${instancia.id}?`}
        </Typography>
      </DialogContent>
      <DialogActions sx={{ justifyContent: "flex-end", gap: 1, px: 3, pb: 2 }}>
        <Button onClick={onClose} color="inherit">Cancelar</Button>
        {modo === "completar" ? (
          <Button
            variant="contained"
            color="success"
            startIcon={<CheckCircle />}
            onClick={() => onConfirmar(instancia.id)}
          >
            Confirmar mantenimiento
          </Button>
        ) : (
          <Button
            variant="contained"
            color="error"
            startIcon={<Delete />}
            onClick={() => onEliminar(instancia.id)}
          >
            Eliminar registro
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
