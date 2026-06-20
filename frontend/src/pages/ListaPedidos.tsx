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
import FilterListIcon from "@mui/icons-material/FilterList";
import SortIcon from "@mui/icons-material/Sort";
import VisibilityIcon from "@mui/icons-material/Visibility";
import EditIcon from "@mui/icons-material/Edit";
import AssignmentIcon from "@mui/icons-material/Assignment";
import RateReviewIcon from "@mui/icons-material/RateReview";
import AssignmentReturnedIcon from "@mui/icons-material/AssignmentReturned";
import ArrowBack from "@mui/icons-material/ArrowBack";
import { mapEstadoToBackend } from "../types";
import { apiPedidos, apiTareas, type PedidoResponse } from "../services/api";
import { getCurrentUser, getRoleHome } from "../utils/auth";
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
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [updatingPedidoId, setUpdatingPedidoId] = useState<number | null>(null);
  const [tareasCompletadas, setTareasCompletadas] = useState<Record<number, boolean>>({});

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
          <Button startIcon={<ArrowBack />} onClick={() => navigate(getRoleHome())} sx={{ mb: 2 }}>
            Volver al inicio
          </Button>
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
                <Button
                  variant="outlined"
                  startIcon={<SortIcon />}
                  onClick={handleAbrirSortModal}
                  sx={{ textTransform: "none" }}
                  color={haySortActivo ? "primary" : "inherit"}
                >
                  Ordenar
                </Button>
              </Box>
            )}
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
                      { (pedidosOrdenados.length > 0) ? (
                          pedidosOrdenados.map((pedido, index) => (
                          <TableRow 
                            key={pedido.id} 
                            sx={{ 
                              backgroundColor: index % 2 === 0 ? "#fff" : "#f5f5f5",
                              "&:hover": { backgroundColor: "#d5d5d5" },
                              ...(isMantenimiento && pedido.fecha !== hoyStr && { opacity: 0.45 }),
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
                              <Tooltip title={isMantenimiento && pedido.fecha !== hoyStr ? "Solo disponible para pedidos de hoy" : "Ver detalle"}>
                                <span>
                                  <IconButton
                                    size="small"
                                    color={isMantenimiento && pedido.fecha !== hoyStr ? "default" : "primary"}
                                    onClick={() => navigate(`/pedidos/${pedido.id}`)}
                                    disabled={isMantenimiento && pedido.fecha !== hoyStr}
                                  >
                                    <VisibilityIcon fontSize="small" />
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
                                    <EditIcon fontSize="small" />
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
                                      <RateReviewIcon fontSize="small" />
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
                                      <AssignmentIcon fontSize="small" />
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
                                      <AssignmentReturnedIcon fontSize="small" />
                                    </IconButton>
                                  </span>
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
                {pedidosOrdenados.length > 0 ? (
                  <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                    {pedidosOrdenados.map((pedido) => (
                      <Paper key={pedido.id} elevation={2} sx={{ p: 2, backgroundColor: "#fff", ...(isMantenimiento && pedido.fecha !== hoyStr && { opacity: 0.45 }) }}>
                        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <Typography variant="body2" color="text.secondary" sx={{ fontWeight: "bold" }}>
                              {pedido.docente?.nombre ?? "—"}
                            </Typography>
                            <Box sx={{ display: "flex", gap: 0.5 }}>
                              <Tooltip title={isMantenimiento && pedido.fecha !== hoyStr ? "Solo disponible para pedidos de hoy" : "Ver detalle"}>
                                <span>
                                  <IconButton
                                    size="small"
                                    color={isMantenimiento && pedido.fecha !== hoyStr ? "default" : "primary"}
                                    onClick={() => navigate(`/pedidos/${pedido.id}`)}
                                    disabled={isMantenimiento && pedido.fecha !== hoyStr}
                                  >
                                    <VisibilityIcon fontSize="small" />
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
                                    <EditIcon fontSize="small" />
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
                                      <RateReviewIcon fontSize="small" />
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
                                      <AssignmentIcon fontSize="small" />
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
                                      <AssignmentReturnedIcon fontSize="small" />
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

        <OrdenarPedidosDialog
          key={`sort-${sortField}-${sortDirection}`}
          open={sortModalAbierto}
          onClose={handleCerrarSortModal}
          onApply={handleAplicarSort}
          onClear={handleLimpiarSort}
          initialField={sortField}
          initialDirection={sortDirection}
          lastActiveElementRef={lastActiveElementRef}
        />
      </Box>
    </LocalizationProvider>
  );
}