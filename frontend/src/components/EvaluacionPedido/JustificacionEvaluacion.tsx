import { Paper, TextField, Typography } from "@mui/material";

interface JustificacionEvaluacionProps {
  justificacion: string;
  onChange: (value: string) => void;
  accionPendiente: "aprobado" | "rechazado" | null;
}

export function JustificacionEvaluacion({ justificacion, onChange, accionPendiente }: JustificacionEvaluacionProps) {
  return (
    <Paper variant="outlined" sx={{ p: 3, mb: 4, borderRadius: 2 }}>
      <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>
        Justificación de Evaluación
      </Typography>
      <Typography variant="body2" sx={{ color: "text.secondary", mb: 2 }}>
        Describa el análisis realizado sobre la disponibilidad de recursos y la viabilidad del pedido.
        {accionPendiente === "rechazado" && " Este campo es obligatorio para rechazar un pedido."}
      </Typography>
      <TextField
        label="Justificación"
        multiline
        fullWidth
        minRows={3}
        value={justificacion}
        onChange={(event) => onChange(event.target.value)}
        error={accionPendiente === "rechazado" && !justificacion.trim()}
        helperText={
          accionPendiente === "rechazado" && !justificacion.trim()
            ? "Debe proporcionar una justificación para rechazar el pedido."
            : ""
        }
        placeholder="Ej: El laboratorio seleccionado no cuenta con la capacidad suficiente..."
      />
    </Paper>
  );
}