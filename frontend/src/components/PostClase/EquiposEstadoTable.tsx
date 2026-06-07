import {
  Box,
  Button,
  Chip,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import {
  Build,
  CheckCircle,
  PrecisionManufacturingOutlined,
  Warning,
} from "@mui/icons-material";
import {
  type EquipoInstancia,
  type EstadoEquipo,
  type RecursoResponse,
} from "../../services/api";

const estadoEquipoConfig: Record<EstadoEquipo, { label: string; color: "success" | "warning" | "error" }> = {
  disponible:     { label: "Disponible",        color: "success" },
  mantenimiento:  { label: "Mantenimiento",     color: "warning" },
  fuera_servicio: { label: "Fuera de servicio", color: "error"   },
};

interface EquiposEstadoTableProps {
  equiposPedido: RecursoResponse[];
  instancias: EquipoInstancia[];
  getNombreTipo: (recursoId: number) => string;
  onReportar: (instancia: EquipoInstancia, estado: EstadoEquipo) => void;
}

export function EquiposEstadoTable({
  equiposPedido,
  instancias,
  getNombreTipo,
  onReportar,
}: EquiposEstadoTableProps) {
  return (
    <Paper variant="outlined" sx={{ borderRadius: 2, overflow: "hidden" }}>
      <Box sx={{ px: 3, py: 2, borderBottom: "1px solid", borderColor: "divider", display: "flex", alignItems: "center", gap: 1 }}>
        <PrecisionManufacturingOutlined fontSize="small" sx={{ color: "text.secondary" }} />
        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
          Estado de equipos
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
          Reportá fallas o necesidades de mantenimiento surgidas durante la clase
        </Typography>
      </Box>

      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: "grey.50" }}>
              <TableCell sx={{ fontWeight: 600 }}>Tipo</TableCell>
              <TableCell sx={{ fontWeight: 600 }} align="center">Instancia</TableCell>
              <TableCell sx={{ fontWeight: 600 }} align="center">Estado actual</TableCell>
              <TableCell sx={{ fontWeight: 600 }} align="right">Reportar</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {equiposPedido.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} sx={{ textAlign: "center", py: 3, color: "text.secondary" }}>
                  Este pedido no tiene equipos.
                </TableCell>
              </TableRow>
            ) : instancias.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} sx={{ textAlign: "center", py: 3, color: "text.secondary" }}>
                  No se encontraron instancias de equipo asociadas.
                </TableCell>
              </TableRow>
            ) : (
              instancias.map((inst) => {
                const cfg         = estadoEquipoConfig[inst.estado];
                const nombreTipo  = getNombreTipo(inst.recurso_id);
                const yaReportado = inst.estado !== "disponible";
                return (
                  <TableRow key={inst.id} hover>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>{nombreTipo}</Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Chip label={`#${inst.id}`} size="small" variant="outlined" />
                    </TableCell>
                    <TableCell align="center">
                      <Chip label={cfg.label} size="small" color={cfg.color} />
                    </TableCell>
                    <TableCell align="right">
                      {yaReportado ? (
                        <Chip
                          icon={<CheckCircle fontSize="small" />}
                          label="Reportado"
                          size="small"
                          color={cfg.color}
                          variant="outlined"
                        />
                      ) : (
                        <Box sx={{ display: "flex", gap: 1, justifyContent: "flex-end" }}>
                          <Button
                            size="small"
                            variant="outlined"
                            color="warning"
                            startIcon={<Build fontSize="small" />}
                            onClick={() => onReportar(inst, "mantenimiento")}
                            sx={{ textTransform: "none" }}
                          >
                            Mantenimiento
                          </Button>
                          <Button
                            size="small"
                            variant="outlined"
                            color="error"
                            startIcon={<Warning fontSize="small" />}
                            onClick={() => onReportar(inst, "fuera_servicio")}
                            sx={{ textTransform: "none" }}
                          >
                            Fuera de servicio
                          </Button>
                        </Box>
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
