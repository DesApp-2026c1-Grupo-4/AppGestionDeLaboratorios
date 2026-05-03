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
  IconButton,
  Paper,
  Typography,
  Tooltip,
  CircularProgress,
} from "@mui/material";
import { ArrowBack } from "@mui/icons-material";
import { apiPedidos, apiLaboratorios, type PedidoResponse } from "../services/api";
import type { RecursoItem, Jornada } from "../types";
import type { SelectChangeEvent } from "@mui/material";
import { useDisponibilidad } from "../hooks/useDisponibilidad";
import { PanelDisponibilidad } from "../components/PanelDisponibilidad";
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

      {/* Panel de Disponibilidad */}
      <Paper variant="outlined" sx={{ p: 3, mb: 4, borderRadius: 2 }}>
        <Typography variant="h6" sx={{ mb: 3, fontWeight: 700 }}>
          Verificación de Disponibilidad
        </Typography>
        <PanelDisponibilidad verificacion={verificacion} />
      </Paper>

      <SelectorLaboratorio
        laboratorio={laboratorio}
        laboratorios={laboratorios}
        laboratoriosFiltrados={laboratoriosFiltrados}
        onChange={handleLaboratorioChange}
      />

      <RecursosEditables
        equipos={equipos}
        materiales={materiales}
        reactivos={reactivos}
        verificacion={verificacion}
        onCantidadChange={handleCantidadChange}
        onRemoveItem={handleRemoveItem}
      />

      <JustificacionEvaluacion
        justificacion={justificacion}
        onChange={setJustificacion}
        accionPendiente={accionPendiente}
      />

      <AccionesEvaluacion
        puedeAprobar={puedeAprobar}
        hayConflictosCriticos={hayConflictosCriticos}
        mensajeGuardado={mensajeGuardado}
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