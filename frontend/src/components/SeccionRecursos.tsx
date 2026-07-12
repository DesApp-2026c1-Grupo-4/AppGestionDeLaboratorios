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
          borderRadius: 0,
          alignItems: "center",
        }}
      >
        <Box sx={{ color, display: "flex", alignItems: "center" }}>{icon}</Box>
        <Typography variant="subtitle2" sx={{ fontWeight: 700, color }}>
          {titulo}
        </Typography>
        <Chip
          label={items.length}
          size="small"
          variant="outlined"
          sx={{
            height: 18,
            fontSize: 11,
            fontWeight: 700,
            ml: "auto",
            borderColor: color,
            color: color,
            "& .MuiChip-label": { px: 1 },
          }}
        />
      </Stack>

      {/* Tabla de ítems o mensaje vacío */}
      {items.length === 0 ? (
        <Box sx={{ py: 2.5, textAlign: "center", bgcolor: "grey.50" }}>
          <Typography variant="caption" color="grey.400">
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
                  '& .MuiTableCell-root': { borderColor: 'grey.100' },
                  "&:last-child td": { borderBottom: 0 },
                }}
              >
                {/* Número de fila */}
                <TableCell
                  sx={{ width: 40, color: "grey.400", fontSize: 12 }}
                >
                  {index + 1}
                </TableCell>

                {/* Nombre + ID */}
                <TableCell>
                  <Typography variant="body2">{recurso.nombre}</Typography>
                  <Typography variant="caption" color="grey.400">
                    ID: {recurso.id}
                  </Typography>
                </TableCell>

                {/* Cantidad */}
                <TableCell align="right" sx={{ width: 80 }}>
                  <Chip
                    label={formatearCantidad(recurso.cantidad)}
                    size="small"
                    color={chipColor}
                    variant="outlined"
                    sx={{ minWidth: 44, fontWeight: 700, borderColor: 'grey.300' }}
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
