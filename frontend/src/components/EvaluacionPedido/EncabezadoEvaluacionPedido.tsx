import { Box, Chip, IconButton, Typography, Tooltip } from "@mui/material";
import { ArrowBack } from "@mui/icons-material";

interface EncabezadoEvaluacionPedidoProps {
  pedidoId: number;
  estado: string;
  onVolver: () => void;
}

export function EncabezadoEvaluacionPedido({ pedidoId, estado, onVolver }: EncabezadoEvaluacionPedidoProps) {
  return (
    <Box sx={{ mb: 3, display: "flex", flexWrap: "wrap", alignItems: "center", gap: 1 }}>
      <Tooltip title="Volver al pedido">
        <IconButton onClick={onVolver} size="small">
          <ArrowBack />
        </IconButton>
      </Tooltip>
      <Typography variant="h5" component="h1" sx={{ fontWeight: 700, flex: "1 1 auto", minWidth: "150px" }}>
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
        sx={{ fontWeight: 600 }}
      />
    </Box>
  );
}
