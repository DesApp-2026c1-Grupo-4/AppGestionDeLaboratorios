import type { ReactNode } from "react";
import { Box, Chip, Paper } from "@mui/material";
import type { EstadoColor } from "./types";

interface PedidoResumenChipProps {
  chipLabel: string;
  chipColor: EstadoColor;
  paperBackground: string;
  paperBorderColor: string;
  onClick?: () => void;
  children: ReactNode;
  action?: ReactNode;
}

export function PedidoResumenChip({
  chipLabel,
  chipColor,
  paperBackground,
  paperBorderColor,
  onClick,
  children,
  action,
}: PedidoResumenChipProps) {
  return (
    <Paper
      variant="outlined"
      onClick={onClick}
      sx={{
        p: 1.5,
        bgcolor: paperBackground,
        borderColor: paperBorderColor,
        cursor: onClick ? "pointer" : "default",
        "&:hover": { boxShadow: onClick ? 2 : 0 },
      }}
    >
      <Chip label={chipLabel} size="small" color={chipColor} variant="outlined" sx={{ mb: 0.5, display: "block" }} />
      {children}
      {action ? (
        <Box sx={{ mt: 0.5, display: "flex", flexWrap: "wrap", gap: 0.5 }}>
          {action}
        </Box>
      ) : null}
    </Paper>
  );
}
