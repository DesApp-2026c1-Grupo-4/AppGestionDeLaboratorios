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
  Paper,
  Typography,
} from "@mui/material";
import { CloseOutlined } from "@mui/icons-material";

export interface SortOption {
  field: string;
  label: string;
}

interface SortDialogProps {
  open: boolean;
  onClose: () => void;
  titulo: string;
  icono: ReactNode;
  options: SortOption[];
  value: string;
  direction: "asc" | "desc";
  onChange: (field: string, direction: "asc" | "desc") => void;
  onClear: () => void;
  lastActiveElementRef?: RefObject<HTMLElement | null>;
}

export function SortDialog({
  open,
  onClose,
  titulo,
  icono,
  options,
  value,
  direction,
  onChange,
  onClear,
  lastActiveElementRef,
}: SortDialogProps) {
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
      maxWidth="xs"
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
        {options.map((opt) => {
          const selected = value === opt.field;
          return (
            <Paper
              key={opt.field}
              variant="outlined"
              sx={{
                p: 1.5,
                mb: 1,
                cursor: "pointer",
                borderRadius: 1.5,
                border: "1px solid",
                borderColor: selected ? "primary.main" : "divider",
                "&:hover": { borderColor: "primary.main", bgcolor: "action.hover" },
              }}
              onClick={() => {
                if (selected) {
                  onChange(opt.field, direction === "asc" ? "desc" : "asc");
                } else {
                  onChange(opt.field, "asc");
                }
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <Typography variant="body2" sx={{ fontWeight: selected ? 700 : 500 }}>
                  {opt.label}
                </Typography>
                {selected && (
                  <Typography variant="body2" color="primary.main" sx={{ fontWeight: 700 }}>
                    {direction === "asc" ? "↑" : "↓"}
                  </Typography>
                )}
              </Box>
            </Paper>
          );
        })}
      </DialogContent>
      <Divider />
      <DialogActions sx={{ px: 3, py: 2, flexDirection: { xs: "column", sm: "row" }, gap: 1, justifyContent: "center", '& > :not(:first-of-type)': { ml: 0 } }}>
        <Button onClick={onClear} variant="outlined" size="small"
          sx={{ flex: { sm: 1 }, width: { xs: '100%' }, fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'grey.700', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' } }}>
          Limpiar todo
        </Button>
        <Button onClick={onClose} variant="outlined" size="small"
          sx={{ flex: { sm: 1 }, width: { xs: '100%' }, fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'error.main', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' } }}>
          Cerrar
        </Button>
      </DialogActions>
    </Dialog>
  );
}
