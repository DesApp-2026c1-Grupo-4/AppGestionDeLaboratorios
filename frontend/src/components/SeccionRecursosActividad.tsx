import {
  Box,
  Button,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
  Chip,
} from "@mui/material";
import { AddOutlined, DeleteOutlined } from "@mui/icons-material";
import type { Recurso } from "../types";

interface SelectedItem {
  id: string;
  recursoId: number;
  nombre: string;
  cantidad: number;
  tipoNombre: string;
}

interface SeccionRecursosActividadProps {
  titulo: string;
  color: string;
  chipColor: "success" | "primary" | "secondary";
  selectedItems: SelectedItem[];
  availableRecursos: Recurso[];
  cantidadPorDefecto: number;
  onAdd: (recurso: Recurso, cantidad: number) => void;
  onRemove: (index: number) => void;
  onUpdateCantidad: (index: number, cantidad: number) => void;
}

export function SeccionRecursosActividad({
  titulo,
  color,
  chipColor,
  selectedItems,
  availableRecursos,
  cantidadPorDefecto,
  onAdd,
  onRemove,
  onUpdateCantidad,
}: SeccionRecursosActividadProps) {
  return (
    <Box>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
        <Chip
          label={titulo}
          size="small"
          color={chipColor}
          sx={{ fontWeight: 600, px: 0.5 }}
        />
      </Box>

      {selectedItems.length > 0 && (
        <Table size="small" sx={{ mb: 2 }}>
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 600, color }}>Recurso</TableCell>
              <TableCell sx={{ fontWeight: 600, color }} width={140}>
                Cantidad
              </TableCell>
              <TableCell width={60} />
            </TableRow>
          </TableHead>
          <TableBody>
            {selectedItems.map((item, index) => (
              <TableRow key={item.id}>
                <TableCell>{item.nombre}</TableCell>
                <TableCell>
                  <TextField
                    type="number"
                    size="small"
                    value={item.cantidad}
                    onChange={(e) =>
                      onUpdateCantidad(index, Math.max(0.001, Number(e.target.value)))
                    }
                    slotProps={{
                      htmlInput: {
                        min: cantidadPorDefecto,
                        step: chipColor === "secondary" ? 0.001 : 1,
                      },
                    }}
                    sx={{ width: 100 }}
                  />
                </TableCell>
                <TableCell>
                  <IconButton size="small" color="error" onClick={() => onRemove(index)}>
                    <DeleteOutlined fontSize="small" />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {availableRecursos.length === 0 ? (
        <Typography variant="body2" color="text.secondary" sx={{ fontStyle: "italic" }}>
          No hay recursos disponibles en este edificio.
        </Typography>
      ) : (
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 600, color }}>Disponibles</TableCell>
              <TableCell width={100} />
            </TableRow>
          </TableHead>
          <TableBody>
            {availableRecursos.map((r) => (
              <TableRow key={r.id}>
                <TableCell>{r.nombre}</TableCell>
                <TableCell>
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<AddOutlined />}
                    onClick={() => onAdd(r, cantidadPorDefecto)}
                  >
                    Agregar
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </Box>
  );
}
