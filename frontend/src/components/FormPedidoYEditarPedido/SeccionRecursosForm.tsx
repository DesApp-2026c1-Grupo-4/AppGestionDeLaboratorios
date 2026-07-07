import { useState } from "react";
import { useSnackbar } from "../../hooks/useSnackbar";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  IconButton,
  Stack,
  TextField,
  Typography,
  type SxProps,
  type Theme,
} from "@mui/material";
import { DeleteOutlined as DeleteIcon, AddOutlined as AddIcon, EditOutlined as EditIcon, CheckOutlined as CheckIcon, CloseOutlined as CloseIcon, InfoOutlined } from "@mui/icons-material";
import type { Recurso } from "../../services/api";
import { type SeccionRecurso } from "../../pages/FormPedido/formPedidoConfig";
import { ModalAgregarRecurso } from "./ModalAgregarRecurso";
import { formatearCantidad, sugerirRedondeoMultiplos } from "../../utils/formatearCantidad";

export interface RecursoItem {
  id: string;
  recursoId?: number;
  nombre: string;
  cantidad: number;
  unidad?: string;
  tipoNombre?: string;
}

export interface SeccionRecursosFormProps {
  seccion: { id: SeccionRecurso; titulo: string; obligatorio: boolean };
  titulo: string;
  items: RecursoItem[];
  remove?: (index: number) => void;
  updateCantidad?: (index: number, cantidad: number) => void;
  recursosDisponibles?: Recurso[];
  stockPorRecurso?: Record<number, number>;
  unidadMap?: Record<number, string>;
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
  unidadMap = {},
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
    const item = items[index];
    const esReactivo = item?.tipoNombre === "reactivo" || seccion.id === "reactivo";
    const nuevaCantidad = esReactivo ? parseFloat(cantidadEditada) : parseInt(cantidadEditada, 10);
    const recursoId = item?.recursoId ?? 0;
    const stock = stockPorRecurso[recursoId] ?? 0;

    if (nuevaCantidad > stock) {
      mostrarSnackbar(`Stock insuficiente. Stock disponible: ${stock} ${unidadMap[recursoId] || "unidades"}`, "error");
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
      <Divider sx={{ mt: 4, mb: 2 }} />
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.5 }}>
        {icon}
        <Typography sx={{ fontWeight: 700, color }}>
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
      <Stack spacing={1.5} sx={{ mb: 0.5 }}>
        {items.map((item, index) => {
          const recursoId = item.recursoId ?? 0;
          const stock = stockPorRecurso[recursoId] ?? 0;
          const cantidadValida = item.cantidad <= stock;
          const esReactivo = item.tipoNombre === "reactivo" || seccion.id === "reactivo";

          return (
            <Card key={item.id} variant="outlined" sx={{ 
              borderColor: cantidadValida ? "grey.300" : "error.main",
              bgcolor: cantidadValida ? "white" : "error.lighter",
              borderRadius: 1.5,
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
                        slotProps={{ htmlInput: { min: esReactivo ? 0.25 : 1, step: esReactivo ? 0.25 : 1, style: { width: 80 } } }}
                        error={
                          cantidadEditada !== "" && (
                            esReactivo
                              ? parseFloat(cantidadEditada) < 0.25 || parseFloat(cantidadEditada) > stock || parseFloat(cantidadEditada) % 0.25 !== 0
                              : parseInt(cantidadEditada, 10) < 1 || parseInt(cantidadEditada, 10) > stock
                          )
                        }
                        helperText={
                          cantidadEditada !== "" ? (
                            esReactivo && parseFloat(cantidadEditada) > stock
                              ? `Stock: ${stock}`
                              : esReactivo && parseFloat(cantidadEditada) < 0.25
                                ? "Debe ser al menos 0.25"
                                : esReactivo && parseFloat(cantidadEditada) % 0.25 !== 0
                                  ? `La cantidad debe ser múltiplo de 0.25. ${sugerirRedondeoMultiplos(parseFloat(cantidadEditada))}`
                                  : !esReactivo && parseInt(cantidadEditada, 10) > stock
                                    ? `Stock: ${stock}`
                                    : !esReactivo && parseInt(cantidadEditada, 10) < 1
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
                      Cantidad: {formatearCantidad(item.cantidad)} {unidadMap[item.recursoId ?? -1] || item.unidad || "unidades"}
                      {!cantidadValida && (
                        <Typography component="span" variant="caption" color="error" sx={{ ml: 1 }}>
                          (Stock insuficiente: {stock} {unidadMap[recursoId] || "unidades"})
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
                        color="secondary"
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
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <Button
              variant="outlined"
              size="small"
              startIcon={<AddIcon />}
              onClick={onOpenModal}
              disabled={agregarDisabled}
              sx={{ fontWeight: 700, fontSize: '0.75rem', textTransform: 'none', bgcolor: 'white', borderColor: 'grey.300', color: 'success.main', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' } }}
            >
              Agregar {titulo.toLowerCase()}
            </Button>
            {agregarDisabled && agregarDisabledMessage && (
              <Alert severity="info" icon={<InfoOutlined fontSize="small" />} sx={{ width: 'fit-content', py: 0, px: 0.75, '& .MuiAlert-message': { py: 0, px: 0 }, '& .MuiAlert-icon': { py: 0, mr: 0.5 } }}>
                <Typography variant="caption">{agregarDisabledMessage}</Typography>
              </Alert>
            )}
          </Stack>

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