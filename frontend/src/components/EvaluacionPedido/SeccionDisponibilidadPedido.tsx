import { Paper, Typography } from "@mui/material";
import { PanelDisponibilidad } from "./PanelDisponibilidad";
import type { VerificacionDisponibilidad } from "../../types";

interface SeccionDisponibilidadPedidoProps {
  verificacion: VerificacionDisponibilidad;
}

export function SeccionDisponibilidadPedido({ verificacion }: SeccionDisponibilidadPedidoProps) {
  return (
    <Paper variant="outlined" sx={{ p: 3, mb: 4, borderRadius: 2 }}>
      <Typography variant="h6" sx={{ mb: 3, fontWeight: 700 }}>
        Verificación de Disponibilidad
      </Typography>
      <PanelDisponibilidad verificacion={verificacion} />
    </Paper>
  );
}
