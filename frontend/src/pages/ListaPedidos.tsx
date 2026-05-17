import {
  Box,
  Button,
  Chip,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  FormControlLabel,
  IconButton,
  Paper,
  Radio,
  RadioGroup,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
  CircularProgress,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { format } from "date-fns";
import { useRef, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import FilterListIcon from "@mui/icons-material/FilterList";
import VisibilityIcon from "@mui/icons-material/Visibility";
import EditIcon from "@mui/icons-material/Edit";
import AssignmentIcon from "@mui/icons-material/Assignment";
import RateReviewIcon from "@mui/icons-material/RateReview";
import { estados, mapEstadoToBackend } from "../types";
import { apiPedidos, type PedidoResponse } from "../services/api";

interface ListaPedidosProps {
  docenteId?: number;
  title?: string;
}

export function ListaPedidos({ docenteId, title }: ListaPedidosProps) {
  const navigate = useNavigate();
  const lastActiveElementRef = useRef<HTMLElement | null>(null);

  const [loading, setLoading] = useState(true);
  const [pedidos, setPedidos] = useState<PedidoResponse[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [updatingPedidoId, setUpdatingPedidoId] = useState<number | null>(null);

  const [modalAbierto, setModalAbierto] = useState(false);
  const [modalFechaAbierto, setModalFechaAbierto] = useState(false);
  const [fechaInput, setFechaInput] = useState<Date | null>(null);
  const [estadoInput, setEstadoInput] = useState<string>("");
  const [filtroFecha, setFiltroFecha] = useState<string>("");
  const [filtroEstado, setFiltroEstado] = useState<string>("");

  const handleEvaluarPedido = async (pedido: PedidoResponse) => {
    try {
      setUpdatingPedidoId(pedido.id);
      if (pedido.estado === "Pendiente") {
        await apiPedidos.updateEstado(pedido.id, "En Curso");
      }
      navigate(`/pedidos/${pedido.id}/evaluacion`);
    } catch (error) {
      console.error("Error updating pedido state:", error);
    } finally {
      setUpdatingPedidoId(null);
    }
  };

  useEffect(() => {
    let mounted = true;
    const fetchPedidos = async () => {
      try {
        setLoading(true);
        const estadoBackend = filtroEstado ? mapEstadoToBackend(filtroEstado) : undefined;
        const requestPage = docenteId ? 1 : page;
        const requestLimit = docenteId ? 1000 : limit;
        const response = await apiPedidos.getAll({ 
          page: requestPage, 
          limit: requestLimit, 
          estado: estadoBackend,
          fecha: filtroFecha || undefined,
        });
        if (!mounted) return;
        const listaFiltrada = docenteId
          ? response.data.filter((pedido) => pedido.docente.id === docenteId)
          : response.data;
        setPedidos(listaFiltrada);
        setTotal(listaFiltrada.length);
      } catch (error) {
        console.error("Error fetching pedidos:", error);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchPedidos();
    return () => { mounted = false; };
  }, [page, filtroFecha, filtroEstado, limit, docenteId]);

  const handleAplicar = () => {
    if (fechaInput) {
      setFiltroFecha(format(fechaInput, "yyyy-MM-dd"));
    }
    if (estadoInput) {
      setFiltroEstado(estadoInput);
    }
    setModalAbierto(false);
    setPage(1);
  };

  const handleLimpiarFiltro = () => {
    setFiltroFecha("");
    setFiltroEstado("");
    setFechaInput(null);
    setEstadoInput("");
    setPage(1);
  };

  const hayFiltrosActivos = filtroFecha || filtroEstado;

  const handleAbrirModal = () => {
    lastActiveElementRef.current = document.activeElement as HTMLElement | null;
    setModalAbierto(true);
  };

  const handleCerrarModal = () => {
    setModalAbierto(false);
  };

  const getEstadoColor = (estado: string) => {
    switch (estado) {
      case "Pendiente": return "warning";
      case "En Curso": return "info";
      case "Aceptado": return "success";
      case "Rechazado": return "error";
      default: return "default";
    }
  };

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

  const totalPages = Math.ceil(total / limit);

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box sx={{ minHeight: "100vh", backgroundColor: "background.default", py: 5 }}>
        <Container maxWidth="lg">
          <Box sx={{ mb: 4, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <Typography variant="h4" component="h1">
              {title ?? "Listado de pedidos"}
            </Typography>
            <Box sx={{ display: "flex", gap: 1 }}>
              <Button
                variant="outlined"
                startIcon={<FilterListIcon />}
                onClick={handleAbrirModal}
                sx={{ textTransform: "none" }}
              >
                Filtrar
              </Button>
            </Box>
          </Box>

          {hayFiltrosActivos && (
            <Box sx={{ mb: 2, display: "flex", gap: 1 }}>
              {filtroFecha && (
                <Chip
                  label={`Fecha: ${formatFecha(filtroFecha)}`}
                  color="primary"
                  variant="outlined"
                  onDelete={() => { setFiltroFecha(""); setPage(1); }}
                  size="small"
                />
              )}
              {filtroEstado && (
                <Chip
                  label={`Estado: ${filtroEstado}`}
                  color="primary"
                  variant="outlined"
                  onDelete={() => { setFiltroEstado(""); setPage(1); }}
                  size="small"
                />
              )}
              <Chip
                label="Limpiar todo"
                onClick={handleLimpiarFiltro}
                size="small"
              />
            </Box>
          )}

          {loading ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
              <CircularProgress />
            </Box>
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
                      {pedidos.length > 0 ? (
                        pedidos.map((pedido, index) => (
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
                                color={getEstadoColor(pedido.estado)}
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
                              {pedido.estado === "Pendiente" && (
                                <Tooltip title="Editar pedido">
                                  <IconButton
                                    size="small"
                                    color="secondary"
                                    onClick={() => navigate(`/pedidos/${pedido.id}/editar`)}
                                    sx={{ ml: 1 }}
                                  >
                                    <EditIcon fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                              )}
                              {!docenteId && (
                                <Tooltip title="Evaluar pedido">
                                  <IconButton
                                    size="small"
                                    color="warning"
                                    onClick={() => handleEvaluarPedido(pedido)}
                                    disabled={updatingPedidoId === pedido.id}
                                    sx={{ ml: 1 }}
                                  >
                                    {updatingPedidoId === pedido.id ? (
                                      <CircularProgress size={20} />
                                    ) : (
                                      <RateReviewIcon fontSize="small" />
                                    )}
                                  </IconButton>
                                </Tooltip>
                              )}
                              {pedido.estado === "Aceptado" && !docenteId && (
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
                              )}
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                            <Typography variant="body2" color="text.secondary">
                              No se encontraron pedidos con los filtros aplicados.
                            </Typography>
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>

              <Box sx={{ display: { xs: "block", md: "none" } }}>
                {pedidos.length > 0 ? (
                  <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                    {pedidos.map((pedido) => (
                      <Paper key={pedido.id} elevation={2} sx={{ p: 2, backgroundColor: "#fff" }}>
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
                              {pedido.estado === "Pendiente" && (
                                <Tooltip title="Editar pedido">
                                  <IconButton
                                    size="small"
                                    color="secondary"
                                    onClick={() => navigate(`/pedidos/${pedido.id}/editar`)}
                                  >
                                    <EditIcon fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                              )}
                              {!docenteId && (
                                <Tooltip title="Evaluar pedido">
                                  <IconButton
                                    size="small"
                                    color="warning"
                                    onClick={() => handleEvaluarPedido(pedido)}
                                    disabled={updatingPedidoId === pedido.id}
                                  >
                                    {updatingPedidoId === pedido.id ? (
                                      <CircularProgress size={20} />
                                    ) : (
                                      <RateReviewIcon fontSize="small" />
                                    )}
                                  </IconButton>
                                </Tooltip>
                              )}
                              {pedido.estado === "Aceptado" && !docenteId && (
                                <Tooltip title="Ver tareas">
                                  <IconButton
                                    size="small"
                                    color="success"
                                    onClick={() => navigate(`/pedidos/${pedido.id}/tareas`)}
                                  >
                                    <AssignmentIcon fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                              )}
                            </Box>
                          </Box>

                          <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1 }}>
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
                            <Box>
                              <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 0.5 }}>
                                Estado
                              </Typography>
                              <Chip
                                label={pedido.estado}
                                color={getEstadoColor(pedido.estado)}
                                size="small"
                              />
                            </Box>
                          </Box>
                        </Box>
                      </Paper>
                    ))}
                  </Box>
                ) : (
                  <Paper elevation={2} sx={{ p: 3, textAlign: "center" }}>
                    <Typography variant="body2" color="text.secondary">
                      No se encontraron pedidos con los filtros aplicados.
                    </Typography>
                  </Paper>
                )}
              </Box>

              {totalPages > 1 && (
                <Box sx={{ display: "flex", justifyContent: "center", mt: 3, gap: 1 }}>
                  <Button
                    variant="outlined"
                    disabled={page === 1}
                    onClick={() => setPage(p => p - 1)}
                  >
                    Anterior
                  </Button>
                  <Typography sx={{ display: "flex", alignItems: "center" }}>
                    Página {page} de {totalPages}
                  </Typography>
                  <Button
                    variant="outlined"
                    disabled={page >= totalPages}
                    onClick={() => setPage(p => p + 1)}
                  >
                    Siguiente
                  </Button>
                </Box>
              )}
            </>
          )}

          <Box sx={{ mt: 2 }}>
            <Typography variant="caption" color="text.secondary">
              Total de pedidos: {total}
            </Typography>
          </Box>
        </Container>

        <Dialog
          open={modalAbierto}
          onClose={handleCerrarModal}
          fullWidth
          maxWidth="xs"
          disableAutoFocus
          disableEnforceFocus
          slotProps={{
            transition: {
              onExited: () => {
                const lastActive = lastActiveElementRef.current;
                if (lastActive && document.contains(lastActive)) {
                  lastActive.focus();
                }
              },
            },
          }}
        >
          <DialogTitle>Filtrar pedidos</DialogTitle>
          <Divider />
          <DialogContent sx={{ pt: 3 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Seleccione los filtros a aplicar
            </Typography>

            <TextField
              size="small"
              fullWidth
              label="Filtrar por fecha"
              value={fechaInput ? format(fechaInput, "dd/MM/yyyy") : ""}
              onClick={() => setModalFechaAbierto(true)}
              slotProps={{ input: { readOnly: true } }}
              sx={{ width: "100%", mb: 2 }}
            />

            <Dialog open={modalFechaAbierto} onClose={() => setModalFechaAbierto(false)}>
              <DialogTitle>Seleccionar fecha</DialogTitle>
              <DialogContent>
                <DatePicker
                  value={fechaInput}
                  onChange={(newValue) => setFechaInput(newValue)}
                  format="dd/MM/yyyy"
                  slotProps={{ textField: { size: "small" } }}
                />
              </DialogContent>
              <DialogActions>
                <Button onClick={() => setModalFechaAbierto(false)}>Aceptar</Button>
              </DialogActions>
            </Dialog>

            <Divider sx={{ mb: 2 }} />

            <FormControl component="fieldset" fullWidth>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                Filtrar por estado
              </Typography>
              <RadioGroup
                row
                value={estadoInput}
                onChange={(e) => setEstadoInput(e.target.value)}
              >
                {estados.map((estado) => (
                  <FormControlLabel key={estado} value={estado} control={<Radio />} label={estado} />
                ))}
              </RadioGroup>
            </FormControl>
          </DialogContent>
          <Divider />
          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button onClick={handleCerrarModal} color="inherit" sx={{ textTransform: "none" }}>
              Cancelar
            </Button>
            <Button
              onClick={handleAplicar}
              variant="contained"
              sx={{ textTransform: "none" }}
              disabled={!fechaInput && !estadoInput}
            >
              Aplicar
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </LocalizationProvider>
  );
}