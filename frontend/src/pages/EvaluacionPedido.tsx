import { useMemo, useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Box,
  Button,
  Chip,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Typography,
  Tooltip,
  useTheme,
  Alert,
  CircularProgress,
} from "@mui/material";
import type { SelectChangeEvent } from "@mui/material";
import {
  ArrowBack,
  Delete,
  CheckCircle,
  Cancel,
  ScienceOutlined,
  PrecisionManufacturingOutlined,
  Inventory2Outlined,
  Apartment,
  CalendarToday,
} from "@mui/icons-material";
import { apiPedidos, apiLaboratorios, type PedidoResponse } from "../services/api";
import type { RecursoItem, Jornada } from "../types";
import { useDisponibilidad } from "../hooks/useDisponibilidad";
import { PanelDisponibilidad } from "../components/PanelDisponibilidad";

export function EvaluacionPedido() {
  const theme = useTheme();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [pedido, setPedido] = useState<PedidoResponse | null>(null);
  const [laboratorios, setLaboratorios] = useState<{ id: number; nombre: string; capacidad: number }[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [laboratorio, setLaboratorio] = useState<string>("");
  const [equipos, setEquipos] = useState<RecursoItem[]>([]);
  const [materiales, setMateriales] = useState<RecursoItem[]>([]);
  const [reactivos, setReactivos] = useState<RecursoItem[]>([]);
  const [justificacion, setJustificacion] = useState("");
  const [dialogAbierto, setDialogAbierto] = useState(false);
  const [accionPendiente, setAccionPendiente] = useState<"aprobado" | "rechazado" | null>(null);
  const [mensajeGuardado, setMensajeGuardado] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [pedidoData, laboratoriosData] = await Promise.all([
          apiPedidos.getById(Number(id)),
          apiLaboratorios.getAll(),
        ]);
        setPedido(pedidoData);
        setLaboratorios(laboratoriosData);
        
        setLaboratorio(pedidoData.laboratorio.nombre);
        
        const equiposData = pedidoData.pedidoRecursos
          .filter(pr => pr.recurso.tipo.nombre === "equipo")
          .map(pr => ({ id: String(pr.recurso.id), nombre: pr.recurso.nombre, cantidad: pr.cantidad }));
        const materialesData = pedidoData.pedidoRecursos
          .filter(pr => pr.recurso.tipo.nombre === "material")
          .map(pr => ({ id: String(pr.recurso.id), nombre: pr.recurso.nombre, cantidad: pr.cantidad }));
        const reactivosData = pedidoData.pedidoRecursos
          .filter(pr => pr.recurso.tipo.nombre === "reactivo")
          .map(pr => ({ id: String(pr.recurso.id), nombre: pr.recurso.nombre, cantidad: pr.cantidad }));
        
        setEquipos(equiposData);
        setMateriales(materialesData);
        setReactivos(reactivosData);
      } catch (err) {
        setError("Error al cargar el pedido");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchData();
    }
  }, [id]);

  const jornadaActual = (pedido?.jornada ?? "") as Jornada;

  const verificacion = useDisponibilidad({
    fecha: pedido?.fecha ?? "",
    jornada: jornadaActual,
    laboratorio,
    cantidadAlumnos: pedido?.cantidadAlumnos ?? 0,
    equipos,
    materiales,
    reactivos,
    laboratorios,
  });

  const laboratoriosFiltrados = useMemo(() => {
    if (!pedido) return [];
    return laboratorios.filter(lab => lab.capacidad >= pedido.cantidadAlumnos);
  }, [laboratorios, pedido]);

  const recursos = useMemo(
    () => [
      { label: "Equipos", items: equipos, icon: <PrecisionManufacturingOutlined />, color: theme.palette.equipos.main },
      { label: "Materiales", items: materiales, icon: <Inventory2Outlined />, color: theme.palette.materiales.main },
      { label: "Reactivos", items: reactivos, icon: <ScienceOutlined />, color: theme.palette.reactivos.main },
    ],
    [equipos, materiales, reactivos, theme]
  );

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 6, display: "flex", justifyContent: "center" }}>
        <CircularProgress />
      </Container>
    );
  }

  if (error || !pedido) {
    return (
      <Container maxWidth="md" sx={{ py: 6 }}>
        <Typography variant="h5">Pedido no encontrado</Typography>
        <Button sx={{ mt: 2 }} onClick={() => navigate("/pedidos")}>
          Volver a Pedidos
        </Button>
      </Container>
    );
  }

  const handleLaboratorioChange = (event: SelectChangeEvent<string>) => {
    setLaboratorio(event.target.value);
  };

  const handleCantidadChange = (
    section: "equipos" | "materiales" | "reactivos",
    itemId: string,
    cantidad: number
  ) => {
    const mapFn = (item: RecursoItem) =>
      item.id === itemId ? { ...item, cantidad: Math.max(0, cantidad) } : item;

    if (section === "equipos") setEquipos((prev) => prev.map(mapFn));
    if (section === "materiales") setMateriales((prev) => prev.map(mapFn));
    if (section === "reactivos") setReactivos((prev) => prev.map(mapFn));
  };

  const handleRemoveItem = (
    section: "equipos" | "materiales" | "reactivos",
    itemId: string
  ) => {
    if (section === "equipos") setEquipos((prev) => prev.filter((item) => item.id !== itemId));
    if (section === "materiales") setMateriales((prev) => prev.filter((item) => item.id !== itemId));
    if (section === "reactivos") setReactivos((prev) => prev.filter((item) => item.id !== itemId));
  };

  const handleAbrirDialog = ( accion: "aprobado" | "rechazado") => {
    if (accion === "rechazado" && !justificacion.trim()) {
      return;
    }
    setAccionPendiente(accion);
    setDialogAbierto(true);
  };

  const handleConfirmarAccion = async () => {
    if (!accionPendiente || !pedido) return;

    try {
      const nuevoEstado = accionPendiente === "aprobado" ? "Aceptado" : "Rechazado";
      await apiPedidos.updateEstado(pedido.id, nuevoEstado);

      setDialogAbierto(false);
      setMensajeGuardado(
        accionPendiente === "aprobado"
          ? "Pedido aprobado exitosamente."
          : "Pedido rechazado."
      );

      setTimeout(() => {
        navigate(`/pedidos/${pedido.id}`);
      }, 1500);
    } catch (err) {
      console.error("Error al actualizar estado:", err);
      setMensajeGuardado("Error al guardar los cambios.");
    }
  };

  const handleCancelarDialog = () => {
    setDialogAbierto(false);
    setAccionPendiente(null);
  };

  const handleVolver = () => navigate(`/pedidos/${pedido.id}`);

  const hayConflictosCriticos = !verificacion.esAprobable;
  const puedeAprobar = !hayConflictosCriticos && laboratorio !== "";

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 3, display: "flex", alignItems: "center", gap: 2 }}>
        <Tooltip title="Volver al pedido">
          <IconButton onClick={handleVolver} size="small">
            <ArrowBack />
          </IconButton>
        </Tooltip>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 700 }}>
          Evaluar Pedido #{pedido.id}
        </Typography>
        <Chip
          label={pedido.estado}
          color={pedido.estado === "Pendiente" ? "warning" : pedido.estado === "Aceptado" ? "success" : "error"}
          size="medium"
          sx={{ fontWeight: 600 }}
        />
      </Box>

      {/* Info del pedido */}
      <Paper variant="outlined" sx={{ p: 3, mb: 4, borderRadius: 2 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
          <CalendarToday fontSize="small" sx={{ color: "primary.main" }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
            Información del Pedido
          </Typography>
        </Box>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "repeat(4, 1fr)" },
            gap: 2,
          }}
        >
          <Box>
            <Typography variant="caption" color="text.secondary">
              Actividad
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {pedido.actividad}
            </Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">
              Fecha
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {pedido.fecha}
            </Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">
              Jornada
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {pedido.jornada}
            </Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">
              Alumnos
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {pedido.cantidadAlumnos}
            </Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">
              Profesor
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {pedido.docente.nombre}
            </Typography>
          </Box>
        </Box>
        {pedido.comentarios && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="caption" color="text.secondary">
              Comentarios del docente
            </Typography>
            <Typography variant="body2" sx={{ mt: 0.5, fontStyle: "italic" }}>
              {pedido.comentarios}
            </Typography>
          </Box>
        )}
      </Paper>

      {/* Panel de Disponibilidad */}
      <Paper variant="outlined" sx={{ p: 3, mb: 4, borderRadius: 2 }}>
        <Typography variant="h6" sx={{ mb: 3, fontWeight: 700 }}>
          Verificación de Disponibilidad
        </Typography>
        <PanelDisponibilidad verificacion={verificacion} />
      </Paper>

      {/* Selector de Laboratorio */}
      <Paper variant="outlined" sx={{ p: 3, mb: 4, borderRadius: 2 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
          <Apartment fontSize="small" sx={{ color: "primary.main" }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
            Selección de Laboratorio
          </Typography>
        </Box>
        <FormControl fullWidth>
          <InputLabel id="laboratorio-label">Laboratorio</InputLabel>
          <Select
            labelId="laboratorio-label"
            value={laboratorio}
            label="Laboratorio"
            onChange={handleLaboratorioChange}
          >
            {laboratoriosFiltrados.length > 0 ? (
              laboratoriosFiltrados.map((lab) => (
                <MenuItem key={lab.id} value={lab.nombre}>
                  <Box>
                    <Typography variant="body2">{lab.nombre}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      Capacidad: {lab.capacidad} alumnos
                    </Typography>
                  </Box>
                </MenuItem>
              ))
            ) : (
              laboratorios.map((lab) => (
                <MenuItem key={lab.id} value={lab.nombre}>
                  <Box>
                    <Typography variant="body2">{lab.nombre}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      Capacidad: {lab.capacidad} alumnos
                    </Typography>
                  </Box>
                </MenuItem>
              ))
            )}
          </Select>
        </FormControl>
        {laboratorio && (
          <Typography variant="body2" sx={{ mt: 2, color: "text.secondary" }}>
            Laboratorio seleccionado: <strong>{laboratorio}</strong>
          </Typography>
        )}
      </Paper>

      {/* Recursos Editables */}
      {recursos.map((recurso) => (
        <Paper key={recurso.label} variant="outlined" sx={{ p: 3, mb: 3, borderRadius: 2 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
            {recurso.icon}
            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: recurso.color }}>
              {recurso.label}
            </Typography>
          </Box>

          {recurso.items.length === 0 ? (
            <Typography color="text.secondary">No hay ítems registrados.</Typography>
          ) : (
            <Stack spacing={2}>
              {recurso.items.map((item) => {
                const verifItem =
                  recurso.label === "Equipos"
                    ? verificacion.equipos.find((e) => e.id === item.id)
                    : recurso.label === "Materiales"
                    ? verificacion.materiales.find((m) => m.id === item.id)
                    : verificacion.reactivos.find((r) => r.id === item.id);

                const suficiente = verifItem?.suficiente ?? true;

                return (
                  <Box
                    key={item.id}
                    sx={{
                      display: "grid",
                      gridTemplateColumns: { xs: "1fr", sm: "2fr auto auto auto" },
                      gap: 2,
                      alignItems: "center",
                      p: 1.5,
                      borderRadius: 1,
                      bgcolor: suficiente ? "transparent" : "error.lighter",
                      border: `1px solid ${suficiente ? theme.palette.divider : theme.palette.error.main}`,
                    }}
                  >
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {item.nombre}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        ID: {item.id}
                      </Typography>
                    </Box>

                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Typography variant="caption" color="text.secondary">
                        Solicitado:
                      </Typography>
                      <TextField
                        type="number"
                        size="small"
                        value={item.cantidad}
                        onChange={(event) =>
                          handleCantidadChange(
                            recurso.label.toLowerCase() as "equipos" | "materiales" | "reactivos",
                            item.id,
                            Number(event.target.value)
                        )}
                        slotProps={{ htmlInput: { min: 0 } }}
                        sx={{ width: 80 }}
                      />
                    </Box>

                    {verifItem && (
                      <Box sx={{ textAlign: "center" }}>
                        <Typography variant="caption" color="text.secondary">
                          {recurso.label === "Equipos" ? "Disponible" : "Stock"}:{" "}
                          <strong style={{ color: suficiente ? theme.palette.success.main : theme.palette.error.main }}>
                            {"disponible" in verifItem ? verifItem.disponible : verifItem.stockActual}
                          </strong>
                        </Typography>
                      </Box>
                    )}

                    <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                      <Tooltip title="Quitar elemento">
                        <IconButton
                          color="error"
                          size="small"
                          onClick={() =>
                            handleRemoveItem(
                              recurso.label.toLowerCase() as "equipos" | "materiales" | "reactivos",
                              item.id
                            )
                          }
                        >
                          <Delete fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </Box>
                );
              })}
            </Stack>
          )}
        </Paper>
      ))}

      {/* Justificación */}
      <Paper variant="outlined" sx={{ p: 3, mb: 4, borderRadius: 2 }}>
        <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>
          Justificación de Evaluación
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Describa el análisis realizado sobre la disponibilidad de recursos y la viabilidad del pedido.
          {accionPendiente === "rechazado" && " Este campo es obligatorio para rechazar un pedido."}
        </Typography>
        <TextField
          label="Justificación"
          multiline
          fullWidth
          minRows={3}
          value={justificacion}
          onChange={(event) => setJustificacion(event.target.value)}
          error={accionPendiente === "rechazado" && !justificacion.trim()}
          helperText={
            accionPendiente === "rechazado" && !justificacion.trim()
              ? "Debe proporcionar una justificación para rechazar el pedido."
              : ""
          }
          placeholder="Ej: El laboratorio seleccionado no cuenta con la capacidad suficiente..."
        />
      </Paper>

      {/* Acciones */}
      <Paper variant="outlined" sx={{ p: 3, borderRadius: 2 }}>
        <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
          <Button
            variant="contained"
            color="success"
            startIcon={<CheckCircle />}
            onClick={() => handleAbrirDialog("aprobado")}
            disabled={!puedeAprobar}
            sx={{ textTransform: "none" }}
          >
            Aprobar Pedido
          </Button>
          <Button
            variant="contained"
            color="error"
            startIcon={<Cancel />}
            onClick={() => handleAbrirDialog("rechazado")}
            disabled={!justificacion.trim()}
            sx={{ textTransform: "none" }}
          >
            Rechazar Pedido
          </Button>
          <Button variant="outlined" onClick={handleVolver} sx={{ textTransform: "none" }}>
            Volver sin guardar
          </Button>
        </Box>

        {hayConflictosCriticos && (
          <Alert severity="info" sx={{ mt: 2 }}>
            <Typography variant="body2">
              No se puede aprobar el pedido hasta resolver los conflictos de disponibilidad marcados arriba.
              Puede modificar cantidades, quitar recursos no disponibles o seleccionar otro laboratorio.
            </Typography>
          </Alert>
        )}

        {mensajeGuardado && (
          <Alert severity="success" sx={{ mt: 2 }}>
            <Typography variant="body2">{mensajeGuardado}</Typography>
          </Alert>
        )}
      </Paper>

      {/* Dialog de confirmación */}
      <Dialog open={dialogAbierto} onClose={handleCancelarDialog}>
        <DialogTitle>
          {accionPendiente === "aprobado" ? "Aprobar Pedido" : "Rechazar Pedido"}
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            {accionPendiente === "aprobado"
              ? `¿Está seguro que desea aprobar el pedido #${pedido.id}?`
              : `¿Está seguro que desea rechazar el pedido #${pedido.id}? Esta acción no se puede deshacer.`}
          </DialogContentText>
          {justificacion && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="subtitle2" color="text.secondary">
                Justificación:
              </Typography>
              <Typography variant="body2">{justificacion}</Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCancelarDialog} color="inherit">
            Cancelar
          </Button>
          <Button
            onClick={handleConfirmarAccion}
            variant="contained"
            color={accionPendiente === "aprobado" ? "success" : "error"}
            autoFocus
          >
            Confirmar
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}