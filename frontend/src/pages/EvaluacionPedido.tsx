import { useMemo, useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Alert,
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
import { apiPedidos, apiLaboratorios, type PedidoResponse } from "../services/api";
import type { Jornada, RecursoItem } from "../types";
import { useDisponibilidad } from "../hooks/useDisponibilidad";
import { PanelDisponibilidad } from "../components/PanelDisponibilidad";
import { DetallesGenerales } from "../components/DetallesGenerales";
import { SelectorLaboratorio } from "../components/EvaluacionPedido/SelectorLaboratorio";
import { RecursosEditables } from "../components/EvaluacionPedido/RecursosEditables";
import { JustificacionEvaluacion } from "../components/EvaluacionPedido/JustificacionEvaluacion";
import { AccionesEvaluacion } from "../components/EvaluacionPedido/AccionesEvaluacion";

const simulateApiCall = (field: string, value: unknown) => {
  console.log(`[API CALL] Guardando ${field}:`, value);
};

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
  const [accionPendiente, setAccionPendiente] = useState<"aprobado" | "rechazado" | null>(null);
  const [mensajeGuardado, setMensajeGuardado] = useState("");
  const [equiposEditados, setEquiposEditados] = useState<RecursoItem[]>([]);
  const [materialesEditados, setMaterialesEditados] = useState<RecursoItem[]>([]);
  const [reactivosEditados, setReactivosEditados] = useState<RecursoItem[]>([]);
  const [hayCambiosSinGuardar, setHayCambiosSinGuardar] = useState(false);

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

        setEquiposEditados(pedidoData.pedidoRecursos.filter(pr => pr.recurso.tipo.nombre === "equipo").map(pr => ({ id: String(pr.recurso.id), nombre: pr.recurso.nombre, cantidad: pr.cantidad })));
        setMaterialesEditados(pedidoData.pedidoRecursos.filter(pr => pr.recurso.tipo.nombre === "material").map(pr => ({ id: String(pr.recurso.id), nombre: pr.recurso.nombre, cantidad: pr.cantidad })));
        setReactivosEditados(pedidoData.pedidoRecursos.filter(pr => pr.recurso.tipo.nombre === "reactivo").map(pr => ({ id: String(pr.recurso.id), nombre: pr.recurso.nombre, cantidad: pr.cantidad })));
      } catch (err) {
        setError("Error al cargar el pedido");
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
  });

  const handleRecursosChange = (equipos: RecursoItem[], materiales: RecursoItem[], reactivos: RecursoItem[]) => {
    setEquiposEditados(equipos);
    setMaterialesEditados(materiales);
    setReactivosEditados(reactivos);
  };

  const handleLaboratorioChange = (laboratorio: string) => {
    simulateApiCall("laboratorio", laboratorio);
  };

  const handleGuardarCantidad = (section: "equipos" | "materiales" | "reactivos", itemId: string, cantidad: number) => {
    console.log(`[API CALL] Guardar cantidad - ${section} ${itemId}:`, cantidad);
  };

  const handleEliminarRecurso = (section: "equipos" | "materiales" | "reactivos", itemId: string) => {
    simulateApiCall(`${section}_${itemId}_removed`, true);
  };

  const handleJustificacionChange = (value: string) => {
    setJustificacion(value);
    simulateApiCall("justificacion", value);
  };

  const handleAbrirDialog = ( accion: "aprobado" | "rechazado") => {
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
        navigate(-1);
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
        <Typography variant="h5">Pedido no encontrado</Typography>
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
          color={pedido.estado === "Pendiente" ? "warning" : pedido.estado === "Aceptado" ? "success" : "error"}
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

      <Alert severity="warning" sx={{ mb: 3 }}>
        Los campos a continuación se guardan automáticamente. Cualquier cambio realizado será registrado inmediatamente.
      </Alert>

      <SelectorLaboratorio
        laboratorios={laboratorios}
        laboratoriosFiltrados={laboratoriosFiltrados}
        laboratorioInicial={laboratorio}
        capacidadRequerida={pedido?.cantidadAlumnos ?? 0}
        onLaboratorioChange={handleLaboratorioChange}
        onGuardarLaboratorio={handleLaboratorioChange}
        onHayCambiosSinGuardar={handleHayCambiosSinGuardar}
      />

      <RecursosEditables
        equiposIniciales={equiposEditados}
        materialesIniciales={materialesEditados}
        reactivosIniciales={reactivosEditados}
        verificacion={verificacion}
        onGuardarCantidad={handleGuardarCantidad}
        onEliminarRecurso={handleEliminarRecurso}
        onRecursosChange={handleRecursosChange}
        onHayCambiosSinGuardar={handleHayCambiosSinGuardar}
      />

      <JustificacionEvaluacion
        justificacionInicial={justificacion}
        onJustificacionChange={handleJustificacionChange}
        accionPendiente={accionPendiente}
      />

      <AccionesEvaluacion
        puedeAprobar={puedeAprobar}
        hayConflictosCriticos={hayConflictosCriticos}
        mensajeGuardado={mensajeGuardado}
        hayCambiosSinGuardar={hayCambiosSinGuardar}
        onAprobar={() => handleAbrirDialog("aprobado")}
        onRechazar={() => handleAbrirDialog("rechazado")}
        onVolver={handleVolver}
      />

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