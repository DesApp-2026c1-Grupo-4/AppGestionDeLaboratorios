export function formatearCantidad(cantidad: number | string): string {
  return Number(Number(cantidad).toFixed(3)).toString();
}
