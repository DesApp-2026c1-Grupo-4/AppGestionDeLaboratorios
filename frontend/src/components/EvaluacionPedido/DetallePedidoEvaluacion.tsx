import { Box } from "@mui/material";
import { DetallesGenerales } from "../DetallesGenerales";
import type { PedidoResponse } from "../../services/api";

interface DetallePedidoEvaluacionProps {
  pedido: PedidoResponse;
}

export function DetallePedidoEvaluacion({ pedido }: DetallePedidoEvaluacionProps) {
  return (
    <Box sx={{ mb: 3 }}>
      <DetallesGenerales pedido={pedido} />
    </Box>
  );
}
