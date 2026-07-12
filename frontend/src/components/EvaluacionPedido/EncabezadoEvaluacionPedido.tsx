import { Box, Chip, IconButton, Typography, Tooltip } from "@mui/material";
import { ArrowBackOutlined, RateReviewOutlined } from "@mui/icons-material";

interface EncabezadoEvaluacionPedidoProps {
  pedidoId: number;
  estado: string;
  onVolver: () => void;
}

export function EncabezadoEvaluacionPedido({ pedidoId, estado, onVolver }: EncabezadoEvaluacionPedidoProps) {
  return (
    <Box sx={{ mb: 3 }}>
      <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}>
        <Tooltip title="Volver al pedido">
          <IconButton onClick={onVolver} size="small" sx={{ mt: 0.25 }}>
            <ArrowBackOutlined />
          </IconButton>
        </Tooltip>
        <RateReviewOutlined color="primary" sx={{ fontSize: 28, mt: 0.25 }} />
        <Box sx={{ flex: 1, minWidth: 200 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flexWrap: "wrap" }}>
            <Typography variant="h5" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
              Evaluar Pedido #{pedidoId}
            </Typography>
            <Chip
              label={estado}
              color={
                estado === "Pendiente"
                  ? "warning"
                  : estado === "En Curso"
                    ? "info"
                    : estado === "Aceptado"
                      ? "success"
                      : "error"
              }
              size="small"
              variant="outlined"
              sx={{ fontWeight: 600, borderRadius: 1.5 }}
            />
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
            Revisá los recursos y gestioná la aprobación del pedido.
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
