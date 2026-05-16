import { useMemo, useState, useEffect } from "react";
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
  Tooltip,
  Typography,
} from "@mui/material";
import { ArrowBack } from "@mui/icons-material";
import { apiPedidos, apiLaboratorios, apiStock, type PedidoResponse } from "../services/api";
import type { Jornada, RecursoItem } from "../types";
import { useDisponibilidad } from "../hooks/useDisponibilidad";
import { PanelDisponibilidad } from "../components/EvaluacionPedido/PanelDisponibilidad";
import { DetallesGenerales } from "../components/DetallesGenerales";
import { SelectorLaboratorio } from "../components/EvaluacionPedido/SelectorLaboratorio";
import { RecursosEditables } from "../components/EvaluacionPedido/RecursosEditables";
import { JustificacionEvaluacion } from "../components/EvaluacionPedido/JustificacionEvaluacion";
import { AccionesEvaluacion } from "../components/EvaluacionPedido/AccionesEvaluacion";

export function EvaluacionPedido() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [pedido, setPedido] = useState<PedidoResponse | null>(null);
  const [laboratorios, setLaboratorios] = useState<{ id: number; nombre: string; capacidad: number }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [laboratorio, setLaboratorio] = useState<string>("");
  const [justificacion, setJustificacion] = useState("");
  const [dialogAbierto, setDialogAbierto] = useState(false);
  const [modalRestriccionAbierto, setModalRestriccionAbierto] = useState(false);
  const [mensajeRestriccion, setMensajeRestriccion] = useState("");
  const [accionPendiente, setAccionPendiente] = useState<"aprobado" | "rechazado" | null>(null);
  const [errorSinJustificacion, setErrorSinJustificacion] = useState(false);
  const [mensajeGuardado, setMensajeGuardado] = useState("");
  const [equiposEditados, setEquiposEditados] = useState<RecursoItem[]>([]);
  const [materialesEditados, setMaterialesEditados] = useState<RecursoItem[]>([]);
  const [reactivosEditados, setReactivosEditados] = useState<RecursoItem[]>([]);
  const [hayCambiosSinGuardar, setHayCambiosSinGuardar] = useState(false);
  const [stockPorRecurso, setStockPorRecurso] = useState<Record<string, number>>({});

  const handleHayCambiosSinGuardar = (hayCambios: boolean) => {
    setHayCambiosSinGuardar(hayCambios);
  };

  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const [pedidoData, laboratoriosData] = await Promise.all([
          apiPedidos.getById(Number(id)),
          apiLaboratorios.getAll(),
        ]);
        setPedido(pedidoData);
        setLaboratorios(laboratoriosData);
        setLaboratorio(pedidoData.laboratorio.nombre);

        const equipos = pedidoData.pedidoRecursos.filter(pr => pr.recurso.tipo.nombre === "equipo").map(pr => ({ id: String(pr.recurso.id), nombre: pr.recurso.nombre, cantidad: pr.cantidad, cantidadOriginal: pr.cantidad }));
        const materiales = pedidoData.pedidoRecursos.filter(pr => pr.recurso.tipo.nombre === "material").map(pr => ({ id: String(pr.recurso.id), nombre: pr.recurso.nombre, cantidad: pr.cantidad, cantidadOriginal: pr.cantidad }));
        const reactivos = pedidoData.pedidoRecursos.filter(pr => pr.recurso.tipo.nombre === "reactivo").map(pr => ({ id: String(pr.recurso.id), nombre: pr.recurso.nombre, cantidad: pr.cantidad, cantidadOriginal: pr.cantidad }));

        setEquiposEditados(equipos);
        setMaterialesEditados(materiales);
        setReactivosEditados(reactivos);

        // Cargar stock para cada recurso
        const todosRecursos = [...equipos, ...materiales, ...reactivos];
        const stockMap: Record<string, number> = {};

        for (const recurso of todosRecursos) {
          try {
            const stock = await apiStock.getByRecursoId(Number(recurso.id));
            if (stock) {
              stockMap[recurso.id] = stock.cantidadActual;
            } else {
              stockMap[recurso.id] = 0;
            }
          } catch {
            stockMap[recurso.id] = 0;
          }
        }
        setStockPorRecurso(stockMap);
      } catch (err) {
        const mensajeError = err instanceof Error ? err.message : "Error al cargar el pedido";
        setError(mensajeError);
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const jornadaActual = (pedido?.jornada ?? "") as Jornada;

  const verificacion = useDisponibilidad({
    fecha: pedido?.fecha ?? "",
    jornada: jornadaActual,
    laboratorio,
    cantidadAlumnos: pedido?.cantidadAlumnos ?? 0,
    equipos: equiposEditados,
    materiales: materialesEditados,
    reactivos: reactivosEditados,
    laboratorios,
    stockPorRecurso,
  });

  const handleRecursosChange = (equipos: RecursoItem[], materiales: RecursoItem[], reactivos: RecursoItem[]) => {
    setEquiposEditados(equipos);
    setMaterialesEditados(materiales);
    setReactivosEditados(reactivos);
  };

  const actualizarCantidadOriginal = (
    section: "equipos" | "materiales" | "reactivos",
    itemId: string,
    cantidad: number
  ) => {
    const updateFn = (items: RecursoItem[]) =>
      items.map(item => item.id === itemId ? { ...item, cantidadOriginal: cantidad } : item);

    if (section === "equipos") {
      setEquiposEditados(prev => updateFn(prev));
    } else if (section === "materiales") {
      setMaterialesEditados(prev => updateFn(prev));
    } else if (section === "reactivos") {
      setReactivosEditados(prev => updateFn(prev));
    }
  };

  const handleGuardarLaboratorio = async (laboratorio: string) => {
    if (!pedido) return;
    try {
      const laboratorioObj = laboratorios.find(l => l.nombre === laboratorio);
      if (laboratorioObj) {
        await apiPedidos.updateLaboratorioEvaluacion(pedido.id, laboratorioObj.id);
        setLaboratorio(laboratorio);
        setMensajeGuardado("Laboratorio actualizado correctamente");
        setTimeout(() => setMensajeGuardado(""), 3000);
      }
    } catch (err) {
      const mensajeError = err instanceof Error ? err.message : "Error al guardar laboratorio";
      setMensajeGuardado(mensajeError);
      setTimeout(() => setMensajeGuardado(""), 5000);
    }
  };

  const handleGuardarCantidad = async (
    section: "equipos" | "materiales" | "reactivos",
    itemId: string,
    cantidad: number
  ): Promise<{ éxito: boolean; mensaje: string }> => {
    if (!pedido) return { éxito: false, mensaje: "Error: Pedido no encontrado" };
    try {
      await apiPedidos.updateCantidadRecurso(pedido.id, Number(itemId), cantidad, section);
      return { éxito: true, mensaje: "Cantidad actualizada correctamente" };
    } catch (err) {
      const mensaje = err instanceof Error ? err.message : "Error al guardar cantidad";
      return { éxito: false, mensaje };
    }
  };

  const handleEliminarRecurso = async (
    section: "equipos" | "materiales" | "reactivos",
    itemId: string
  ): Promise<{ éxito: boolean; mensaje: string }> => {
    if (!pedido) return { éxito: false, mensaje: "Error: Pedido no encontrado" };
    try {
      await apiPedidos.eliminarRecursoEvaluacion(pedido.id, Number(itemId), section);
      return { éxito: true, mensaje: "Recurso eliminado del pedido correctamente" };
    } catch (err) {
      const mensaje = err instanceof Error ? err.message : "Error al eliminar recurso";
      return { éxito: false, mensaje };
    }
  };

  const handleJustificacionChange = async (value: string) => {
    setJustificacion(value);
    setErrorSinJustificacion(false);
    if (!pedido) return;
    try {
      await apiPedidos.updateJustificacionEvaluacion(pedido.id, value);
    } catch (err) {
      console.error("Error al guardar justificación:", err);
    }
  };

  const handleAbrirDialog = (accion: "aprobado" | "rechazado") => {
    if (!pedido) return;

    if (pedido.estado !== "En Curso") {
      setMensajeRestriccion(
        `No es posible ${accion === "aprobado" ? "aprobar" : "rechazar"} el pedido. ` +
        `El pedido se encuentra en estado "${pedido.estado}". Solo los pedidos en estado "En Curso" pueden ser aprobados o rechazados.`
      );
      setModalRestriccionAbierto(true);
      return;
    }

    if (accion === "rechazado" && !justificacion.trim()) {
      setErrorSinJustificacion(true);
      return;
    }

    setErrorSinJustificacion(false);
    setAccionPendiente(accion);
    setDialogAbierto(true);
  };

  const handleConfirmarAccion = async () => {
    if (!accionPendiente || !pedido) return;

    if (accionPendiente === "rechazado" && !justificacion.trim()) {
      setMensajeGuardado("Debe proporcionar una justificación para rechazar el pedido.");
      setTimeout(() => setMensajeGuardado(""), 5000);
      return;
    }

    try {
      const nuevoEstado = accionPendiente === "aprobado" ? "Aceptado" : "Rechazado";

      if (accionPendiente === "aprobado") {
        const equipos = pedido.pedidoRecursos?.filter(
          pr => pr.recurso.tipo?.nombre?.toLowerCase() === 'equipo'
        ) || [];
        
        const materiales = pedido.pedidoRecursos?.filter(
          pr => pr.recurso.tipo?.nombre?.toLowerCase() === 'material'
        ) || [];
        
        const reactivos = pedido.pedidoRecursos?.filter(
          pr => pr.recurso.tipo?.nombre?.toLowerCase() === 'reactivo'
        ) || [];

        const movimientos = [];

        for (const eq of equipos) {
          movimientos.push(
            apiStock.createMovimiento({
              recursoId: eq.recurso.id,
              cantidad: eq.cantidad,
              tipo: 'uso',
            })
          );
        }

        for (const mat of materiales) {
          movimientos.push(
            apiStock.createMovimiento({
              recursoId: mat.recurso.id,
              cantidad: mat.cantidad,
              tipo: 'descarte',
            })
          );
        }

        for (const react of reactivos) {
          movimientos.push(
            apiStock.createMovimiento({
              recursoId: react.recurso.id,
              cantidad: react.cantidad,
              tipo: 'descarte',
            })
          );
        }

        await Promise.all(movimientos);
      }

      await apiPedidos.updateEstado(pedido.id, nuevoEstado);

      setPedido({ ...pedido, estado: nuevoEstado });

      setDialogAbierto(false);
      setMensajeGuardado(
        accionPendiente === "aprobado"
          ? "Pedido aprobado exitosamente."
          : "Pedido rechazado."
      );

      setTimeout(() => {
        navigate(-1);
      }, 1500);
    } catch (err) {
      console.error("Error al actualizar estado:", err);
      const mensajeError = err instanceof Error ? err.message : "Error al guardar los cambios.";
      setMensajeGuardado(mensajeError);
      setTimeout(() => setMensajeGuardado(""), 5000);
    }
  };

  const handleCancelarDialog = () => {
    setDialogAbierto(false);
    setTimeout(() => setAccionPendiente(null), 300);
  };

  const handleVolver = () => navigate(-1);

  const hayConflictosCriticos = !verificacion.esAprobable;
  const puedeAprobar = !hayConflictosCriticos && laboratorio !== "";

  const laboratoriosFiltrados = useMemo(() => {
    if (!pedido) return [];
    return laboratorios.filter(lab => lab.capacidad >= pedido.cantidadAlumnos);
  }, [laboratorios, pedido]);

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
        <Typography variant="h5" color="error">
          Error al cargar el pedido
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          {error || "El pedido no existe o no se encontró."}
        </Typography>
        <Button sx={{ mt: 2 }} onClick={() => navigate(-1)}>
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
          Evaluar Pedido #{pedido.id}
        </Typography>
        <Chip
          label={pedido.estado}
          color={pedido.estado === "Pendiente" ? "warning" : pedido.estado === "En Curso" ? "info" : pedido.estado === "Aceptado" ? "success" : "error"}
          size="small"
          sx={{ fontWeight: 600 }}
        />
      </Box>

      <Box sx={{ mb: 3 }}>
        <DetallesGenerales pedido={pedido} />
      </Box>

      <Paper variant="outlined" sx={{ p: 3, mb: 4, borderRadius: 2 }}>
        <Typography variant="h6" sx={{ mb: 3, fontWeight: 700 }}>
          Verificación de Disponibilidad
        </Typography>
        <PanelDisponibilidad verificacion={verificacion} />
      </Paper>

      <SelectorLaboratorio
        laboratorios={laboratorios}
        laboratoriosFiltrados={laboratoriosFiltrados}
        laboratorioInicial={laboratorio}
        capacidadRequerida={pedido?.cantidadAlumnos ?? 0}
        editable={(pedido?.estado ?? "") === "En Curso"}
        mensajeGuardado={mensajeGuardado}
        onGuardarLaboratorio={handleGuardarLaboratorio}
        onHayCambiosSinGuardar={handleHayCambiosSinGuardar}
      />

      <RecursosEditables
        equiposIniciales={equiposEditados}
        materialesIniciales={materialesEditados}
        reactivosIniciales={reactivosEditados}
        verificacion={verificacion}
        stockPorRecurso={stockPorRecurso}
        editable={(pedido?.estado ?? "") === "En Curso"}
        onGuardarCantidad={handleGuardarCantidad}
        onEliminarRecurso={handleEliminarRecurso}
        onRecursosChange={handleRecursosChange}
        onActualizarCantidadOriginal={actualizarCantidadOriginal}
        onHayCambiosSinGuardar={handleHayCambiosSinGuardar}
      />

      <JustificacionEvaluacion
        justificacionInicial={justificacion}
        onJustificacionChange={handleJustificacionChange}
        accionPendiente={accionPendiente}
        editable={(pedido?.estado ?? "") === "En Curso"}
        errorSinJustificacion={errorSinJustificacion}
      />

      <AccionesEvaluacion
        puedeAprobar={puedeAprobar}
        hayConflictosCriticos={hayConflictosCriticos}
        hayCambiosSinGuardar={hayCambiosSinGuardar}
        estadoPedido={pedido?.estado}
        onAprobar={() => handleAbrirDialog("aprobado")}
        onRechazar={() => handleAbrirDialog("rechazado")}
        onVolver={handleVolver}
      />

      {/* Dialog de restricción */}
      <Dialog
        open={modalRestriccionAbierto}
        onClose={() => setModalRestriccionAbierto(false)}
      >
        <DialogTitle color="warning">
          Acción no permitida
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            {mensajeRestriccion}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setModalRestriccionAbierto(false)} variant="contained">
            Aceptar
          </Button>
        </DialogActions>
      </Dialog>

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