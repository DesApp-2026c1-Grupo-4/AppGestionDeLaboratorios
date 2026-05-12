import { WarningAmber } from "@mui/icons-material";
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Typography, useMediaQuery, useTheme } from "@mui/material";

interface DeleteDialogProps {
  open: boolean;
  nombre: string;
  onConfirm: () => void;
  onClose: () => void;
}

export function DeleteDialog({ open, nombre, onConfirm, onClose }: DeleteDialogProps) {
  const isMobile = useMediaQuery(useTheme().breakpoints.down("sm"));
  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth fullScreen={isMobile}>
      <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <WarningAmber color="error" />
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