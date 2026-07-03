import { useState } from "react";
import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Select, Stack, Table, TableBody, TableCell, TableHead, TableRow, TextField, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";
import { AddCircleOutlined, RemoveCircleOutlined } from "@mui/icons-material";
import { sugerirRedondeoMultiplos } from "../../utils/formatearCantidad";
import type { Recurso, Stock } from "../../utils/transformaciones";
import type { Edificio } from "../../utils/transformaciones";

interface Props {
  open: boolean;
  recurso: Recurso | null;
  stockEntries: Stock[];
  edificios: Edificio[];
  initialOperacion?: "sumar" | "restar";
  readOnly?: boolean;
  onClose: () => void;
  onGuardar: (
    recursoId: number,
    operacion: "sumar" | "restar",
    cantidad: number,
    tipoMovimiento?: string,
    edificioId?: number
  ) => Promise<void>;
}

export function StockByEdificioDialog({ open, recurso, stockEntries, edificios, initialOperacion = "sumar", readOnly = false, onClose, onGuardar }: Props) {
  const dialogKey = `${open ? "open" : "closed"}-${initialOperacion}`;

  if (!open) {
    return null;
  }

  return (
    <StockByEdificioDialogContent
      key={dialogKey}
      recurso={recurso}
      stockEntries={stockEntries}
      edificios={edificios}
      initialOperacion={initialOperacion}
      readOnly={readOnly}
      onClose={onClose}
      onGuardar={onGuardar}
    />
  );
}

function StockByEdificioDialogContent({ recurso, stockEntries, edificios, initialOperacion = "sumar", readOnly = false, onClose, onGuardar }: Omit<Props, "open">) {
  const [localAmount, setLocalAmount] = useState("");
  const [localOp, setLocalOp] = useState<"sumar" | "restar">(initialOperacion);
  const [selectedEdificio, setSelectedEdificio] = useState<number | "">("");
  const [tipoSalida, setTipoSalida] = useState<'desecho' | 'rotura' | 'expirado'>('desecho');
  const [loading, setLoading] = useState(false);

  const selectedStockEntry = selectedEdificio === ""
    ? null
    : stockEntries.find((entry) => entry.edificio?.id === selectedEdificio) ?? null;

  const availableStock = selectedStockEntry?.cantidad_actual ?? 0;
  const permitirDecimales = recurso?.tipo_nombre === 'reactivo' || recurso?.tipo_nombre === 'sustancia_basica';
  const step = permitirDecimales ? 0.25 : 1;
  const min = permitirDecimales ? 0.25 : 1;
  const localAmountNum = Number(localAmount);
  const esMultiploValido = !permitirDecimales || localAmount === "" || isNaN(localAmountNum) || localAmountNum % 0.25 === 0;
  const validationError = localAmount !== "" && (isNaN(localAmountNum) || localAmountNum < min)
    ? `La cantidad debe ser al menos ${min}`
    : localAmount !== "" && !esMultiploValido
      ? `La cantidad debe ser múltiplo de 0.25. ${sugerirRedondeoMultiplos(localAmountNum)}`
      : localOp === "restar" && selectedEdificio !== ""
        ? availableStock <= 0
          ? "El edificio seleccionado no tiene stock asignado para restar."
          : localAmountNum > 0 && localAmountNum > availableStock
            ? `No puedes restar ${localAmountNum} porque el edificio seleccionado solo tiene ${availableStock}.`
            : ""
        : "";

  const handleClose = () => {
    onClose();
  };

  const handleApply = async () => {
    if (!recurso || localAmountNum <= 0 || selectedEdificio === "" || validationError) return;
    setLoading(true);
    const tipo = localOp === 'restar' ? tipoSalida : undefined;
    try {
      await onGuardar(recurso.id, localOp, localAmountNum, tipo, selectedEdificio);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle>Stock por edificio</DialogTitle>
      <DialogContent>
        <Typography variant="subtitle2" sx={{ mb: 1 }}>{recurso?.nombre}</Typography>

        {readOnly ? (
          <>
            <Alert severity="info" sx={{ mb: 2 }}>
              Este reactivo requiere preparación. El stock es global (no se almacena por edificio), ya que se calcula a partir de las sustancias básicas disponibles.
            </Alert>
            <Typography variant="body1" sx={{ textAlign: 'center', py: 1 }}>
              Stock total: <strong>{stockEntries.reduce((sum, s) => sum + Number(s.cantidad_actual), 0)} {recurso?.unidad || "unidades"}</strong>
            </Typography>
            {(() => {
              const derivado = stockEntries.find(s => s.esDerivado && s.sustancias && s.sustancias.length > 0);
              if (!derivado || !derivado.sustancias) return null;
              return (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="subtitle2" gutterBottom>Composición:</Typography>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Sustancia</TableCell>
                        <TableCell align="center">Cant. por unidad</TableCell>
                        <TableCell align="right">Stock disponible</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {derivado.sustancias.map((s) => (
                        <TableRow key={s.sustanciaId}>
                          <TableCell>{s.nombre}</TableCell>
                          <TableCell align="center">{s.cantidadPorUnidad} {s.unidad ?? ''}</TableCell>
                          <TableCell align="right">{s.stockActual} {s.unidad ?? ''}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Box>
              );
            })()}
          </>
        ) : (
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Edificio</TableCell>
                <TableCell align="right">Cantidad</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {stockEntries.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={2} sx={{ textAlign: 'center', color: 'text.secondary', py: 2 }}>Sin stock por edificio.</TableCell>
                </TableRow>
              ) : (
                stockEntries.map((s, i) => (
                  <TableRow key={i}>
                    <TableCell>{s.edificio?.nombre ?? `Edificio ${s.edificio?.id ?? 'N/A'}`}</TableCell>
                    <TableCell align="right">{s.cantidad_actual}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        )}

        {!readOnly && (
          <Stack spacing={1.5} sx={{ mt: 2 }}>
            <ToggleButtonGroup
              exclusive
              value={localOp}
              onChange={(_, value: "sumar" | "restar" | null) => {
                if (value) setLocalOp(value);
              }}
              fullWidth
              size="small"
            >
              <ToggleButton value="restar" color="error">
                <RemoveCircleOutlined fontSize="small" style={{ marginRight: 8 }} />
                Restar
              </ToggleButton>
              <ToggleButton value="sumar" color="success">
                <AddCircleOutlined fontSize="small" style={{ marginRight: 8 }} />
                Sumar
              </ToggleButton>
            </ToggleButtonGroup>

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "minmax(0, 1fr) 140px" },
                gap: 1.5,
                alignItems: "center",
              }}
            >
              <Select
                displayEmpty
                value={selectedEdificio}
                onChange={(e) => setSelectedEdificio(e.target.value as number | "")}
                size="small"
                fullWidth
              >
                <MenuItem value="">Seleccionar edificio...</MenuItem>
                {edificios.map(ed => (
                  <MenuItem key={ed.id} value={ed.id}>{ed.nombre}</MenuItem>
                ))}
              </Select>

              <TextField
                type="number"
                size="small"
                value={localAmount}
                onChange={(e) => setLocalAmount(e.target.value)}
                fullWidth
                slotProps={{ htmlInput: { min, step } }}
              />
            </Box>

            {localOp === 'restar' && (recurso?.tipo_nombre === 'material' || recurso?.tipo_nombre === 'reactivo') && (
              <Box>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                  Motivo de la resta *
                </Typography>
                <ToggleButtonGroup
                  fullWidth
                  value={tipoSalida}
                  exclusive
                  onChange={(_, v: 'desecho' | 'rotura' | 'expirado' | null) => { if (v) setTipoSalida(v); }}
                >
                  <ToggleButton value="desecho">Desecho</ToggleButton>
                  <ToggleButton value="rotura">Rotura</ToggleButton>
                  <ToggleButton value="expirado">Expirado</ToggleButton>
                </ToggleButtonGroup>
              </Box>
            )}

            {validationError ? (
              <Alert severity="error">{validationError}</Alert>
            ) : null}

            <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
              <Button variant="contained" onClick={handleApply} disabled={loading || !recurso || localAmountNum <= 0 || selectedEdificio === "" || !!validationError} sx={{ minWidth: 140 }}>
                Aplicar
              </Button>
            </Box>
          </Stack>
        )}

        {!readOnly && (
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
            La operación se aplicará al edificio seleccionado.
          </Typography>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>Cerrar</Button>
      </DialogActions>
    </Dialog>
  );
}
