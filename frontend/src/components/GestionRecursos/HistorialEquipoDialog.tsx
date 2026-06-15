import { useState, useEffect } from "react";
import {
  Box,
  Chip,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { Close, History } from "@mui/icons-material";
import { apiEquipos } from "../../services/api";
import type { EquipoHistorial } from "../../types";

const estadoLabelMap: Record<string, string> = {
  disponible: "Disponible",
  mantenimiento: "Mantenimiento",
  fuera_servicio: "Fuera de servicio",
};

const estadoColorMap: Record<string, "success" | "warning" | "error"> = {
  disponible: "success",
  mantenimiento: "warning",
  fuera_servicio: "error",
};

const tipoLabelMap: Record<string, string> = {
  uso: "Uso",
  desperfecto: "Desperfecto",
  mantenimiento: "Mantenimiento",
  arreglo: "Arreglo",
  ingreso: "Ingreso",
};

const tipoColorMap: Record<string, "info" | "error" | "warning" | "success" | "primary"> = {
  uso: "info",
  desperfecto: "error",
  mantenimiento: "warning",
  arreglo: "success",
  ingreso: "primary",
};

interface HistorialEquipoDialogProps {
  open: boolean;
  equipoId: number;
  equipoNombre: string;
  onClose: () => void;
}

export function HistorialEquipoDialog({ open, equipoId, equipoNombre, onClose }: HistorialEquipoDialogProps) {
  const [historial, setHistorial] = useState<EquipoHistorial[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    const fetchHistorial = async () => {
      setLoading(true);
      try {
        const data = await apiEquipos.getHistorialByEquipo(equipoId);
        setHistorial(data);
      } catch (e) {
        console.error("Error al cargar historial del equipo", e);
      } finally {
        setLoading(false);
      }
    };
    fetchHistorial();
  }, [open, equipoId]);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <History fontSize="small" color="primary" />
        <Typography sx={{ flex: 1, fontWeight: 700 }}>
          Historial de cambios — {equipoNombre || `Equipo #${equipoId}`}
        </Typography>
        <IconButton size="small" onClick={onClose}>
          <Close fontSize="small" />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
            <CircularProgress size={28} />
          </Box>
        ) : historial.length === 0 ? (
          <Box sx={{ textAlign: "center", py: 4, color: "text.secondary" }}>
            <Typography variant="body2">No hay registros de cambios para este equipo.</Typography>
          </Box>
        ) : (
          <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2, mt: 1 }}>
            <Table size="small">
              <TableHead>
                  <TableRow sx={{ bgcolor: "grey.50" }}>
                      <TableCell sx={{ fontWeight: 600 }}>Fecha</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Estado nuevo</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Tipo</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Usos restantes</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Pedido</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Comentario</TableCell>
                    </TableRow>
              </TableHead>
              <TableBody>
                {historial.map((h) => (
                  <TableRow key={h.id} hover>
                    <TableCell>
                      <Typography variant="body2">
                        {new Date(h.createdAt).toLocaleDateString("es-AR")}{" "}
                        {new Date(h.createdAt).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true })}
                      </Typography>
                    </TableCell>
                    <TableCell>
                        <Chip
                          label={estadoLabelMap[h.estadoNuevo] ?? h.estadoNuevo}
                          size="small"
                          color={estadoColorMap[h.estadoNuevo] ?? "default"}
                        />
                      </TableCell>
                      <TableCell>
                        {h.tipo ? (
                          <Chip
                            label={tipoLabelMap[h.tipo] ?? h.tipo}
                            size="small"
                            color={tipoColorMap[h.tipo] ?? "default"}
                            variant="outlined"
                            sx={{ fontWeight: 500 }}
                          />
                        ) : (
                          <Typography variant="body2" color="text.disabled">—</Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {h.usosRestantes != null ? h.usosRestantes : "—"}
                        </Typography>
                      </TableCell>
                    <TableCell>
                      {h.pedidoId != null ? (
                        <Chip label={`#${h.pedidoId}`} size="small" variant="outlined" />
                      ) : (
                        <Typography variant="body2" color="text.disabled">Automático</Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {h.comentario || "—"}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </DialogContent>
    </Dialog>
  );
}
