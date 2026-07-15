import { Box, Chip, CircularProgress, Container, IconButton, Tooltip, Typography, Button } from "@mui/material";
import { ArrowBackOutlined, AssignmentOutlined } from "@mui/icons-material";
import { useState } from "react";
import { useParams, useNavigate } from "react-router";
import { usePostClase, type DescarteTarget } from "../hooks/usePostClase";
import { DetallesGenerales } from "../components/DetallesGenerales";
import { MaterialesDescarteTable } from "../components/PostClase/MaterialesDescarteTable";
import { EquiposEstadoTable } from "../components/PostClase/EquiposEstadoTable";
import { DescarteDialog } from "../components/PostClase/DescarteDialog";
import { EstadoEquipoDialog } from "../components/PostClase/EstadoEquipoDialog";
import { ConfirmarMantenimientoDialog } from "../components/PostClase/ConfirmarMantenimientoDialog";
import type { EquipoInstancia } from "../services/api";

export function PostClase() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const {
    loading,
    error,
    pedido,
    instancias,
    reportesEquiposMap,
    completadosEquiposMap,
    historialEditando,
    materialesPedido,
    equiposPedido,
    descarteTarget,
    equipoTarget,
    setDescarteTarget,
    setEquipoTarget,
    setHistorialEditando,
    handleConfirmarDescarte,
    handleConfirmarCambioEstado,
    handleEliminarHistorial,
    handleEliminarDescarte,
    completarMantenimientoEquipo,
    handleEliminarCompletado,
    handleVolver,
    getExistente,
    getExistentesParaTipo,
    getUnidad,
    getNombreTipo,
    getCantidadMaximaDescarte,
    getEdificiosParaRecurso,
  } = usePostClase(id);

  const [mantenimientoConfirm, setMantenimientoConfirm] = useState<{ instancia: EquipoInstancia; modo: "completar" | "deshacer" } | null>(null);

  const handleRegistrarDescarte = (target: DescarteTarget) => {
    setDescarteTarget(target);
  };

  const handleReportarEquipo = (inst: import("../services/api").EquipoInstancia) => {
    setEquipoTarget(inst);
    const existente = reportesEquiposMap.get(inst.id);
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
        <Button variant="outlined" sx={{ mt: 2, bgcolor: "white", borderColor: "grey.300", textTransform: "none", fontWeight: 700 }} onClick={() => navigate("/pedidos")}>Volver</Button>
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
        <Button variant="outlined" sx={{ bgcolor: "white", borderColor: "grey.300", textTransform: "none", fontWeight: 700 }} onClick={() => navigate(`/pedidos/${pedido.id}`)}>Volver al pedido</Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ mb: 3 }}>
        <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}>
          <Tooltip title="Volver al listado">
            <IconButton onClick={handleVolver} size="small" sx={{ mt: 0.25 }}>
              <ArrowBackOutlined />
            </IconButton>
          </Tooltip>
          <AssignmentOutlined color="primary" sx={{ fontSize: 28, mt: 0.25 }} />
          <Box sx={{ flex: 1, minWidth: 200 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flexWrap: "wrap" }}>
              <Typography variant="h5" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                Reporte post-clase — Pedido #{pedido.id}
              </Typography>
              <Chip label={pedido.estado} color="success" size="small" variant="outlined" sx={{ fontWeight: 600, borderRadius: 1.5 }} />
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
              Registrá novedades, descartes y estados de equipos posteriores a la clase.
            </Typography>
          </Box>
        </Box>
      </Box>

      <Box sx={{ mb: 4 }}>
        <DetallesGenerales pedido={pedido} />
      </Box>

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
        reportesEquiposMap={reportesEquiposMap}
        completadosEquiposMap={completadosEquiposMap}
        getNombreTipo={getNombreTipo}
        onReportar={handleReportarEquipo}
        onCompletarMantenimiento={(inst) => {
          const modo = completadosEquiposMap.has(inst.id) ? "deshacer" : "completar";
          setMantenimientoConfirm({ instancia: inst, modo });
        }}
      />

      <ConfirmarMantenimientoDialog
        open={!!mantenimientoConfirm}
        instancia={mantenimientoConfirm?.instancia ?? null}
        nombreTipo={mantenimientoConfirm?.instancia ? getNombreTipo(mantenimientoConfirm.instancia.recurso_id) : ""}
        modo={mantenimientoConfirm?.modo ?? "completar"}
        onConfirmar={async (equipoId) => {
          await completarMantenimientoEquipo(equipoId);
          setMantenimientoConfirm(null);
        }}
        onEliminar={async (equipoId) => {
          const completado = completadosEquiposMap.get(equipoId);
          if (completado) await handleEliminarCompletado(completado.id, equipoId);
          setMantenimientoConfirm(null);
        }}
        onClose={() => setMantenimientoConfirm(null)}
      />

      <DescarteDialog
        key={descarteTarget ? `${descarteTarget.recurso.id}-${descarteTarget.tipo}` : "closed"}
        open={!!descarteTarget}
        recursoNombre={descarteTarget?.recurso.nombre ?? ""}
        recursoUnidad={getUnidad(descarteTarget?.recurso.id ?? 0)}
        tipo={descarteTarget?.tipo ?? "expirado"}
        esReactivo={descarteTarget?.recurso.tipo_nombre === 'reactivo'}
        existente={descarteTarget ? getExistente(descarteTarget.recurso.id, descarteTarget.tipo, descarteTarget.edificioId) : null}
        existingEntries={descarteTarget?.existingEntries}
        edificioId={descarteTarget?.edificioId}
        edificiosDisponibles={descarteTarget?.edificiosDisponibles ?? []}
        onClose={() => setDescarteTarget(null)}
        onConfirmar={handleConfirmarDescarte}
        onEliminar={handleEliminarDescarte}
      />

      <EstadoEquipoDialog
        key={`${!!equipoTarget}-${historialEditando?.id ?? "nuevo"}-${equipoTarget?.id ?? "none"}`}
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
