import { Box, Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Typography } from "@mui/material";
import type { RefObject } from "react";

interface ModalConfirmacionAccionProps {
  open: boolean;
  accionPendiente: "aprobado" | "rechazado" | null;
  pedidoId: number;
  justificacion?: string;
  saving?: boolean;
  lastActiveRef: RefObject<HTMLElement | null>;
  onClose: () => void;
  onConfirmar: () => void;
}

export function ModalConfirmacionAccion({
  open,
  accionPendiente,
  pedidoId,
  justificacion,
  saving = false,
  lastActiveRef,
  onClose,
  onConfirmar,
}: ModalConfirmacionAccionProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      slotProps={{
        transition: {
          onExited: () => {
            const lastActive = lastActiveRef.current;
            if (lastActive && document.contains(lastActive)) {
              lastActive.focus();
            }
          },
        },
      }}
    >
      <DialogTitle>{accionPendiente === "aprobado" ? "Aprobar Pedido" : "Rechazar Pedido"}</DialogTitle>
      <DialogContent>
        <DialogContentText>
          {accionPendiente === "aprobado"
            ? `¿Está seguro que desea aprobar el pedido #${pedidoId}?`
            : `¿Está seguro que desea rechazar el pedido #${pedidoId}? Esta acción no se puede deshacer.`}
        </DialogContentText>
        {justificacion && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="subtitle2" color="text.secondary">
              Justificación:
            </Typography>
            <Typography variant="body2">{justificacion}</Typography>
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="inherit">
          Cancelar
        </Button>
        <Button
          onClick={onConfirmar}
          variant="contained"
          color={accionPendiente === "aprobado" ? "success" : "error"}
          disabled={saving}
          autoFocus
        >
          {saving ? "Guardando..." : "Confirmar"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
