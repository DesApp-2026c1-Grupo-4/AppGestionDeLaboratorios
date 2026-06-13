export function formatearCantidad(cantidad: number | string): string {
  return Number(cantidad).toString();
}

export function sugerirRedondeoMultiplos(cantidad: number): string {
  const floor = Math.floor(cantidad / 0.25) * 0.25;
  const ceil = Math.ceil(cantidad / 0.25) * 0.25;
  if (floor === ceil) return '';
  return `Usá ${floor.toFixed(2)} o ${ceil.toFixed(2)} en su lugar.`;
}
