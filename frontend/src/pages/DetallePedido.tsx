import {
  Box,
  Breadcrumbs,
  Chip,
  CircularProgress,
  Divider,
  IconButton,
  Link,
  Paper,
  Stack,
  TableContainer,
  Tooltip,
  Typography,
  useTheme,
} from "@mui/material";
import {
  ArrowBack,
  BiotechOutlined,
  CheckCircle,
  ContentCopy,
  Inventory2Outlined,
  PrecisionManufacturingOutlined,
  ScienceOutlined,
  AssignmentTurnedIn,
  Build,
} from "@mui/icons-material";
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getCurrentUser } from "../utils/auth";
import { DetallesGenerales } from "../components/DetallesGenerales";
import { SeccionRecursos, type SeccionRecursosProps } from "../components/SeccionRecursos";
import { HistorialCambios } from "../components/HistorialCambios";
import { apiPedidos, type PedidoResponse, type PedidoRecursosAgrupados } from "../services/api";

const estadoConfig: Record<
  string,
  { color: "warning" | "success" | "error" | "info"; label: string }
> = {
  Pendiente: { color: "warning", label: "Pendiente" },
  "En Curso": { color: "info", label: "En Curso" },
  Aceptado: { color: "success", label: "Aprobado" },
  Rechazado: { color: "error", label: "Rechazado" },
};

export function DetallePedido() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const theme = useTheme();
  const currentUser = getCurrentUser();
  const detalleVolverUrl = currentUser?.role === "Docente" ? "/docente/mis-pedidos" : currentUser?.role === "Mantenimiento" ? "/mantenimiento" : "/pedidos";
  
  const [loading, setLoading] = useState(true);
  const [pedido, setPedido] = useState<PedidoResponse | null>(null);
  const [recursosAgrupados, setRecursosAgrupados] = useState<PedidoRecursosAgrupados | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPedido = async () => {
      try {
        setLoading(true);
        const [data, recursos] = await Promise.all([
          apiPedidos.getById(Number(id)),
          apiPedidos.getRecursosAgrupadosPedido(Number(id)),
        ]);
        setPedido(data);
        setRecursosAgrupados(recursos);
      } catch (err) {
        const mensajeError = err instanceof Error ? err.message : "Error al cargar el pedido";
        setError(mensajeError);
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchPedido();
    }
    
    window.scrollTo(0, 0);
  }, [id]);

  const handleVolver = () => navigate(detalleVolverUrl);

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "50vh" }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !pedido) {
    return (
      <Box sx={{ p: 4, textAlign: "center" }}>
        <Typography variant="h5" color="error">
          Error al cargar el pedido
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          {error || "El pedido no existe o no se encontró."}
        </Typography>
        <Link
          component="button"
          onClick={handleVolver}
          sx={{ mt: 2 }}
        >
          Volver
        </Link>
      </Box>
    );
  }

  const estado = pedido.estado;
  const estadoInfo = estadoConfig[estado] ?? { color: "warning" as const, label: estado };
  const mostrarJustificacion = (estado === "Aceptado" || estado === "Rechazado") && pedido.justificacion;
  const mostrarPersonalMantenimiento = pedido.personalMantenimiento !== undefined && pedido.personalMantenimiento !== null;

  // Recursos agrupados por tipo (desde el backend)
  const equipos = (recursosAgrupados?.equipos ?? []).map(r => ({
    id: String(r.recursoId),
    nombre: r.nombre,
    cantidad: r.cantidad,
  }));
  const materiales = (recursosAgrupados?.materiales ?? []).map(r => ({
    id: String(r.recursoId),
    nombre: r.nombre,
    cantidad: r.cantidad,
  }));
  const reactivos = (recursosAgrupados?.reactivos ?? []).map(r => ({
    id: String(r.recursoId),
    nombre: r.nombre,
    cantidad: r.cantidad,
  }));

  const secciones: SeccionRecursosProps[] = [
    {
      titulo:    "Equipos",
      icon:      <PrecisionManufacturingOutlined fontSize="small" />,
      color:     theme.palette.equipos.main,
      bgColor:   theme.palette.equipos.light,
      chipColor: "primary",
      items:     equipos,
    },
    {
      titulo:    "Materiales",
      icon:      <Inventory2Outlined fontSize="small" />,
      color:     theme.palette.materiales.main,
      bgColor:   theme.palette.materiales.light,
      chipColor: "success",
      items:     materiales,
    },
    {
      titulo:    "Reactivos",
      icon:      <ScienceOutlined fontSize="small" />,
      color:     theme.palette.reactivos.main,
      bgColor:   theme.palette.reactivos.light,
      chipColor: "secondary",
      items:     reactivos,
      formatearComo: "reactivo",
    },
  ];

  const totalItems    = secciones.reduce((acc, s) => acc + (s.items?.length ?? 0), 0);
  const totalUnidades = secciones.reduce(
    (acc, s) => acc + s.items.reduce((a: number, r) => a + r.cantidad, 0),
    0
  );

  return (
    <Box sx={{ maxWidth: 900, mx: "auto", px: { xs: 2, sm: 3 }, py: 4 }}>
      <Breadcrumbs sx={{ mb: 2 }}>
        <Link
          underline="hover"
          color="inherit"
          component="button"
          onClick={handleVolver}
        >
          Volver
        </Link>
        <Typography color="text.primary">Detalle</Typography>
      </Breadcrumbs>

      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 3 }}>
        <Tooltip title="Volver">
          <IconButton onClick={handleVolver} size="small">
            <ArrowBack fontSize="small" />
          </IconButton>
        </Tooltip>

        <Box sx={{ flex: 1 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flexWrap: "wrap" }}>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              Pedido #{id}
            </Typography>
            <Chip
              label={estadoInfo.label}
              color={estadoInfo.color}
              size="small"
              sx={{ fontWeight: 600 }}
            />
          </Box>

          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mt: 0.5 }}>
            <Typography variant="caption" color="text.secondary">
              #{id}
            </Typography>
            <Tooltip title="Copiar ID">
              <IconButton
                size="small"
                sx={{ p: 0.25 }}
                onClick={() => void navigator.clipboard.writeText(String(id))}
              >
                <ContentCopy sx={{ fontSize: 12 }} />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>
      </Box>

      <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
        <DetallesGenerales pedido={pedido} />
        {mostrarPersonalMantenimiento && (
          <Paper variant="outlined" sx={{ borderRadius: 2, overflow: "hidden" }}>
            <Box
              sx={{
                px: 3,
                py: 2,
                bgcolor: "secondary.main",
                color: "secondary.contrastText",
                display: "flex",
                alignItems: "center",
                gap: 1,
              }}
            >
              <Build fontSize="small" />
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                Personal de Mantenimiento
              </Typography>
            </Box>
            <Box sx={{ p: 3 }}>
              <Typography variant="body1">
                {pedido.personalMantenimiento!.nombre}
              </Typography>
            </Box>
          </Paper>
        )}
        {mostrarJustificacion && (
          <Paper variant="outlined" sx={{ borderRadius: 2, overflow: "hidden" }}>
            <Box
              sx={{
                px: 3,
                py: 2,
                bgcolor: "primary.main",
                color: "primary.contrastText",
                display: "flex",
                alignItems: "center",
                gap: 1,
              }}
            >
              <AssignmentTurnedIn fontSize="small" />
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                Justificación de Evaluación
              </Typography>
            </Box>
            <Box sx={{ p: 3 }}>
              <Typography variant="body2" color="text.secondary">
                {pedido.justificacion}
              </Typography>
            </Box>
          </Paper>
        )}

        <Paper variant="outlined" sx={{ borderRadius: 2, overflow: "hidden" }}>
          <Box
            sx={{
              px: 3,
              py: 2,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderBottom: "1px solid",
              borderColor: "divider",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <BiotechOutlined fontSize="small" color="action" />
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                Recursos solicitados
              </Typography>
            </Box>
            <Box sx={{ display: "flex", gap: 1 }}>
              <Chip label={`${totalItems} ítems`}     size="small" variant="outlined" />
              <Chip label={`${totalUnidades} unidades`} size="small" variant="outlined" color="primary" />
            </Box>
          </Box>

          <TableContainer>
            <Stack divider={<Divider />}>
              {secciones.map((seccion) => (
                <SeccionRecursos key={seccion.titulo} {...seccion} />
              ))}
            </Stack>
          </TableContainer>

          <Box
            sx={{
              px: 3,
              py: 1.5,
              display: "flex",
              justifyContent: "flex-end",
              alignItems: "center",
              borderTop: "1px solid",
              borderColor: "divider",
              bgcolor: "grey.50",
              gap: 3,
              flexWrap: "wrap",
            }}
          >
            {secciones.map((s) => (
              <Box key={s.titulo} sx={{ display: "flex", gap: 0.75, alignItems: "center" }}>
                <Box sx={{ color: s.color, display: "flex" }}>{s.icon}</Box>
                <Typography variant="caption" color="text.secondary">
                  {s.titulo}:{" "}
                  <strong>{s.items.reduce((acc, r) => acc + r.cantidad, 0)} uds.</strong>
                </Typography>
              </Box>
            ))}

            <Divider orientation="vertical" flexItem />

            <Box sx={{ display: "flex", gap: 0.75, alignItems: "center" }}>
              <CheckCircle fontSize="small" color="success" />
              <Typography variant="caption" color="text.secondary">
                Total: <strong>{totalUnidades} uds.</strong>
              </Typography>
            </Box>
          </Box>

        </Paper>

        <HistorialCambios pedidoId={Number(id)} />
      </Box>
    </Box>
  );
}