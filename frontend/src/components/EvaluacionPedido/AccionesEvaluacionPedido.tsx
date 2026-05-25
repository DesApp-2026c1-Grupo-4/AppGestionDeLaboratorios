import { AccionesEvaluacion } from "./AccionesEvaluacion";

interface AccionesEvaluacionPedidoProps {
  puedeAprobar: boolean;
  hayConflictosCriticos: boolean;
  hayCambiosSinGuardar: boolean;
  estadoPedido?: string;
  onAprobar: () => void;
  onRechazar: () => void;
  onVolver: () => void;
}

export function AccionesEvaluacionPedido({
  puedeAprobar,
  hayConflictosCriticos,
  hayCambiosSinGuardar,
  estadoPedido,
  onAprobar,
  onRechazar,
  onVolver,
}: AccionesEvaluacionPedidoProps) {
  return (
    <AccionesEvaluacion
      puedeAprobar={puedeAprobar}
      hayConflictosCriticos={hayConflictosCriticos}
      hayCambiosSinGuardar={hayCambiosSinGuardar}
      estadoPedido={estadoPedido}
      onAprobar={onAprobar}
      onRechazar={onRechazar}
      onVolver={onVolver}
    />
  );
}
