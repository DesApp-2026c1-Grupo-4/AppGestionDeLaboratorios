import {
  Box,
  Breadcrumbs,
  Button,
  Chip,
  Divider,
  IconButton,
  InputAdornment,
  LinearProgress,
  Link,
  Paper,
  Stack,
  TextField,
  Tooltip,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Checkbox,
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
  Search,
  DeleteOutlined,
} from "@mui/icons-material";
import { useState, useMemo, useEffect } from "react";
import { useNavigate, useParams } from "react-router";
import { CircularProgress } from "@mui/material";
import { DetallesGenerales } from "../components/DetallesGenerales";
import { apiPedidos, type PedidoResponse } from "../services/api";
import { type Tarea, type FiltroTarea } from "../types";
import { mockTareas } from "../mocks/tareas";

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

  const [loading, setLoading] = useState(true);
  const [pedido, setPedido] = useState<PedidoResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tareas, setTareas]         = useState<Tarea[]>([]);
  const [filtro, setFiltro]         = useState<FiltroTarea>("todas");
  const [busqueda, setBusqueda]     = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [nuevaDesc, setNuevaDesc]   = useState("");
  const [nextId, setNextId]         = useState(1);

  // ── Lista filtrada (useMemo siempre llamado) ──────────────────────────────
  const tareasFiltradas = useMemo(() => {
    let lista = [...tareas];
    if (filtro === "pendientes")  lista = lista.filter((t) => t.estado === "pendiente");
    if (filtro === "completadas") lista = lista.filter((t) => t.estado === "completada");
    if (busqueda.trim()) {
      const q = busqueda.toLowerCase();
      lista = lista.filter((t) => t.descripcion.toLowerCase().includes(q));
    }
    return lista;
  }, [tareas, filtro, busqueda]);

  // ── Carga de datos desde la API ───────────────────────────────────────────
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const pedidoData = await apiPedidos.getById(Number(id));
        setPedido(pedidoData);

        // TODO: Cuando exista el endpoint, reemplazar con:
        // const tareasData = await apiTareas.getByPedidoId(Number(id));
        // setTareas(tareasData);

        // Por ahora usamos las tareas iniciales mock para demo
        const tareasFiltradas = mockTareas.filter(t => t.pedidoId === Number(id) || t.pedidoId === 42);
        setTareas(tareasFiltradas);
        const maxId = tareasFiltradas.reduce((max, t) => Math.max(max, t.id), 0);
        setNextId(maxId + 1);
      } catch (err) {
        setError("Error al cargar los datos");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchData();
  }, [id]);

  // ── Estadísticas ─────────────────────────────────────────────────────────
  const totalTareas = tareas.length;
  const completadas = tareas.filter((t) => t.estado === "completada").length;
  const pendientes  = totalTareas - completadas;
  const progreso    = totalTareas > 0 ? Math.round((completadas / totalTareas) * 100) : 0;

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
          onClick={() => navigate("/pedidos")}
          sx={{ mt: 2 }}
        >
          Volver a la lista
        </Link>
      </Box>
    );
  }

  // ── Acciones ──────────────────────────────────────────────────────────────
  const toggleTarea = (id: number) => {
    // En producción: PATCH /tareas/:id  { estado: nuevoEstado }
    setTareas((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, estado: t.estado === "completada" ? "pendiente" : "completada" }
          : t
      )
    );
  };

  const eliminarTarea = (id: number) => {
    setTareas((prev) => prev.filter((t) => t.id !== id));
  };

  const agregarTarea = () => {
    if (!nuevaDesc.trim()) return;
    const nueva: Tarea = {
      id:          nextId,
      pedidoId:    pedido.id,
      descripcion: nuevaDesc.trim(),
      estado:      "pendiente",
    };
    setTareas((prev) => [...prev, nueva]);
    setNextId((n) => n + 1);
    setNuevaDesc("");
    setDialogOpen(false);
  };

  // ── Helpers visuales ──────────────────────────────────────────────────────
  const estadoPedidoInfo =
    estadoPedidoConfig[pedido.estado] ?? { color: "warning" as const, label: pedido.estado };

  const progressColor =
    progreso === 100 ? "success" :
    progreso >= 50   ? "primary" :
    "warning";

  return (
    <Box sx={{ maxWidth: 900, mx: "auto", px: { xs: 2, sm: 3 }, py: 4 }}>

      {/* ── Breadcrumbs ──────────────────────────────────────────────────── */}
      <Breadcrumbs sx={{ mb: 2 }}>
        <Link underline="hover" color="inherit" component="button" sx={{ cursor: "pointer" }} onClick={() => navigate("/")}>
          Inicio
        </Link>
        <Link underline="hover" color="inherit" component="button" sx={{ cursor: "pointer" }} onClick={() => navigate("/pedidos")}>
          Pedidos
        </Link>
        <Link underline="hover" color="inherit" component="button" sx={{ cursor: "pointer" }} onClick={() => navigate(`/pedidos/${pedido.id}`)}>
          Pedido #{pedido.id}
        </Link>
        <Typography color="text.primary">Tareas</Typography>
      </Breadcrumbs>

      {/* ── Encabezado ───────────────────────────────────────────────────── */}
      <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5, mb: 3 }}>
        <Tooltip title="Volver al detalle">
          <IconButton size="small" sx={{ mt: 0.5 }} onClick={() => navigate(`/pedidos/${pedido.id}`)}>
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

        <Button
          variant="contained"
          size="small"
          startIcon={<Add />}
          onClick={() => setDialogOpen(true)}
          sx={{ flexShrink: 0, mt: 0.5 }}
        >
          Nueva tarea
        </Button>
      </Box>

      <Stack spacing={3}>

        {/* ── Información del pedido (componente reutilizable) ──────────── */}
        <DetallesGenerales pedido={pedido} />

        {/* ── Panel de progreso ─────────────────────────────────────────── */}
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
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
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
            </Box>
          </Box>

          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <LinearProgress
              variant="determinate"
              value={progreso}
              color={progressColor}
              sx={{ flex: 1, height: 10, borderRadius: 5 }}
            />
            <Typography
              variant="body2"
              sx={{ fontWeight: 700, minWidth: 42, textAlign: "right", color: `${progressColor}.main` }}
            >
              {progreso}%
            </Typography>
          </Box>

          {progreso === 100 && (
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

        {/* ── Lista de tareas ───────────────────────────────────────────── */}
        <Paper variant="outlined" sx={{ borderRadius: 2, overflow: "hidden" }}>

          {/* Barra de herramientas */}
          <Box
            sx={{
              px: 3, py: 2,
              borderBottom: "1px solid",
              borderColor: "divider",
              display: "flex",
              alignItems: "center",
              gap: 2,
              flexWrap: "wrap",
            }}
          >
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

          {/* Tabs de filtro */}
          <Tabs
            value={filtro}
            onChange={(_, v: FiltroTarea) => setFiltro(v)}
            sx={{ borderBottom: "1px solid", borderColor: "divider", px: 2 }}
          >
            <Tab value="todas"       label={`Todas (${totalTareas})`}       />
            <Tab value="pendientes"  label={`Pendientes (${pendientes})`}   />
            <Tab value="completadas" label={`Completadas (${completadas})`} />
          </Tabs>

          {/* Lista plana */}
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
                />
              ))}
            </Stack>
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
          paper: { sx: { borderRadius: 3 } }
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

// ─── Sub-componente: Fila de tarea ────────────────────────────────────────────

interface TareaItemProps {
  tarea:      Tarea;
  numero:     number;
  onToggle:   (id: number) => void;
  onEliminar: (id: number) => void;
}

function TareaItem({ tarea, numero, onToggle, onEliminar }: TareaItemProps) {
  const completada = tarea.estado === "completada";

  return (
    <Box
      sx={{
        px: 2, py: 1.5,
        display: "flex",
        alignItems: "center",
        gap: 1.5,
        transition: "background-color 0.15s",
        "&:hover": { bgcolor: "action.hover" },
        "&:hover .delete-btn": { opacity: 1 },
        ...(completada && { bgcolor: (theme) => alpha(theme.palette.success.main, 0.03) }),
      }}
    >
      {/* Número */}
      <Typography
        variant="caption"
        sx={{
          minWidth: 24,
          textAlign: "right",
          color: "text.disabled",
          userSelect: "none",
        }}
      >
        {numero}
      </Typography>

      {/* Checkbox */}
      <Tooltip title={completada ? "Marcar como pendiente" : "Marcar como completada"}>
        <Checkbox
          checked={completada}
          onChange={() => onToggle(tarea.id)}
          icon={<RadioButtonUnchecked />}
          checkedIcon={<CheckCircle />}
          color="success"
          sx={{ p: 0.5 }}
        />
      </Tooltip>

      {/* Descripción */}
      <Typography
        variant="body2"
        sx={{
          flex: 1,
          ...(completada && {
            textDecoration: "line-through",
            color: "text.disabled",
          }),
        }}
      >
        {tarea.descripcion}
      </Typography>

      {/* Estado chip */}
      <Chip
        label={completada ? "Completada" : "Pendiente"}
        size="small"
        color={completada ? "success" : "warning"}
        variant="outlined"
        sx={{ fontWeight: 600, display: { xs: "none", sm: "flex" }, flexShrink: 0 }}
      />

      {/* Eliminar */}
      <Tooltip title="Eliminar tarea">
        <IconButton
          size="small"
          className="delete-btn"
          onClick={() => onEliminar(tarea.id)}
          sx={{ opacity: 0, transition: "opacity 0.15s", color: "error.main", flexShrink: 0 }}
        >
          <DeleteOutlined fontSize="small" />
        </IconButton>
      </Tooltip>
    </Box>
  );
}