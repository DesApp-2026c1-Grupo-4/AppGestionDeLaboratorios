import { ListaPedidos } from "./ListaPedidos";

export function MantenimientoPedidos() {

  return (
    <ListaPedidos title="Pedidos aceptados" initialEstado="Aceptado" hideEstadoControl hiddenEstadoOption="Aceptado" />
  );
}
