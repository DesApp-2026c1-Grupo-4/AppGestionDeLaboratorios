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
  LinearProgress,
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
  SaveOutlined,
  WarningAmberOutlined,
  PrecisionManufacturingOutlined,
} from "@mui/icons-material";
import { useState, useMemo, useEffect, useCallback } from "react";
import { useNavigate, useParams } from "react-router";
import { CircularProgress } from "@mui/material";
import { getCurrentUser } from "../utils/auth";
import { useSnackbar } from "../hooks/useSnackbar";
import { DetallesGenerales } from "../components/DetallesGenerales";
import { TareaItem } from "../components/TareaItem";
import { formatearCantidad } from "../utils/formatearCantidad";
import { ErrorDisplay } from "../components/ErrorDisplay";
import { apiPedidos, apiPersonalMantenimiento, apiTareas, apiReactivosSustancias, apiReservas, type PedidoResponse, type PersonalMantenimiento, type ReservaPorPedido } from "../services/api";
import { type Tarea, type ReactivoSustancia } from "../types";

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
  const role = currentUser?.role;
  const personalMantenimientoId = currentUser?.personalMantenimientoId;
  const esGestor = role === "Gestor";
  const esMantenimiento = role === "Mantenimiento";
  const tareasVolverUrl = role === "Docente"
    ? "/docente/mis-pedidos"
    : role === "Mantenimiento"
    ? "/mantenimiento/pedidos"
    : "/pedidos";

  const [loading, setLoading] = useState(true);
  const [pedido, setPedido] = useState<PedidoResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tareas, setTareas] = useState<Tarea[]>([]);
  const [localEstados, setLocalEstados] = useState<Record<number, 'pendiente' | 'completada'>>({});
  const [sustanciasPorTarea, setSustanciasPorTarea] = useState<Record<number, { nombre: string; cantidad: number; unidad: string }[]>>({});
  const [equiposPorTarea, setEquiposPorTarea] = useState<Record<number, { equipoId: number; nombre: string }[]>>({});

  const [guardado, setGuardado] = useState<Record<string, boolean>>({});
  const [tareaExpandida, setTareaExpandida] = useState<Record<number, boolean>>({});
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
  const todasCompletadas = totalTareas > 0 && completadas === totalTareas;
  const progresoPorc = totalTareas > 0 ? Math.round((completadas / totalTareas) * 100) : 0;

  const todasPreClaseCompletadas = tareasPreClase.length > 0 && tareasPreClase.every(t => t.estado === "completada");

  // ── Lista ordenada ──────────────────────────────────────────────
  const tareasFiltradas = useMemo(() =>
    [...tareasDelTipoActivo].sort((a, b) => (a.id ?? 0) - (b.id ?? 0)),
    [tareasDelTipoActivo]
  );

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

  const cargarEquipos = async (tareasList: Tarea[], reservas: ReservaPorPedido | null) => {
    if (!reservas?.equipos || reservas.equipos.length === 0) return;
    const map: Record<number, { equipoId: number; nombre: string }[]> = {};
    for (const t of tareasList) {
      if (!t.recursoId || !t.laboratorioId) continue;
      const matches = reservas.equipos.filter((r: { equipo: { recurso: { id: number }; laboratorio: { id: number } } }) =>
        r.equipo.recurso.id === t.recursoId && r.equipo.laboratorio.id === t.laboratorioId
      );
      if (matches.length === 0) continue;
      map[t.id] = matches.map((r: { equipoId: number; equipo: { recurso: { nombre: string } } }) => ({
        equipoId: r.equipoId,
        nombre: r.equipo.recurso.nombre,
      }));
    }
    setEquiposPorTarea(map);
  };

  // ── Carga de datos desde la API ───────────────────────────────────────────
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const pedidoData = await apiPedidos.getById(Number(id));

        if (role === "Mantenimiento" && personalMantenimientoId && pedidoData.personalMantenimientoId !== personalMantenimientoId) {
          setError("No tienes permiso para ver las tareas de este pedido.");
          setLoading(false);
          return;
        }

        // Mantenimiento solo puede acceder a pedidos de la fecha actual
        const hoy = new Date();
        const hoyStr = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, "0")}-${String(hoy.getDate()).padStart(2, "0")}`;
        if (role === "Mantenimiento" && pedidoData.fecha !== hoyStr) {
          setError("Solo puedes acceder a las tareas de pedidos de la fecha actual.");
          setLoading(false);
          return;
        }

        setPedido(pedidoData);

        const tareasData = await apiTareas.getByPedido(Number(id));

        const [reservasData] = await Promise.all([
          apiReservas.getByPedido(Number(id)),
        ]);
        await cargarEquipos(tareasData, reservasData);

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
  }, [id, role, personalMantenimientoId]);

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
    const isDateRestriction = error?.includes("fecha actual");
    const isUnauthorized = error?.includes("permiso");
    return (
      <ErrorDisplay
        type={isDateRestriction ? "date-restriction" : isUnauthorized ? "forbidden" : "not-found"}
        message={error || "Error al cargar el pedido"}
        onGoBack={() => navigate(tareasVolverUrl)}
        showRetry={false}
      />
    );
  }

  if (pedido.estado !== "Aceptado") {
    return (
      <ErrorDisplay
        type="forbidden"
        title="Acceso denegado"
        message="Las tareas de preparación solo están disponibles para pedidos aceptados."
        onGoBack={() => navigate(tareasVolverUrl)}
        showRetry={false}
      />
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
      mostrarSnackbar("Problema reportado.", "success");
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

  const handleTipoActivoChange = async (_: unknown, nuevoTipo: "pre-clase" | "post-clase") => {
    if (!esGestor && nuevoTipo === "post-clase" && !todasPreClaseCompletadas) {
      mostrarSnackbar("Primero deben completarse las tareas de pre-clase.", "error");
      return;
    }

    if (!esGestor && nuevoTipo === "post-clase") {
      try {
        const reservasData = await apiReservas.getByPedido(Number(id));
        if (reservasData?.equipos) {
          const enMantenimiento = reservasData.equipos
            .filter((r) => r.equipo.estado === "mantenimiento")
            .map((r) => ({ id: r.equipo.id, nombre: r.equipo.recurso.nombre }));
          if (enMantenimiento.length > 0) {
            const texto = enMantenimiento
              .map((e) => `${e.nombre}(#${e.id})`)
              .join(", ");
            mostrarSnackbar(`Hay equipo(s) que necesitan mantenimiento: ${texto}`, "warning");
          }
        }
      } catch {
        // si falla la consulta, se ignora
      }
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
              {esMantenimiento && pedido.estado === "Aceptado" && tipoActivo === "pre-clase" && (
                <Button
                  variant="outlined"
                  color="error"
                  size="small"
                  startIcon={<WarningAmberOutlined />}
                  onClick={() => setReportModalOpen(true)}
                  disabled={guardado[tipoActivo]}
                  sx={{ fontWeight: 700, whiteSpace: "nowrap" }}
                >
                  Reportar Problema
                </Button>
              )}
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
                    const equipos = equiposPorTarea[tarea.id];
                    const tieneSustancias = sustancias && sustancias.length > 0 && tarea.estado !== "completada";
                    const tieneEquipos = equipos && equipos.length > 0 && tarea.estado !== "completada" && !!tarea.laboratorioId;
                    const puedeExpandir = tieneSustancias || tieneEquipos;
                    const expandida = !!tareaExpandida[tarea.id];
                    return (
                      <Box key={tarea.id}>
                        <Box
                          onClick={() => {
                            if (puedeExpandir) {
                              setTareaExpandida(prev => ({ ...prev, [tarea.id]: !prev[tarea.id] }));
                            }
                          }}
                          sx={{
                            px: 2, py: 1.5, display: "flex", alignItems: "center", gap: 1.5,
                            cursor: puedeExpandir ? "pointer" : "default",
                            transition: "background-color 0.15s",
                            "&:hover": puedeExpandir ? { bgcolor: "action.hover" } : {},
                          }}
                        >
                          <Typography variant="caption" sx={{ minWidth: 24, textAlign: "right", color: "grey.400", userSelect: "none" }}>
                            {index + 1}
                          </Typography>
                          <Typography variant="body2" sx={{ flex: 1 }}>
                            {tarea.descripcion.replace(/\b(\d+\.\d+)\b/g, (_, num) => Number(num).toString())}
                          </Typography>
                          {puedeExpandir && (
                            <Tooltip title={expandida ? "Ocultar detalles" : "Ver detalles"}>
                              <Box sx={{ display: "flex", alignItems: "center", gap: 0.25 }}>
                                {tieneSustancias && (
                                  <ScienceOutlined sx={{ fontSize: 16, color: expandida ? "primary.main" : "grey.400", flexShrink: 0 }} />
                                )}
                                {tieneEquipos && (
                                  <PrecisionManufacturingOutlined sx={{ fontSize: 16, color: expandida ? "primary.main" : "grey.400", flexShrink: 0 }} />
                                )}
                                <Box sx={{ width: 10, height: 10, borderLeft: "4px solid transparent", borderRight: "4px solid transparent", borderTop: `4px solid ${expandida ? "primary.main" : "grey.400"}`, transition: "transform 0.2s", transform: expandida ? "rotate(180deg)" : "none", ml: 0.25 }} />
                              </Box>
                            </Tooltip>
                          )}
                        </Box>
                        {expandida && (tieneSustancias || tieneEquipos) && (
                          <Box sx={{ ml: 7, mr: 2, mb: 1.5, p: 1.5, borderRadius: 1.5, bgcolor: (theme) => alpha(theme.palette.grey[50], 0.7), border: "1px solid", borderColor: "grey.200" }}>
                            {tieneSustancias && (
                              <>
                                <Typography variant="caption" sx={{ fontWeight: 600, color: "text.secondary", display: "flex", alignItems: "center", gap: 0.5, mb: 0.75 }}>
                                  <ScienceOutlined sx={{ fontSize: 14 }} />
                                  Sustancias requeridas
                                </Typography>
                                {sustancias.map((s, i) => (
                                  <Typography key={i} variant="caption" sx={{ display: "block", color: "text.secondary", pl: 2.5, lineHeight: 1.6 }}>
                                    {s.nombre}: <strong>{formatearCantidad(s.cantidad)} {s.unidad}</strong>
                                  </Typography>
                                ))}
                              </>
                            )}
                            {tieneEquipos && (
                              <>
                                {tieneSustancias && <Box sx={{ height: 8 }} />}
                                <Typography variant="caption" sx={{ fontWeight: 600, color: "text.secondary", display: "flex", alignItems: "center", gap: 0.5, mb: 0.75 }}>
                                  <PrecisionManufacturingOutlined sx={{ fontSize: 14 }} />
                                  IDs de equipos
                                </Typography>
                                {equipos.map((eq, i) => (
                                  <Typography key={i} variant="caption" sx={{ display: "block", color: "text.secondary", pl: 2.5, lineHeight: 1.6 }}>
                                    #{eq.equipoId}
                                  </Typography>
                                ))}
                              </>
                            )}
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
                      equipos={equiposPorTarea[tarea.id]}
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