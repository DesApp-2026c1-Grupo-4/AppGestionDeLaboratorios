import type { ReactNode } from "react";
import { useEffect, useRef } from "react";
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Typography, useMediaQuery, useTheme } from "@mui/material";

interface ConfirmDialogProps {
  open: boolean;
  titulo: string;
  mensaje: string;
  icono?: ReactNode;
  botonConfirmar?: string;
  botonCancelar?: string;
  colorConfirmar?: "success" | "error" | "primary" | "warning";
  onConfirm: () => void;
  onClose: () => void;
}

export function ConfirmDialog({
  open,
  titulo,
  mensaje,
  icono,
  botonConfirmar = "Confirmar",
  botonCancelar = "Cancelar",
  colorConfirmar = "primary",
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  const isMobile = useMediaQuery(useTheme().breakpoints.down("sm"));
  const lastActiveRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (open) {
      lastActiveRef.current = document.activeElement as HTMLElement | null;
    }
  }, [open]);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      fullScreen={isMobile}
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
      <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        {icono}
        {titulo}
      </DialogTitle>
      <DialogContent>
        <Typography variant="body2">{mensaje}</Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} variant="outlined">{botonCancelar}</Button>
        <Button onClick={onConfirm} variant="contained" color={colorConfirmar}>{botonConfirmar}</Button>
      </DialogActions>
    </Dialog>
  );
}