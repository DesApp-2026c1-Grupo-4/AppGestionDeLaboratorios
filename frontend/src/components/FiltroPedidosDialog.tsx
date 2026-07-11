import { useState } from "react";
import { Box, Checkbox, Divider, Paper, Typography } from "@mui/material";
import { FilterListOutlined } from "@mui/icons-material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { format, parse } from "date-fns";
import { FiltroDialog } from "./FiltroDialog";
import { estados } from "../types";

interface Props {
  open: boolean;
  onClose: () => void;
  onApply: (fecha: string | undefined, estado: string | undefined) => void;
  onClear?: () => void;
  initialFecha?: string;
  initialEstado?: string;
  lastActiveElementRef?: React.RefObject<HTMLElement | null>;
  hideEstadoControl?: boolean;
  hiddenEstadoOption?: string;
}

export default function FiltroPedidosDialog({ open, onClose, onApply, onClear, initialFecha, initialEstado, lastActiveElementRef, hideEstadoControl, hiddenEstadoOption }: Props) {
  const [fechaInput, setFechaInput] = useState<Date | null>(() => (initialFecha ? parse(initialFecha, "yyyy-MM-dd", new Date()) : null));
  const [estadoInput, setEstadoInput] = useState<string>(initialEstado ?? "");

  const handleAplicar = () => {
    const fecha = fechaInput ? format(fechaInput, "yyyy-MM-dd") : undefined;
    const estado = estadoInput || undefined;
    onApply(fecha, estado);
  };

  const handleLimpiar = () => {
    setFechaInput(null);
    setEstadoInput("");
    if (onClear) onClear();
  };

  return (
    <FiltroDialog
      open={open}
      onClose={onClose}
      titulo="Filtrar pedidos"
      icono={<FilterListOutlined color="primary" aria-hidden="true" />}
      onAplicar={handleAplicar}
      onLimpiar={handleLimpiar}
      textoAplicar="Filtrar"
      aplicarDeshabilitado={!fechaInput && !estadoInput}
      lastActiveElementRef={lastActiveElementRef}
    >
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Seleccione los filtros a aplicar
      </Typography>

      <DatePicker
        value={fechaInput}
        onChange={(newValue) => setFechaInput(newValue)}
        format="dd/MM/yyyy"
        slotProps={{ textField: { size: "small", fullWidth: true } }}
      />

      <Divider sx={{ mb: 2, mt: 2 }} />

      {!hideEstadoControl && (
        <Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            Filtrar por estado
          </Typography>
          {estados
            .filter((s) => s !== hiddenEstadoOption)
            .map((estado) => (
              <Paper
                key={estado}
                variant="outlined"
                sx={{
                  p: 1,
                  mb: 1,
                  cursor: "pointer",
                  borderRadius: 1.5,
                  border: "1px solid",
                  borderColor: estadoInput === estado ? "primary.main" : "divider",
                  "&:hover": { borderColor: "primary.main", bgcolor: "action.hover" },
                }}
                onClick={() => setEstadoInput(estadoInput === estado ? "" : estado)}
              >
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, pointerEvents: "none" }}>
                  <Checkbox checked={estadoInput === estado} size="small" sx={{ p: 0, flexShrink: 0 }} />
                  <Typography variant="body2" sx={{ fontSize: "0.85rem", fontWeight: 500 }}>
                    {estado}
                  </Typography>
                </Box>
              </Paper>
            ))}
        </Box>
      )}
    </FiltroDialog>
  );
}
