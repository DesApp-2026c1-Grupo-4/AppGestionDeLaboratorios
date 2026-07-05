import {
  AssessmentOutlined,
  ChevronRightOutlined,
  WarningOutlined,
} from "@mui/icons-material";
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import type { PedidoResponse } from "../../services/api";
import type { ReservaResponse } from "../../types";
import type { CalendarioReservaItem, EstadoColor } from "./types";
import { useEffect, useRef } from "react";
import { getJornadaHorarioLabel } from "../../utils/jornadaHorario";
import { formatearCantidad } from "../../utils/formatearCantidad";

interface DetalleReservaDialogProps {
  open: boolean;
  selectedReserva: CalendarioReservaItem | null;
  onClose: () => void;
  onGoToDetalle: (item: CalendarioReservaItem) => void;
  onGoToEvaluacion: (item: CalendarioReservaItem) => void;
  onUpdatePendienteAEvaluacion: (item: PedidoResponse) => Promise<void>;
}

function esReserva(item: CalendarioReservaItem): item is ReservaResponse {
  return "pedidoId" in item && !("estado" in item);
}

function esPedido(item: CalendarioReservaItem): item is PedidoResponse {
  return "estado" in item;
}

function getEstadoInfo(item: CalendarioReservaItem): { label: string; color: EstadoColor } {
  if (esReserva(item)) {
    return { label: "Aceptado", color: "success" };
  }

  const estado = item.estado?.toLowerCase() || "";
  switch (estado) {
    case "aceptado":
      return { label: "Aceptado", color: "success" };
    case "en curso":
      return { label: "En Curso", color: "info" };
    case "pendiente":
      return { label: "Pendiente", color: "warning" };
    case "rechazado":
      return { label: "Rechazado", color: "error" };
    default:
      return { label: estado, color: "default" };
  }
}

function getRecursosPorTipo(item: CalendarioReservaItem, tipo: string) {
  if (esReserva(item)) {
    if (tipo === "equipo") {
      const agrupados: Record<string, number> = {};
      for (const equipo of item.equipos || []) {
        agrupados[equipo.nombre] = (agrupados[equipo.nombre] || 0) + 1;
      }

      return Object.entries(agrupados).map(([nombre, cantidad], index) => ({
        key: `equipo-${index}`,
        label: `${nombre} (${cantidad})`,
      }));
    }

    return (item.recursos || [])
      .filter((recurso) => recurso.tipo === tipo)
      .map((recurso, index) => ({
        key: `${tipo}-${index}`,
        label: `${recurso.nombre} (${formatearCantidad(recurso.cantidad)} ${recurso.unidad || ""})`,
      }));
  }

      return (item.pedidoRecursos || [])
    .filter((pedidoRecurso) => pedidoRecurso.recurso?.tipo?.nombre === tipo)
    .map((pedidoRecurso, index) => ({
      key: `${tipo}-${index}`,
      label: `${pedidoRecurso.recurso?.nombre || "Recurso"} (${formatearCantidad(pedidoRecurso.cantidad)})`,
    }));
}

export function DetalleReservaDialog({
  open,
  selectedReserva,
  onClose,
  onGoToDetalle,
  onGoToEvaluacion,
  onUpdatePendienteAEvaluacion,
}: DetalleReservaDialogProps) {
  const lastActiveRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (open) lastActiveRef.current = document.activeElement as HTMLElement | null;
  }, [open]);
  const handleGoToDetalle = () => {
    if (!selectedReserva) return;
    onClose();
    onGoToDetalle(selectedReserva);
  };

  const handleGoToEvaluacion = async () => {
    if (!selectedReserva) return;

    onClose();
    if (esPedido(selectedReserva) && selectedReserva.estado?.toLowerCase() === "pendiente") {
      await onUpdatePendienteAEvaluacion(selectedReserva);
    }
    onGoToEvaluacion(selectedReserva);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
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
      {selectedReserva ? (
        <>
          <DialogTitle sx={{ pb: 1 }}>
            {/* Mobile: stacked rows */}
            <Box sx={{ display: { xs: "block", sm: "none" } }}>
              <Stack spacing={1}>
                <Chip label={getEstadoInfo(selectedReserva).label} color={getEstadoInfo(selectedReserva).color} size="small" />
                <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.3 }}>
                  {selectedReserva.actividad}
                </Typography>
                <Typography variant="body2" sx={{ color: "text.secondary" }}>
                  {selectedReserva.laboratorio?.nombre || "Sin laboratorio especificado"}
                </Typography>
                <Typography variant="body2" sx={{ color: "primary.main", fontWeight: 600 }}>
                  {getJornadaHorarioLabel(selectedReserva.jornada)}
                </Typography>
              </Stack>
            </Box>
            {/* Desktop: left (chip+actividad+laboratorio) + right (jornada) */}
            <Box sx={{ display: { xs: "none", sm: "flex" }, justifyContent: "space-between", alignItems: "flex-start", gap: 2 }}>
              <Box>
                <Chip label={getEstadoInfo(selectedReserva).label} color={getEstadoInfo(selectedReserva).color} size="small" sx={{ mb: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  {selectedReserva.actividad}
                </Typography>
                <Typography variant="body2" sx={{ color: "text.secondary", mt: 0.5 }}>
                  {selectedReserva.laboratorio?.nombre || "Sin laboratorio especificado"}
                </Typography>
              </Box>
              <Box sx={{ textAlign: "right" }}>
                <Typography variant="caption" sx={{ color: "text.secondary" }}>
                  Jornada
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 700, color: "primary.main", whiteSpace: "nowrap" }}>
                  {getJornadaHorarioLabel(selectedReserva.jornada)}
                </Typography>
              </Box>
            </Box>
          </DialogTitle>

          <DialogContent dividers>
            <Stack spacing={2.5}>
              <Box sx={{ width: { xs: "100%", sm: "50%" } }}>
                <Paper variant="outlined" sx={{ p: 2 }}>
                  <Typography variant="caption" sx={{ fontWeight: 700, color: "text.secondary" }}>
                    CAPACIDAD
                  </Typography>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, mt: 0.5 }}>
                    {selectedReserva.cantidadAlumnos} Alumnos
                  </Typography>
                </Paper>
              </Box>

              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5 }}>
                  Recursos Solicitados
                </Typography>
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                  {getRecursosPorTipo(selectedReserva, "equipo").map((item) => (
                    <Chip key={item.key} label={item.label} size="small" color="primary" variant="outlined" />
                  ))}
                  {getRecursosPorTipo(selectedReserva, "material").map((item) => (
                    <Chip key={item.key} label={item.label} size="small" color="success" variant="outlined" />
                  ))}
                  {getRecursosPorTipo(selectedReserva, "reactivo").map((item) => (
                    <Chip key={item.key} label={item.label} size="small" color="secondary" variant="outlined" />
                  ))}
                </Box>
              </Box>

              {(esReserva(selectedReserva) || selectedReserva.estado?.toLowerCase() === 'aceptado') && (
                <Alert severity="info" icon={<WarningOutlined />}>
                  <Typography variant="caption">
                    <strong>Recordatorio:</strong> Esta reserva incluye 1 hora de preparación previa y 30 minutos de limpieza posterior.
                  </Typography>
                </Alert>
              )}
            </Stack>
          </DialogContent>

          <DialogActions>
            <Button onClick={onClose} variant="outlined">
              Cerrar
            </Button>

            {esReserva(selectedReserva) ? (
              <Button onClick={handleGoToDetalle} variant="contained" color="success" startIcon={<ChevronRightOutlined />}>
                Ver Detalle del Pedido
              </Button>
            ) : null}

            {esPedido(selectedReserva) && selectedReserva.estado?.toLowerCase() === "pendiente" ? (
              <>
                <Button onClick={handleGoToDetalle} variant="contained" color="warning" startIcon={<ChevronRightOutlined />}>
                  Ver Detalle
                </Button>
                <Button onClick={handleGoToEvaluacion} variant="contained" color="warning" startIcon={<AssessmentOutlined />}>
                  Evaluar Pedido
                </Button>
              </>
            ) : null}

            {esPedido(selectedReserva) && selectedReserva.estado?.toLowerCase() === "en curso" ? (
              <>
                <Button onClick={handleGoToDetalle} variant="contained" color="info" startIcon={<ChevronRightOutlined />}>
                  Ver Detalle
                </Button>
                <Button onClick={handleGoToEvaluacion} variant="contained" color="info" startIcon={<AssessmentOutlined />}>
                  Continuar Evaluación
                </Button>
              </>
            ) : null}

            {esPedido(selectedReserva) && selectedReserva.estado?.toLowerCase() !== "pendiente" && selectedReserva.estado?.toLowerCase() !== "en curso" ? (
              <Button
                onClick={handleGoToDetalle}
                variant="contained"
                color={selectedReserva.estado?.toLowerCase() === "rechazado" ? "error" : "success"}
                startIcon={<ChevronRightOutlined />}
              >
                Ver Detalle
              </Button>
            ) : null}
          </DialogActions>
        </>
      ) : null}
    </Dialog>
  );
}
