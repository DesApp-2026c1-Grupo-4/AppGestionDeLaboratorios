import type { ReactNode } from "react";
import {
  Box,
  Chip,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableRow,
  Typography,
} from "@mui/material";
import type { RecursoItem } from "../types";
import { formatearCantidad } from "../utils/formatearCantidad";

// ──────────────────────────────────────────────
// Props
// ──────────────────────────────────────────────
export interface SeccionRecursosProps {
  titulo: string;
  icon: ReactNode;
  color: string;
  bgColor: string;
  chipColor: "primary" | "secondary" | "success";
  items: RecursoItem[];
  formatearComo?: string;
}

// ──────────────────────────────────────────────
// Componente
// ──────────────────────────────────────────────
export function SeccionRecursos({
  titulo,
  icon,
  color,
  bgColor,
  chipColor,
  items,
  formatearComo,
}: SeccionRecursosProps) {
  return (
    <Box>
      {/* Cabecera de sección */}
      <Stack
        direction="row"
        spacing={1}
        sx={{
          px: 2,
          py: 1,
          bgcolor: bgColor,
          borderRadius: 1,
          alignItems: "center",
        }}
      >
        <Box sx={{ color, display: "flex", alignItems: "center" }}>{icon}</Box>
        <Typography variant="subtitle2" sx={{ fontWeight: 600, color }}>
          {titulo}
        </Typography>
        <Chip
          label={items.length}
          size="small"
          sx={{
            height: 18,
            fontSize: 11,
            bgcolor: color,
            color: "#fff",
            ml: "auto",
            "& .MuiChip-label": { px: 1 },
          }}
        />
      </Stack>

      {/* Tabla de ítems o mensaje vacío */}
      {items.length === 0 ? (
        <Box sx={{ py: 2.5, textAlign: "center", bgcolor: "grey.50" }}>
          <Typography variant="caption" color="text.disabled">
            Sin ítems en esta categoría
          </Typography>
        </Box>
      ) : (
        <Table size="small">
          <TableBody>
            {items.map((recurso, index) => (
              <TableRow
                key={recurso.id}
                hover
                sx={{
                  bgcolor: index % 2 === 0 ? "transparent" : "grey.50",
                  "&:last-child td": { borderBottom: 0 },
                }}
              >
                {/* Número de fila */}
                <TableCell
                  sx={{ width: 40, color: "text.disabled", fontSize: 12 }}
                >
                  {index + 1}
                </TableCell>

                {/* Nombre + ID */}
                <TableCell>
                  <Typography variant="body2">{recurso.nombre}</Typography>
                  <Typography variant="caption" color="text.disabled">
                    ID: {recurso.id}
                  </Typography>
                </TableCell>

                {/* Cantidad */}
                <TableCell align="right" sx={{ width: 80 }}>
                  <Chip
                    label={formatearCantidad(recurso.cantidad, formatearComo)}
                    size="small"
                    color={chipColor}
                    variant="outlined"
                    sx={{ minWidth: 44, fontWeight: 600 }}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </Box>
  );
}
