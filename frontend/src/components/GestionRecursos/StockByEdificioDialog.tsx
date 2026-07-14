import { useState } from "react";
import { Alert, Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Divider, MenuItem, Paper, Select, Stack, TextField, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";
import { AddCircleOutlined, InfoOutlined, RemoveCircleOutlined, ScienceOutlined } from "@mui/icons-material";

import type { Recurso, Stock } from "../../utils/transformaciones";
import type { Edificio } from "../../utils/transformaciones";
import { formatearCantidad } from "../../utils/formatearCantidad";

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
  const step = permitirDecimales ? 0.01 : 1;
  const min = permitirDecimales ? 0.01 : 1;
  const localAmountNum = Number(localAmount);
  const validationError = localAmount !== "" && (isNaN(localAmountNum) || localAmountNum < min)
    ? `La cantidad debe ser al menos ${min}`
    : localOp === "restar" && selectedEdificio !== ""
        ? availableStock <= 0
          ? "El edificio seleccionado no tiene stock asignado para restar."
          : localAmountNum > 0 && localAmountNum > availableStock
            ? `No puedes restar ${formatearCantidad(localAmountNum)} porque el edificio seleccionado solo tiene ${formatearCantidad(availableStock)}.`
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
      <DialogTitle sx={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1 }}>
        <ScienceOutlined color="primary" />
        Stock por edificio
      </DialogTitle>
      <DialogContent>
        <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>{recurso?.nombre}</Typography>

        {readOnly ? (
          <>
            <Alert severity="info" icon={<InfoOutlined fontSize="small" />} sx={{ mb: 3, py: 0, px: 1.5, "& .MuiAlert-message": { py: 1 } }}>
              <Typography variant="caption">
                Este reactivo requiere preparación. El stock es global (no se almacena por edificio), ya que se calcula a partir de las sustancias básicas disponibles.
              </Typography>
            </Alert>

            <Paper variant="outlined" sx={{ p: 3, mb: 3, textAlign: 'center', borderRadius: 2, bgcolor: 'grey.50' }}>
              <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 1, fontWeight: 600 }}>
                Stock total
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 700, mt: 0.5, color: stockEntries.reduce((sum, s) => sum + Number(s.cantidad_actual), 0) > 0 ? 'success.dark' : 'error.main' }}>
                {formatearCantidad(stockEntries.reduce((sum, s) => sum + Number(s.cantidad_actual), 0))}
                <Typography component="span" variant="body1" sx={{ ml: 0.5, color: 'text.secondary' }}>
                  {recurso?.unidad || "unidades"}
                </Typography>
              </Typography>
            </Paper>

            {(() => {
              const derivado = stockEntries.find(s => s.esDerivado && s.sustancias && s.sustancias.length > 0);
              if (!derivado || !derivado.sustancias) return null;
              return (
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1.5, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <ScienceOutlined fontSize="small" color="primary" />
                    Composición por unidad
                  </Typography>
                  <Divider sx={{ mb: 1.5 }} />
                  <Stack spacing={1}>
                    {derivado.sustancias.map((s) => (
                      <Paper key={s.sustanciaId} variant="outlined" sx={{ px: 1.5, py: 1, borderRadius: 1.5, display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: { xs: 0.5, sm: 0 }, justifyContent: 'space-between', alignItems: { xs: 'stretch', sm: 'center' } }}>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>{s.nombre}</Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                          <Chip
                            label={`${s.cantidadPorUnidad} ${s.unidad ?? ''} / unidad`}
                            size="small"
                            variant="outlined"
                            sx={{ borderRadius: 1, fontWeight: 600, borderColor: 'grey.300' }}
                          />
                          <Chip
                            label={`Stock: ${formatearCantidad(s.stockActual)}`}
                            size="small"
                            variant="outlined"
                            color={s.stockActual > 0 ? 'success' : 'error'}
                            sx={{ borderRadius: 1, fontWeight: 600 }}
                          />
                        </Box>
                      </Paper>
                    ))}
                  </Stack>
                </Box>
              );
            })()}
          </>
        ) : (
          <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, bgcolor: 'grey.50', mb: 2 }}>
            <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 600, mb: 1.5, display: 'block' }}>
              Stock actual por edificio
            </Typography>
            {stockEntries.length === 0 ? (
              <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 2 }}>
                Sin stock registrado.
              </Typography>
            ) : (
              <Stack spacing={1}>
                {stockEntries.map((s, i) => (
                  <Paper key={i} variant="outlined" sx={{ px: 1.5, py: 1, borderRadius: 1.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>{s.edificio?.nombre ?? `Edificio ${s.edificio?.id ?? 'N/A'}`}</Typography>
                    <Chip
                      label={formatearCantidad(s.cantidad_actual)}
                      size="small"
                      variant="outlined"
                      color={s.cantidad_actual > 0 ? 'success' : 'default'}
                      sx={{ borderRadius: 1, fontWeight: 600, minWidth: 48 }}
                    />
                  </Paper>
                ))}
              </Stack>
            )}
          </Paper>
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
                <RemoveCircleOutlined fontSize="small" sx={{ mr: 0.5 }} />
                Restar
              </ToggleButton>
              <ToggleButton value="sumar" color="success">
                <AddCircleOutlined fontSize="small" sx={{ mr: 0.5 }} />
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
