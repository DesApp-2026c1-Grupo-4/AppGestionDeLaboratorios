import { useMemo, useState, useRef, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  Paper,
  Snackbar,
  Alert,
  Tooltip,
  Typography,
} from "@mui/material";
import { ArrowBack } from "@mui/icons-material";
import type { Jornada } from "../types";
import { useDisponibilidad } from "../hooks/useDisponibilidad";
import { useEvaluacionPedido } from "../hooks/useEvaluacionPedido";
import { PanelDisponibilidad } from "../components/EvaluacionPedido/PanelDisponibilidad";
import { DetallesGenerales } from "../components/DetallesGenerales";
import { SelectorLaboratorio } from "../components/EvaluacionPedido/SelectorLaboratorio";
import { RecursosEditables } from "../components/EvaluacionPedido/RecursosEditables";
import { JustificacionEvaluacion } from "../components/EvaluacionPedido/JustificacionEvaluacion";
import { AccionesEvaluacion } from "../components/EvaluacionPedido/AccionesEvaluacion";
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';

export function EvaluacionPedido() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { state, actions } = useEvaluacionPedido({ pedidoId: Number(id) });

  const [dialogAbierto, setDialogAbierto] = useState(false);
  const [modalRestriccionAbierto, setModalRestriccionAbierto] = useState(false);
  const [mensajeRestriccion, setMensajeRestriccion] = useState("");
  const [modalValidacionAbierto, setModalValidacionAbierto] = useState(false);
  const [mensajeValidacion, setMensajeValidacion] = useState("");
  const [accionPendiente, setAccionPendiente] = useState<"aprobado" | "rechazado" | null>(null);
  const [errorSinJustificacion, setErrorSinJustificacion] = useState(false);
  const [mensajeGuardado, setMensajeGuardado] = useState("");
  const [snackbarEvaluacion, setSnackbarEvaluacion] = useState<{ open: boolean; message: string; severity: "success" | "error" }>({
    open: false,
    message: "",
    severity: "success",
  });
  const lastActiveRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (modalRestriccionAbierto || dialogAbierto) {
      lastActiveRef.current = document.activeElement as HTMLElement | null;
    }
  }, [modalRestriccionAbierto, dialogAbierto]);

  const jornadaActual = (state.pedido?.jornada ?? "") as Jornada;

  const verificacion = useDisponibilidad({
    fecha: state.pedido?.fecha ?? "",
    jornada: jornadaActual,
    laboratorio: state.laboratorio,
    cantidadAlumnos: state.pedido?.cantidadAlumnos ?? 0,
    equipos: state.equiposEditados,
    materiales: state.materialesEditados,
    reactivos: state.reactivosEditados,
    laboratorios: state.laboratorios,
    stockPorRecurso: state.stockPorRecurso,
  });

  const handleGuardarLaboratorio = async (laboratorio: string) => {
    const resultado = await actions.guardarLaboratorio(laboratorio);
    setMensajeGuardado(resultado.mensaje);
    setTimeout(() => setMensajeGuardado(""), resultado.éxito ? 3000 : 5000);
  };

  const handleJustificacionChange = async (value: string) => {
    await actions.guardarJustificacion(value);
    setErrorSinJustificacion(false);
  };

  const handleAbrirDialog = (accion: "aprobado" | "rechazado") => {
    if (!state.pedido) return;

    if (state.pedido.estado !== "En Curso") {
      setMensajeRestriccion(
        `No es posible ${accion === "aprobado" ? "aprobar" : "rechazar"} el pedido. ` +
          `El pedido se encuentra en estado "${state.pedido.estado}". Solo los pedidos en estado "En Curso" pueden ser aprobados o rechazados.`
      );
      setModalRestriccionAbierto(true);
      return;
    }

    if (accion === "rechazado" && !state.justificacion.trim()) {
      setErrorSinJustificacion(true);
      return;
    }

    setErrorSinJustificacion(false);
    setAccionPendiente(accion);
    setDialogAbierto(true);
  };

  const handleConfirmarAccion = async () => {
    if (!accionPendiente || !state.pedido) return;

    if (accionPendiente === "rechazado" && !state.justificacion.trim()) {
      setMensajeGuardado("Debe proporcionar una justificación para rechazar el pedido.");
      setTimeout(() => setMensajeGuardado(""), 5000);
      return;
    }

    try {
      const resultado =
        accionPendiente === "aprobado" ? await actions.aceptarPedido() : await actions.rechazarPedido();

      if (!resultado.éxito) {
        // Mostrar modal de validación con el mensaje y no navegar
        setDialogAbierto(false);
        setMensajeValidacion(resultado.mensaje || 'Error en la validación');
        setModalValidacionAbierto(true);
        return;
      }

      setDialogAbierto(false);
      setSnackbarEvaluacion({
        open: true,
        message: resultado.mensaje,
        severity: resultado.éxito ? "success" : "error",
      });

      setTimeout(() => {
        navigate('/pedidos');
      }, resultado.éxito ? 1800 : 2500);
    } catch (err) {
      console.error("Error al actualizar estado:", err);
      const mensajeError = err instanceof Error ? err.message : "Error al guardar los cambios.";
      setSnackbarEvaluacion({ open: true, message: mensajeError, severity: "error" });
    }
  };

  const handleCancelarDialog = () => {
    setDialogAbierto(false);
    setTimeout(() => setAccionPendiente(null), 300);
  };

  const handleVolver = () => navigate('/pedidos');

  const hayConflictosCriticos = !verificacion.esAprobable;
  const puedeAprobar = !hayConflictosCriticos && state.laboratorio !== "";

  const laboratoriosFiltrados = useMemo(() => {
    if (!state.pedido) return [];
    return state.laboratorios.filter(lab => lab.capacidad >= state.pedido!.cantidadAlumnos);
  }, [state.laboratorios, state.pedido]);

  if (state.loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 6, display: "flex", justifyContent: "center" }}>
        <CircularProgress />
      </Container>
    );
  }

  if (state.error || !state.pedido) {
    return (
      <Container maxWidth="md" sx={{ py: 6 }}>
        <Typography variant="h5" color="error">
          Error al cargar el pedido
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          {state.error || "El pedido no existe o no se encontró."}
        </Typography>
        <Button sx={{ mt: 2 }} onClick={() => navigate('/pedidos')}>
          Volver
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ mb: 3, display: "flex", flexWrap: "wrap", alignItems: "center", gap: 1 }}>
        <Tooltip title="Volver al pedido">
          <IconButton onClick={handleVolver} size="small">
            <ArrowBack />
          </IconButton>
        </Tooltip>
        <Typography variant="h5" component="h1" sx={{ fontWeight: 700, flex: "1 1 auto", minWidth: "150px" }}>
          Evaluar Pedido #{state.pedido.id}
        </Typography>
        <Chip
          label={state.pedido.estado}
          color={
            state.pedido.estado === "Pendiente"
              ? "warning"
              : state.pedido.estado === "En Curso"
                ? "info"
                : state.pedido.estado === "Aceptado"
                  ? "success"
                  : "error"
          }
          size="small"
          sx={{ fontWeight: 600 }}
        />
      </Box>

      <Box sx={{ mb: 3 }}>
        <DetallesGenerales pedido={state.pedido} />
      </Box>

      <Paper variant="outlined" sx={{ p: 3, mb: 4, borderRadius: 2 }}>
        <Typography variant="h6" sx={{ mb: 3, fontWeight: 700 }}>
          Verificación de Disponibilidad
        </Typography>
        <PanelDisponibilidad verificacion={verificacion} />
      </Paper>

      <SelectorLaboratorio
        laboratorios={state.laboratorios}
        laboratoriosFiltrados={laboratoriosFiltrados}
        laboratorioInicial={state.laboratorio}
        capacidadRequerida={state.pedido?.cantidadAlumnos ?? 0}
        editable={(state.pedido?.estado ?? "") === "En Curso"}
        mensajeGuardado={mensajeGuardado}
        onGuardarLaboratorio={handleGuardarLaboratorio}
        onHayCambiosSinGuardar={actions.actualizarHayCambiosSinGuardar}
      />

      <RecursosEditables
        equiposIniciales={state.equiposEditados}
        materialesIniciales={state.materialesEditados}
        reactivosIniciales={state.reactivosEditados}
        verificacion={verificacion}
        stockPorRecurso={state.stockPorRecurso}
        editable={(state.pedido?.estado ?? "") === "En Curso"}
        onGuardarCantidad={actions.guardarCantidad}
        onEliminarRecurso={actions.eliminarRecurso}
        onRecursosChange={actions.actualizarRecursos}
        onActualizarCantidadOriginal={actions.actualizarCantidadOriginal}
        onHayCambiosSinGuardar={actions.actualizarHayCambiosSinGuardar}
      />

      <JustificacionEvaluacion
        justificacionInicial={state.justificacion}
        onJustificacionChange={handleJustificacionChange}
        accionPendiente={accionPendiente}
        editable={(state.pedido?.estado ?? "") === "En Curso"}
        errorSinJustificacion={errorSinJustificacion}
      />

      <AccionesEvaluacion
        puedeAprobar={puedeAprobar}
        hayConflictosCriticos={hayConflictosCriticos}
        hayCambiosSinGuardar={state.hayCambiosSinGuardar}
        estadoPedido={state.pedido?.estado}
        onAprobar={() => handleAbrirDialog("aprobado")}
        onRechazar={() => handleAbrirDialog("rechazado")}
        onVolver={handleVolver}
      />

      {/* Dialog de restricción */}
      <Dialog
        open={modalRestriccionAbierto}
        onClose={() => setModalRestriccionAbierto(false)}
        slotProps={{ transition: { onExited: () => { const lastActive = lastActiveRef.current; if (lastActive && document.contains(lastActive)) lastActive.focus(); } } }}
      >
        <DialogTitle color="warning">Acción no permitida</DialogTitle>
        <DialogContent>
          <DialogContentText>{mensajeRestriccion}</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setModalRestriccionAbierto(false)} variant="contained">
            Aceptar
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={modalValidacionAbierto}
        autoHideDuration={6000}
        onClose={() => setModalValidacionAbierto(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <Alert onClose={() => setModalValidacionAbierto(false)} severity="error" sx={{ width: '100%' }}>
          {mensajeValidacion}
        </Alert>
      </Snackbar>

      {/* Dialog de confirmación */}
      <Dialog
        open={dialogAbierto}
        onClose={handleCancelarDialog}
        slotProps={{ transition: { onExited: () => { const lastActive = lastActiveRef.current; if (lastActive && document.contains(lastActive)) lastActive.focus(); } } }}
      >
        <DialogTitle>{accionPendiente === "aprobado" ? "Aprobar Pedido" : "Rechazar Pedido"}</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {accionPendiente === "aprobado"
              ? `¿Está seguro que desea aprobar el pedido #${state.pedido.id}?`
              : `¿Está seguro que desea rechazar el pedido #${state.pedido.id}? Esta acción no se puede deshacer.`}
          </DialogContentText>
          {state.justificacion && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="subtitle2" color="text.secondary">
                Justificación:
              </Typography>
              <Typography variant="body2">{state.justificacion}</Typography>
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
            disabled={state.saving}
            autoFocus
          >
            {state.saving ? "Guardando..." : "Confirmar"}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbarEvaluacion.open}
        autoHideDuration={3000}
        onClose={() => setSnackbarEvaluacion({ ...snackbarEvaluacion, open: false })}
      >
        <Alert
          severity={snackbarEvaluacion.severity}
          onClose={() => setSnackbarEvaluacion({ ...snackbarEvaluacion, open: false })}
          sx={{ width: "100%" }}
        >
          {snackbarEvaluacion.message}
        </Alert>
      </Snackbar>
    </Container>
  );
}