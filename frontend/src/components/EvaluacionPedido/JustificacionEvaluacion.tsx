import { useState } from "react";
import { Paper, TextField, Typography } from "@mui/material";

interface JustificacionEvaluacionProps {
  justificacionInicial: string;
  accionPendiente: "aprobado" | "rechazado" | null;
  editable?: boolean;
  errorSinJustificacion?: boolean;
  onJustificacionChange: (value: string) => void;
}

export function JustificacionEvaluacion({ justificacionInicial, accionPendiente, editable = true, errorSinJustificacion = false, onJustificacionChange }: JustificacionEvaluacionProps) {
  const [justificacion, setJustificacion] = useState(justificacionInicial);

  const handleChange = (value: string) => {
    setJustificacion(value);
    onJustificacionChange(value);
  };

  const showError = (accionPendiente === "rechazado" && !justificacion.trim()) || errorSinJustificacion;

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
        onChange={(event) => handleChange(event.target.value)}
        disabled={!editable}
        error={showError}
        helperText={
          showError
            ? "Debe proporcionar una justificación para rechazar el pedido."
            : ""
        }
        placeholder="Ej: El laboratorio seleccionado no cuenta con la capacidad suficiente..."
      />
    </Paper>
  );
}