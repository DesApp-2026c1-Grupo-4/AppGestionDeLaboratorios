import { useState } from "react";
import { AddCircleOutlined, RemoveCircleOutlined, TuneOutlined } from "@mui/icons-material";
import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField, Typography } from "@mui/material";
import type { Recurso } from "../../utils/transformaciones";

interface StockDialogProps {
  open: boolean;
  recurso: Recurso | null;
  stockActual: number;
  onClose: () => void;
  onGuardar: (recursoId: number, operacion: "sumar" | "restar", cantidad: number) => void;
}

export function StockDialog({ open, recurso, stockActual, onClose, onGuardar }: StockDialogProps) {
  const [operacion, setOperacion] = useState<"sumar" | "restar">("sumar");
  const [cantidad, setCantidad] = useState("");

  const cantNum = parseInt(cantidad) || 0;
  const preview = operacion === "sumar" ? stockActual + cantNum : stockActual - cantNum;
  const isNegative = preview < 0;
  const isValid = cantNum > 0 && !isNegative;

  const handleClose = () => {
    setCantidad("");
    setOperacion("sumar");
    onClose();
  };

  const handleGuardar = () => {
    if (!recurso || !isValid) return;
    onGuardar(recurso.id, operacion, cantNum);
    handleClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <TuneOutlined color="primary" />
        Actualizar stock
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2.5} sx={{ mt: 1 }}>
          <Box sx={{ p: 2, bgcolor: "grey.50", borderRadius: 1, textAlign: "center" }}>
            <Typography variant="caption" color="text.secondary">
              {recurso?.nombre}
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: 700, mt: 0.25 }}>
              {stockActual}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {recurso?.unidad}s en stock
            </Typography>
          </Box>

          <Box sx={{ display: "flex", gap: 1 }}>
            <Button
              fullWidth
              variant={operacion === "sumar" ? "contained" : "outlined"}
              color="success"
              startIcon={<AddCircleOutlined />}
              onClick={() => setOperacion("sumar")}
            >
              Sumar
            </Button>
            <Button
              fullWidth
              variant={operacion === "restar" ? "contained" : "outlined"}
              color="error"
              startIcon={<RemoveCircleOutlined />}
              onClick={() => setOperacion("restar")}
            >
              Restar
            </Button>
          </Box>

          <TextField
            label="Cantidad"
            type="number"
            fullWidth
            value={cantidad}
            onChange={e => setCantidad(e.target.value)}
            slotProps={{ htmlInput: { min: 1 } }}
          />

          {cantNum > 0 && (
            <Box
              sx={{
                p: 1.5,
                borderRadius: 1,
                bgcolor: isNegative ? "error.50" : "success.50",
                border: "1px solid",
                borderColor: isNegative ? "error.200" : "success.200",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Typography variant="body2" color={isNegative ? "error.dark" : "success.dark"}>
                Stock resultante
              </Typography>
              <Typography
                variant="subtitle1"
                sx={{ fontWeight: 700 }}
                color={isNegative ? "error.dark" : "success.dark"}
              >
                {preview} {recurso?.unidad}s
              </Typography>
            </Box>
          )}

          {isNegative && (
            <Alert severity="error" sx={{ py: 0.5 }}>
              El stock no puede ser negativo.
            </Alert>
          )}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} variant="outlined">Cancelar</Button>
        <Button onClick={handleGuardar} variant="contained" disabled={!isValid}>
          Confirmar
        </Button>
      </DialogActions>
    </Dialog>
  );
}