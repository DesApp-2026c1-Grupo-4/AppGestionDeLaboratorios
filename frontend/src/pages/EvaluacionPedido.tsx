import { useMemo, useState, useRef, useEffect } from "react";
import { useSnackbar } from "../hooks/useSnackbar";
import { useNavigate, useParams } from "react-router-dom";
import {
  Button,
  CircularProgress,
  Container,
  Typography,
  type SelectChangeEvent,
} from "@mui/material";
import type { Jornada } from "../types";
import { useDisponibilidad } from "../hooks/useDisponibilidad";
import { useEvaluacionPedido } from "../hooks/useEvaluacionPedido";
import { apiPersonalMantenimiento, type PersonalMantenimiento } from "../services/api";
import { EvaluacionPedidoContenido } from "../components/EvaluacionPedido/EvaluacionPedidoContenido";

export function EvaluacionPedido() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { state, actions } = useEvaluacionPedido({ pedidoId: Number(id) });

  const [dialogAbierto, setDialogAbierto] = useState(false);
  const [modalRestriccionAbierto, setModalRestriccionAbierto] = useState(false);
  const [mensajeRestriccion, setMensajeRestriccion] = useState("");
  const [modalValidacionAbierto, setModalValidacionAbierto] = useState(false);
  const [erroresValidacion, setErroresValidacion] = useState<string[]>([]);
  const [accionPendiente, setAccionPendiente] = useState<"aprobado" | "rechazado" | null>(null);
  const [errorSinJustificacion, setErrorSinJustificacion] = useState(false);
  const [mensajeGuardado, setMensajeGuardado] = useState("");
  const [personalMantenimientoList, setPersonalMantenimientoList] = useState<PersonalMantenimiento[]>([]);
  const [selectedPersonalMantenimientoId, setSelectedPersonalMantenimientoId] = useState<number | "">("");
  const [errorPersonalMantenimiento, setErrorPersonalMantenimiento] = useState<string | null>(null);
  const { mostrarSnackbar } = useSnackbar();
  const lastActiveRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (modalRestriccionAbierto || dialogAbierto) {
      lastActiveRef.current = document.activeElement as HTMLElement | null;
    }
  }, [modalRestriccionAbierto, dialogAbierto]);

  useEffect(() => {
    const fetchPersonalMantenimiento = async () => {
      try {
        const list = await apiPersonalMantenimiento.getAll();
        setPersonalMantenimientoList(list);
      } catch (err) {
        console.error("Error al cargar personal de mantenimiento:", err);
      }
    };
    fetchPersonalMantenimiento();
  }, []);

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
    pedidoId: state.pedido?.id,
    edificioId: state.edificioId,
  });

  const handleGuardarLaboratorio = async (laboratorio: string) => {
    const resultadoLaboratorio = await actions.guardarLaboratorio(laboratorio);
    setMensajeGuardado(resultadoLaboratorio.mensaje);
    setTimeout(() => setMensajeGuardado(""), resultadoLaboratorio.éxito ? 3000 : 5000);
  };

  const handlePersonalMantenimientoChange = (event: SelectChangeEvent<number | "">) => {
    const value = event.target.value;
    const selectedId = value === "" ? "" : Number(value);

    setSelectedPersonalMantenimientoId(selectedId);
    if (selectedId !== "") {
      setErrorPersonalMantenimiento(null);
    }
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
      if (accionPendiente === "aprobado") {
        if (!selectedPersonalMantenimientoId) {
          setErrorPersonalMantenimiento("Debe seleccionar un personal de mantenimiento antes de aprobar el pedido.");
          return;
        }

        const resultadoAprobacion = await actions.aceptarPedido(Number(selectedPersonalMantenimientoId));

        if (!resultadoAprobacion.éxito) {
          const errores = [
            ...(resultadoAprobacion.conflictos ?? []),
            ...(resultadoAprobacion.recursosInsuficientes?.map((recurso: {
              recursoId: number;
              nombre: string;
              tipo: "equipo" | "material" | "reactivo";
              solicitado: number;
              disponible: number;
            }) =>
              `${recurso.tipo === "equipo" ? "Equipo" : recurso.tipo === "material" ? "Material" : "Reactivo"} "${recurso.nombre}": se solicitan ${Number(recurso.solicitado)}, pero solo hay ${Number(recurso.disponible)} disponibles.`
            ) ?? []),
          ];
          setDialogAbierto(false);

          if (errores.length > 0) {
            setErroresValidacion(errores);
            setModalValidacionAbierto(true);
          } else {
            mostrarSnackbar(resultadoAprobacion.mensaje || "Error al aprobar el pedido.", "error");
          }
          return;
        }

        setDialogAbierto(false);
        mostrarSnackbar(resultadoAprobacion.mensaje, "success");
      } else {
        const resultadoRechazo = await actions.rechazarPedido();
        if (!resultadoRechazo.éxito) {
          setDialogAbierto(false);
          mostrarSnackbar(resultadoRechazo.mensaje, "error");
          return;
        }

        setDialogAbierto(false);
        mostrarSnackbar(resultadoRechazo.mensaje, "success");
      }

      setTimeout(() => {
        navigate('/pedidos');
      }, 1800);
    } catch (err) {
      console.error("Error al actualizar estado:", err);
      const mensajeError = err instanceof Error ? err.message : "Error al guardar los cambios.";
      mostrarSnackbar(mensajeError, "error");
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
    const labsConCapacidad = state.laboratorios.filter(lab => lab.capacidad >= state.pedido!.cantidadAlumnos);
    if (verificacion.laboratoriosCompatiblesIds) {
      const compatSet = new Set(verificacion.laboratoriosCompatiblesIds);
      return labsConCapacidad.filter(lab => compatSet.has(lab.id));
    }
    return labsConCapacidad;
  }, [state.laboratorios, state.pedido, verificacion.laboratoriosCompatiblesIds]);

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
    <EvaluacionPedidoContenido
      pedido={state.pedido}
      estadoLaboratorio={state.laboratorio}
      laboratorios={state.laboratorios}
      laboratoriosFiltrados={laboratoriosFiltrados}
      verificacion={verificacion}
      equiposEditados={state.equiposEditados}
      materialesEditados={state.materialesEditados}
      reactivosEditados={state.reactivosEditados}
      stockPorRecurso={state.stockPorRecurso}
      justificacion={state.justificacion}
      accionPendiente={accionPendiente}
      mensajeGuardado={mensajeGuardado}
      errorSinJustificacion={errorSinJustificacion}
      hayConflictosCriticos={hayConflictosCriticos}
      puedeAprobar={puedeAprobar}
      hayCambiosSinGuardar={state.hayCambiosSinGuardar}
      saving={state.saving}
      dialogAbierto={dialogAbierto}
      modalRestriccionAbierto={modalRestriccionAbierto}
      modalValidacionAbierto={modalValidacionAbierto}
      mensajeRestriccion={mensajeRestriccion}
      erroresValidacion={erroresValidacion}
      lastActiveRef={lastActiveRef}
      editable={(state.pedido?.estado ?? "") === "En Curso"}
      onVolver={handleVolver}
      onAprobar={() => handleAbrirDialog("aprobado")}
      onRechazar={() => handleAbrirDialog("rechazado")}
      onGuardarLaboratorio={handleGuardarLaboratorio}
      onHayCambiosSinGuardarLaboratorio={actions.actualizarHayCambiosSinGuardar}
      onGuardarCantidad={actions.guardarCantidad}
      onEliminarRecurso={actions.eliminarRecurso}
      onAgregarRecurso={actions.agregarRecurso}
      recursosAgrupados={state.recursosAgrupados}
      equiposDisponiblesEdificio={state.equiposDisponiblesEdificio}
      onRecursosChange={actions.actualizarRecursos}
      onActualizarCantidadOriginal={actions.actualizarCantidadOriginal}
      onHayCambiosSinGuardarRecursos={actions.actualizarHayCambiosSinGuardar}
      onMostrarSnackbar={mostrarSnackbar}
      onJustificacionChange={handleJustificacionChange}
      onCerrarRestriccion={() => setModalRestriccionAbierto(false)}
      onCerrarValidacion={() => {
        setModalValidacionAbierto(false);
        setErroresValidacion([]);
      }}
      onCerrarDialogo={handleCancelarDialog}
      onConfirmarAccion={handleConfirmarAccion}
      personalMantenimientoList={personalMantenimientoList}
      personalMantenimientoSeleccionadoId={selectedPersonalMantenimientoId}
      onPersonalMantenimientoChange={handlePersonalMantenimientoChange}
      errorPersonalMantenimiento={errorPersonalMantenimiento}
    />
  );
}