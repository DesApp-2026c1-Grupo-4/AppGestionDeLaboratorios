import { Box, Button, Paper, Alert, Typography } from "@mui/material";
import { CheckCircle, Cancel } from "@mui/icons-material";

interface AccionesEvaluacionProps {
  puedeAprobar: boolean;
  hayConflictosCriticos: boolean;
  mensajeGuardado: string;
  hayCambiosSinGuardar: boolean;
  estadoPedido?: string;
  onAprobar: () => void;
  onRechazar: () => void;
  onVolver: () => void;
}

export function AccionesEvaluacion({
  puedeAprobar,
  hayConflictosCriticos,
  mensajeGuardado,
  hayCambiosSinGuardar,
  estadoPedido,
  onAprobar,
  onRechazar,
  onVolver,
}: AccionesEvaluacionProps) {
  const puedeAccionar = estadoPedido === "En Curso" && !hayCambiosSinGuardar;
  const canApprobar = puedeAprobar && puedeAccionar;
  const canRechazar = puedeAccionar;

  return (
    <Paper variant="outlined" sx={{ p: 3, borderRadius: 2 }}>
      <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, gap: 2 }}>
        <Button
          variant="contained"
          color="success"
          startIcon={<CheckCircle />}
          onClick={onAprobar}
          disabled={!canApprobar}
          sx={{ textTransform: "none", flex: 1 }}
        >
          Aprobar Pedido
        </Button>
        <Button
          variant="contained"
          color="error"
          startIcon={<Cancel />}
          onClick={onRechazar}
          disabled={!canRechazar}
          sx={{ textTransform: "none", flex: 1 }}
        >
          Rechazar Pedido
        </Button>
        <Button variant="outlined" onClick={onVolver} sx={{ textTransform: "none", flex: 1 }}>
          Volver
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

      {hayCambiosSinGuardar && (
        <Alert severity="warning" sx={{ mt: 2 }}>
          <Typography variant="body2">
            Hay cambios sin guardar. Guarde los cambios antes de aprobar o rechazar el pedido.
          </Typography>
        </Alert>
      )}

      {mensajeGuardado && (
        <Alert 
          severity={mensajeGuardado.toLowerCase().includes('error') ? 'error' : 'success'} 
          sx={{ mt: 2 }}
        >
          <Typography variant="body2">{mensajeGuardado}</Typography>
        </Alert>
      )}
    </Paper>
  );
}