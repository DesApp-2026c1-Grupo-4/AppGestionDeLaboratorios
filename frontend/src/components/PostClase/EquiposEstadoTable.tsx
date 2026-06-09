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
  useTheme,
} from "@mui/material";
import {
  Build,
  Edit,
  PrecisionManufacturingOutlined,
  ReportProblemOutlined,
  Warning,
} from "@mui/icons-material";
import {
  type EquipoInstancia,
  type RecursoResponse,
  type EquipoHistorial,
} from "../../services/api";

const estadoEquipoConfig: Record<string, { label: string; color: "success" | "warning" | "error" }> = {
  disponible:     { label: "Disponible",        color: "success" },
  mantenimiento:  { label: "Mantenimiento",     color: "warning" },
  fuera_servicio: { label: "Fuera de servicio", color: "error"   },
};

const reportIconMap: Record<string, React.ReactNode> = {
  mantenimiento:  <Build fontSize="small" />,
  fuera_servicio: <Warning fontSize="small" />,
};

interface EquiposEstadoTableProps {
  equiposPedido: RecursoResponse[];
  instancias: EquipoInstancia[];
  historialEquiposMap: Map<number, EquipoHistorial>;
  getNombreTipo: (recursoId: number) => string;
  onReportar: (instancia: EquipoInstancia) => void;
}

export function EquiposEstadoTable({
  equiposPedido,
  instancias,
  historialEquiposMap,
  getNombreTipo,
  onReportar,
}: EquiposEstadoTableProps) {
  const theme = useTheme();

  return (
    <Paper variant="outlined" sx={{ borderRadius: 2, overflow: "hidden" }}>
      <Box sx={{ px: 3, py: 2, borderBottom: "1px solid", borderColor: "divider", display: "flex", alignItems: "center", gap: 1 }}>
        <PrecisionManufacturingOutlined fontSize="small" sx={{ color: theme.palette.equipos.main }} />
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
                const historial   = historialEquiposMap.get(inst.id);
                const yaReportado = !!historial;
                const chipLabel   = yaReportado
                  ? historial!.estadoNuevo === "mantenimiento" ? "Mantenimiento" : "Fuera de servicio"
                  : cfg.label;
                const chipColor   = yaReportado
                  ? historial!.estadoNuevo === "mantenimiento" ? "warning" : "error"
                  : cfg.color;
                return (
                  <TableRow key={inst.id} hover>
                    <TableCell>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <PrecisionManufacturingOutlined fontSize="small" sx={{ color: theme.palette.equipos.main }} />
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>{nombreTipo}</Typography>
                      </Box>
                    </TableCell>
                    <TableCell align="center">
                      <Chip label={`#${inst.id}`} size="small" variant="outlined" />
                    </TableCell>
                    <TableCell align="center">
                      <Chip label={chipLabel} size="small" color={chipColor} />
                    </TableCell>
                    <TableCell align="right">
                      {yaReportado ? (
                        <Button
                          size="small"
                          variant="outlined"
                          color={chipColor}
                          startIcon={reportIconMap[historial!.estadoNuevo] ?? <Edit fontSize="small" />}
                          onClick={() => onReportar(inst)}
                          sx={{ textTransform: "none" }}
                        >
                          Reportado
                        </Button>
                      ) : (
                        <Button
                          size="small"
                          variant="outlined"
                          color="warning"
                          startIcon={<ReportProblemOutlined fontSize="small" />}
                          onClick={() => onReportar(inst)}
                          sx={{ textTransform: "none" }}
                        >
                          Reportar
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
