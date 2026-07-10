import {
  Box,
  Button,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
  Chip,
} from "@mui/material";
import { DeleteOutlined } from "@mui/icons-material";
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
              <TableCell sx={{ fontWeight: 600, color }}>Agregados</TableCell>
              <TableCell width={60} />
            </TableRow>
          </TableHead>
          <TableBody>
            {selectedItems.map((item, index) => (
              <TableRow key={item.id}>
                <TableCell>{item.nombre}</TableCell>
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
                <TableCell align="right" sx={{ verticalAlign: "middle", width: "130px", whiteSpace: "nowrap" }}>
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={() => onAdd(r, cantidadPorDefecto)}
                    sx={{
                      display: "inline-flex",
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "center",
                      textTransform: "none",
                      borderRadius: "8px",
                      px: 2,
                      py: 0.8,
                      fontSize: "0.8125rem",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {/* Icono + (alineación independiente) */}
                    <span style={{  lineHeight: 1 }} > + Agregar</span>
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
