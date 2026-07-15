import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from "@mui/material";
import type { RefObject } from "react";

interface ModalRestriccionAccionProps {
  open: boolean;
  mensaje: string;
  lastActiveRef: RefObject<HTMLElement | null>;
  onClose: () => void;
}

export function ModalRestriccionAccion({ open, mensaje, lastActiveRef, onClose }: ModalRestriccionAccionProps) {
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
      <DialogTitle color="warning">Acción no permitida</DialogTitle>
      <DialogContent>
        <DialogContentText>{mensaje}</DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} variant="outlined" sx={{ bgcolor: 'white', borderColor: 'grey.300', textTransform: 'none', fontWeight: 700 }}>
          Aceptar
        </Button>
      </DialogActions>
    </Dialog>
  );
}
