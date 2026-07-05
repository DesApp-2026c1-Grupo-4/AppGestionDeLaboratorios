import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from "@mui/material";
import type { RefObject } from "react";

interface ModalErrorAprobacionProps {
  open: boolean;
  errores: string[];
  lastActiveRef: RefObject<HTMLElement | null>;
  onClose: () => void;
}

export function ModalErrorAprobacion({ open, errores, lastActiveRef, onClose }: ModalErrorAprobacionProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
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
      <DialogTitle color="error">Error al aprobar el pedido</DialogTitle>
      <DialogContent>
        <DialogContentText sx={{ mb: 2 }}>
          El pedido no ha podido aprobarse por los siguientes motivos:
        </DialogContentText>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
          {errores.map((error, index) => (
            <Alert key={`${index}-${error}`} severity="error">
              {error}
            </Alert>
          ))}
        </Box>
        <Alert severity="warning" sx={{ mt: 2 }}>
          La página debe refrescarse debido a cambios en la disponibilidad de los recursos.
        </Alert>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} variant="outlined" color="error" sx={{ bgcolor: 'white', borderColor: 'grey.300', textTransform: 'none', fontWeight: 700 }}>
          Cerrar
        </Button>
      </DialogActions>
    </Dialog>
  );
}
