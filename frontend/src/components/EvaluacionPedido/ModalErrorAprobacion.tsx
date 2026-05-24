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
          El backend devolvió los siguientes conflictos:
        </DialogContentText>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
          {errores.map((error, index) => (
            <Alert key={`${index}-${error}`} severity="error">
              {error}
            </Alert>
          ))}
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} variant="contained" color="error">
          Cerrar
        </Button>
      </DialogActions>
    </Dialog>
  );
}
