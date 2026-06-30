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
  Paper,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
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
      <Box sx={{ p: 3, maxWidth: 800, mx: "auto" }}>
        <Skeleton width={200} height={36} sx={{ mb: 2 }} />
        <Paper sx={{ p: 3 }}>
          <Skeleton variant="circular" width={40} height={40} sx={{ mb: 1 }} />
          <Skeleton width="60%" height={40} sx={{ mb: 1 }} />
          <Skeleton width="40%" height={32} />
        </Paper>
      </Box>
    );
  }

  if (error || !recurso) {
    return (
      <Box sx={{ p: 3, maxWidth: 800, mx: "auto" }}>
        <Button startIcon={<ArrowBackOutlined />} onClick={() => navigate("/gestion-recursos")} sx={{ mb: 2 }}>
          Volver
        </Button>
        <Paper sx={{ p: 4, textAlign: "center" }}>
          <Typography color="error" variant="h6">
            {error || "Recurso no encontrado"}
          </Typography>
        </Paper>
      </Box>
    );
  }

  const tipoKey = recurso.tipo?.nombre?.toLowerCase() ?? "";
  const tipoIconMap: Record<string, React.ReactNode> = {
    equipo: <PrecisionManufacturingOutlined />,
    material: <Inventory2Outlined />,
    reactivo: <ScienceOutlined />,
    sustancia_basica: <BiotechOutlined />,
  };
  const tipoIcon = tipoIconMap[tipoKey] ?? <ScienceOutlined />;

  return (
    <Box sx={{ p: 3, maxWidth: 800, mx: "auto" }}>
      <Button startIcon={<ArrowBackOutlined />} onClick={() => navigate("/gestion-recursos")} sx={{ mb: 2, color: "text.secondary" }}>
        Volver a gestión de recursos
      </Button>

      <Paper
        elevation={0}
        sx={{
          p: 3,
          mb: 3,
          borderRadius: 3,
          border: "1px solid",
          borderColor: "divider",
          background: `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${theme.palette.action.hover} 100%)`,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 48,
              height: 48,
              borderRadius: 2,
              bgcolor: recurso.requierePreparacion ? "warning.lighter" : "grey.100",
              color: recurso.requierePreparacion ? "warning.dark" : "text.secondary",
            }}
          >
            {tipoIcon}
          </Box>
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              {recurso.nombre}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {recurso.tipo?.nombre ?? "Sin tipo"}
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
          <Chip label={recurso.tipo?.nombre ?? "Sin tipo"} size="small" variant="outlined" />
          {recurso.requierePreparacion && (
            <Chip label="Requiere preparación" size="small" color="warning" variant="filled" />
          )}
          {recurso.esReutilizable !== undefined && (
            <Chip
              label={recurso.esReutilizable ? "Reutilizable" : "No reutilizable"}
              size="small"
              color={recurso.esReutilizable ? "success" : "default"}
              variant={recurso.esReutilizable ? "filled" : "outlined"}
            />
          )}
          <Chip label={`Unidad: ${recurso.unidad || "unidades"}`} size="small" variant="outlined" />
        </Box>
      </Paper>

      {recurso.requierePreparacion && ingredientes.length > 0 && (
        <Paper
          elevation={0}
          sx={{
            borderRadius: 3,
            border: "1px solid",
            borderColor: "divider",
            overflow: "hidden",
          }}
        >
          <Box
            sx={{
              px: 3,
              py: 2,
              bgcolor: "warning.lighter",
              borderBottom: "1px solid",
              borderColor: "warning.light",
              display: "flex",
              alignItems: "center",
              gap: 1,
            }}
          >
            <ScienceOutlined sx={{ color: "warning.dark", fontSize: 20 }} />
            <Typography variant="subtitle1" sx={{ fontWeight: 600, color: "warning.dark" }}>
              Ingredientes
            </Typography>
          </Box>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: "grey.50" }}>
                  <TableCell sx={{ fontWeight: 600 }}>Sustancia</TableCell>
                  <TableCell sx={{ fontWeight: 600 }} align="center">Cantidad por unidad</TableCell>
                  <TableCell sx={{ fontWeight: 600 }} align="center">Unidad</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {ingredientes.map((ing, i) => (
                  <TableRow
                    key={ing.id}
                    hover
                    sx={{ bgcolor: i % 2 === 0 ? "inherit" : "action.hover" }}
                  >
                    <TableCell>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <BiotechOutlined sx={{ fontSize: 16, color: "text.secondary" }} />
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
        <Paper
          elevation={0}
          sx={{
            p: 4,
            borderRadius: 3,
            border: "1px solid",
            borderColor: "divider",
            textAlign: "center",
          }}
        >
          <ScienceOutlined sx={{ fontSize: 40, color: "text.disabled", mb: 1 }} />
          <Typography color="text.secondary">Este reactivo no tiene ingredientes registrados.</Typography>
        </Paper>
      )}
    </Box>
  );
}
