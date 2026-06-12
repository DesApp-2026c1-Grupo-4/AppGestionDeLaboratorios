export function formatearCantidad(cantidad: number | string, tipo?: string): string {
  const num = Number(cantidad);
  if (tipo === 'reactivo' || tipo === 'sustancia_basica') {
    return num.toFixed(2);
  }
  return Math.round(num).toString();
}
