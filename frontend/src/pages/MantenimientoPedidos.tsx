import { ListaPedidos } from "./ListaPedidos";
import { getCurrentUser } from "../utils/auth";

export function MantenimientoPedidos() {
  const currentUser = getCurrentUser();
  const personalMantenimientoId = currentUser?.personalMantenimientoId;

  return (
    <ListaPedidos
      title="Pedidos aceptados"
      initialEstado="Aceptado"
      hideEstadoControl
      hiddenEstadoOption="Aceptado"
      personalMantenimientoId={personalMantenimientoId}
    />
  );
}
