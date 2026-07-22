import { Box, Chip, CircularProgress, Container, IconButton, Tooltip, Typography, Button } from "@mui/material";
import { ArrowBackOutlined, AssignmentOutlined } from "@mui/icons-material";
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import { getCurrentUser } from "../utils/auth";
import { usePostClase, type DescarteTarget } from "../hooks/usePostClase";
import type { EquipoInstancia } from "../services/api";
import { useSnackbar } from "../hooks/useSnackbar";
import { DetallesGenerales } from "../components/DetallesGenerales";
import { MaterialesDescarteTable } from "../components/PostClase/MaterialesDescarteTable";
import { EquiposEstadoTable } from "../components/PostClase/EquiposEstadoTable";
import { DescarteDialog } from "../components/PostClase/DescarteDialog";
import { EstadoEquipoDialog } from "../components/PostClase/EstadoEquipoDialog";
import { ConfirmarMantenimientoDialog } from "../components/PostClase/ConfirmarMantenimientoDialog";
import { DateRestrictionError, UnauthorizedError, ServerError } from "../components/ErrorDisplay";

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
  const currentUser = getCurrentUser();
  const { mostrarSnackbar } = useSnackbar();

  useEffect(() => {
    if (!loading && pedido && instancias.length > 0) {
      const enMantenimiento = instancias.filter((i) => i.estado === "mantenimiento");
      if (enMantenimiento.length > 0) {
        const texto = enMantenimiento
          .map((i) => `${getNombreTipo(i.recurso_id)}(#${i.id})`)
          .join(", ");
        mostrarSnackbar(`Hay equipo(s) que necesitan mantenimiento: ${texto}`, "warning");
      }
    }
  }, [loading, pedido, instancias]);

  // Validación de autorización durante render (no en useEffect)
  const isMantenimiento = currentUser?.role === "Mantenimiento";
  const hasPermission = pedido && isMantenimiento && pedido.personalMantenimientoId === currentUser?.personalMantenimientoId;
  const isToday = pedido && isMantenimiento && (() => {
    const hoy = new Date();
    const hoyStr = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, "0")}-${String(hoy.getDate()).padStart(2, "0")}`;
    return pedido.fecha === hoyStr;
  })();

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

  // Verificar autorización: permiso y fecha
  if (isMantenimiento) {
    if (pedido && !hasPermission) {
      return <UnauthorizedError onGoBack={() => navigate("/mantenimiento/pedidos")} />;
    }
    if (pedido && !isToday) {
      return <DateRestrictionError onGoBack={() => navigate("/mantenimiento/pedidos")} />;
    }
  }

  if (error && !pedido) {
    return <ServerError message={error} onRetry={() => window.location.reload()} onGoBack={() => navigate("/mantenimiento/pedidos")} />;
  }

  if (!pedido) {
    return <ServerError message="No se pudo cargar el pedido" onRetry={() => window.location.reload()} onGoBack={() => navigate("/mantenimiento/pedidos")} />;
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
