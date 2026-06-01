import { useState } from "react";
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, MenuItem, Select, Stack, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography } from "@mui/material";
import { AddCircleOutlined, RemoveCircleOutlined } from "@mui/icons-material";
import type { Recurso, Stock } from "../../utils/transformaciones";
import type { Edificio } from "../../utils/transformaciones";

interface Props {
  open: boolean;
  recurso: Recurso | null;
  stockEntries: Stock[];
  edificios: Edificio[];
  onClose: () => void;
  onGuardar: (recursoId: number, operacion: "sumar" | "restar", cantidad: number, tipoMovimiento?: string) => void;
}

export function StockByEdificioDialog({ open, recurso, stockEntries, edificios, onClose, onGuardar }: Props) {
  const [localAmount, setLocalAmount] = useState(0);
  const [localOp, setLocalOp] = useState<"sumar" | "restar">("sumar");
  const [selectedEdificio, setSelectedEdificio] = useState<number | "">("");

  const resetState = () => {
    setLocalAmount(0);
    setLocalOp("sumar");
    setSelectedEdificio("");
  };

  const handleClose = () => {
    resetState();
    onClose();
  };

  const handleApply = () => {
    if (!recurso || localAmount <= 0) return;
    onGuardar(recurso.id, localOp, localAmount);
    resetState();
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle>Stock por edificio</DialogTitle>
      <DialogContent>
        <Typography variant="subtitle2" sx={{ mb: 1 }}>{recurso?.nombre}</Typography>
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

        <Stack direction="row" spacing={1} sx={{ mt: 2, alignItems: 'center' }}>
          <Select
            displayEmpty
            value={selectedEdificio}
            onChange={(e) => setSelectedEdificio(e.target.value as number | "")}
            size="small"
            sx={{ minWidth: 200 }}
          >
            <MenuItem value="">Seleccionar edificio...</MenuItem>
            {edificios.map(ed => (
              <MenuItem key={ed.id} value={ed.id}>{ed.nombre}</MenuItem>
            ))}
          </Select>

          <TextField type="number" size="small" value={localAmount} onChange={(e) => setLocalAmount(Number(e.target.value))} sx={{ width: 120 }} />

          <IconButton color="success" onClick={() => setLocalOp("sumar")} aria-label="sumar">
            <AddCircleOutlined />
          </IconButton>
          <IconButton color="error" onClick={() => setLocalOp("restar")} aria-label="restar">
            <RemoveCircleOutlined />
          </IconButton>

          <Button variant="contained" onClick={handleApply} disabled={!recurso || localAmount <= 0}>Aplicar</Button>
        </Stack>

        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>Nota: por ahora las modificaciones aplican al stock global; el backend aún controla la asignación por edificio.</Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>Cerrar</Button>
      </DialogActions>
    </Dialog>
  );
}
