import { Box, Button, Paper, Alert, Typography } from "@mui/material";
import { CheckCircle, Cancel } from "@mui/icons-material";

interface AccionesEvaluacionProps {
  puedeAprobar: boolean;
  hayConflictosCriticos: boolean;
  mensajeGuardado: string;
  onAprobar: () => void;
  onRechazar: () => void;
  onVolver: () => void;
}

export function AccionesEvaluacion({
  puedeAprobar,
  hayConflictosCriticos,
  mensajeGuardado,
  onAprobar,
  onRechazar,
  onVolver,
}: AccionesEvaluacionProps) {
  return (
    <Paper variant="outlined" sx={{ p: 3, borderRadius: 2 }}>
      <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
        <Button
          variant="contained"
          color="success"
          startIcon={<CheckCircle />}
          onClick={onAprobar}
          disabled={!puedeAprobar}
          sx={{ textTransform: "none" }}
        >
          Aprobar Pedido
        </Button>
        <Button
          variant="contained"
          color="error"
          startIcon={<Cancel />}
          onClick={onRechazar}
          disabled={!puedeAprobar}
          sx={{ textTransform: "none" }}
        >
          Rechazar Pedido
        </Button>
        <Button variant="outlined" onClick={onVolver} sx={{ textTransform: "none" }}>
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
  );
}