import {
  Box,
  Button,
  Chip,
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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tabs,
  Tab,
  Fade,
  alpha,
} from "@mui/material";
import {
  ArrowBack,
  CheckCircle,
  CheckCircleOutlined,
  RadioButtonUnchecked,
  Add,
  AssignmentTurnedIn,
  FilterList,
  ScienceOutlined,
  Search,
  SaveOutlined,
} from "@mui/icons-material";
import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { useNavigate, useParams } from "react-router";
import { CircularProgress } from "@mui/material";
import { getCurrentUser, getRoleHome } from "../utils/auth";
import { useSnackbar } from "../hooks/useSnackbar";
import { DetallesGenerales } from "../components/DetallesGenerales";
import { TareaItem } from "../components/TareaItem";
import { formatearCantidad } from "../utils/formatearCantidad";
import { apiPedidos, apiTareas, apiReactivosSustancias, type PedidoResponse } from "../services/api";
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
  const [dialogOpen, setDialogOpen] = useState(false);
  const [nuevaDesc, setNuevaDesc] = useState("");
  const [guardado, setGuardado] = useState(false);
  const { mostrarSnackbar } = useSnackbar();

  const tareasConEstados = useMemo(() =>
    tareas.map(t => ({
      ...t,
      estado: localEstados[t.id] ?? t.estado,
    })),
    [tareas, localEstados]
  );

  const totalTareas = tareasConEstados.length;
  const completadas = tareasConEstados.filter(t => t.estado === 'completada').length;
  const pendientes = totalTareas - completadas;
  const todasCompletadas = totalTareas > 0 && completadas === totalTareas;
  const progresoPorc = totalTareas > 0 ? Math.round((completadas / totalTareas) * 100) : 0;

  const lastActiveRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (dialogOpen) lastActiveRef.current = document.activeElement as HTMLElement | null;
  }, [dialogOpen]);

  // ── Lista filtrada (useMemo siempre llamado) ──────────────────────────────
  const tareasFiltradas = useMemo(() => {
    let lista = [...tareasConEstados];
    if (filtro === "pendientes")  lista = lista.filter((t) => t.estado === "pendiente");
    if (filtro === "completadas") lista = lista.filter((t) => t.estado === "completada");
    if (busqueda.trim()) {
      const q = busqueda.toLowerCase();
      lista = lista.filter((t) => t.descripcion.toLowerCase().includes(q));
    }
    lista.sort((a, b) => (a.id ?? 0) - (b.id ?? 0));
    return lista;
  }, [tareasConEstados, filtro, busqueda]);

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
          if (tareasData.length > 0 && tareasData.every(t => t.estado === "completada")) {
            setGuardado(true);
          }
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

  const guardarCambios = useCallback(async () => {
    const todasCompletadas = tareas.every(t => {
      const estado = localEstados[t.id] ?? t.estado;
      return estado === "completada";
    });
    if (!todasCompletadas) {
      mostrarSnackbar("Debe completar todas las tareas antes de guardar.", "error");
      return;
    }
    try {
      await apiTareas.updateBatchEstado(Number(id), "completada");
      mostrarSnackbar("Cambios guardados exitosamente.", "success");
      setGuardado(true);
      setLocalEstados({});
      const tareasData = await apiTareas.getByPedido(Number(id));
      setTareas(tareasData);
      if (pedido) await cargarSustancias(tareasData, pedido);
    } catch {
      mostrarSnackbar("Error al guardar los cambios.", "error");
    }
  }, [tareas, localEstados, id, pedido, mostrarSnackbar]);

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

  const agregarTarea = async () => {
    if (!nuevaDesc.trim()) return;
    try {
      await apiTareas.create({ pedidoId: Number(id), descripcion: nuevaDesc.trim() });
      mostrarSnackbar("Tarea creada exitosamente.", "success");
      const tareasData = await apiTareas.getByPedido(Number(id!));
      setTareas(tareasData);
      setNuevaDesc("");
      setDialogOpen(false);
    } catch (err) {
      mostrarSnackbar(err instanceof Error ? err.message : "Error al crear la tarea.", "error");
      console.error("Error al crear tarea:", err);
    }
  };



  // ── Helpers visuales ──────────────────────────────────────────────────────
  const estadoPedidoInfo =
    estadoPedidoConfig[pedido.estado] ?? { color: "warning" as const, label: pedido.estado };

  const hayCambiosLocales = Object.keys(localEstados).length > 0;

  const progressColor =
    progresoPorc === 100 ? "success" :
    progresoPorc >= 50   ? "primary" :
    "warning";

  return (
    <Box sx={{ maxWidth: 900, mx: "auto", px: { xs: 2, sm: 3 }, py: 4 }}>

      {/* ── Encabezado ───────────────────────────────────────────────────── */}
      <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5, mb: 3 }}>
        <Tooltip title="Volver al listado">
          <IconButton size="small" sx={{ mt: 0.5 }} onClick={() => navigate(tareasVolverUrl)}>
            <ArrowBack fontSize="small" />
          </IconButton>
        </Tooltip>

        <Box sx={{ flex: 1 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flexWrap: "wrap" }}>
            <AssignmentTurnedIn color="action" />
            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              Tareas de Preparación
            </Typography>
            <Chip label={`Pedido #${pedido.id}`} size="small" variant="outlined" sx={{ fontWeight: 600 }} />
            <Chip
              label={estadoPedidoInfo.label}
              color={estadoPedidoInfo.color}
              size="small"
              sx={{ fontWeight: 600 }}
            />
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {pedido.actividad}
          </Typography>
        </Box>

        {!esGestor && (
          <Button
            variant="contained"
            size="small"
            startIcon={<Add />}
            onClick={() => setDialogOpen(true)}
            disabled={guardado}
            sx={{ flexShrink: 0, mt: 0.5 }}
          >
            Nueva tarea
          </Button>
        )}
      </Box>

      <Stack spacing={3}>

        {/* ── Información del pedido (componente reutilizable) ──────────── */}
        <DetallesGenerales pedido={pedido} />

        {!esGestor && (
        /* ── Panel de progreso ─────────────────────────────────────────── */
        <Paper variant="outlined" sx={{ borderRadius: 2, p: 3 }}>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              mb: 2,
              flexWrap: "wrap",
              gap: 1,
            }}
          >
            <Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                Progreso de preparación
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {completadas} de {totalTareas} tareas completadas
              </Typography>
            </Box>
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", alignItems: "center" }}>
              <Chip
                icon={<CheckCircleOutlined />}
                label={`${completadas} completadas`}
                color="success"
                size="small"
                variant="outlined"
              />
              <Chip
                icon={<RadioButtonUnchecked />}
                label={`${pendientes} pendientes`}
                color="warning"
                size="small"
                variant="outlined"
              />
              <Button
                variant="contained"
                color="primary"
                size="small"
                startIcon={<SaveOutlined />}
                onClick={guardarCambios}
                disabled={!hayCambiosLocales || guardado}
                sx={{ ml: 1 }}
              >
                Guardar cambios
              </Button>
            </Box>
          </Box>

          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <LinearProgress
              variant="determinate"
              value={progresoPorc}
              color={progressColor}
              sx={{ flex: 1, height: 10, borderRadius: 5 }}
            />
            <Typography
              variant="body2"
              sx={{ fontWeight: 700, minWidth: 42, textAlign: "right", color: `${progressColor}.main` }}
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
                <CheckCircle color="success" fontSize="small" />
                <Typography variant="body2" color="success.dark" sx={{ fontWeight: 600 }}>
                  ¡Todas las tareas completadas! El pedido está listo para su ejecución.
                </Typography>
              </Box>
            </Fade>
          )}
        </Paper>
        )}

        {/* ── Lista de tareas ───────────────────────────────────────────── */}
        <Paper variant="outlined" sx={{ borderRadius: 2, overflow: "hidden" }}>
          {esGestor ? (
            <>
              <Box sx={{ px: 3, py: 2, borderBottom: "1px solid", borderColor: "divider", display: "flex", alignItems: "center", gap: 2 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                  Preparativos
                </Typography>
                <Chip
                  label={todasCompletadas ? "Completado" : "Pendiente"}
                  color={todasCompletadas ? "success" : "warning"}
                  size="small"
                />
                <Chip label={`${totalTareas} tareas`} size="small" variant="outlined" />
              </Box>
              {tareasFiltradas.length === 0 ? (
                <Box sx={{ py: 6, textAlign: "center" }}>
                  <AssignmentTurnedIn sx={{ fontSize: 48, color: "text.disabled", mb: 1 }} />
                  <Typography variant="body1" color="text.secondary">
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
                          <Typography variant="caption" sx={{ minWidth: 24, textAlign: "right", color: "text.disabled", userSelect: "none" }}>
                            {index + 1}
                          </Typography>
                          <Typography variant="body2" sx={{ flex: 1 }}>
                            {tarea.descripcion.replace(/\b(\d+\.\d+)\b/g, (_, num) => Number(num).toString())}
                          </Typography>
                        </Box>
                        {sustancias && sustancias.length > 0 && tarea.estado !== "completada" && (
                          <Box sx={{ ml: 7, mr: 2, mb: 1 }}>
                            <Box sx={{ px: 2, py: 1, borderRadius: 1, bgcolor: (theme) => alpha(theme.palette.info.main, 0.04), borderLeft: "3px solid", borderColor: "info.light" }}>
                              <Typography variant="caption" color="text.secondary" sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 0.5 }}>
                                <ScienceOutlined sx={{ fontSize: 14 }} />
                                Requiere:
                              </Typography>
                              <List dense disablePadding>
                                {sustancias.map((s, i) => (
                                  <ListItem key={i} sx={{ py: 0, px: 0 }}>
                                    <ListItemText
                                      primary={`${s.nombre}: ${formatearCantidad(s.cantidad)} ${s.unidad}`}
                                      slotProps={{ primary: { variant: "caption", sx: { color: "text.secondary", fontStyle: "italic" } } }}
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
              <Box sx={{ px: 3, py: 2, borderBottom: "1px solid", borderColor: "divider", display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap" }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, flex: 1 }}>
                  <FilterList fontSize="small" color="action" />
                  <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                    Checklist
                  </Typography>
                  <Chip label={`${totalTareas} tareas`} size="small" variant="outlined" />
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
                          <Search fontSize="small" />
                        </InputAdornment>
                      ),
                    },
                  }}
                  sx={{ width: { xs: "100%", sm: 220 } }}
                />
              </Box>
              <Tabs
                value={filtro}
                onChange={(_, v: FiltroTarea) => setFiltro(v)}
                sx={{ borderBottom: "1px solid", borderColor: "divider", px: 2 }}
              >
                <Tab value="todas"       label={`Todas (${totalTareas})`}       />
                <Tab value="pendientes"  label={`Pendientes (${pendientes})`}   />
                <Tab value="completadas" label={`Completadas (${completadas})`} />
              </Tabs>
              {tareasFiltradas.length === 0 ? (
                <Box sx={{ py: 6, textAlign: "center" }}>
                  <AssignmentTurnedIn sx={{ fontSize: 48, color: "text.disabled", mb: 1 }} />
                  <Typography variant="body1" color="text.secondary">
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
                      deshabilitado={guardado}
                    />
                  ))}
                </Stack>
              )}
            </>
          )}
        </Paper>
      </Stack>

      {/* ── Dialog: Nueva tarea ──────────────────────────────────────────── */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        fullWidth
        maxWidth="sm"
        slotProps={{
          paper: { sx: { borderRadius: 3 } },
          transition: { onExited: () => { const lastActive = lastActiveRef.current; if (lastActive && document.contains(lastActive)) lastActive.focus(); } }
        }}
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Add color="primary" />
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              Nueva tarea de preparación
            </Typography>
          </Box>
        </DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <Box sx={{ pt: 1 }}>
            <TextField
            label="Descripción"
            multiline
            rows={3}
            fullWidth
            autoFocus
            value={nuevaDesc}
            onChange={(e) => setNuevaDesc(e.target.value)}
            placeholder="Ej: Preparar solución de NaOH 0.1M (100 mL)"
            slotProps={{ htmlInput: { maxLength: 300 } }}
            helperText={`${nuevaDesc.length}/300 caracteres`}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={() => setDialogOpen(false)} color="inherit">
            Cancelar
          </Button>
          <Button
            variant="contained"
            onClick={agregarTarea}
            disabled={!nuevaDesc.trim()}
            startIcon={<Add />}
          >
            Agregar tarea
          </Button>
        </DialogActions>
      </Dialog>


    </Box>
  );
}