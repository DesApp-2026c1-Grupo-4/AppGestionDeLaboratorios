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
import { OrdenarPedidosDialog, type SortConfig, type SortField, type SortDirection } from "../components/OrdenarPedidosDialog";
import { useRef, useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import FilterListOutlinedIcon from "@mui/icons-material/FilterListOutlined";
import SortOutlinedIcon from "@mui/icons-material/SortOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import AssignmentOutlinedIcon from "@mui/icons-material/AssignmentOutlined";
import RateReviewOutlinedIcon from "@mui/icons-material/RateReviewOutlined";
import AssignmentReturnedOutlinedIcon from "@mui/icons-material/AssignmentReturnedOutlined";

import { mapEstadoToBackend } from "../types";
import { apiPedidos, apiTareas, type PedidoResponse } from "../services/api";
import { getCurrentUser } from "../utils/auth";
import { useSnackbar } from "../hooks/useSnackbar";

interface ListaPedidosProps {
  docenteId?: number;
  personalMantenimientoId?: number;
  title?: string;
  initialEstado?: string;
  hideFilters?: boolean;
  hideEstadoControl?: boolean;
  hiddenEstadoOption?: string;
}

export function ListaPedidos({ docenteId, personalMantenimientoId, title, initialEstado, hideFilters, hideEstadoControl, hiddenEstadoOption }: ListaPedidosProps) {
  const navigate = useNavigate();
  const lastActiveElementRef = useRef<HTMLElement | null>(null);

  const currentUser = getCurrentUser();
  const isMantenimiento = currentUser?.role === "Mantenimiento";
  const hoy = new Date();
  const hoyStr = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, "0")}-${String(hoy.getDate()).padStart(2, "0")}`;

  const [loading, setLoading] = useState(true);
  const [pedidos, setPedidos] = useState<PedidoResponse[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(() => {
    const saved = localStorage.getItem("listaPedidos_page");
    return saved ? Number(saved) : 1;
  });
  const [limit, setLimit] = useState(() => {
    const saved = localStorage.getItem("listaPedidos_limit");
    return saved ? Number(saved) : 10;
  });
  const [updatingPedidoId, setUpdatingPedidoId] = useState<number | null>(null);
  const [tareasCompletadas, setTareasCompletadas] = useState<Record<number, boolean>>({});

  useEffect(() => {
    localStorage.setItem("listaPedidos_page", String(page));
  }, [page]);

  useEffect(() => {
    localStorage.setItem("listaPedidos_limit", String(limit));
  }, [limit]);

  const { mostrarSnackbar } = useSnackbar();

  const [modalAbierto, setModalAbierto] = useState(false);
  const [filtroFecha, setFiltroFecha] = useState<string>("");
  const [filtroEstado, setFiltroEstado] = useState<string>(initialEstado ?? "");

  const [sortModalAbierto, setSortModalAbierto] = useState(false);
  const [sortField, setSortField] = useState<SortField>("creadoEn");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

  const handleAbrirSortModal = () => {
    lastActiveElementRef.current = document.activeElement as HTMLElement | null;
    setSortModalAbierto(true);
  };

  const handleCerrarSortModal = () => {
    setSortModalAbierto(false);
  };

  const handleAplicarSort = (config: SortConfig) => {
    setSortField(config.field);
    setSortDirection(config.direction);
    setSortModalAbierto(false);
  };

  const handleLimpiarSort = () => {
    setSortField("creadoEn");
    setSortDirection("desc");
  };

  const haySortActivo = sortField !== "creadoEn" || sortDirection !== "desc";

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
        const response = await apiPedidos.getAll({
          page,
          limit,
          estado: estadoBackend,
          fecha: filtroFecha || undefined,
          docenteId,
          personalMantenimientoId,
        });
        if (!mounted) return;
        setPedidos(response.data);
        setTotal(response.meta.total);

        const aceptados = response.data.filter((p) => p.estado === "Aceptado");
        if (aceptados.length > 0) {
          const resultados = await Promise.allSettled(
            aceptados.map((p) => apiTareas.getProgreso(p.id, 'pre-clase'))
          );
          if (!mounted) return;
          const map: Record<number, boolean> = {};
          aceptados.forEach((p, i) => {
            const r = resultados[i];
            map[p.id] = r.status === "fulfilled" ? r.value.pendientes === 0 : false;
          });
          setTareasCompletadas((prev) => ({ ...prev, ...map }));
        }
      } catch (error) {
        console.error("Error fetching pedidos:", error);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchPedidos();
    return () => { mounted = false; };
  }, [page, filtroFecha, filtroEstado, limit, docenteId, initialEstado, personalMantenimientoId]);

  const pedidosOrdenados = useMemo(() => {
    const sorted = [...pedidos];
    sorted.sort((a, b) => {
      let cmp = 0;
      switch (sortField) {
        case "docente":
          cmp = (a.docente?.nombre ?? "").localeCompare(b.docente?.nombre ?? "");
          break;
        case "fecha":
          cmp = a.fecha.localeCompare(b.fecha);
          break;
        case "creadoEn":
          cmp = (a.creadoEn ?? "").localeCompare(b.creadoEn ?? "");
          break;
        case "laboratorio":
          cmp = (a.laboratorio?.nombre ?? "").localeCompare(b.laboratorio?.nombre ?? "");
          break;

      }
      return sortDirection === "asc" ? cmp : -cmp;
    });
    return sorted;
  }, [pedidos, sortField, sortDirection]);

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

  const getJornadaSx = (jornada: string) => {
    switch (jornada) {
      case "Mañana": return { color: '#ca8a04', borderColor: '#ca8a04' };
      case "Tarde": return { color: '#ea580c', borderColor: '#ea580c' };
      case "Noche": return { color: '#1e40af', borderColor: '#1e40af' };
      default: return {};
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
          <Box sx={{ mb: 4 }}>
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 1 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                <AssignmentOutlinedIcon color="primary" sx={{ fontSize: 28 }} />
                <Box>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Typography variant="h5" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                      {title ?? "Listado de pedidos"}
                    </Typography>
                    <Chip label={total} size="small" sx={{ height: 20, fontSize: "0.7rem", fontWeight: 700 }} />
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                    Visualizá y gestioná todos los pedidos del sistema.
                  </Typography>
                </Box>
              </Box>
              {!hideFilters && (
                <Box sx={{ display: "flex", gap: 1 }}>
                  <Button
                    variant="outlined"
                    startIcon={<FilterListOutlinedIcon />}
                    onClick={handleAbrirModal}
                    sx={{ textTransform: "none", fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', borderRadius: 1.5 }}
                  >
                    Filtrar
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<SortOutlinedIcon />}
                    onClick={handleAbrirSortModal}
                    sx={{ textTransform: "none", fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', borderRadius: 1.5, color: haySortActivo ? 'primary.main' : 'grey.700' }}
                  >
                    Ordenar
                  </Button>
                </Box>
              )}
            </Box>
          </Box>

          {(!hideFilters && (hayFiltrosActivos || haySortActivo)) && (
            <Box sx={{ mb: 2, display: "flex", gap: 1, flexWrap: "wrap" }}>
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
              {haySortActivo && (
                <Chip
                  label={`Orden: ${sortField === "fecha" ? "Fecha" : sortField === "docente" ? "Docente" : sortField === "creadoEn" ? "Creación" : "Laboratorio"} ${sortDirection === "asc" ? "↑" : "↓"}`}
                  color="secondary"
                  variant="outlined"
                  onDelete={handleLimpiarSort}
                  size="small"
                />
              )}
              <Chip
                label="Limpiar todo"
                onClick={() => { handleLimpiarFiltro(); handleLimpiarSort(); }}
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
                <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow sx={{ bgcolor: "white", '& th': { borderBottom: '1px solid', borderBottomColor: 'grey.300' } }}>
                        {!docenteId && (
                          <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }} align="center">Profesor</TableCell>
                        )}
                        <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }} align="center">Fecha</TableCell>
                        <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }} align="center">Jornada</TableCell>
                        <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }} align="center">Laboratorio</TableCell>
                        <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }} align="center">Estado</TableCell>
                        <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }} align="center">Acciones</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      { (pedidosOrdenados.length > 0) ? (
                          pedidosOrdenados.map((pedido) => (
                          <TableRow 
                            key={pedido.id} 
                            hover
                            sx={{ 
                              '&:nth-of-type(even)': { bgcolor: 'grey.50' },
                              '& .MuiTableCell-root': { borderColor: 'grey.100' },
                              ...(isMantenimiento && pedido.fecha !== hoyStr && { opacity: 0.45 }),
                            }}
                          >
                            {!docenteId && (
                              <TableCell align="center" sx={{ py: 2 }}>
                                <Typography variant="body2" color="grey.500">{pedido.docente?.nombre ?? "—"}</Typography>
                              </TableCell>
                            )}
                            <TableCell align="center" sx={{ py: 2 }}>
                              <Typography variant="body2">{pedido.fecha ? formatFecha(pedido.fecha) : "—"}</Typography>
                            </TableCell>
                            <TableCell align="center" sx={{ py: 2 }}>
                              <Chip
                                label={pedido.jornada}
                                size="small"
                                variant="outlined"
                                sx={{ fontWeight: 700, borderRadius: 1.5, ...getJornadaSx(pedido.jornada) }}
                              />
                            </TableCell>
                            <TableCell align="center" sx={{ py: 2 }}>
                              <Typography variant="body2">{pedido.laboratorio?.nombre ?? "—"}</Typography>
                            </TableCell>
                            <TableCell align="center" sx={{ py: 2 }}>
                              <Chip
                                label={pedido.estado}
                                color={getEstadoColor(pedido.estado)}
                                size="small"
                                variant="outlined"
                                sx={{ fontWeight: 700, borderRadius: 1.5 }}
                              />
                            </TableCell>
                            <TableCell align="center" sx={{ py: 2 }}>
                              <Tooltip title={isMantenimiento && pedido.fecha !== hoyStr ? "Solo disponible para pedidos de hoy" : "Ver detalle"}>
                                <span>
                                  <IconButton
                                    size="small"
                                    color={isMantenimiento && pedido.fecha !== hoyStr ? "default" : "primary"}
                                    onClick={() => navigate(`/pedidos/${pedido.id}`)}
                                    disabled={isMantenimiento && pedido.fecha !== hoyStr}
                                  >
                                    <VisibilityOutlinedIcon fontSize="small" />
                                  </IconButton>
                                </span>
                              </Tooltip>
                              {pedido.estado === "Pendiente" && (
                                <Tooltip title="Editar pedido">
                                  <IconButton
                                    size="small"
                                    color="secondary"
                                    onClick={() => navigate(`/pedidos/${pedido.id}/editar`)}
                                    sx={{ ml: 1 }}
                                  >
                                    <EditOutlinedIcon fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                              )}
                              {!docenteId && !isMantenimiento && (pedido.estado === "Pendiente" || pedido.estado === "En Curso") && (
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
                                      <RateReviewOutlinedIcon fontSize="small" />
                                    )}
                                  </IconButton>
                                </Tooltip>
                              )}
                              {pedido.estado === "Aceptado" && !docenteId && (
                                <Tooltip title={isMantenimiento && pedido.fecha !== hoyStr ? "Solo disponible para pedidos de hoy" : "Tareas de Preparación"}>
                                  <span>
                                    <IconButton
                                      size="small"
                                      color={isMantenimiento && pedido.fecha !== hoyStr ? "default" : "success"}
                                      onClick={() => navigate(`/pedidos/${pedido.id}/tareas`)}
                                      disabled={isMantenimiento && pedido.fecha !== hoyStr}
                                      sx={{ ml: 1 }}
                                    >
                                      <AssignmentOutlinedIcon fontSize="small" />
                                    </IconButton>
                                  </span>
                                </Tooltip>
                              )}
                              {pedido.estado === "Aceptado" && !docenteId && isMantenimiento && (
                                <Tooltip title={pedido.fecha !== hoyStr ? "Solo disponible para pedidos de hoy" : "Reporte post-clase"}>
                                  <span>
                                    <IconButton
                                      size="small"
                                      color={pedido.fecha !== hoyStr ? "default" : "secondary"}
                                      disabled={!tareasCompletadas[pedido.id] || pedido.fecha !== hoyStr}
                                      onClick={() => {
                                        if (tareasCompletadas[pedido.id]) {
                                          navigate(`/pedidos/${pedido.id}/post-clase`);
                                        } else {
                                          mostrarSnackbar("Debe completar las tareas de preparación primero.", "error");
                                        }
                                      }}
                                      sx={{ ml: 1 }}
                                    >
                                      <AssignmentReturnedOutlinedIcon fontSize="small" />
                                    </IconButton>
                                  </span>
                                </Tooltip>
                              )}
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={docenteId ? 5 : 6} align="center" sx={{ py: 4 }}>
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
                {pedidosOrdenados.length > 0 ? (
                  <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                    {pedidosOrdenados.map((pedido) => (
                      <Paper key={pedido.id} elevation={2} sx={{ p: 2, backgroundColor: "#fff", ...(isMantenimiento && pedido.fecha !== hoyStr && { opacity: 0.45 }) }}>
                        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            {!docenteId && (
                              <Typography variant="body2" color="grey.500" sx={{ fontWeight: "bold" }}>
                                {pedido.docente?.nombre ?? "—"}
                              </Typography>
                            )}
                            <Box sx={{ display: "flex", gap: 0.5 }}>
                              <Tooltip title={isMantenimiento && pedido.fecha !== hoyStr ? "Solo disponible para pedidos de hoy" : "Ver detalle"}>
                                <span>
                                  <IconButton
                                    size="small"
                                    color={isMantenimiento && pedido.fecha !== hoyStr ? "default" : "primary"}
                                    onClick={() => navigate(`/pedidos/${pedido.id}`)}
                                    disabled={isMantenimiento && pedido.fecha !== hoyStr}
                                  >
                                    <VisibilityOutlinedIcon fontSize="small" />
                                  </IconButton>
                                </span>
                              </Tooltip>
                              {pedido.estado === "Pendiente" && (
                                <Tooltip title="Editar pedido">
                                  <IconButton
                                    size="small"
                                    color="secondary"
                                    onClick={() => navigate(`/pedidos/${pedido.id}/editar`)}
                                  >
                                    <EditOutlinedIcon fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                              )}
                              {!docenteId && !isMantenimiento && (pedido.estado === "Pendiente" || pedido.estado === "En Curso") && (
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
                                      <RateReviewOutlinedIcon fontSize="small" />
                                    )}
                                  </IconButton>
                                </Tooltip>
                              )}
                              {pedido.estado === "Aceptado" && !docenteId && (
                                <Tooltip title={isMantenimiento && pedido.fecha !== hoyStr ? "Solo disponible para pedidos de hoy" : "Tareas de Preparación"}>
                                  <span>
                                    <IconButton
                                      size="small"
                                      color={isMantenimiento && pedido.fecha !== hoyStr ? "default" : "success"}
                                      onClick={() => navigate(`/pedidos/${pedido.id}/tareas`)}
                                      disabled={isMantenimiento && pedido.fecha !== hoyStr}
                                    >
                                      <AssignmentOutlinedIcon fontSize="small" />
                                    </IconButton>
                                  </span>
                                </Tooltip>
                              )}
                              {pedido.estado === "Aceptado" && !docenteId && isMantenimiento && (
                                <Tooltip title={pedido.fecha !== hoyStr ? "Solo disponible para pedidos de hoy" : "Reporte post-clase"}>
                                  <span>
                                    <IconButton
                                      size="small"
                                      color={pedido.fecha !== hoyStr ? "default" : "secondary"}
                                      disabled={!tareasCompletadas[pedido.id] || pedido.fecha !== hoyStr}
                                      onClick={() => {
                                        if (tareasCompletadas[pedido.id]) {
                                          navigate(`/pedidos/${pedido.id}/post-clase`);
                                        } else {
                                          mostrarSnackbar("Debe completar las tareas de preparación primero.", "error");
                                        }
                                      }}
                                    >
                                      <AssignmentReturnedOutlinedIcon fontSize="small" />
                                    </IconButton>
                                  </span>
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
                                size="small"
                                variant="outlined"
                                sx={{ fontWeight: 700, borderRadius: 1.5, ...getJornadaSx(pedido.jornada) }}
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
                                variant="outlined"
                                sx={{ fontWeight: 700, borderRadius: 1.5 }}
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
                <Paper variant="outlined" sx={{ mt: 3, borderRadius: 2, overflow: "hidden" }}>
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
                      "& .MuiTablePagination-toolbar": {
                        flexWrap: "wrap",
                        justifyContent: "center",
                        gap: 1.5,
                        px: 2,
                        py: 1.5,
                        minHeight: "auto",
                      },
                      "& .MuiTablePagination-spacer": {
                        display: "none",
                      },
                      "& .MuiTablePagination-selectLabel": {
                        margin: 0,
                        fontWeight: 600,
                        fontSize: "0.8125rem",
                        color: "grey.700",
                      },
                      "& .MuiTablePagination-displayedRows": {
                        margin: 0,
                        fontWeight: 600,
                        fontSize: "0.8125rem",
                        color: "grey.700",
                      },
                      "& .MuiTablePagination-actions": {
                        marginLeft: 0,
                        "& .MuiIconButton-root": {
                          color: "primary.main",
                        },
                      },
                      "& .MuiInputBase-root": {
                        fontSize: "0.8125rem",
                        fontWeight: 600,
                        color: "grey.700",
                        "&:before, &:after": {
                          display: "none",
                        },
                      },
                      "& .MuiNativeSelect-select": {
                        py: 0.5,
                        px: 1.5,
                        borderRadius: 1,
                        border: "1px solid",
                        borderColor: "grey.300",
                        bgcolor: "white",
                        fontWeight: 600,
                        fontSize: "0.8125rem",
                      },
                    }}
                  />
                </Paper>
              )}
            </>
          )}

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

        <OrdenarPedidosDialog
          key={`sort-${sortField}-${sortDirection}`}
          open={sortModalAbierto}
          onClose={handleCerrarSortModal}
          onApply={handleAplicarSort}
          onClear={handleLimpiarSort}
          initialField={sortField}
          initialDirection={sortDirection}
          lastActiveElementRef={lastActiveElementRef}
          hideDocenteOption={!!docenteId}
        />
      </Box>
    </LocalizationProvider>
  );
}