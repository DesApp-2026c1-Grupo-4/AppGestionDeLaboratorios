import { useState } from "react";
import { useSnackbar } from "../../hooks/useSnackbar";
import {
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  Alert,
  IconButton,
  Stack,
  TextField,
  Typography,
  type SxProps,
  type Theme,
} from "@mui/material";
import { Delete as DeleteIcon, Add as AddIcon, Edit as EditIcon, Check as CheckIcon, Close as CloseIcon } from "@mui/icons-material";
import type { Recurso } from "../../services/api";
import { type SeccionRecurso } from "../../pages/FormPedido/formPedidoConfig";
import { ModalAgregarRecurso } from "./ModalAgregarRecurso";
import { formatearCantidad, sugerirRedondeoMultiplos } from "../../utils/formatearCantidad";

interface RecursoItem {
  id: string;
  recursoId?: number;
  nombre: string;
  cantidad: number;
}

export interface SeccionRecursosFormProps {
  seccion: { id: SeccionRecurso; titulo: string; obligatorio: boolean };
  titulo: string;
  items: RecursoItem[];
  remove?: (index: number) => void;
  updateCantidad?: (index: number, cantidad: number) => void;
  recursosDisponibles?: Recurso[];
  stockPorRecurso?: Record<number, number>;
  errorLista?: string;
  color: string;
  modalOpen?: boolean;
  onOpenModal?: () => void;
  onCloseModal?: () => void;
  onConfirmAdd?: (recurso: Recurso, cantidad: number) => void;
  icon?: React.ReactNode;
  bgColor?: string;
  chipColor?: "primary" | "success" | "secondary" | "error" | "info" | "default";
  sx?: SxProps<Theme>;
  cantidadMinima?: number;
  agregarDisabled?: boolean;
  agregarDisabledMessage?: string;
}

export function SeccionRecursosForm({
  seccion,
  titulo,
  items,
  remove,
  updateCantidad,
  recursosDisponibles = [],
  stockPorRecurso = {},
  errorLista = "",
  color,
  modalOpen,
  onOpenModal,
  onCloseModal,
  onConfirmAdd,
  icon,
  bgColor,
  chipColor,
  sx,
  cantidadMinima = 0,
  agregarDisabled = false,
  agregarDisabledMessage,
}: SeccionRecursosFormProps) {
  const { mostrarSnackbar } = useSnackbar();
  const tieneModal = modalOpen !== undefined && onOpenModal && onCloseModal && onConfirmAdd;
  const esSoloLectura = remove === undefined;
  const [editandoIndex, setEditandoIndex] = useState<number | null>(null);
  const [cantidadEditada, setCantidadEditada] = useState("");

  const handleEditar = (index: number, cantidadActual: number) => {
    setEditandoIndex(index);
    setCantidadEditada(cantidadActual.toString());
  };

  const handleGuardarEdicion = (index: number) => {
    const esReactivo = seccion.id === "reactivo";
    const nuevaCantidad = esReactivo ? parseFloat(cantidadEditada) : parseInt(cantidadEditada, 10);
    const recursoId = items[index]?.recursoId ?? 0;
    const stock = stockPorRecurso[recursoId] ?? 0;

    if (nuevaCantidad > stock) {
      mostrarSnackbar(`Stock insuficiente. Stock disponible: ${stock}`, "error");
      return;
    }

    const minimoValido = esReactivo ? nuevaCantidad >= 0.01 : nuevaCantidad >= 1;
    if (minimoValido) {
      if (updateCantidad) {
        updateCantidad(index, nuevaCantidad);
      }
      setEditandoIndex(null);
    }
  };

  const handleCancelarEdicion = () => {
    setEditandoIndex(null);
    setCantidadEditada("");
  };

  return (
    <Box sx={sx}>
      <Divider sx={{ mt: 3, mb:2 }} />
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
        {icon}
        <Typography variant="subtitle1" sx={{ fontWeight: 700, color }}>
          {titulo}
          {seccion?.obligatorio && !esSoloLectura && (
            <Typography component="span" variant="caption" color="text.secondary"> (obligatorio)</Typography>
          )}
        </Typography>
        {chipColor && !esSoloLectura && (
          <Typography variant="caption" sx={{ bgcolor: bgColor, px: 1, py: 0.25, borderRadius: 1 }}>
            {items.length} items
          </Typography>
        )}
      </Box>
      <Stack spacing={1} sx={{ mb: 2 }}>
        {items.map((item, index) => {
          const recursoId = item.recursoId ?? 0;
          const stock = stockPorRecurso[recursoId] ?? 0;
          const cantidadValida = item.cantidad <= stock;

          return (
            <Card key={item.id} variant="outlined" sx={{ 
              borderColor: cantidadValida ? "divider" : "error.main",
              bgcolor: cantidadValida ? "transparent" : "error.lighter"
            }}>
              <CardContent sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", py: 1.5, "&:last-child": { pb: 1.5 } }}>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="body1">{item.nombre}</Typography>
                  {editandoIndex === index ? (
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, mt: 0.5 }}>
                      <TextField
                        size="small"
                        type="number"
                        value={cantidadEditada}
                        onChange={(e) => setCantidadEditada(e.target.value)}
                        slotProps={{ htmlInput: { min: seccion.id === "reactivo" ? 0.25 : 1, step: seccion.id === "reactivo" ? 0.25 : 1, style: { width: 80 } } }}
                        error={
                          cantidadEditada !== "" && (
                            seccion.id === "reactivo"
                              ? parseFloat(cantidadEditada) < 0.25 || parseFloat(cantidadEditada) > stock || parseFloat(cantidadEditada) % 0.25 !== 0
                              : parseInt(cantidadEditada, 10) < 1 || parseInt(cantidadEditada, 10) > stock
                          )
                        }
                        helperText={
                          cantidadEditada !== "" ? (
                            seccion.id === "reactivo" && parseFloat(cantidadEditada) > stock
                              ? `Stock: ${stock}`
                              : seccion.id === "reactivo" && parseFloat(cantidadEditada) < 0.25
                                ? "Debe ser al menos 0.25"
                                : seccion.id === "reactivo" && parseFloat(cantidadEditada) % 0.25 !== 0
                                  ? `La cantidad debe ser múltiplo de 0.25. ${sugerirRedondeoMultiplos(parseFloat(cantidadEditada))}`
                                  : !(seccion.id === "reactivo") && parseInt(cantidadEditada, 10) > stock
                                    ? `Stock: ${stock}`
                                    : !(seccion.id === "reactivo") && parseInt(cantidadEditada, 10) < 1
                                      ? "Debe ser al menos 1"
                                      : ""
                          ) : ""
                        }
                      />
                      <IconButton size="small" color="success" onClick={() => handleGuardarEdicion(index)}>
                        <CheckIcon />
                      </IconButton>
                      <IconButton size="small" color="error" onClick={handleCancelarEdicion}>
                        <CloseIcon />
                      </IconButton>
                    </Box>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      Cantidad: {formatearCantidad(item.cantidad)}
                      {!cantidadValida && (
                        <Typography component="span" variant="caption" color="error" sx={{ ml: 1 }}>
                          (Stock insuficiente: {stock})
                        </Typography>
                      )}
                    </Typography>
                  )}
                </Box>
                {!esSoloLectura && editandoIndex !== index && (
                  <Box>
                    {updateCantidad && (
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => handleEditar(index, item.cantidad)}
                        sx={{ mr: 0.5 }}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                    )}
                    {remove && (
                      <IconButton
                        color="error"
                        size="small"
                        onClick={() => remove(index)}
                        disabled={items.length <= cantidadMinima}
                      >
                        <DeleteIcon />
                      </IconButton>
                    )}
                  </Box>
                )}
              </CardContent>
            </Card>
          );
        })}
      </Stack>

      {tieneModal && (
        <>
          <Button
            variant="outlined"
            startIcon={<AddIcon />}
            onClick={onOpenModal}
            disabled={agregarDisabled}
            sx={{ textTransform: "none", mt: 1, pb: 1 }}
          >
            Agregar {titulo.toLowerCase()}
          </Button>
          {agregarDisabled && agregarDisabledMessage && (
            <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: "block" }}>
              {agregarDisabledMessage}
            </Typography>
          )}
          {errorLista && (
            <Alert severity="error" sx={{ mt: 0.5 }}>
              {errorLista}
            </Alert>
          )}

          <ModalAgregarRecurso
            open={modalOpen}
            onClose={onCloseModal!}
            onConfirm={onConfirmAdd!}
            titulo={titulo}
            recursosDisponibles={recursosDisponibles}
            stockPorRecurso={stockPorRecurso}
          />
        </>
      )}
    </Box>
  );
}