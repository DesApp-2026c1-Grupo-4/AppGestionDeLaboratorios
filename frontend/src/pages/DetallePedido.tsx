import {
  Box,
  Chip,
  CircularProgress,
  Divider,
  IconButton,
  Paper,
  Stack,
  TableContainer,
  Tooltip,
  Typography,
  useTheme,
} from "@mui/material";
import {
  ArrowBackOutlined,
  BiotechOutlined,
  CheckCircleOutlined,
  ContentCopyOutlined,
  Inventory2Outlined,
  PrecisionManufacturingOutlined,
  ScienceOutlined,
  AssignmentTurnedInOutlined,
  BuildOutlined,
} from "@mui/icons-material";
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getCurrentUser } from "../utils/auth";
import { DetallesGenerales } from "../components/DetallesGenerales";
import { InformacionProfesorCard } from "../components/InformacionProfesorCard";
import { SeccionRecursos, type SeccionRecursosProps } from "../components/SeccionRecursos";
import { HistorialCambios } from "../components/HistorialCambios";
import { apiPedidos, type PedidoResponse, type PedidoRecursosAgrupados } from "../services/api";
import { DateRestrictionError, UnauthorizedError, ServerError } from "../components/ErrorDisplay";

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
  const { role, docenteId, personalMantenimientoId } = currentUser || {};
  const detalleVolverUrl = role === "Docente" ? "/docente/mis-pedidos" : role === "Mantenimiento" ? "/mantenimiento/pedidos" : "/pedidos";
  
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

        if (role === "Docente" && docenteId && data.docente.id !== docenteId) {
          setError("No tienes permiso para ver este pedido.");
          setLoading(false);
          return;
        }
        if (role === "Mantenimiento" && personalMantenimientoId && data.personalMantenimientoId !== personalMantenimientoId) {
          setError("No tienes permiso para ver este pedido.");
          setLoading(false);
          return;
        }

        // Mantenimiento solo puede acceder a pedidos de la fecha actual
        if (role === "Mantenimiento") {
          const hoy = new Date();
          const hoyStr = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, "0")}-${String(hoy.getDate()).padStart(2, "0")}`;
          if (data.fecha !== hoyStr) {
            setError("Solo puedes acceder a los pedidos de la fecha actual.");
            setLoading(false);
            return;
          }
        }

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
  }, [id, role, docenteId, personalMantenimientoId]);

  const handleVolver = () => navigate(detalleVolverUrl);

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "50vh" }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error && !pedido) {
    const isDateError = error.includes("fecha actual");
    const isPermisoError = error.includes("permiso");
    
    if (isDateError) {
      return <DateRestrictionError onGoBack={handleVolver} />;
    }
    if (isPermisoError) {
      return <UnauthorizedError onGoBack={handleVolver} />;
    }
    return <ServerError message={error} onRetry={() => window.location.reload()} onGoBack={handleVolver} />;
  }

  if (!pedido) {
    return <ServerError message="No se pudo cargar el pedido" onRetry={() => window.location.reload()} onGoBack={handleVolver} />;
  }

  const esGestion = currentUser?.role === "Gestor";
  const estado = pedido.estado;
  const estadoInfo = estadoConfig[estado] ?? { color: "warning" as const, label: estado };
  const mostrarJustificacion = (estado === "Aceptado" || estado === "Rechazado") && pedido.justificacion;
  const mostrarPersonalMantenimiento = pedido.personalMantenimiento !== undefined && pedido.personalMantenimiento !== null;

  // Recursos agrupados por tipo (desde el backend)
  const equipos = (recursosAgrupados?.equipos ?? []).map(r => ({
    id: r.equipoIds?.length ? r.equipoIds.join(', ') : String(r.recursoId),
    nombre: r.nombre,
    cantidad: Number(r.cantidad),
  }));
  const materiales = (recursosAgrupados?.materiales ?? []).map(r => ({
    id: String(r.recursoId),
    nombre: r.nombre,
    cantidad: Number(r.cantidad),
  }));
  const reactivos = (recursosAgrupados?.reactivos ?? []).map(r => ({
    id: String(r.recursoId),
    nombre: r.nombre,
    cantidad: Number(r.cantidad),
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
    },
  ];

  return (
    <Box sx={{ maxWidth: 900, mx: "auto", px: { xs: 2, sm: 3 }, py: 4 }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 3 }}>
        <Tooltip title="Volver">
          <IconButton onClick={handleVolver} size="small" data-testid="volver-button" sx={{ color: 'grey.600' }}>
            <ArrowBackOutlined fontSize="small" />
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
              variant="outlined"
              sx={{ fontWeight: 700, borderRadius: 1.5 }}
            />
          </Box>

          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mt: 0.5 }}>
            <Typography variant="caption" color="grey.400">
              #{id}
            </Typography>
            <Tooltip title="Copiar ID">
              <IconButton
                size="small"
                sx={{ p: 0.25 }}
                onClick={() => void navigator.clipboard.writeText(String(id))}
              >
                <ContentCopyOutlined sx={{ fontSize: 12, color: 'grey.400' }} />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>
      </Box>

      <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
        {esGestion && <InformacionProfesorCard pedido={pedido} />}
        <DetallesGenerales pedido={pedido} ocultarProfesor={esGestion} />
        {mostrarPersonalMantenimiento && (
          <Paper variant="outlined" sx={{ borderRadius: 2, overflow: "hidden", borderColor: 'grey.300' }}>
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
              <BuildOutlined fontSize="small" />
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
          <Paper variant="outlined" sx={{ borderRadius: 2, overflow: "hidden", borderColor: 'grey.300' }}>
            <Box
              sx={{
                px: 3,
                py: 2,
                bgcolor: "white",
                color: "primary.main",
                display: "flex",
                alignItems: "center",
                gap: 1,
                borderBottom: "1px solid",
                borderColor: "grey.300",
              }}
            >
              <AssignmentTurnedInOutlined fontSize="small" />
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                Justificación de Evaluación
              </Typography>
            </Box>
            <Box sx={{ p: 3 }}>
              <Typography variant="body2" color="grey.700">
                {pedido.justificacion}
              </Typography>
            </Box>
          </Paper>
        )}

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
              borderBottom: "1px solid",
              borderColor: "grey.300",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <BiotechOutlined fontSize="small" />
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                Recursos solicitados
              </Typography>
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
              borderColor: "grey.300",
              bgcolor: "grey.50",
              gap: 3,
              flexWrap: "wrap",
            }}
          >
            {secciones.map((s) => (
              <Box key={s.titulo} sx={{ display: "flex", gap: 0.75, alignItems: "center" }}>
                <Box sx={{ color: s.color, display: "flex" }}>{s.icon}</Box>
                <Typography variant="caption" color="grey.600" sx={{ fontWeight: 500 }}>
                  {s.titulo}:{" "}
                  <strong>{s.items.reduce((acc, r) => acc + r.cantidad, 0)} uds.</strong>
                </Typography>
              </Box>
            ))}

            <Divider orientation="vertical" flexItem />

            <Box sx={{ display: "flex", gap: 0.75, alignItems: "center" }}>
              <CheckCircleOutlined fontSize="small" color="success" />
              <Typography variant="caption" color="grey.600" sx={{ fontWeight: 500 }}>
                Total: <strong>{secciones.reduce((acc, s) => acc + s.items.reduce((a, r) => a + r.cantidad, 0), 0)} uds.</strong>
              </Typography>
            </Box>
          </Box>

        </Paper>

        <HistorialCambios pedidoId={Number(id)} />
      </Box>
    </Box>
  );
}