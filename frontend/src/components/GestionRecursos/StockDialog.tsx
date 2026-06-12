import { useEffect, useState, useRef } from "react";
import { AddCircleOutlined, RemoveCircleOutlined, TuneOutlined } from "@mui/icons-material";
import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";
import type { Recurso } from "../../utils/transformaciones";
import { formatearCantidad, sugerirRedondeoMultiplos } from "../../utils/formatearCantidad";

interface StockDialogProps {
  open: boolean;
  recurso: Recurso | null;
  stockActual: number;
  initialOperacion?: "sumar" | "restar";
  onClose: () => void;
  onGuardar: (recursoId: number, operacion: "sumar" | "restar", cantidad: number, tipoMovimiento?: string) => void;
}

export function StockDialog({ open, recurso, stockActual, initialOperacion = "sumar", onClose, onGuardar }: StockDialogProps) {
  const [operacion, setOperacion] = useState<"sumar" | "restar">("sumar");
  const [cantidad, setCantidad] = useState("");
  const [tipoSalida, setTipoSalida] = useState<'desecho' | 'rotura' | 'expirado'>('desecho');
  const lastActiveRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (open) lastActiveRef.current = document.activeElement as HTMLElement | null;
  }, [open]);

  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | null = null;
    if (open) {
      t = setTimeout(() => {
        setOperacion(initialOperacion);
        setCantidad("");
      }, 0);
    }
    return () => { if (t) clearTimeout(t); };
  }, [open, initialOperacion]);

  const esReactivo = recurso?.tipo_nombre === 'reactivo';
  const minCant = esReactivo ? 0.25 : 1;
  const cantNum = Number(cantidad) || 0;
  const preview = operacion === "sumar" ? stockActual + cantNum : stockActual - cantNum;
  const isNegative = preview < 0;
  const esMultiploValido = !esReactivo || cantNum === 0 || cantNum % 0.25 === 0;
  const isValid = cantNum >= minCant && !isNegative && esMultiploValido;
  const unidad = (() => {
    const value = (recurso?.unidad || "unidades").trim();
    return /^unidad(es+)?$/i.test(value) ? "unidades" : value;
  })();

  const handleClose = () => {
    setCantidad("");
    setOperacion(initialOperacion);
    onClose();
  };

  const handleGuardar = () => {
    if (!recurso || !isValid) return;
    const tipo = operacion === 'restar' ? tipoSalida : undefined;
    onGuardar(recurso.id, operacion, cantNum, tipo);
    handleClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="xs"
      fullWidth
      slotProps={{ transition: { onExited: () => { const lastActive = lastActiveRef.current; if (lastActive && document.contains(lastActive)) lastActive.focus(); } } }}
    >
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
              {formatearCantidad(stockActual, recurso?.tipo_nombre)}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {unidad} en stock
            </Typography>
          </Box>

          <ToggleButtonGroup
            fullWidth
            exclusive
            value={operacion}
            onChange={(_, value: "sumar" | "restar" | null) => {
              if (value) setOperacion(value);
            }}
          >
            <ToggleButton value="sumar" color="success">
              <AddCircleOutlined fontSize="small" style={{ marginRight: 8 }} />
              Sumar
            </ToggleButton>
            <ToggleButton value="restar" color="error">
              <RemoveCircleOutlined fontSize="small" style={{ marginRight: 8 }} />
              Restar
            </ToggleButton>
          </ToggleButtonGroup>

          <TextField
            label="Cantidad"
            type="number"
            fullWidth
            value={cantidad}
            onChange={e => setCantidad(e.target.value)}
            error={cantidad !== "" && !isValid}
            helperText={cantidad !== "" && !isValid && !isNegative ? (
              cantNum < minCant
                ? `La cantidad debe ser al menos ${minCant}`
                : !esMultiploValido
                  ? `La cantidad debe ser múltiplo de 0.25. ${sugerirRedondeoMultiplos(cantNum)}`
                  : ""
            ) : ""}
            slotProps={{ htmlInput: { min: minCant, step: esReactivo ? 0.25 : 1 } }}
          />

          {operacion === 'restar' && (recurso?.tipo_nombre === 'material' || recurso?.tipo_nombre === 'reactivo') && (
            <ToggleButtonGroup
              fullWidth
              value={tipoSalida}
              exclusive
              onChange={(_, v: 'desecho' | 'rotura' | 'expirado' | null) => { if (v) setTipoSalida(v); }}
              sx={{ mt: 1 }}
            >
              <ToggleButton value="desecho">Desecho</ToggleButton>
              <ToggleButton value="rotura">Rotura</ToggleButton>
              <ToggleButton value="expirado">Expirado</ToggleButton>
            </ToggleButtonGroup>
          )}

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
                {preview} {unidad}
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