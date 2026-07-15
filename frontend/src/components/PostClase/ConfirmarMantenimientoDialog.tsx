import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from "@mui/material";
import { CheckCircleOutlined, UndoOutlined } from "@mui/icons-material";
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
      <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1, fontWeight: 700 }}>
        {modo === "completar" ? <CheckCircleOutlined color="success" /> : <UndoOutlined color="secondary" />}
        {modo === "completar" ? "Completar mantenimiento" : "Deshacer mantenimiento"}
      </DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary">
          {modo === "completar"
            ? `¿Confirmás que el mantenimiento del equipo ${nombreTipo} #${instancia.id} fue realizado?`
            : `¿Eliminar el registro de mantenimiento completado del equipo ${nombreTipo} #${instancia.id}?`}
        </Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} variant="outlined">Cancelar</Button>
        {modo === "completar" ? (
          <Button variant="outlined" color="success" onClick={() => onConfirmar(instancia.id)}>
            Confirmar
          </Button>
        ) : (
          <Button variant="outlined" color="error" onClick={() => onEliminar(instancia.id)}>
            Eliminar
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
