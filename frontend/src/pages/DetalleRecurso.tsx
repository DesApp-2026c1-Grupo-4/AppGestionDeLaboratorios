import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowBackOutlined,
  BiotechOutlined,
  Inventory2Outlined,
  PrecisionManufacturingOutlined,
  ScienceOutlined,
} from "@mui/icons-material";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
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
  useTheme,
} from "@mui/material";
import { apiRecursos, apiReactivosSustancias } from "../services/api";
import type { Recurso, ReactivoSustancia } from "../types";

export function DetalleRecurso() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const theme = useTheme();

  const [loading, setLoading] = useState(true);
  const [recurso, setRecurso] = useState<Recurso | null>(null);
  const [ingredientes, setIngredientes] = useState<ReactivoSustancia[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    const recursoId = Number(id);
    Promise.all([
      apiRecursos.getById(recursoId),
      apiReactivosSustancias.getByReactivo(recursoId).catch(() => []),
    ])
      .then(([recursoData, ingredientesData]) => {
        setRecurso(recursoData);
        setIngredientes(ingredientesData);
      })
      .catch(() => setError("Error al cargar el recurso"))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "50vh" }}>
        <CircularProgress size={28} />
      </Box>
    );
  }

  if (error || !recurso) {
    return (
      <Box sx={{ maxWidth: 980, mx: "auto", px: { xs: 2, sm: 3 }, py: 4 }}>
        <Button startIcon={<ArrowBackOutlined />} onClick={() => navigate("/gestion-recursos")} sx={{ mb: 2, color: "text.secondary" }}>
          Volver a gestión de recursos
        </Button>
        <Paper variant="outlined" sx={{ p: 4, textAlign: "center", borderRadius: 2, borderColor: "grey.300" }}>
          <Typography color="error" variant="h6">
            {error || "Recurso no encontrado"}
          </Typography>
        </Paper>
      </Box>
    );
  }

  const tipoKey = recurso.tipo?.nombre?.toLowerCase() ?? "";
  const tipoAccentColor =
    tipoKey === "equipo"
      ? theme.palette.equipos
      : tipoKey === "material"
        ? theme.palette.materiales
        : tipoKey === "reactivo"
          ? theme.palette.reactivos
          : theme.palette.secondary;
  const tipoIconMap: Record<string, React.ReactNode> = {
    equipo: <PrecisionManufacturingOutlined />,
    material: <Inventory2Outlined />,
    reactivo: <ScienceOutlined />,
    sustancia_basica: <BiotechOutlined />,
  };
  const tipoIcon = tipoIconMap[tipoKey] ?? <ScienceOutlined />;

  return (
    <Box sx={{ maxWidth: 980, mx: "auto", px: { xs: 2, sm: 3 }, py: 4 }}>
      <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5, mb: 3, flexWrap: "wrap" }}>
        <Tooltip title="Volver">
          <IconButton onClick={() => navigate("/gestion-recursos")} size="small" sx={{ mt: 0.25 }}>
            <ArrowBackOutlined fontSize="small" />
          </IconButton>
        </Tooltip>
        <Box sx={{ flex: 1, minWidth: 240 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flexWrap: "wrap" }}>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              Detalle del recurso y su composición
            </Typography>
            <Chip
              label={recurso.tipo?.nombre ?? "Sin tipo"}
              size="small"
              variant="outlined"
              sx={{ borderRadius: 1.5, borderColor: tipoAccentColor.main, color: tipoAccentColor.main, fontWeight: 700 }}
            />
          </Box>
        </Box>
      </Box>

      <Paper
        variant="outlined"
        sx={{ p: 2.5, mb: 3, borderRadius: 2, borderColor: "grey.300" }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap" }}>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 48,
              height: 48,
              borderRadius: 2,
              bgcolor: `${tipoKey === "equipo" ? "equipos" : tipoKey === "material" ? "materiales" : tipoKey === "reactivo" ? "reactivos" : "secondary"}.light`,
              color: `${tipoKey === "equipo" ? "equipos" : tipoKey === "material" ? "materiales" : tipoKey === "reactivo" ? "reactivos" : "secondary"}.dark`,
            }}
          >
            {tipoIcon}
          </Box>
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
              {recurso.nombre}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
              {recurso.tipo?.nombre ?? "Sin tipo"}
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mt: 2 }}>
          {recurso.requierePreparacion && (
            <Chip label="Requiere preparación" size="small" color="warning" variant="outlined" />
          )}
          {recurso.esReutilizable === true && (
            <Chip
              label="Reutilizable"
              size="small"
              color="success"
              variant="outlined"
            />
          )}
          <Chip label={`Unidad: ${recurso.unidad || "unidades"}`} size="small" variant="outlined" />
        </Box>
      </Paper>

      {recurso.requierePreparacion && ingredientes.length > 0 && (
        <Paper variant="outlined" sx={{ borderRadius: 2, overflow: "hidden", borderColor: "grey.300" }}>
          <Box
            sx={{
              px: 3,
              py: 2,
              bgcolor: "white",
              borderBottom: "1px solid",
              borderColor: "grey.300",
              display: "flex",
              alignItems: "center",
              gap: 1,
            }}
          >
            <ScienceOutlined sx={{ color: "primary.main", fontSize: 20 }} />
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
              Ingredientes
            </Typography>
          </Box>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: "white", '& th': { borderBottom: '1px solid', borderBottomColor: 'grey.300' } }}>
                  <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }}>Sustancia</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }} align="center">Cantidad por unidad</TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }} align="center">Unidad</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {ingredientes.map((ing) => (
                  <TableRow
                    key={ing.id}
                    hover
                  >
                    <TableCell>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <BiotechOutlined sx={{ fontSize: 16, color: "primary.main" }} />
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {ing.sustancia?.nombre ?? `ID: ${ing.sustanciaId}`}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell align="center">
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {ing.cantidad}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Chip label={ing.sustancia?.unidad || "unidades"} size="small" variant="outlined" sx={{ minWidth: 60 }} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      )}

      {recurso.requierePreparacion && ingredientes.length === 0 && (
        <Paper variant="outlined" sx={{ p: 4, borderRadius: 2, borderColor: "grey.300", textAlign: "center" }}>
          <ScienceOutlined sx={{ fontSize: 40, color: "text.disabled", mb: 1 }} />
          <Typography color="text.secondary">Este recurso no tiene ingredientes registrados.</Typography>
        </Paper>
      )}
    </Box>
  );
}
