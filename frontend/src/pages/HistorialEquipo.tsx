import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import {
  ArrowBackOutlined,
  DownloadOutlined,
  PrecisionManufacturingOutlined,
  CheckCircleOutlined,
  ScienceOutlined,
  BuildOutlined,
  AutorenewOutlined,
  CloseOutlined,
  FilterListOutlined,
} from "@mui/icons-material";
import { TablaHeader } from "../components/TablaHeader";
import { ResumenTipos } from "../components/ResumenTipos";
import { apiEquipos } from "../services/api";
import type { EquipoHistorial, Equipo } from "../types";
import { buildHistorialEquipoPdf } from "../utils/historialEquipo";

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

const TIPOS = ["", "uso", "desperfecto", "mantenimiento", "arreglo", "ingreso"] as const;

const EQUIPO_TIPO_CONFIG: Record<string, { label: string; color: "info" | "error" | "warning" | "success" | "primary" }> = {
  uso: { label: "Uso", color: "info" },
  desperfecto: { label: "Desperfecto", color: "error" },
  mantenimiento: { label: "Mantenimiento", color: "warning" },
  arreglo: { label: "Arreglo", color: "success" },
  ingreso: { label: "Ingreso", color: "primary" },
};

const EQUIPO_TIPOS_ORDEN = ["uso", "desperfecto", "mantenimiento", "arreglo", "ingreso"];

export function HistorialEquipo() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const equipoId = Number(id);

  const [equipo, setEquipo] = useState<Equipo | null>(null);
  const [historial, setHistorial] = useState<EquipoHistorial[]>([]);
  const [estadisticas, setEstadisticas] = useState<Record<string, number> | null>(null);
  const [loading, setLoading] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [filtroTipo, setFiltroTipo] = useState("");
  const [filtroDialogOpen, setFiltroDialogOpen] = useState(false);
  const [filtroSeleccionado, setFiltroSeleccionado] = useState("");
  const [descargandoPdf, setDescargandoPdf] = useState(false);

  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up(950));

  useEffect(() => {
    if (!equipoId) return;
    const fetchData = async () => {
      setLoading(true);
      try {
        const [equipoData, historialData, statsData] = await Promise.all([
          apiEquipos.getById(equipoId),
          apiEquipos.getHistorialByEquipo(equipoId),
          apiEquipos.getHistorialEstadisticasPorTipo(equipoId),
        ]);
        setEquipo(equipoData);
        setHistorial(historialData);
        setEstadisticas(statsData);
      } catch (e) {
        console.error("Error al cargar historial del equipo", e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [equipoId]);

  const historialFiltrado = historial.filter(h => {
    if (filtroTipo && h.tipo !== filtroTipo) return false;
    if (busqueda && !(h.comentario ?? "").toLowerCase().includes(busqueda.toLowerCase())) return false;
    return true;
  });

  const totalMovimientos = historial.length;

  const handleDescargarPdf = () => {
    if (!equipo) return;
    setDescargandoPdf(true);
    try {
      buildHistorialEquipoPdf({ equipo, historial, estadisticas });
    } finally {
      setDescargandoPdf(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "50vh" }}>
        <CircularProgress size={28} />
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 980, mx: "auto", px: { xs: 2, sm: 3 }, py: 4 }}>
      <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5, mb: 3, flexWrap: "wrap" }}>
        <Tooltip title="Volver">
          <IconButton onClick={() => navigate("/gestion-recursos")} size="small" sx={{ mt: 0.25 }}>
            <ArrowBackOutlined fontSize="small" />
          </IconButton>
        </Tooltip>
        <PrecisionManufacturingOutlined fontSize="small" color="primary" sx={{ mt: 0.5 }} />
        <Box sx={{ flex: 1, minWidth: 240 }}>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            {equipo?.recurso?.nombre ?? `Equipo #${equipoId}`}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Historial de cambios — {equipo ? `${equipo.recurso?.nombre ?? ""} • ${estadoLabelMap[equipo.estado] ?? equipo.estado}` : `Equipo #${equipoId}`}
          </Typography>
        </Box>
        <Button
          variant="outlined"
          size="small"
          startIcon={<DownloadOutlined />}
          onClick={handleDescargarPdf}
          disabled={descargandoPdf}
          sx={{ bgcolor: 'white', borderColor: 'grey.300', fontWeight: 700, textTransform: 'none' }}
        >
          {descargandoPdf ? "Generando PDF..." : "Descargar PDF"}
        </Button>
      </Box>

      {equipo && (
        <Paper variant="outlined" sx={{ p: 2.5, mb: 3, borderRadius: 2, bgcolor: "white", borderColor: 'grey.300' }}>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "repeat(2, 1fr)", sm: "repeat(4, 1fr)" },
              gap: 2,
            }}
          >
            <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, textAlign: "center", borderColor: 'grey.300' }}>
              <CheckCircleOutlined sx={{ fontSize: 24, color: `${estadoColorMap[equipo.estado] ?? "grey"}.main`, mb: 0.5 }} />
              <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>Estado actual</Typography>
              <Box sx={{ mt: 0.5 }}>
                <Chip
                  label={estadoLabelMap[equipo.estado] ?? equipo.estado}
                  size="small"
                  color={estadoColorMap[equipo.estado] ?? "default"}
                  variant="outlined"
                  sx={{ fontWeight: 700, borderRadius: 1.5, borderColor: 'grey.300' }}
                />
              </Box>
            </Paper>
            <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, textAlign: "center", borderColor: 'grey.300' }}>
              <ScienceOutlined sx={{ fontSize: 24, color: "secondary.main", mb: 0.5 }} />
              <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>Laboratorio</Typography>
              <Typography variant="body2" sx={{ fontWeight: 700, mt: 0.25 }}>
                {equipo.laboratorio?.nombre ?? "—"}
              </Typography>
              {equipo.laboratorio?.edificio && (
                <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.25 }}>
                  {equipo.laboratorio.edificio.nombre}
                </Typography>
              )}
            </Paper>
            <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, textAlign: "center", borderColor: 'grey.300' }}>
              <BuildOutlined sx={{ fontSize: 24, color: "warning.main", mb: 0.5 }} />
              <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>Usos restantes</Typography>
              <Typography variant="h6" sx={{ fontWeight: 700, mt: 0.25, color: "warning.main" }}>
                {equipo.usosRestantes ?? "—"}
              </Typography>
            </Paper>
            <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, textAlign: "center", borderColor: 'grey.300' }}>
              <AutorenewOutlined sx={{ fontSize: 24, color: equipo.esMovible ? "info.main" : "text.disabled", mb: 0.5 }} />
              <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>Movible</Typography>
              <Typography variant="body2" sx={{ fontWeight: 700, mt: 0.25 }}>
                {equipo.esMovible ? "Sí" : "No"}
              </Typography>
            </Paper>
          </Box>
        </Paper>
      )}

      {estadisticas && (
        <ResumenTipos
          title="Resumen por tipo"
          data={estadisticas}
          config={EQUIPO_TIPO_CONFIG}
          order={EQUIPO_TIPOS_ORDEN}
        />
      )}

      <TablaHeader
        busqueda={busqueda}
        onBusquedaChange={setBusqueda}
        placeholder="Buscar por comentario..."
        hayFiltrosActivos={!!filtroTipo}
        haySortActivo={false}
        cantidadFiltros={filtroTipo ? 1 : 0}
        mostrarFiltrar={true}
        mostrarOrdenar={false}
        mostrarCrear={false}
        onAbrirFiltros={() => { setFiltroSeleccionado(filtroTipo); setFiltroDialogOpen(true); }}
        filtrosChips={filtroTipo ? [{ label: `Tipo: ${tipoLabelMap[filtroTipo] ?? filtroTipo}`, onDelete: () => setFiltroTipo("") }] : []}
        onLimpiarTodo={() => { setBusqueda(""); setFiltroTipo(""); }}
      />
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        {historialFiltrado.length} de {totalMovimientos} movimientos
      </Typography>

      {/* Filter dialog */}
      <Dialog open={filtroDialogOpen} onClose={() => setFiltroDialogOpen(false)} maxWidth="sm" fullWidth slotProps={{ paper: { sx: { borderRadius: 2 } } }}>
        <DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", pb: 1 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <FilterListOutlined color="primary" aria-hidden="true" />
            <Typography variant="h6" sx={{ fontWeight: 600 }}>Filtrar por tipo</Typography>
          </Box>
          <IconButton size="small" onClick={() => setFiltroDialogOpen(false)} aria-label="Cerrar"><CloseOutlined fontSize="small" /></IconButton>
        </DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <Paper variant="outlined" sx={{ p: 1.5, mb: 1, cursor: "pointer", borderRadius: 1.5, border: "1px solid", borderColor: filtroSeleccionado === "" ? "primary.main" : "divider", "&:hover": { borderColor: "primary.main" } }}
            onClick={() => setFiltroSeleccionado("")}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Chip label="Todos" size="small" color={filtroSeleccionado === "" ? "primary" : "default"} variant="outlined" />
            </Box>
          </Paper>
          {TIPOS.filter(Boolean).map(t => (
            <Paper key={t} variant="outlined" sx={{ p: 1.5, mb: 1, cursor: "pointer", borderRadius: 1.5, border: "1px solid", borderColor: filtroSeleccionado === t ? "primary.main" : "divider", "&:hover": { borderColor: "primary.main" } }}
              onClick={() => setFiltroSeleccionado(t)}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Chip label={tipoLabelMap[t] ?? t} size="small" color={filtroSeleccionado === t ? "primary" : "default"} variant="outlined" />
              </Box>
            </Paper>
          ))}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2, flexDirection: { xs: "column", sm: "row" }, gap: 1, justifyContent: "center", '& > :not(:first-of-type)': { ml: 0 } }}>
          <Button onClick={() => { setFiltroSeleccionado(""); setFiltroTipo(""); setFiltroDialogOpen(false); }} variant="outlined" size="small"
            sx={{ flex: { sm: 1 }, width: { xs: '100%' }, fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'grey.700', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' } }}>
            Limpiar todo
          </Button>
          <Button onClick={() => setFiltroDialogOpen(false)} variant="outlined" size="small"
            sx={{ flex: { sm: 1 }, width: { xs: '100%' }, fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'error.main', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' } }}>
            Cancelar
          </Button>
          <Button onClick={() => { setFiltroTipo(filtroSeleccionado); setFiltroDialogOpen(false); }} variant="outlined" size="small"
            sx={{ flex: { sm: 1 }, width: { xs: '100%' }, fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'primary.main', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' } }}>
            Filtrar
          </Button>
        </DialogActions>
      </Dialog>

      {historialFiltrado.length === 0 ? (
        <Box sx={{ textAlign: "center", py: 4, color: "text.secondary" }}>
          <Typography variant="body2">
            {filtroTipo
              ? `No hay registros de tipo "${tipoLabelMap[filtroTipo]}" para este equipo.`
              : "No hay registros de cambios para este equipo."}
          </Typography>
        </Box>
      ) : (
        <>
          {isDesktop && (
            <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2, borderColor: 'grey.300', overflowX: 'auto' }}>
              <Table size="small" sx={{ minWidth: 900 }}>
                <TableHead>
                  <TableRow sx={{ bgcolor: "white", '& th': { borderBottom: '1px solid', borderBottomColor: 'grey.300' } }}>
                    <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5, whiteSpace: "nowrap" }}>Fecha</TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }}>Estado nuevo</TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }}>Tipo</TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }}>Usos restantes</TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }}>Pedido</TableCell>
                    <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }}>Comentario</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {historialFiltrado.map((h) => (
                    <TableRow key={h.id} hover sx={{ '&:nth-of-type(even)': { bgcolor: 'grey.50' } }}>
                      <TableCell sx={{ whiteSpace: "nowrap" }}>
                        <Typography variant="body2">
                          {new Date(h.createdAt).toLocaleString("es-AR", {
                            day: "2-digit",
                            month: "2-digit",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                            hour12: false,
                          })}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={estadoLabelMap[h.estadoNuevo] ?? h.estadoNuevo}
                          size="small"
                          color={estadoColorMap[h.estadoNuevo] ?? "default"}
                          variant="outlined"
                          sx={{ fontWeight: 700, borderRadius: 1.5, borderColor: 'grey.300' }}
                        />
                      </TableCell>
                      <TableCell>
                        {h.tipo ? (
                          <Chip
                            label={tipoLabelMap[h.tipo] ?? h.tipo}
                            size="small"
                            color={tipoColorMap[h.tipo] ?? "default"}
                            variant="outlined"
sx={{ fontWeight: 700, borderRadius: 1.5, borderColor: 'grey.300' }}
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
                          <Chip
                            label={`#${h.pedidoId}`}
                            size="small"
                            variant="outlined"
                            clickable
                            onClick={() => navigate(`/pedidos/${h.pedidoId}`)}
                            sx={{ fontWeight: 700, borderRadius: 1.5, borderColor: 'grey.300' }}
                          />
                        ) : (
                          <Typography variant="body2" color="text.disabled">—</Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: "normal", wordBreak: "break-word" }}>
                          {h.comentario || "—"}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}

          {!isDesktop && (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
            {historialFiltrado.map((h) => (
              <Paper key={h.id} variant="outlined" sx={{ p: 2, borderRadius: 2, borderColor: 'grey.300', boxShadow: 'none' }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 1, mb: 1.25 }}>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                      Fecha
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                      {new Date(h.createdAt).toLocaleString("es-AR", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                        hour12: false,
                      })}
                    </Typography>
                  </Box>
                  <Chip
                    label={estadoLabelMap[h.estadoNuevo] ?? h.estadoNuevo}
                    size="small"
                    color={estadoColorMap[h.estadoNuevo] ?? "default"}
                    variant="outlined"
                    sx={{ borderRadius: 1.5, borderColor: 'grey.300' }}
                  />
                </Box>
                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1 }}>
                  <Paper variant="outlined" sx={{ p: 1.25, borderRadius: 1.5, borderColor: 'grey.300', bgcolor: 'grey.50' }}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                      Tipo
                    </Typography>
                    {h.tipo ? (
                      <Chip
                        label={tipoLabelMap[h.tipo] ?? h.tipo}
                        size="small"
                        color={tipoColorMap[h.tipo] ?? "default"}
                        variant="outlined"
                        sx={{ mt: 0.5, fontWeight: 500, borderRadius: 1.5, borderColor: 'grey.300' }}
                      />
                    ) : (
                      <Typography variant="body2" color="text.disabled" sx={{ mt: 0.5 }}>—</Typography>
                    )}
                  </Paper>
                  <Paper variant="outlined" sx={{ p: 1.25, borderRadius: 1.5, borderColor: 'grey.300', bgcolor: 'grey.50' }}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                      Pedido
                    </Typography>
                    {h.pedidoId != null ? (
                      <Chip
                        label={`#${h.pedidoId}`}
                        size="small"
                        variant="outlined"
                        clickable
                        onClick={() => navigate(`/pedidos/${h.pedidoId}`)}
                        sx={{ mt: 0.5, fontWeight: 700, borderRadius: 1.5, borderColor: 'grey.300', alignSelf: 'flex-start' }}
                      />
                    ) : (
                      <Typography variant="body2" color="text.disabled" sx={{ mt: 0.5 }}>—</Typography>
                    )}
                  </Paper>
                  <Paper variant="outlined" sx={{ p: 1.25, borderRadius: 1.5, borderColor: 'grey.300', bgcolor: 'grey.50', gridColumn: '1 / -1' }}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                      Usos restantes
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700, mt: 0.5 }}>
                      {h.usosRestantes != null ? h.usosRestantes : "—"}
                    </Typography>
                  </Paper>
                  {h.comentario && (
                    <Paper variant="outlined" sx={{ p: 1.25, borderRadius: 1.5, borderColor: 'grey.300', bgcolor: 'grey.50', gridColumn: '1 / -1' }}>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                        Comentario
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, wordBreak: "break-word" }}>
                        {h.comentario}
                      </Typography>
                    </Paper>
                  )}
                </Box>
              </Paper>
            ))}
          </Box>
        )}
        </>
      )}
    </Box>
  );
}
