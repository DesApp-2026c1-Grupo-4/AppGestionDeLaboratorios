import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  Breadcrumbs,
  Button,
  Chip,
  CircularProgress,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  ArrowBack,
  DownloadOutlined,
  PrecisionManufacturingOutlined,
  CheckCircle,
  ScienceOutlined,
  Build,
  Autorenew,
} from "@mui/icons-material";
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
  const [filtroTipo, setFiltroTipo] = useState("");
  const [descargandoPdf, setDescargandoPdf] = useState(false);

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

  const historialFiltrado = filtroTipo
    ? historial.filter((h) => h.tipo === filtroTipo)
    : historial;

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
      <Breadcrumbs sx={{ mb: 2 }}>
        <Typography
          color="inherit"
          sx={{ cursor: "pointer", "&:hover": { textDecoration: "underline" } }}
          onClick={() => navigate("/")}
        >
          Inicio
        </Typography>
        <Typography
          color="inherit"
          sx={{ cursor: "pointer", "&:hover": { textDecoration: "underline" } }}
          onClick={() => navigate("/gestion-recursos")}
        >
          Gestión de recursos
        </Typography>
        <Typography color="text.primary">Historial de cambios</Typography>
      </Breadcrumbs>

      <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5, mb: 3, flexWrap: "wrap" }}>
        <Tooltip title="Volver">
          <IconButton onClick={() => navigate("/gestion-recursos")} size="small" sx={{ mt: 0.25 }}>
            <ArrowBack fontSize="small" />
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
          variant="contained"
          startIcon={<DownloadOutlined />}
          onClick={handleDescargarPdf}
          disabled={descargandoPdf}
        >
          {descargandoPdf ? "Generando PDF..." : "Descargar PDF"}
        </Button>
      </Box>

      {equipo && (
        <Paper variant="outlined" sx={{ p: 2.5, mb: 3, borderRadius: 2, bgcolor: "grey.50" }}>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "repeat(2, 1fr)", sm: "repeat(4, 1fr)" },
              gap: 2,
            }}
          >
            <Paper sx={{ p: 2, borderRadius: 2, textAlign: "center", boxShadow: "none" }}>
              <CheckCircle sx={{ fontSize: 24, color: `${estadoColorMap[equipo.estado] ?? "grey"}.main`, mb: 0.5 }} />
              <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>Estado actual</Typography>
              <Box sx={{ mt: 0.5 }}>
                <Chip
                  label={estadoLabelMap[equipo.estado] ?? equipo.estado}
                  size="small"
                  color={estadoColorMap[equipo.estado] ?? "default"}
                />
              </Box>
            </Paper>
            <Paper sx={{ p: 2, borderRadius: 2, textAlign: "center", boxShadow: "none" }}>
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
            <Paper sx={{ p: 2, borderRadius: 2, textAlign: "center", boxShadow: "none" }}>
              <Build sx={{ fontSize: 24, color: "warning.main", mb: 0.5 }} />
              <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>Usos restantes</Typography>
              <Typography variant="h6" sx={{ fontWeight: 700, mt: 0.25, color: "warning.main" }}>
                {equipo.usosRestantes ?? "—"}
              </Typography>
            </Paper>
            <Paper sx={{ p: 2, borderRadius: 2, textAlign: "center", boxShadow: "none" }}>
              <Autorenew sx={{ fontSize: 24, color: equipo.esMovible ? "info.main" : "text.disabled", mb: 0.5 }} />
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

      <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, alignItems: { xs: "stretch", sm: "center" }, gap: 1.5, mb: 3 }}>
        <Typography variant="body2" color="text.secondary">
          Filtrar por:
        </Typography>
        <FormControl size="small" sx={{ width: { xs: "100%", sm: 200 } }}>
          <InputLabel id="filtro-tipo-label">Tipo de movimiento</InputLabel>
          <Select
            labelId="filtro-tipo-label"
            value={filtroTipo}
            label="Tipo de movimiento"
            onChange={(e) => setFiltroTipo(e.target.value)}
          >
            <MenuItem value="">Todos los tipos</MenuItem>
            {TIPOS.filter(Boolean).map((t) => (
              <MenuItem key={t} value={t}>{tipoLabelMap[t]}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <Typography variant="body2" color="text.secondary">
          {historialFiltrado.length} de {totalMovimientos} movimientos
        </Typography>
      </Box>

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
          <Box sx={{ display: { xs: "none", sm: "block" } }}>
            <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: "grey.50" }}>
                    <TableCell sx={{ fontWeight: 600, whiteSpace: "nowrap" }}>Fecha</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Estado nuevo</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Tipo</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Usos restantes</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Pedido</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Comentario</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {historialFiltrado.map((h) => (
                    <TableRow key={h.id} hover>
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
          </Box>

          <Box sx={{ display: { xs: "flex", sm: "none" }, flexDirection: "column", gap: 1.5 }}>
            {historialFiltrado.map((h) => (
              <Paper key={h.id} variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 1 }}>
                  <Typography variant="caption" color="text.secondary">
                    {new Date(h.createdAt).toLocaleString("es-AR", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: false,
                    })}
                  </Typography>
                  <Chip
                    label={estadoLabelMap[h.estadoNuevo] ?? h.estadoNuevo}
                    size="small"
                    color={estadoColorMap[h.estadoNuevo] ?? "default"}
                  />
                </Box>
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, alignItems: "center", mb: 0.5 }}>
                  {h.tipo ? (
                    <Chip
                      label={tipoLabelMap[h.tipo] ?? h.tipo}
                      size="small"
                      color={tipoColorMap[h.tipo] ?? "default"}
                      variant="outlined"
                      sx={{ fontWeight: 500 }}
                    />
                  ) : null}
                  {h.usosRestantes != null && (
                    <Typography variant="caption" color="text.secondary">
                      Usos: {h.usosRestantes}
                    </Typography>
                  )}
                  {h.pedidoId != null && (
                    <Chip label={`Pedido #${h.pedidoId}`} size="small" variant="outlined" />
                  )}
                </Box>
                {h.comentario && (
                  <Typography variant="body2" color="text.secondary" sx={{ wordBreak: "break-word" }}>
                    {h.comentario}
                  </Typography>
                )}
              </Paper>
            ))}
          </Box>
        </>
      )}
    </Box>
  );
}
