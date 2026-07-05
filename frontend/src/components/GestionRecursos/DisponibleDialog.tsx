import { CheckCircleOutlined } from "@mui/icons-material";
import { useEffect, useRef } from "react";
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Typography, useMediaQuery, useTheme } from "@mui/material";

interface DisponibleDialogProps {
  open: boolean;
  nombre: string;
  onConfirm: () => void;
  onClose: () => void;
}

export function DisponibleDialog({ open, nombre, onConfirm, onClose }: DisponibleDialogProps) {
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
        <CheckCircleOutlined color="success" />
        Volver a disponible
      </DialogTitle>
      <DialogContent>
        <Typography variant="body2">
          ¿Seguro que querés volver a poner disponible el equipo <strong>"{nombre}"</strong>?
        </Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} variant="outlined">Cancelar</Button>
        <Button onClick={onConfirm} variant="contained" color="success">Confirmar</Button>
      </DialogActions>
    </Dialog>
  );
}
