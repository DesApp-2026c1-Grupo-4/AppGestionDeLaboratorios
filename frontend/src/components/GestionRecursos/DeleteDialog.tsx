import { WarningAmberOutlined } from "@mui/icons-material";
import { useEffect, useRef } from "react";
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Typography, useMediaQuery, useTheme } from "@mui/material";

interface DeleteDialogProps {
  open: boolean;
  nombre: string;
  onConfirm: () => void;
  onClose: () => void;
}

export function DeleteDialog({ open, nombre, onConfirm, onClose }: DeleteDialogProps) {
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
        <WarningAmberOutlined color="error" />
        Eliminar
      </DialogTitle>
      <DialogContent>
        <Typography variant="body2">
          ¿Seguro que querés eliminar <strong>"{nombre}"</strong>? Esta acción no se puede deshacer.
        </Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} variant="outlined">Cancelar</Button>
        <Button onClick={onConfirm} variant="contained" color="error">Eliminar</Button>
      </DialogActions>
    </Dialog>
  );
}