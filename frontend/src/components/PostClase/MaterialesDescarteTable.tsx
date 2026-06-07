import {
  Box,
  Button,
  Chip,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  DeleteSweep,
  Edit,
  Inventory2Outlined,
} from "@mui/icons-material";
import { type RecursoResponse } from "../../services/api";

interface EntradaDescarte {
  movimientoId: number;
  cantidad:     number;
}

interface DescarteTarget {
  recurso:        { id: number; nombre: string; unidad?: string };
  cantidadMaxima: number;
  tipo:           "expirado" | "rotura";
}

interface MaterialesDescarteTableProps {
  materiales: RecursoResponse[];
  getExistente: (recursoId: number, tipo: "expirado" | "rotura") => EntradaDescarte | null;
  getUnidad: (recursoId: number) => string;
  onRegistrar: (target: DescarteTarget) => void;
}

export function MaterialesDescarteTable({
  materiales,
  getExistente,
  getUnidad,
  onRegistrar,
}: MaterialesDescarteTableProps) {
  return (
    <Paper variant="outlined" sx={{ mb: 4, borderRadius: 2, overflow: "hidden" }}>
      <Box sx={{ px: 3, py: 2, borderBottom: "1px solid", borderColor: "divider", display: "flex", alignItems: "center", gap: 1 }}>
        <Inventory2Outlined fontSize="small" sx={{ color: "text.secondary" }} />
        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
          Descartes de materiales
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
          Hasta un descarte por tipo (expirado / rotura) por material
        </Typography>
      </Box>

      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: "grey.50" }}>
              <TableCell sx={{ fontWeight: 600 }}>Material</TableCell>
              <TableCell sx={{ fontWeight: 600 }} align="center">Cant. pedida</TableCell>
              <TableCell sx={{ fontWeight: 600 }} align="center">Expirado</TableCell>
              <TableCell sx={{ fontWeight: 600 }} align="center">Rotura</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {materiales.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} sx={{ textAlign: "center", py: 3, color: "text.secondary" }}>
                  Este pedido no tiene materiales.
                </TableCell>
              </TableRow>
            ) : (
              materiales.map(({ recurso, cantidad }) => {
                const entExpirado = getExistente(recurso.id, "expirado");
                const entRotura   = getExistente(recurso.id, "rotura");
                const unidad      = getUnidad(recurso.id);

                const makeTarget = (tipo: "expirado" | "rotura"): DescarteTarget => ({
                  recurso: { id: recurso.id, nombre: recurso.nombre, unidad },
                  cantidadMaxima: cantidad,
                  tipo,
                });

                return (
                  <TableRow key={recurso.id} hover>
                    <TableCell>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <Inventory2Outlined fontSize="small" sx={{ color: "success.main" }} />
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>{recurso.nombre}</Typography>
                      </Box>
                    </TableCell>

                    <TableCell align="center">
                      <Typography variant="body2">{cantidad} {unidad}</Typography>
                    </TableCell>

                    <TableCell align="center">
                      {entExpirado ? (
                        <Stack direction="row" spacing={0.5} sx={{ justifyContent: "center", alignItems: "center" }}>
                          <Chip label={`${entExpirado.cantidad} ${unidad}`} size="small" variant="outlined" />
                          <Tooltip title="Editar expirado">
                            <IconButton size="small" onClick={() => onRegistrar(makeTarget("expirado"))}>
                              <Edit fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      ) : (
                        <Button
                          size="small" variant="outlined" color="inherit"
                          startIcon={<DeleteSweep fontSize="small" />}
                          onClick={() => onRegistrar(makeTarget("expirado"))}
                          sx={{ textTransform: "none" }}
                        >
                          Registrar
                        </Button>
                      )}
                    </TableCell>

                    <TableCell align="center">
                      {entRotura ? (
                        <Stack direction="row" spacing={0.5} sx={{ justifyContent: "center", alignItems: "center" }}>
                          <Chip label={`${entRotura.cantidad} ${unidad}`} size="small" color="error" variant="outlined" />
                          <Tooltip title="Editar rotura">
                            <IconButton size="small" onClick={() => onRegistrar(makeTarget("rotura"))}>
                              <Edit fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      ) : (
                        <Button
                          size="small" variant="outlined" color="error"
                          startIcon={<DeleteSweep fontSize="small" />}
                          onClick={() => onRegistrar(makeTarget("rotura"))}
                          sx={{ textTransform: "none" }}
                        >
                          Registrar
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
}
