import { Alert, Box, Chip, CircularProgress, Container, IconButton, Snackbar, Tooltip, Typography, Button } from "@mui/material";
import { ArrowBack } from "@mui/icons-material";
import { useParams, useNavigate } from "react-router";
import { usePostClase, type DescarteTarget } from "../hooks/usePostClase";
import { DetallesGenerales } from "../components/DetallesGenerales";
import { MaterialesDescarteTable } from "../components/PostClase/MaterialesDescarteTable";
import { EquiposEstadoTable } from "../components/PostClase/EquiposEstadoTable";
import { DescarteDialog } from "../components/PostClase/DescarteDialog";
import { EstadoEquipoDialog } from "../components/PostClase/EstadoEquipoDialog";

export function PostClase() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const {
    loading,
    error,
    pedido,
    instancias,
    historialEquiposMap,
    historialEditando,
    materialesPedido,
    equiposPedido,
    descarteTarget,
    equipoTarget,
    mensajeOk,
    setDescarteTarget,
    setEquipoTarget,
    setHistorialEditando,
    setMensajeOk,
    handleConfirmarDescarte,
    handleConfirmarCambioEstado,
    handleEliminarHistorial,
    handleEliminarDescarte,
    handleVolver,
    getExistente,
    getExistentesParaTipo,
    getUnidad,
    getNombreTipo,
    getCantidadMaximaDescarte,
    getEdificiosParaRecurso,
  } = usePostClase(id);

  const handleRegistrarDescarte = (target: DescarteTarget) => {
    setDescarteTarget(target);
  };

  const handleReportarEquipo = (inst: import("../services/api").EquipoInstancia) => {
    setEquipoTarget(inst);
    const existente = historialEquiposMap.get(inst.id);
    setHistorialEditando(existente ?? null);
  };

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
        <Button sx={{ mt: 2 }} onClick={() => navigate("/pedidos")}>Volver</Button>
      </Container>
    );
  }

  if (pedido.estado !== "Aceptado") {
    return (
      <Container maxWidth="md" sx={{ py: 6 }}>
        <Typography variant="h5" gutterBottom>Post-clase no disponible</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          La gestión post-clase solo está disponible para pedidos en estado Aceptado.
        </Typography>
        <Button variant="outlined" onClick={() => navigate(`/pedidos/${pedido.id}`)}>Volver al pedido</Button>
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
        <Typography variant="h5" component="h1" sx={{ fontWeight: 700, flex: "1 1 auto", minWidth: 150 }}>
          Post-clase — Pedido #{pedido.id}
        </Typography>
        <Chip label={pedido.estado} color="success" size="small" sx={{ fontWeight: 600 }} />
      </Box>

      <Box sx={{ mb: 4 }}>
        <DetallesGenerales pedido={pedido} />
      </Box>

      <Snackbar
        open={!!mensajeOk}
        autoHideDuration={3000}
        onClose={() => setMensajeOk("")}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
      >
        <Alert severity="success" onClose={() => setMensajeOk("")}>
          {mensajeOk}
        </Alert>
      </Snackbar>

      <MaterialesDescarteTable
        materiales={materialesPedido}
        getExistentesParaTipo={getExistentesParaTipo}
        getUnidad={getUnidad}
        getCantidadMaximaDescarte={getCantidadMaximaDescarte}
        getEdificiosParaRecurso={getEdificiosParaRecurso}
        onRegistrar={handleRegistrarDescarte}
      />

      <EquiposEstadoTable
        equiposPedido={equiposPedido}
        instancias={instancias}
        historialEquiposMap={historialEquiposMap}
        getNombreTipo={getNombreTipo}
        onReportar={handleReportarEquipo}
      />

      <DescarteDialog
        key={descarteTarget ? `${descarteTarget.recurso.id}-${descarteTarget.tipo}` : "closed"}
        open={!!descarteTarget}
        recursoNombre={descarteTarget?.recurso.nombre ?? ""}
        recursoUnidad={getUnidad(descarteTarget?.recurso.id ?? 0)}
        tipo={descarteTarget?.tipo ?? "expirado"}
        existente={descarteTarget ? getExistente(descarteTarget.recurso.id, descarteTarget.tipo, descarteTarget.edificioId) : null}
        existingEntries={descarteTarget?.existingEntries}
        edificioId={descarteTarget?.edificioId}
        edificiosDisponibles={descarteTarget?.edificiosDisponibles ?? []}
        onClose={() => setDescarteTarget(null)}
        onConfirmar={handleConfirmarDescarte}
        onEliminar={handleEliminarDescarte}
      />

      <EstadoEquipoDialog
        open={!!equipoTarget}
        instancia={equipoTarget}
        nombreTipo={equipoTarget ? getNombreTipo(equipoTarget.recurso_id) : ""}
        historialEditando={historialEditando}
        onClose={() => { setEquipoTarget(null); setHistorialEditando(null); }}
        onConfirmar={handleConfirmarCambioEstado}
        onEliminar={handleEliminarHistorial}
      />
    </Container>
  );
}
