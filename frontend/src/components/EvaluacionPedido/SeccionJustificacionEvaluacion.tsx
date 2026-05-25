import { JustificacionEvaluacion } from "./JustificacionEvaluacion";

interface SeccionJustificacionEvaluacionProps {
  justificacionInicial: string;
  accionPendiente: "aprobado" | "rechazado" | null;
  editable?: boolean;
  errorSinJustificacion?: boolean;
  onJustificacionChange: (value: string) => void;
}

export function SeccionJustificacionEvaluacion({
  justificacionInicial,
  accionPendiente,
  editable = true,
  errorSinJustificacion = false,
  onJustificacionChange,
}: SeccionJustificacionEvaluacionProps) {
  return (
    <JustificacionEvaluacion
      justificacionInicial={justificacionInicial}
      accionPendiente={accionPendiente}
      editable={editable}
      errorSinJustificacion={errorSinJustificacion}
      onJustificacionChange={onJustificacionChange}
    />
  );
}
