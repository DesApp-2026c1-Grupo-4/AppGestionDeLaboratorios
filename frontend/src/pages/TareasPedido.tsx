import {
  Box,
  Button,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  InputAdornment,
  LinearProgress,
  Link,
  List,
  ListItem,
  ListItemText,
  Paper,
  Stack,
  TextField,
  Tooltip,
  Typography,
  Tabs,
  Tab,
  Fade,
  alpha,
} from "@mui/material";
import {
  ArrowBackOutlined,
  BuildOutlined,
  CheckCircleOutlined,
  RadioButtonUnchecked,
  AssignmentTurnedInOutlined,
  FilterListOutlined,
  ScienceOutlined,
  SearchOutlined,
  SaveOutlined,
  WarningAmberOutlined,
} from "@mui/icons-material";
import { useState, useMemo, useEffect, useCallback } from "react";
import { useNavigate, useParams } from "react-router";
import { CircularProgress } from "@mui/material";
import { getCurrentUser, getRoleHome } from "../utils/auth";
import { useSnackbar } from "../hooks/useSnackbar";
import { DetallesGenerales } from "../components/DetallesGenerales";
import { TareaItem } from "../components/TareaItem";
import { formatearCantidad } from "../utils/formatearCantidad";
import { apiPedidos, apiPersonalMantenimiento, apiTareas, apiReactivosSustancias, type PedidoResponse, type PersonalMantenimiento } from "../services/api";
import { type Tarea, type FiltroTarea, type ReactivoSustancia } from "../types";

// ─── Config visual de estados del pedido ─────────────────────────────────────

const estadoPedidoConfig: Record<string, { color: "warning" | "success" | "error" | "info"; label: string }> = {
  Pendiente:  { color: "warning", label: "Pendiente"  },
  Aceptado:   { color: "success", label: "Aprobado"   },
  Rechazado:  { color: "error",   label: "Rechazado"  },
  "En Curso": { color: "info",    label: "En Curso"   },
};

// ─── Componente principal ─────────────────────────────────────────────────────

export function TareasPedido() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const currentUser = getCurrentUser();
  const esGestor = currentUser?.role === "Gestor";
  const esMantenimiento = currentUser?.role === "Mantenimiento";
  const tareasVolverUrl = currentUser?.role === "Docente"
    ? "/docente/mis-pedidos"
    : currentUser?.role === "Mantenimiento"
    ? "/mantenimiento/pedidos"
    : "/pedidos";

  const [loading, setLoading] = useState(true);
  const [pedido, setPedido] = useState<PedidoResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tareas, setTareas] = useState<Tarea[]>([]);
  const [localEstados, setLocalEstados] = useState<Record<number, 'pendiente' | 'completada'>>({});
  const [sustanciasPorTarea, setSustanciasPorTarea] = useState<Record<number, { nombre: string; cantidad: number; unidad: string }[]>>({});
  const [filtro, setFiltro] = useState<FiltroTarea>("todas");
  const [busqueda, setBusqueda] = useState("");
  const [guardado, setGuardado] = useState<Record<string, boolean>>({});
  const [tipoActivo, setTipoActivo] = useState<"pre-clase" | "post-clase">("pre-clase");
  const [personalMantenimientoList, setPersonalMantenimientoList] = useState<PersonalMantenimiento[]>([]);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [descripcionReporte, setDescripcionReporte] = useState("");
  const [reportando, setReportando] = useState(false);
  const { mostrarSnackbar } = useSnackbar();

  const tareasConEstados = useMemo(() =>
    tareas.map(t => ({
      ...t,
      estado: localEstados[t.id] ?? t.estado,
    })),
    [tareas, localEstados]
  );

  const tareasDelTipoActivo = useMemo(() =>
    tareasConEstados.filter(t => t.tipo === tipoActivo),
    [tareasConEstados, tipoActivo]
  );

  const tareasPreClase = useMemo(() =>
    tareas.filter(t => t.tipo === "pre-clase"),
    [tareas]
  );

  const totalTareas = tareasDelTipoActivo.length;
  const completadas = tareasDelTipoActivo.filter(t => t.estado === 'completada').length;
  const pendientes = totalTareas - completadas;
  const todasCompletadas = totalTareas > 0 && completadas === totalTareas;
  const progresoPorc = totalTareas > 0 ? Math.round((completadas / totalTareas) * 100) : 0;

  const todasPreClaseCompletadas = tareasPreClase.length > 0 && tareasPreClase.every(t => t.estado === "completada");

  // ── Lista filtrada (useMemo siempre llamado) ──────────────────────────────
  const tareasFiltradas = useMemo(() => {
    let lista = [...tareasDelTipoActivo];
    if (filtro === "pendientes")  lista = lista.filter((t) => t.estado === "pendiente");
    if (filtro === "completadas") lista = lista.filter((t) => t.estado === "completada");
    if (busqueda.trim()) {
      const q = busqueda.toLowerCase();
      lista = lista.filter((t) => t.descripcion.toLowerCase().includes(q));
    }
    lista.sort((a, b) => (a.id ?? 0) - (b.id ?? 0));
    return lista;
  }, [tareasDelTipoActivo, filtro, busqueda]);

  const cargarSustancias = async (tareasList: Tarea[], pedidoData: PedidoResponse) => {
    const map: Record<number, { nombre: string; cantidad: number; unidad: string }[]> = {};
    for (const t of tareasList) {
      if (!t.recursoId) continue;
      try {
        const vinculos: ReactivoSustancia[] = await apiReactivosSustancias.getByReactivo(t.recursoId);
        if (!vinculos || vinculos.length === 0) continue;
        const pr = pedidoData.pedidoRecursos?.find(r => r.recurso.id === t.recursoId);
        const cantidadPedido = Number(pr?.cantidad ?? 1);
        map[t.id] = vinculos.map(v => ({
          nombre: v.sustancia?.nombre || `Sustancia #${v.sustanciaId}`,
          cantidad: Number((cantidadPedido * v.cantidad).toFixed(3)),
          unidad: v.sustancia?.unidad || "",
        }));
      } catch {
        // ignore errors fetching sustancias
      }
    }
    setSustanciasPorTarea(map);
  };

  // ── Carga de datos desde la API ───────────────────────────────────────────
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const pedidoData = await apiPedidos.getById(Number(id));
        setPedido(pedidoData);

        const tareasData = await apiTareas.getByPedido(Number(id));

        const recursosReactivos = pedidoData.pedidoRecursos.filter(
          (item) =>
            item.recurso.tipo?.nombre?.toLowerCase() === "reactivo" ||
            item.recurso.requierePreparacion
        );

        if (tareasData.length === 0 && recursosReactivos.length > 0) {
          const tareasAuto = recursosReactivos.map((item) => ({
            descripcion: `Preparar ${Number(item.cantidad)} ${item.recurso.unidad ?? "unidades"} de ${item.recurso.nombre}`,
            recursoId: item.recurso.id,
          }));
          const createdTasks = await apiTareas.createBatch({
            pedidoId: Number(id),
            tareas: tareasAuto,
          });
          setTareas(createdTasks);
          await cargarSustancias(createdTasks, pedidoData);
        } else {
          setTareas(tareasData);
          await cargarSustancias(tareasData, pedidoData);
          const preClaseCompletadas = tareasData.filter(t => t.tipo === "pre-clase").every(t => t.estado === "completada");
          const postClaseCompletadas = tareasData.filter(t => t.tipo === "post-clase").every(t => t.estado === "completada");
          setGuardado({ "pre-clase": preClaseCompletadas, "post-clase": postClaseCompletadas });
        }
      } catch (err) {
        setError("Error al cargar los datos");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchData();
  }, [id]);

  useEffect(() => {
    const fetchPersonalMantenimiento = async () => {
      try {
        const list = await apiPersonalMantenimiento.getAll();
        setPersonalMantenimientoList(list);
      } catch (err) {
        console.error("Error al cargar personal de mantenimiento:", err);
      }
    };

    if (esGestor) {
      fetchPersonalMantenimiento();
    }
  }, [esGestor]);

  const guardarCambios = useCallback(async () => {
    const tareasTipo = tareasConEstados.filter(t => t.tipo === tipoActivo);
    const todasCompletadasLocal = tareasTipo.every(t => {
      const estado = localEstados[t.id] ?? t.estado;
      return estado === "completada";
    });
    if (!todasCompletadasLocal) {
      mostrarSnackbar("Debe completar todas las tareas antes de guardar.", "error");
      return;
    }
    try {
      await apiTareas.updateBatchEstado(Number(id), "completada", tipoActivo);
      mostrarSnackbar("Cambios guardados exitosamente.", "success");
      setGuardado(prev => ({ ...prev, [tipoActivo]: true }));
      setLocalEstados({});
      const tareasData = await apiTareas.getByPedido(Number(id));
      setTareas(tareasData);
      if (pedido) await cargarSustancias(tareasData, pedido);
    } catch {
      mostrarSnackbar("Error al guardar los cambios.", "error");
    }
  }, [tareasConEstados, localEstados, id, pedido, mostrarSnackbar, tipoActivo]);

  // ── Manejo de estados de carga (renderizado condicional) ─────────────────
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
        <Typography variant="h5">Error al cargar el pedido</Typography>
        <Link
          component="button"
          onClick={() => navigate(id ? `/pedidos/${id}` : getRoleHome())}
          sx={{ mt: 2 }}
        >
          Volver al detalle
        </Link>
      </Box>
    );
  }

  if (pedido.estado !== "Aceptado") {
    return (
      <Box sx={{ p: 4, textAlign: "center" }}>
        <Typography variant="h5">Acceso denegado</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          Las tareas de preparación solo están disponibles para pedidos aceptado.
        </Typography>
        <Link
          component="button"
          onClick={() => navigate(tareasVolverUrl)}
          sx={{ mt: 2 }}
        >
          Volver
        </Link>
      </Box>
    );
  }

// ── Acciones ──────────────────────────────────────────────────────────────
  const toggleTarea = (tareaId: number) => {
    setLocalEstados(prev => {
      const tarea = tareas.find(t => t.id === tareaId);
      if (!tarea) return prev;
      const estadoActual = prev[tareaId] ?? tarea.estado;
      const nuevoEstado = estadoActual === "completada" ? "pendiente" : "completada";
      return { ...prev, [tareaId]: nuevoEstado };
    });
  };

  const seleccionarTodas = () => {
    const todasCompletadasLocal = tareasDelTipoActivo.every(t => {
      const estado = localEstados[t.id] ?? t.estado;
      return estado === "completada";
    });
    const nuevoEstado = todasCompletadasLocal ? "pendiente" : "completada";
    const nuevosLocales: Record<number, 'pendiente' | 'completada'> = {};
    tareasDelTipoActivo.forEach(t => {
      if ((localEstados[t.id] ?? t.estado) !== nuevoEstado) {
        nuevosLocales[t.id] = nuevoEstado;
      }
    });
    setLocalEstados(prev => ({ ...prev, ...nuevosLocales }));
  };

  const eliminarTarea = async (tareaId: number) => {
    try {
      await apiTareas.delete(tareaId);
      setLocalEstados(prev => {
        const next = { ...prev };
        delete next[tareaId];
        return next;
      });
      mostrarSnackbar("Tarea eliminada exitosamente.", "success");
      const tareasData = await apiTareas.getByPedido(Number(id));
      setTareas(tareasData);
      if (pedido) await cargarSustancias(tareasData, pedido);
    } catch (err) {
      console.error("Error al eliminar tarea:", err);
    }
  };

  const handleReportarProblema = async () => {
    if (!descripcionReporte.trim() || descripcionReporte.trim().length < 5) return;
    setReportando(true);
    try {
      await apiPedidos.reportarProblema(Number(id), descripcionReporte.trim());
      mostrarSnackbar("Problema reportado. El pedido volvió a Pendiente.", "success");
      setReportModalOpen(false);
      setDescripcionReporte("");
      navigate("/mantenimiento/pedidos");
    } catch {
      mostrarSnackbar("Error al reportar el problema.", "error");
    } finally {
      setReportando(false);
    }
  };

  // ── Helpers visuales ──────────────────────────────────────────────────────
  const estadoPedidoInfo =
    estadoPedidoConfig[pedido.estado] ?? { color: "warning" as const, label: pedido.estado };

  const progressColor =
    progresoPorc === 100 ? "success" :
    progresoPorc >= 50   ? "primary" :
    "warning";

  const personalMantenimientoAsignado = (() => {
    if (!pedido) return null;
    if (pedido.personalMantenimiento?.nombre) return pedido.personalMantenimiento;

    const personalId = pedido.personalMantenimientoId;
    if (!personalId) return null;

    return personalMantenimientoList.find((personal) => personal.id === personalId) ?? null;
  })();

  const handleTipoActivoChange = (_: unknown, nuevoTipo: "pre-clase" | "post-clase") => {
    if (!esGestor && nuevoTipo === "post-clase" && !todasPreClaseCompletadas) {
      const mensajeBloqueoPostClase = "Primero deben completarse las tareas de pre-clase.";
      mostrarSnackbar(mensajeBloqueoPostClase, "error");
      return;
    }

    setTipoActivo(nuevoTipo);
  };

  return (
    <Box sx={{ maxWidth: 900, mx: "auto", px: { xs: 2, sm: 3 }, py: 4 }}>

      {/* ── Encabezado ───────────────────────────────────────────────────── */}
      <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5, mb: 3 }}>
        <Tooltip title="Volver al listado">
          <IconButton size="small" sx={{ mt: 0.5, color: 'grey.600' }} onClick={() => navigate(tareasVolverUrl)}>
            <ArrowBackOutlined fontSize="small" />
          </IconButton>
        </Tooltip>

        <Box sx={{ flex: 1 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flexWrap: "wrap" }}>
            <AssignmentTurnedInOutlined sx={{ color: 'primary.main' }} />
            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              {tipoActivo === "pre-clase" ? "Tareas de Pre-Clase" : "Tareas de Post-Clase"}
            </Typography>
            <Chip label={`Pedido #${pedido.id}`} size="small" variant="outlined" sx={{ fontWeight: 600, borderRadius: 1.5, borderColor: 'grey.300' }} />
            <Chip
              label={estadoPedidoInfo.label}
              color={estadoPedidoInfo.color}
              size="small"
              variant="outlined"
              sx={{ fontWeight: 700, borderRadius: 1.5 }}
            />
</Box>
           <Typography variant="body2" color="grey.600" sx={{ mt: 0.5 }}>
            {pedido.actividad}
          </Typography>
        </Box>
      </Box>

      {esGestor && personalMantenimientoAsignado && (
        <Paper
          variant="outlined"
          sx={{
            mt: 2,
            mb: 2,
            p: 1.5,
            borderRadius: 2,
            borderColor: "info.light",
            bgcolor: (theme) => alpha(theme.palette.info.main, 0.08),
          }}
        >
          <Stack direction="row" spacing={1.25} sx={{ flexWrap: "wrap", alignItems: "center" }}>
            <Box
              sx={{
                width: 34,
                height: 34,
                borderRadius: 1.5,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                bgcolor: "info.main",
                color: "info.contrastText",
                flexShrink: 0,
              }}
            >
              <BuildOutlined fontSize="small" />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="caption" color="text.secondary" sx={{ display: "block", lineHeight: 1.2 }}>
                Personal de mantenimiento asignado
              </Typography>
              <Typography variant="subtitle1" sx={{ fontWeight: 800, color: "info.dark", lineHeight: 1.2 }}>
                {personalMantenimientoAsignado.nombre}
              </Typography>
            </Box>
          </Stack>
        </Paper>
      )}

      {esMantenimiento && pedido.estado === "Aceptado" && tipoActivo === "pre-clase" && (
        <Paper
          variant="outlined"
          sx={{
            mt: 2,
            mb: 2,
            p: 1.5,
            borderRadius: 2,
            borderColor: "error.light",
            bgcolor: (theme) => alpha(theme.palette.error.main, 0.06),
          }}
        >
          <Stack direction="row" spacing={1.25} sx={{ flexWrap: "wrap", alignItems: "center", justifyContent: "space-between" }}>
            <Stack direction="row" spacing={1.25} sx={{ flexWrap: "wrap", alignItems: "center" }}>
              <Box
                sx={{
                  width: 34,
                  height: 34,
                  borderRadius: 1.5,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  bgcolor: "error.main",
                  color: "error.contrastText",
                  flexShrink: 0,
                }}
              >
                <WarningAmberOutlined fontSize="small" />
              </Box>
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="caption" color="text.secondary" sx={{ display: "block", lineHeight: 1.2 }}>
                  ¿Ocurrió un problema?
                </Typography>
                <Typography variant="subtitle2" color="error.dark" sx={{ fontWeight: 600, lineHeight: 1.2 }}>
                  Reportá el problema para que el pedido vuelva a evaluación
                </Typography>
              </Box>
            </Stack>
            <Button
              variant="outlined"
              color="error"
              size="small"
              startIcon={<WarningAmberOutlined />}
              onClick={() => setReportModalOpen(true)}
              sx={{ fontWeight: 700, whiteSpace: "nowrap" }}
            >
              Reportar Problema
            </Button>
          </Stack>
        </Paper>
      )}

      <Stack spacing={3}>

        {/* ── Información del pedido (componente reutilizable) ──────────── */}
        <DetallesGenerales pedido={pedido} />

        {!esGestor && (
        /* ── Panel de progreso ─────────────────────────────────────────── */
        <Paper variant="outlined" sx={{ borderRadius: 2, p: 3, borderColor: 'grey.300' }}>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "1fr auto" },
              gap: 2,
              mb: 2,
              alignItems: "start",
            }}
          >
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, color: 'primary.main' }}>
                Progreso {tipoActivo === "pre-clase" ? "de Pre-Clase" : "de Post-Clase"}
              </Typography>
              <Typography variant="body2" color="grey.600">
                {completadas} de {totalTareas} tareas completadas
              </Typography>
            </Box>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={1}
              sx={{ alignItems: { xs: "stretch", sm: "center" } }}
            >
              <Chip
                icon={<CheckCircleOutlined />}
                label={`${completadas} completadas`}
                color="success"
                size="small"
                variant="outlined"
                sx={{ fontWeight: 700, borderRadius: 1.5, borderColor: 'grey.300' }}
              />
              <Chip
                icon={<RadioButtonUnchecked />}
                label={`${pendientes} pendientes`}
                color="warning"
                size="small"
                variant="outlined"
                sx={{ fontWeight: 700, borderRadius: 1.5, borderColor: 'grey.300' }}
              />
              <Button
                variant="outlined"
                size="small"
                startIcon={<SaveOutlined />}
                onClick={guardarCambios}
                disabled={!todasCompletadas || guardado[tipoActivo]}
                sx={{ fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'primary.main', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' } }}
              >
                Guardar cambios
              </Button>
            </Stack>
          </Box>

          <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, width: "100%" }}>
              <LinearProgress
                variant="determinate"
                value={progresoPorc}
                color={progressColor}
                sx={{ width: "100%", height: 10, borderRadius: 5 }}
              />
              <Typography
                variant="body2"
                sx={{ fontWeight: 700, minWidth: 42, color: `${progressColor}.main` }}
              >
                {progresoPorc}%
              </Typography>
            </Box>

          {progresoPorc === 100 && (
            <Fade in>
              <Box
                sx={{
                  mt: 2, px: 2, py: 1.5, borderRadius: 2,
                  bgcolor: (theme) => alpha(theme.palette.success.main, 0.08),
                  border: "1px solid",
                  borderColor: "success.light",
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                }}
              >
                <CheckCircleOutlined color="success" fontSize="small" />
                <Typography variant="body2" color="success.dark" sx={{ fontWeight: 600 }}>
                  ¡Todas las tareas de {tipoActivo === "pre-clase" ? "pre-clase" : "post-clase"} completadas!
                </Typography>
              </Box>
            </Fade>
          )}
        </Paper>
        )}

        {/* ── Lista de tareas ───────────────────────────────────────────── */}
        <Paper variant="outlined" sx={{ borderRadius: 2, overflow: "hidden", borderColor: 'grey.300' }}>
          {esGestor ? (
            <>
              <Box sx={{ px: 3, py: 2, bgcolor: 'white', color: 'primary.main', borderBottom: "1px solid", borderColor: "grey.300", display: "flex", alignItems: "center", gap: 2 }}>
                <BuildOutlined fontSize="small" />
                <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'primary.main' }}>
                  {tipoActivo === "pre-clase" ? "Preparativos Pre-Clase" : "Preparativos Post-Clase"}
                </Typography>
                <Chip
                  label={todasCompletadas ? "Completado" : "Pendiente"}
                  color={todasCompletadas ? "success" : "warning"}
                  size="small"
                  variant="outlined"
                  sx={{ borderRadius: 1.5, fontWeight: 700 }}
                />
                <Chip label={`${totalTareas} tareas`} size="small" variant="outlined" sx={{ fontWeight: 700, borderRadius: 1.5, borderColor: 'grey.300' }} />
              </Box>
              <Tabs
                value={tipoActivo}
                onChange={handleTipoActivoChange}
                variant="scrollable"
                scrollButtons="auto"
                allowScrollButtonsMobile
                sx={{ borderBottom: "1px solid", borderColor: "grey.300", px: 2, '& .MuiTabs-flexContainer': { gap: 0.5 } }}
              >
                <Tab value="pre-clase" label={`Pre-Clase`} sx={{ minWidth: { xs: 108, sm: 120 } }} />
                <Tab
                  value="post-clase"
                  label={`Post-Clase`}
                  aria-disabled={!esGestor && !todasPreClaseCompletadas}
                  sx={{
                    minWidth: { xs: 108, sm: 120 },
                    opacity: !esGestor && !todasPreClaseCompletadas ? 0.55 : 1,
                  }}
                />
              </Tabs>
              {tareasFiltradas.length === 0 ? (
                <Box sx={{ py: 6, textAlign: "center" }}>
                  <AssignmentTurnedInOutlined sx={{ fontSize: 48, color: 'grey.300', mb: 1 }} />
                  <Typography variant="body1" color="grey.500">
                    No hay tareas para mostrar
                  </Typography>
                </Box>
              ) : (
                <Stack divider={<Divider sx={{ ml: 7 }} />}>
                  {tareasFiltradas.map((tarea, index) => {
                    const sustancias = sustanciasPorTarea[tarea.id];
                    return (
                      <Box key={tarea.id}>
                        <Box sx={{ px: 2, py: 1.5, display: "flex", alignItems: "center", gap: 1.5 }}>
                          <Typography variant="caption" sx={{ minWidth: 24, textAlign: "right", color: "grey.400", userSelect: "none" }}>
                            {index + 1}
                          </Typography>
                          <Typography variant="body2" sx={{ flex: 1 }}>
                            {tarea.descripcion.replace(/\b(\d+\.\d+)\b/g, (_, num) => Number(num).toString())}
                          </Typography>
                        </Box>
                        {sustancias && sustancias.length > 0 && tarea.estado !== "completada" && (
                          <Box sx={{ ml: 7, mr: 2, mb: 1 }}>
                            <Box sx={{ px: 2, py: 1, borderRadius: 1, bgcolor: (theme) => alpha(theme.palette.info.main, 0.04), borderLeft: "3px solid", borderColor: "info.light" }}>
                              <Typography variant="caption" color="grey.600" sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 0.5 }}>
                                <ScienceOutlined sx={{ fontSize: 14 }} />
                                Requiere:
                              </Typography>
                              <List dense disablePadding>
                                {sustancias.map((s, i) => (
                                  <ListItem key={i} sx={{ py: 0, px: 0 }}>
                                    <ListItemText
                                      primary={`${s.nombre}: ${formatearCantidad(s.cantidad)} ${s.unidad}`}
                                      slotProps={{ primary: { variant: "caption", sx: { color: "grey.600", fontStyle: "italic" } } }}
                                    />
                                  </ListItem>
                                ))}
                              </List>
                            </Box>
                          </Box>
                        )}
                      </Box>
                    );
                  })}
                </Stack>
              )}
            </>
          ) : (
            <>
              <Box sx={{ px: 3, py: 2, bgcolor: 'white', color: 'primary.main', borderBottom: "1px solid", borderColor: "grey.300", display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap" }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, flex: 1 }}>
                  <FilterListOutlined fontSize="small" sx={{ color: 'primary.main' }} />
                  <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'primary.main' }}>
                    {tipoActivo === "pre-clase" ? "Checklist Pre-Clase" : "Checklist Post-Clase"}
                  </Typography>
                  <Chip label={`${totalTareas} tareas`} size="small" variant="outlined" sx={{ fontWeight: 700, borderRadius: 1.5, borderColor: 'grey.300' }} />
                </Box>
                <TextField
                  size="small"
                  placeholder="Buscar tarea..."
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchOutlined fontSize="small" />
                        </InputAdornment>
                      ),
                    },
                  }}
                  sx={{ width: { xs: "100%", sm: 220 }, '& .MuiOutlinedInput-root fieldset': { borderColor: 'grey.300' }, '& .MuiOutlinedInput-root:hover fieldset': { borderColor: 'grey.400' } }}
                />
              </Box>
              <Tabs
                value={tipoActivo}
                onChange={handleTipoActivoChange}
                variant="scrollable"
                scrollButtons="auto"
                allowScrollButtonsMobile
                sx={{ borderBottom: "1px solid", borderColor: "grey.300", px: 2, '& .MuiTabs-flexContainer': { gap: 0.5 } }}
              >
                <Tab value="pre-clase" label={`Pre-Clase`} sx={{ minWidth: { xs: 108, sm: 120 } }} />
                <Tab
                  value="post-clase"
                  label={`Post-Clase`}
                  aria-disabled={!todasPreClaseCompletadas}
                  sx={{
                    minWidth: { xs: 108, sm: 120 },
                    opacity: !todasPreClaseCompletadas ? 0.55 : 1,
                  }}
                />
              </Tabs>
              <Tabs
                value={filtro}
                onChange={(_, v: FiltroTarea) => setFiltro(v)}
                variant="scrollable"
                scrollButtons="auto"
                allowScrollButtonsMobile
                sx={{ borderBottom: "1px solid", borderColor: "grey.300", px: 2, '& .MuiTabs-flexContainer': { gap: 0.5 } }}
              >
                <Tab value="todas"       label={`Todas (${totalTareas})`}       sx={{ minWidth: { xs: 112, sm: 130 } }} />
                <Tab value="pendientes"  label={`Pendientes (${pendientes})`}   sx={{ minWidth: { xs: 112, sm: 130 } }} />
                <Tab value="completadas" label={`Completadas (${completadas})`} sx={{ minWidth: { xs: 112, sm: 130 } }} />
              </Tabs>
              {tareasFiltradas.length === 0 ? (
                <Box sx={{ py: 6, textAlign: "center" }}>
                  <AssignmentTurnedInOutlined sx={{ fontSize: 48, color: 'grey.300', mb: 1 }} />
                  <Typography variant="body1" color="grey.500">
                    No hay tareas para mostrar
                  </Typography>
                </Box>
              ) : (
                <Stack divider={<Divider sx={{ ml: "56px" }} />}>
                  {tareasFiltradas.map((tarea, index) => (
                    <TareaItem
                      key={tarea.id}
                      tarea={tarea}
                      numero={index + 1}
                      onToggle={toggleTarea}
                      onEliminar={eliminarTarea}
                      sustancias={sustanciasPorTarea[tarea.id]}
                      deshabilitado={guardado[tipoActivo]}
                    />
                  ))}
                  {!guardado[tipoActivo] && (
                  <Box
                    sx={{
                      px: 2, py: 1.5,
                      display: "flex",
                      alignItems: "center",
                      gap: 1.5,
                      transition: "background-color 0.15s",
                      "&:hover": { bgcolor: "action.hover" },
                      cursor: "pointer",
                    }}
                    onClick={seleccionarTodas}
                  >
                    <Box sx={{ minWidth: 24 }} />
                    <Checkbox
                      checked={todasCompletadas}
                      icon={<RadioButtonUnchecked />}
                      checkedIcon={<CheckCircleOutlined />}
                      color="primary"
                      sx={{ p: 0.5 }}
                    />
                    <BuildOutlined fontSize="small" sx={{ color: 'primary.main', flexShrink: 0 }} />
                    <Typography
                      variant="body2"
                      sx={{ flex: 1, fontWeight: 600, color: 'primary.main' }}
                    >
                      {todasCompletadas ? "Deseleccionar todas" : "Completar todas"}
                    </Typography>
                  </Box>
                  )}
                </Stack>
              )}
            </>
          )}
        </Paper>
      </Stack>

      <Dialog open={reportModalOpen} onClose={() => !reportando && setReportModalOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <WarningAmberOutlined color="error" />
            Reportar Problema
          </Box>
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Describí el problema que impidió realizar la clase. El pedido volverá a estado Pendiente para su re-evaluación.
          </Typography>
          <TextField
            autoFocus
            fullWidth
            multiline
            minRows={3}
            maxRows={6}
            placeholder="Ej: El microscopio principal no funcionaba, no se pudo realizar la práctica..."
            value={descripcionReporte}
            onChange={(e) => setDescripcionReporte(e.target.value)}
            disabled={reportando}
            slotProps={{
              htmlInput: { maxLength: 500 },
            }}
            helperText={`${descripcionReporte.length}/500 — Mínimo 5 caracteres`}
            error={descripcionReporte.length > 0 && descripcionReporte.length < 5}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => { setReportModalOpen(false); setDescripcionReporte(""); }} disabled={reportando}>
            Cancelar
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleReportarProblema}
            disabled={descripcionReporte.trim().length < 5 || reportando}
            startIcon={reportando ? <CircularProgress size={16} color="inherit" /> : <WarningAmberOutlined />}
          >
            {reportando ? "Reportando..." : "Reportar"}
          </Button>
        </DialogActions>
      </Dialog>

    </Box>
  );
}