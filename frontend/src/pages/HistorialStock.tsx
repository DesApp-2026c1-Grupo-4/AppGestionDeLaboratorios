import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Box,
  Breadcrumbs,
  Chip,
  CircularProgress,
  Container,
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
} from "@mui/material";
import { ArrowBack, Inventory2Outlined, ScienceOutlined } from "@mui/icons-material";
import { apiRecursos, apiStock } from "../services/api";
import type { Recurso, MovimientoStock } from "../types";

type TipoMov = MovimientoStock['tipo'];

const TIPO_CONFIG: Record<TipoMov, { label: string; color: "success" | "info" | "warning" | "error" | "default"; esIngreso: boolean }> = {
  ingreso:  { label: "Ingreso",  color: "success", esIngreso: true  },
  en_uso:   { label: "En uso",   color: "info",    esIngreso: false },
  desecho:  { label: "Desecho",  color: "warning", esIngreso: false },
  rotura:   { label: "Rotura",   color: "error",   esIngreso: false },
  expirado: { label: "Expirado", color: "default", esIngreso: false },
};

function formatFecha(iso: string): string {
  return new Date(iso).toLocaleString("es-AR", {
    day:    "2-digit",
    month:  "2-digit",
    year:   "numeric",
    hour:   "2-digit",
    minute: "2-digit",
  });
}

export function HistorialStock() {
  const { id }   = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [loading,     setLoading]     = useState(true);
  const [recurso,     setRecurso]     = useState<Recurso | null>(null);
  const [movimientos, setMovimientos] = useState<MovimientoStock[]>([]);
  const [error,       setError]       = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [recursoData, movimientosData] = await Promise.all([
          apiRecursos.getById(Number(id)),
          apiStock.getHistorial(Number(id)),
        ]);
        setRecurso(recursoData);
        setMovimientos(movimientosData);
      } catch (err) {
        setError("Error al cargar los datos");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchData();
  }, [id]);

  const handleVolver = () => navigate("/gestion-recursos");

  if (loading) {
    return (
      <Container maxWidth="md" sx={{ py: 6, display: "flex", justifyContent: "center" }}>
        <CircularProgress />
      </Container>
    );
  }

  if (error || !recurso) {
    return (
      <Container maxWidth="md" sx={{ py: 6 }}>
        <Typography variant="h5">Recurso no encontrado</Typography>
      </Container>
    );
  }
  const tipoNombre = recurso.tipo?.nombre ?? '';
  const isMaterial = tipoNombre.toLowerCase().includes('material');
  const accentColor = isMaterial ? "success" : "secondary";
  const Icon = isMaterial ? Inventory2Outlined : ScienceOutlined;

  const totalEntradas = movimientos.filter(m => TIPO_CONFIG[m.tipo].esIngreso).reduce((s, m) => s + m.cantidad, 0);
  const totalSalidas  = movimientos.filter(m => !TIPO_CONFIG[m.tipo].esIngreso).reduce((s, m) => s + m.cantidad, 0);

  return (
    <Box sx={{ maxWidth: 800, mx: "auto", px: { xs: 2, sm: 3 }, py: 4 }}>
      {/* Breadcrumbs */}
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
          onClick={handleVolver}
        >
          Gestión de recursos
        </Typography>
        <Typography color="text.primary">Historial de stock</Typography>
      </Breadcrumbs>

      {/* Header */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 3 }}>
        <Tooltip title="Volver">
          <IconButton onClick={handleVolver} size="small">
            <ArrowBack fontSize="small" />
          </IconButton>
        </Tooltip>
        <Icon fontSize="small" color={accentColor} />
        <Box sx={{ flex: 1 }}>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            {recurso.nombre}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Historial de movimientos de stock
          </Typography>
        </Box>
      </Box>

      {/* Resumen */}
      <Box sx={{ display: "flex", gap: 2, mb: 3, flexWrap: "wrap" }}>
        <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, flex: "1 1 140px", textAlign: "center" }}>
          <Typography variant="caption" color="text.secondary">
            Total entradas
          </Typography>
          <Typography variant="h5" sx={{ fontWeight: 700, color: "success.main" }}>
            {totalEntradas}
          </Typography>
          <Typography variant="caption" color="text.secondary">{recurso.unidad}</Typography>
        </Paper>
        <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, flex: "1 1 140px", textAlign: "center" }}>
          <Typography variant="caption" color="text.secondary">
            Total salidas
          </Typography>
          <Typography variant="h5" sx={{ fontWeight: 700, color: "error.main" }}>
            {totalSalidas}
          </Typography>
          <Typography variant="caption" color="text.secondary">{recurso.unidad}</Typography>
        </Paper>
        <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, flex: "1 1 140px", textAlign: "center" }}>
          <Typography variant="caption" color="text.secondary">
            Movimientos
          </Typography>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            {movimientos.length}
          </Typography>
          <Typography variant="caption" color="text.secondary">registros</Typography>
        </Paper>
      </Box>

      {/* Tabla de movimientos */}
      <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: "grey.50" }}>
              <TableCell sx={{ fontWeight: 600 }}>Fecha</TableCell>
              <TableCell sx={{ fontWeight: 600 }} align="center">Tipo</TableCell>
              <TableCell sx={{ fontWeight: 600 }} align="right">Cantidad</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {movimientos.length === 0 ? (
              <TableRow>
                <TableCell colSpan={3} sx={{ textAlign: "center", py: 4, color: "text.secondary" }}>
                  Sin movimientos registrados.
                </TableCell>
              </TableRow>
            ) : (
              movimientos.map((m) => {
                const cfg = TIPO_CONFIG[m.tipo];
                return (
                  <TableRow key={m.id} hover>
                    <TableCell>
                        <Typography variant="body2">{formatFecha(m.fecha)}</Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={cfg.label}
                        size="small"
                        color={cfg.color}
                        variant="outlined"
                        sx={{ '& .MuiChip-label': { fontWeight: 700 } }}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Typography
                        variant="body2"
                        sx={{ fontWeight: 600, color: cfg.esIngreso ? "success.main" : "error.main" }}
                      >
                        {cfg.esIngreso ? "+" : "-"}{m.cantidad} {recurso.unidad}
                      </Typography>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}
