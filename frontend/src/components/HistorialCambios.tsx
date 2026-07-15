import { useState, useEffect } from "react";
import {
  Box,
  Chip,
  Paper,
  Tooltip,
  Typography,
  CircularProgress,
} from "@mui/material";
import {
  AddCircleOutlined,
  CommentOutlined,
  EditOutlined,
  Inventory2Outlined,
  MeetingRoomOutlined,
  SwapHorizOutlined,
  TaskOutlined,
  WarningAmberOutlined,
} from "@mui/icons-material";
import type { TipoCambio, HistorialPedido } from "../types";
import { apiHistorial } from "../services/api";

const tipoCambioConfig: Record<
  TipoCambio,
  {
    label:     string;
    icon:      React.ReactNode;
    chipColor: "default" | "primary" | "secondary" | "success" | "warning" | "error" | "info";
    dotColor:  string;
  }
> = {
  creacion: {
    label:     "Creación",
    icon:      <AddCircleOutlined fontSize="small" />,
    chipColor: "info",
    dotColor:  "#0288d1",
  },
  cambio_estado: {
    label:     "Cambio de estado",
    icon:      <SwapHorizOutlined fontSize="small" />,
    chipColor: "default",
    dotColor:  "#757575",
  },
  cambio_estado_pendiente: {
    label:     "Pedido pendiente",
    icon:      <SwapHorizOutlined fontSize="small" />,
    chipColor: "warning",
    dotColor:  "#ed6c02",
  },
  cambio_estado_en_curso: {
    label:     "Pedido en curso",
    icon:      <SwapHorizOutlined fontSize="small" />,
    chipColor: "info",
    dotColor:  "#0288d1",
  },
  cambio_estado_aceptado: {
    label:     "Pedido aceptado",
    icon:      <SwapHorizOutlined fontSize="small" />,
    chipColor: "success",
    dotColor:  "#2e7d32",
  },
  cambio_estado_rechazado: {
    label:     "Pedido rechazado",
    icon:      <SwapHorizOutlined fontSize="small" />,
    chipColor: "error",
    dotColor:  "#c62828",
  },
  cambio_laboratorio: {
    label:     "Cambio de laboratorio",
    icon:      <MeetingRoomOutlined fontSize="small" />,
    chipColor: "secondary",
    dotColor:  "#7b1fa2",
  },
  cambio_recursos: {
    label:     "Cambio de recursos",
    icon:      <Inventory2Outlined fontSize="small" />,
    chipColor: "primary",
    dotColor:  "#1565c0",
  },
  edicion: {
    label:     "Edición",
    icon:      <EditOutlined fontSize="small" />,
    chipColor: "primary",
    dotColor:  "#1565c0",
  },
  creacion_tarea: {
    label:     "Tarea creada",
    icon:      <TaskOutlined fontSize="small" />,
    chipColor: "info",
    dotColor:  "#0288d1",
  },
  cambio_estado_tarea: {
    label:     "Estado de tarea",
    icon:      <TaskOutlined fontSize="small" />,
    chipColor: "warning",
    dotColor:  "#f57c00",
  },
  eliminacion_tarea: {
    label:     "Tarea eliminada",
    icon:      <TaskOutlined fontSize="small" />,
    chipColor: "error",
    dotColor:  "#c62828",
  },
  reporte_problema: {
    label:     "Reporte Problema",
    icon:      <WarningAmberOutlined fontSize="small" />,
    chipColor: "error",
    dotColor:  "#c62828",
  },
};

function getConfig(tipoCambio: string) {
  return (
    tipoCambioConfig[tipoCambio as TipoCambio] ?? {
      label:     tipoCambio,
      icon:      <CommentOutlined fontSize="small" />,
      chipColor: "default" as const,
      dotColor:  "#757575",
    }
  );
}

function formatFecha(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("es-AR", {
    day:   "2-digit",
    month: "short",
    year:  "numeric",
  });
}

function formatHora(iso: string) {
  const d = new Date(iso);
  return d.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit", hour12: false });
}

interface HistorialCambiosProps {
  pedidoId: number;
}

export function HistorialCambios({ pedidoId }: HistorialCambiosProps) {
  const [historial, setHistorial] = useState<HistorialPedido[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    apiHistorial.getByPedido(pedidoId)
      .then((data) => {
        if (!cancelled) setHistorial(data);
      })
      .catch(() => {
        if (!cancelled) setHistorial([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [pedidoId]);

  const sortedHistorial = [...historial].sort(
    (a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime()
  );

  return (
    <Paper variant="outlined" sx={{ borderRadius: 2, overflow: "hidden", borderColor: 'grey.300' }}>
      <Box
        sx={{
          px: 3,
          py: 2,
          bgcolor: "white",
          color: "primary.main",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1,
          flexWrap: "wrap",
          borderBottom: "1px solid",
          borderColor: "grey.300",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <SwapHorizOutlined fontSize="small" />
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
            Historial de cambios
          </Typography>
        </Box>
        {!loading && (
          <Chip
            label={`${sortedHistorial.length} registros`}
            size="small"
            variant="outlined"
            sx={{ borderRadius: 1.5, borderColor: 'grey.300' }}
          />
        )}
      </Box>

      <Box sx={{ px: 3, py: 2 }}>
        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 3 }}>
            <CircularProgress size={24} />
          </Box>
        ) : sortedHistorial.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ py: 2, textAlign: "center" }}>
            Sin registros de cambios.
          </Typography>
        ) : (
          <Box sx={{ position: "relative" }}>
            <Box
              sx={{
                position: "absolute",
                left: 15,
                top: 8,
                bottom: 8,
                width: 2,
                bgcolor: "divider",
                borderRadius: 1,
              }}
            />

            <Box sx={{ display: "flex", flexDirection: "column", gap: 0 }}>
              {sortedHistorial.map((item, index) => {
                const cfg = getConfig(item.tipoCambio);
                const isLast = index === sortedHistorial.length - 1;

                return (
                  <Box
                    key={item.id}
                    sx={{
                      display: "flex",
                      gap: 2,
                      pb: isLast ? 0 : 3,
                    }}
                  >
                    <Box sx={{ position: "relative", flexShrink: 0, zIndex: 1 }}>
                      <Tooltip title={cfg.label} placement="left">
                        <Box
                          sx={{
                            width: 32,
                            height: 32,
                            borderRadius: "50%",
                            bgcolor: cfg.dotColor,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: "#fff",
                            boxShadow: `0 0 0 3px white, 0 0 0 4px ${cfg.dotColor}33`,
                          }}
                        >
                          {cfg.icon}
                        </Box>
                      </Tooltip>
                    </Box>

                    <Box sx={{ flex: 1, pt: 0.5 }}>
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 1,
                          flexWrap: "wrap",
                          mb: 0.5,
                        }}
                      >
                        <Chip
                          label={cfg.label}
                          color={cfg.chipColor}
                          size="small"
                          variant="outlined"
                          sx={{ fontWeight: 600 }}
                        />
                        <Typography
                          variant="caption"
                          color="text.disabled"
                          sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
                        >
                          {formatFecha(item.fecha)} · {formatHora(item.fecha)}
                        </Typography>
                      </Box>
                      <Typography 
                        variant="body2" 
                        color="text.secondary"
                        sx={{ whiteSpace: 'pre-line' }}
                      >
                        {item.descripcion}
                      </Typography>
                    </Box>
                  </Box>
                );
              })}
            </Box>
          </Box>
        )}
      </Box>
    </Paper>
  );
}