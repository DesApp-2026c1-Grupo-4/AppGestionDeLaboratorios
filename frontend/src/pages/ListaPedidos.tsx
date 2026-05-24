import {
  Box,
  Button,
  Chip,
  Container,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Tooltip,
  Typography,
  CircularProgress,
} from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import FiltroPedidosDialog from "../components/FiltroPedidosDialog";
import { useRef, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import FilterListIcon from "@mui/icons-material/FilterList";
import VisibilityIcon from "@mui/icons-material/Visibility";
import EditIcon from "@mui/icons-material/Edit";
import AssignmentIcon from "@mui/icons-material/Assignment";
import RateReviewIcon from "@mui/icons-material/RateReview";
import { mapEstadoToBackend } from "../types";
import { apiPedidos, type PedidoResponse, type PedidosResponse } from "../services/api";
import { getCurrentUser } from "../utils/auth";

interface ListaPedidosProps {
  docenteId?: number;
  title?: string;
  initialEstado?: string;
  hideFilters?: boolean;
  hideEstadoControl?: boolean;
  hiddenEstadoOption?: string;
}

export function ListaPedidos({ docenteId, title, initialEstado, hideFilters, hideEstadoControl, hiddenEstadoOption }: ListaPedidosProps) {
  const navigate = useNavigate();
  const lastActiveElementRef = useRef<HTMLElement | null>(null);

  const currentUser = getCurrentUser();
  const isMantenimiento = currentUser?.role === "Mantenimiento";

  const [loading, setLoading] = useState(true);
  const [pedidos, setPedidos] = useState<PedidoResponse[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [updatingPedidoId, setUpdatingPedidoId] = useState<number | null>(null);

  const [modalAbierto, setModalAbierto] = useState(false);
  const [filtroFecha, setFiltroFecha] = useState<string>("");
  const [filtroEstado, setFiltroEstado] = useState<string>(initialEstado ?? "");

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
        const estadoToUse = initialEstado ?? filtroEstado;
        const estadoBackend = estadoToUse ? mapEstadoToBackend(estadoToUse) : undefined;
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
        // Use server total when available so pagination reflects full dataset
        const serverTotal = (response as PedidosResponse)?.meta?.total;
        setTotal(docenteId ? listaFiltrada.length : (serverTotal ?? listaFiltrada.length));
      } catch (error) {
        console.error("Error fetching pedidos:", error);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchPedidos();
    return () => { mounted = false; };
  }, [page, filtroFecha, filtroEstado, limit, docenteId, initialEstado]);

  const handleAplicar = (fecha?: string | undefined, estado?: string | undefined) => {
    setFiltroFecha(fecha ?? "");
    setFiltroEstado(estado ?? "");
    setModalAbierto(false);
    setPage(1);
  };

  const handleLimpiarFiltro = () => {
    setFiltroFecha("");
    // Only clear estado if the estado control is visible (i.e. user can change it)
    if (!hideEstadoControl) {
      setFiltroEstado("");
    }
    setPage(1);
  };

  // Consider only visible filters as active (if estado control is hidden, don't count estado)
  const hayFiltrosActivos = Boolean(filtroFecha) || (Boolean(filtroEstado) && !hideEstadoControl);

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

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box sx={{ minHeight: "100vh", backgroundColor: "background.default", py: 5 }}>
        <Container maxWidth="lg">
          <Box sx={{ mb: 4, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <Typography variant="h4" component="h1">
              {title ?? "Listado de pedidos"}
            </Typography>
            {!hideFilters && (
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
            )}
          </Box>

          {!hideFilters && hayFiltrosActivos && (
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
              {!hideEstadoControl && filtroEstado && (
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
                      { (pedidos.length > 0) ? (
                        // If showing for a docente, paginate client-side over the fetched list
                        (docenteId ? pedidos.slice((page - 1) * limit, page * limit) : pedidos).map((pedido, index) => (
                          <TableRow 
                            key={pedido.id} 
                            sx={{ 
                              backgroundColor: index % 2 === 0 ? "#fff" : "#f5f5f5",
                              "&:hover": { backgroundColor: "#d5d5d5" },
                            }}
                          >
                            <TableCell align="center">
                              <Typography variant="body2" color="text.primary">{pedido.docente?.nombre ?? "—"}</Typography>
                            </TableCell>
                            <TableCell align="center">
                              <Typography variant="body2">{pedido.fecha ? formatFecha(pedido.fecha) : "—"}</Typography>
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
                              <Typography variant="body2">{pedido.laboratorio?.nombre ?? "—"}</Typography>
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
                              {!docenteId && !isMantenimiento && (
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
                              {pedido.docente?.nombre ?? "—"}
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
                              {!docenteId && !isMantenimiento && (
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
                              <Typography variant="body2">{pedido.fecha ? formatFecha(pedido.fecha) : "—"}</Typography>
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
                              <Typography variant="body2">{pedido.laboratorio?.nombre ?? "—"}</Typography>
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

              {total > 0 && (
                <Box sx={{ display: "flex", justifyContent: "center", mt: 3, overflowX: "hidden" }}>
                  <TablePagination
                    component="div"
                    count={total}
                    page={Math.max(0, page - 1)}
                    onPageChange={(_, newPage) => setPage(newPage + 1)}
                    rowsPerPage={limit}
                    onRowsPerPageChange={(e) => {
                      const newLimit = parseInt((e.target as HTMLInputElement).value, 10);
                      setLimit(newLimit);
                      setPage(1);
                    }}
                    rowsPerPageOptions={[5, 10, 25, 50]}
                    labelRowsPerPage="Pedidos por página"
                    labelDisplayedRows={({ from, to, count }) => `${from}–${to} de ${count !== -1 ? count : `más de ${to}`}`}
                    sx={{
                      width: "100%",
                      maxWidth: "100%",
                      overflowX: "hidden",
                      "& .MuiTablePagination-toolbar": {
                        flexWrap: "wrap",
                        justifyContent: "center",
                        gap: 1,
                        px: 1,
                      },
                      "& .MuiTablePagination-spacer": {
                        display: "none",
                      },
                      "& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows": {
                        margin: 0,
                      },
                      "& .MuiTablePagination-actions": {
                        marginLeft: 0,
                      },
                    }}
                  />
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

        <FiltroPedidosDialog
          key={`${modalAbierto ? "1" : "0"}-${filtroFecha}-${filtroEstado}-${initialEstado ?? ""}`}
          open={modalAbierto}
          onClose={handleCerrarModal}
          onApply={handleAplicar}
          onClear={handleLimpiarFiltro}
          initialFecha={filtroFecha || undefined}
          initialEstado={filtroEstado || undefined}
          lastActiveElementRef={lastActiveElementRef}
          hideEstadoControl={hideEstadoControl}
          hiddenEstadoOption={hiddenEstadoOption}
        />
      </Box>
    </LocalizationProvider>
  );
}