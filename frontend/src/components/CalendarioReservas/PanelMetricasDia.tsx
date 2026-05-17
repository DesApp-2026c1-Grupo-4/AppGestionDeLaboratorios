import { Box, LinearProgress, Paper, Typography } from "@mui/material";
import type { PedidoResponse } from "../../services/api";

interface PanelMetricasDiaProps {
  pedidosDelDia: PedidoResponse[];
}

export function PanelMetricasDia({ pedidosDelDia }: PanelMetricasDiaProps) {
  const totalActivos = pedidosDelDia.filter((pedido) => pedido.estado?.toLowerCase() !== "rechazado").length;
  const confirmados = pedidosDelDia.filter((pedido) => pedido.estado?.toLowerCase() === "aceptado").length;
  const ocupacion = totalActivos > 0 ? Math.round((confirmados / totalActivos) * 100) : 0;
  const nivelOcupacion = ocupacion >= 75 ? "Alto" : ocupacion >= 50 ? "Medio" : "Bajo";

  const contadores = [
    { label: "CONFIRMADOS", color: "success.main", bg: "success.lighter", border: "success.light", value: confirmados },
    { label: "EN CURSO", color: "info.main", bg: "info.lighter", border: "info.main", value: pedidosDelDia.filter((pedido) => pedido.estado?.toLowerCase() === "en curso").length },
    { label: "PENDIENTES", color: "warning.main", bg: "warning.lighter", border: "warning.main", value: pedidosDelDia.filter((pedido) => pedido.estado?.toLowerCase() === "pendiente").length },
    { label: "RECHAZADOS", color: "error.main", bg: "error.lighter", border: "error.light", value: pedidosDelDia.filter((pedido) => pedido.estado?.toLowerCase() === "rechazado").length },
  ] as const;

  return (
    <Box sx={{ width: { xs: "100%", lg: 280 }, flexShrink: 0 }}>
      <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
          <Typography variant="caption" sx={{ fontWeight: 700, color: "text.secondary" }}>
            OCUPACIÓN
          </Typography>
          <Typography variant="caption" sx={{ fontWeight: 700, color: "primary.main" }}>
            {nivelOcupacion} ({ocupacion}%)
          </Typography>
        </Box>
        <LinearProgress variant="determinate" value={ocupacion} />
      </Paper>

      <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1 }}>
        {contadores.map((contador) => (
          <Paper
            key={contador.label}
            variant="outlined"
            sx={{ p: 1.5, textAlign: "center", bgcolor: contador.bg, borderColor: contador.border }}
          >
            <Typography variant="caption" sx={{ fontWeight: 700, color: contador.color, display: "block" }}>
              {contador.label}
            </Typography>
            <Typography variant="h6" sx={{ fontWeight: 700, color: contador.color }}>
              {contador.value}
            </Typography>
          </Paper>
        ))}
      </Box>
    </Box>
  );
}
