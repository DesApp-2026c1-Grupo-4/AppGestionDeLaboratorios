import { useEffect, type ReactNode, type RefObject } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Typography,
} from "@mui/material";
import { CloseOutlined } from "@mui/icons-material";

interface FiltroDialogProps {
  open: boolean;
  onClose: () => void;
  titulo: string;
  icono: ReactNode;
  children: ReactNode;
  onAplicar: () => void;
  onLimpiar?: () => void;
  textoAplicar?: string;
  aplicarDeshabilitado?: boolean;
  lastActiveElementRef?: RefObject<HTMLElement | null>;
  maxWidth?: "xs" | "sm" | "md" | "lg" | "xl";
}

export function FiltroDialog({
  open,
  onClose,
  titulo,
  icono,
  children,
  onAplicar,
  onLimpiar,
  textoAplicar = "Aplicar",
  aplicarDeshabilitado = false,
  lastActiveElementRef,
  maxWidth = "xs",
}: FiltroDialogProps) {
  useEffect(() => {
    if (open) {
      (document.activeElement as HTMLElement)?.blur();
    }
  }, [open]);
  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth={maxWidth}
      slotProps={{
        paper: { sx: { borderRadius: 2 } },
        transition: {
          onExited: () => {
            const lastActive = lastActiveElementRef?.current;
            if (lastActive && document.contains(lastActive)) {
              lastActive.focus();
            }
          },
        },
      }}
    >
      <DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", pb: 1 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          {icono}
          <Typography variant="h6" sx={{ fontWeight: 600 }}>{titulo}</Typography>
        </Box>
        <IconButton size="small" onClick={onClose} aria-label="Cerrar">
          <CloseOutlined fontSize="small" />
        </IconButton>
      </DialogTitle>
      <Divider />
      <DialogContent sx={{ pt: 2 }}>
        {children}
      </DialogContent>
      <Divider />
      <DialogActions sx={{ px: 3, py: 2, flexDirection: { xs: "column", sm: "row" }, gap: 1, justifyContent: "center", '& > :not(:first-of-type)': { ml: 0 } }}>
        {onLimpiar && (
          <Button onClick={onLimpiar} variant="outlined" size="small"
            sx={{ flex: { sm: 1 }, width: { xs: '100%' }, fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'grey.700', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' } }}>
            Limpiar todo
          </Button>
        )}
        <Button onClick={onClose} variant="outlined" size="small"
          sx={{ flex: { sm: 1 }, width: { xs: '100%' }, fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'error.main', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' } }}>
          Cancelar
        </Button>
        <Button onClick={onAplicar} variant="outlined" size="small"
          sx={{ flex: { sm: 1 }, width: { xs: '100%' }, fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'primary.main', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' } }}
          disabled={aplicarDeshabilitado}>
          {textoAplicar}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
