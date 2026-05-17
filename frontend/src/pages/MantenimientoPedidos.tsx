import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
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
import { ArrowBack } from "@mui/icons-material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import AssignmentIcon from "@mui/icons-material/Assignment";
import { apiPedidos, type PedidoResponse } from "../services/api";

export function MantenimientoPedidos() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [pedidos, setPedidos] = useState<PedidoResponse[]>([]);

  useEffect(() => {
    const fetchPedidos = async () => {
      try {
        setLoading(true);
        const response = await apiPedidos.getAll({ page: 1, limit: 100, estado: "Aceptado" });
        setPedidos(response.data);
      } catch (error) {
        console.error("Error fetching accepted pedidos:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPedidos();
  }, []);

  const getJornadaColor = (jornada: string) => {
    switch (jornada) {
      case "Mañana": return "primary";
      case "Tarde": return "info";
      case "Noche": return "secondary";
      default: return "default";
    }
  };

  const formatFecha = (fecha: string) => {
    const [year, month, day] = fecha.split("-");
    return `${day}-${month}-${year}`;
  };

  return (
    <Box sx={{ minHeight: "100vh", backgroundColor: "background.default", py: 5 }}>
      <Container maxWidth="lg">
        <Button startIcon={<ArrowBack />} onClick={() => navigate("/mantenimiento")} sx={{ mb: 3 }}>
          Volver
        </Button>
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h1">
            Pedidos aceptados
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
            Listado de pedidos aceptados con tareas de preparación pendientes.
          </Typography>
        </Box>

        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
            <CircularProgress />
          </Box>
        ) : pedidos.length === 0 ? (
          <Paper elevation={2} sx={{ p: 4, textAlign: "center" }}>
            <Typography variant="h6">No hay pedidos aceptados para preparar.</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Cuando haya pedidos con estado Aceptado, se mostrarán aquí para que pueda ver las tareas asignadas.
            </Typography>
          </Paper>
        ) : (
          <>
            <Box sx={{ display: { xs: "none", md: "block" } }}>
              <TableContainer component={Paper} elevation={2}>
                <Table>
                  <TableHead sx={{ backgroundColor: "primary.main" }}>
                    <TableRow>
                      <TableCell sx={{ color: "primary.contrastText", fontWeight: 700 }} align="center">Profesor</TableCell>
                      <TableCell sx={{ color: "primary.contrastText", fontWeight: 700 }} align="center">Fecha</TableCell>
                      <TableCell sx={{ color: "primary.contrastText", fontWeight: 700 }} align="center">Jornada</TableCell>
                      <TableCell sx={{ color: "primary.contrastText", fontWeight: 700 }} align="center">Laboratorio</TableCell>
                      <TableCell sx={{ color: "primary.contrastText", fontWeight: 700 }} align="center">Estado</TableCell>
                      <TableCell sx={{ color: "primary.contrastText", fontWeight: 700 }} align="center">Acciones</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {pedidos.map((pedido, index) => (
                      <TableRow
                        key={pedido.id}
                        sx={{
                          backgroundColor: index % 2 === 0 ? "#fff" : "#f5f5f5",
                          "&:hover": { backgroundColor: "#d5d5d5" },
                        }}
                      >
                        <TableCell align="center">
                          <Typography variant="body2" color="text.primary">{pedido.docente.nombre}</Typography>
                        </TableCell>
                        <TableCell align="center">
                          <Typography variant="body2">{formatFecha(pedido.fecha)}</Typography>
                        </TableCell>
                        <TableCell align="center">
                          <Chip
                            label={pedido.jornada}
                            color={getJornadaColor(pedido.jornada)}
                            size="small"
                            variant="outlined"
                          />
                        </TableCell>
                        <TableCell align="center">
                          <Typography variant="body2">{pedido.laboratorio.nombre}</Typography>
                        </TableCell>
                        <TableCell align="center">
                          <Chip
                            label={pedido.estado}
                            color="success"
                            size="small"
                          />
                        </TableCell>
                        <TableCell align="center">
                          <Tooltip title="Ver detalle">
                            <IconButton
                              size="small"
                              color="primary"
                              onClick={() => navigate(`/pedidos/${pedido.id}`)}
                            >
                              <VisibilityIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Ver tareas">
                            <IconButton
                              size="small"
                              color="success"
                              onClick={() => navigate(`/pedidos/${pedido.id}/tareas`)}
                              sx={{ ml: 1 }}
                            >
                              <AssignmentIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>

            <Box sx={{ display: { xs: "block", md: "none" } }}>
              {pedidos.map((pedido) => (
                <Paper key={pedido.id} elevation={2} sx={{ p: 2, backgroundColor: "#fff", mb: 2 }}>
                  <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <Typography variant="body2" color="text.secondary" sx={{ fontWeight: "bold" }}>
                        ID: {pedido.id}
                      </Typography>
                      <Box sx={{ display: "flex", gap: 0.5 }}>
                        <Tooltip title="Ver detalle">
                          <IconButton
                            size="small"
                            color="primary"
                            onClick={() => navigate(`/pedidos/${pedido.id}`)}
                          >
                            <VisibilityIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Ver tareas">
                          <IconButton
                            size="small"
                            color="success"
                            onClick={() => navigate(`/pedidos/${pedido.id}/tareas`)}
                          >
                            <AssignmentIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </Box>

                    <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1 }}>
                      <Box>
                        <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 0.5 }}>
                          Profesor
                        </Typography>
                        <Typography variant="body2">{pedido.docente.nombre}</Typography>
                      </Box>
                      <Box>
                        <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 0.5 }}>
                          Fecha
                        </Typography>
                        <Typography variant="body2">{formatFecha(pedido.fecha)}</Typography>
                      </Box>
                      <Box>
                        <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 0.5 }}>
                          Jornada
                        </Typography>
                        <Chip
                          label={pedido.jornada}
                          color={getJornadaColor(pedido.jornada)}
                          size="small"
                          variant="outlined"
                        />
                      </Box>
                      <Box>
                        <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 0.5 }}>
                          Laboratorio
                        </Typography>
                        <Typography variant="body2">{pedido.laboratorio.nombre}</Typography>
                      </Box>
                    </Box>
                  </Box>
                </Paper>
              ))}
            </Box>
          </>
        )}
      </Container>
    </Box>
  );
}
