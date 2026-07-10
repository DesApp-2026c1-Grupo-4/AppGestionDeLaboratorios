import { useState, useEffect, useRef } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  Box,
  Typography,
  FormHelperText,
  Chip,
} from "@mui/material";
import { AddOutlined } from "@mui/icons-material";
import type { Recurso } from "../../services/api";
import { formatearCantidad, sugerirRedondeoMultiplos } from "../../utils/formatearCantidad";

interface ModalAgregarRecursoProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (recurso: Recurso, cantidad: number) => void;
  titulo: string;
  recursosDisponibles: Recurso[];
  stockPorRecurso: Record<number, number>;
}

export function ModalAgregarRecurso({
  open,
  onClose,
  onConfirm,
  titulo,
  recursosDisponibles,
  stockPorRecurso,
}: ModalAgregarRecursoProps) {
  const lastActiveRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (open) lastActiveRef.current = document.activeElement as HTMLElement | null;
  }, [open]);
  const [recursoSeleccionado, setRecursoSeleccionado] = useState<Recurso | null>(null);
  const [cantidad, setCantidad] = useState<number | "">("");
  const [error, setError] = useState<string>("");

  const esReactivo = recursoSeleccionado?.tipo?.nombre === 'reactivo';
  const minCant = esReactivo ? 0.25 : 1;

  const handleConfirm = () => {
    if (!recursoSeleccionado) {
      setError("Debe seleccionar un recurso");
      return;
    }

    const cantidadNum = Number(cantidad);
    if (!cantidad || cantidadNum < minCant) {
      setError(`La cantidad debe ser al menos ${minCant}`);
      return;
    }
    if (esReactivo && cantidadNum % 0.25 !== 0) {
      setError(`La cantidad debe ser múltiplo de 0.25. ${sugerirRedondeoMultiplos(cantidadNum)}`);
      return;
    }

    const stock = stockPorRecurso[recursoSeleccionado.id] ?? 0;
    if (cantidadNum > stock) {
      setError(`Stock insuficiente. Stock disponible: ${stock} ${recursoSeleccionado.unidad || "unidades"}`);
      return;
    }

    onConfirm(recursoSeleccionado, cantidadNum);
    handleClose();
  };

  const handleClose = () => {
    setRecursoSeleccionado(null);
    setCantidad("");
    setError("");
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      slotProps={{
        transition: {
          onExited: () => {
            const lastActive = lastActiveRef.current;
            if (lastActive && document.contains(lastActive)) lastActive.focus();
          },
        },
      }}
    >
      <DialogTitle sx={{ fontWeight: 700, pb: 1 }}>
        Agregar {titulo}
      </DialogTitle>
      <DialogContent sx={{ '& .MuiOutlinedInput-root fieldset': { borderColor: 'grey.300' }, '& .MuiOutlinedInput-root:hover fieldset': { borderColor: 'grey.400' } }}>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 3, mt: 1 }}>
          <TextField
            select
            label="Seleccionar recurso"
            value={recursoSeleccionado?.id || ""}
            onChange={(e) => {
              const recurso = recursosDisponibles.find((r) => r.id === Number(e.target.value));
              setRecursoSeleccionado(recurso || null);
              setError("");
            }}
            fullWidth
            error={!!error && !recursoSeleccionado}
          >
            <MenuItem value="">
              <em>Seleccionar...</em>
            </MenuItem>
            {recursosDisponibles.map((r) => (
              <MenuItem key={r.id} value={r.id}>
                <Box sx={{ display: "flex", justifyContent: "space-between", width: "100%", alignItems: "center" }}>
                  <Typography>{r.nombre}</Typography>
                  <Chip 
                    label={`Stock: ${formatearCantidad(stockPorRecurso[r.id] ?? 0)} ${r.unidad || "unidades"}`} 
                    size="small" 
                    color={stockPorRecurso[r.id] ? "success" : "error"}
                    variant="outlined"
                    sx={{ ml: 2, fontWeight: 600, borderRadius: 1.5 }}
                  />
                </Box>
              </MenuItem>
            ))}
          </TextField>

          <TextField
            label="Cantidad"
            type="number"
            value={cantidad}
            onChange={(e) => setCantidad(e.target.value === "" ? "" : Number(e.target.value))}
            slotProps={{ htmlInput: { min: minCant, max: recursoSeleccionado ? stockPorRecurso[recursoSeleccionado.id] ?? Infinity : Infinity, step: esReactivo ? 0.25 : 1 } }}
            fullWidth
          />

          {error && (
            <FormHelperText error>{error}</FormHelperText>
          )}
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button
          onClick={handleClose}
          variant="outlined"
          sx={{ fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'error.main', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' } }}
        >
          Cancelar
        </Button>
        <Button
          onClick={handleConfirm}
          variant="outlined"
          disabled={!recursoSeleccionado}
          startIcon={<AddOutlined />}
          sx={{
            display: "inline-flex",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: 700,
            textTransform: "none",
            borderRadius: "8px",
            whiteSpace: "nowrap",
            bgcolor: 'white',
            borderColor: 'grey.300',
            color: 'primary.main',
            '&:hover': { bgcolor: 'white', borderColor: 'grey.400' },
          }}
        >
          Agregar
        </Button>
      </DialogActions>
    </Dialog>
  );
}