import {
  Box,
  Breadcrumbs,
  Button,
  Chip,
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
} from "@mui/icons-material";
import type { Estado } from "../types";
import { DetallesGenerales } from "../components/DetallesGenerales";
import { SeccionRecursos, type SeccionRecursosProps } from "../components/SeccionRecursos";
import { useParams, useNavigate } from "react-router-dom";
import { getPedidoDetalle } from "../mocks/pedidoDetalle";
import { useEffect } from "react";

const estadoConfig: Record<
  Estado,
  { color: "warning" | "success" | "error" | "info"; label: string }
> = {
  pendiente: { color: "warning", label: "Pendiente" },
  aceptado: { color: "success", label: "Aprobado" },
  rechazado: { color: "error", label: "Rechazado" },
  "En curso": { color: "info", label: "En curso" },
};

export function DetallePedido() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const theme = useTheme();  // Mover aquí
  const pedido = id ? getPedidoDetalle(Number(id)) : undefined;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  if (!pedido) {
    return (
      <Box sx={{ p: 4, textAlign: "center" }}>
        <Typography variant="h5">Pedido no encontrado</Typography>
        <Link 
          component="button" 
          onClick={() => navigate("/pedidos")}
          sx={{ mt: 2 }}
        >
          Volver a la lista
        </Link>
      </Box>
    );
  }

  const estado = pedido.estado;
  const estadoInfo = estadoConfig[estado];

  const handleVolver = () => navigate("/pedidos");

  const secciones: SeccionRecursosProps[] = [
    {
      titulo:    "Equipos",
      icon:      <PrecisionManufacturingOutlined fontSize="small" />,
      color:     theme.palette.equipos.main,
      bgColor:   theme.palette.equipos.light,
      chipColor: "primary",
      items:     pedido.equipos,
    },
    {
      titulo:    "Materiales",
      icon:      <Inventory2Outlined fontSize="small" />,
      color:     theme.palette.materiales.main,
      bgColor:   theme.palette.materiales.light,
      chipColor: "success",
      items:     pedido.materiales,
    },
    {
      titulo:    "Reactivos",
      icon:      <ScienceOutlined fontSize="small" />,
      color:     theme.palette.reactivos.main,
      bgColor:   theme.palette.reactivos.light,
      chipColor: "secondary",
      items:     pedido.reactivos ?? [],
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
          onClick={() => navigate("/pedidos")}
        >
          Pedidos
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
          <Box sx={{ mt: 1, display: "flex", gap: 1, flexWrap: "wrap" }}>
            <Button variant="outlined" size="small" onClick={() => navigate(`/pedidos/${id}/evaluacion`)}>
              Evaluar pedido
            </Button>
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
      </Box>
    </Box>
  );
}