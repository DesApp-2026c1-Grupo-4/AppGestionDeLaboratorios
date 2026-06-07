import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from "@mui/material";
import { Warning } from "@mui/icons-material";
import { type EquipoInstancia, type EstadoEquipo } from "../../services/api";

const estadoEquipoConfig: Record<EstadoEquipo, { label: string; color: "success" | "warning" | "error" }> = {
  disponible:     { label: "Disponible",        color: "success" },
  mantenimiento:  { label: "Mantenimiento",     color: "warning" },
  fuera_servicio: { label: "Fuera de servicio", color: "error"   },
};

interface EstadoEquipoDialogProps {
  open:            boolean;
  instancia:       EquipoInstancia | null;
  nombreTipo:      string;
  estadoPendiente: EstadoEquipo | null;
  onClose:         () => void;
  onConfirmar:     () => void;
}

export function EstadoEquipoDialog({
  open,
  instancia,
  nombreTipo,
  estadoPendiente,
  onClose,
  onConfirmar,
}: EstadoEquipoDialogProps) {
  if (!instancia || !estadoPendiente) return null;
  const cfg = estadoEquipoConfig[estadoPendiente];
  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <Warning color={cfg.color} />
        Reportar estado
      </DialogTitle>
      <DialogContent>
        <Typography variant="body2">
          ¿Confirmar que la instancia <strong>#{instancia.id}</strong> de{" "}
          <strong>{nombreTipo}</strong> pasa a estado <strong>{cfg.label}</strong>?
        </Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="inherit">Cancelar</Button>
        <Button onClick={onConfirmar} variant="contained" color={cfg.color}>Confirmar</Button>
      </DialogActions>
    </Dialog>
  );
}
