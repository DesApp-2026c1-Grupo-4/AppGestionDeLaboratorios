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
  Tooltip,
  Typography,
  useTheme,
} from "@mui/material";
import {
  Build,
  CheckCircle,
  Edit,
  PrecisionManufacturingOutlined,
  ReportProblemOutlined,
  Warning,
} from "@mui/icons-material";
import {
  type EquipoInstancia,
  type RecursoResponse,
  type EquipoHistorial,
} from "../../types";

const chipConfig: Record<string, { label: string; color: "success" | "warning" | "error" }> = {
  disponible:     { label: "Disponible",        color: "success" },
  mantenimiento:  { label: "Mantenimiento",     color: "warning" },
  fuera_servicio: { label: "Fuera de servicio", color: "error"   },
};

const iconoReporte: Record<string, React.ReactNode> = {
  mantenimiento:  <Build fontSize="small" />,
  fuera_servicio: <Warning fontSize="small" />,
};

interface EquiposEstadoTableProps {
  equiposPedido: RecursoResponse[];
  instancias: EquipoInstancia[];
  reportesEquiposMap: Map<number, EquipoHistorial>;
  completadosEquiposMap: Map<number, EquipoHistorial>;
  getNombreTipo: (recursoId: number) => string;
  onReportar: (instancia: EquipoInstancia) => void;
  onCompletarMantenimiento?: (instancia: EquipoInstancia) => void;
}

export function EquiposEstadoTable({
  equiposPedido,
  instancias,
  reportesEquiposMap,
  completadosEquiposMap,
  getNombreTipo,
  onReportar,
  onCompletarMantenimiento,
}: EquiposEstadoTableProps) {
  const theme = useTheme();

  const headerSx = { fontWeight: 600 };

  return (
    <Paper variant="outlined" sx={{ borderRadius: 2, overflow: "hidden" }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, px: 3, py: 2, borderBottom: "1px solid", borderColor: "divider" }}>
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
              <TableCell sx={{ ...headerSx, width: "30%" }} align="center">Tipo</TableCell>
              <TableCell sx={{ ...headerSx, width: "10%" }} align="center">Instancia</TableCell>
              <TableCell sx={{ ...headerSx, width: "35%" }} align="center">Estado actual</TableCell>
              <TableCell sx={{ ...headerSx, width: "25%" }} align="center">Acciones</TableCell>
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
                const base       = chipConfig[inst.estado];
                const tipo       = getNombreTipo(inst.recurso_id);
                const reporte    = reportesEquiposMap.get(inst.id);
                const completado = completadosEquiposMap.get(inst.id);
                const reportado  = !!reporte;

                const chipLabel = base.label;
                const chipColor = base.color;

                const tooltipReporte = completado
                  ? "Mantenimiento ya completado"
                  : reportado
                  ? "Editar reporte"
                  : "Reportar estado del equipo";

                const colorBotonReporte = reportado
                  ? reporte!.estadoNuevo === "mantenimiento" ? "warning" : "error"
                  : "warning" as const;

                const iconoBotonReporte = reportado
                  ? iconoReporte[reporte!.estadoNuevo] ?? <Edit fontSize="small" />
                  : <ReportProblemOutlined fontSize="small" />;

                return (
                  <TableRow key={inst.id} hover>
                    <TableCell align="center">
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1, justifyContent: "center" }}>
                        <PrecisionManufacturingOutlined fontSize="small" sx={{ color: theme.palette.equipos.main }} />
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>{tipo}</Typography>
                      </Box>
                    </TableCell>
                    <TableCell align="center">
                      <Chip label={`#${inst.id}`} size="small" variant="outlined" />
                    </TableCell>
                    <TableCell align="center">
                      <Chip label={chipLabel} size="small" color={chipColor} />
                    </TableCell>
                    <TableCell align="center">
                      <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5, alignItems: "center" }}>
                        <Tooltip title={tooltipReporte}>
                          <span>
                            <Button
                              size="small"
                              variant="outlined"
                              color={colorBotonReporte}
                              startIcon={iconoBotonReporte}
                              onClick={() => onReportar(inst)}
                              disabled={!!completado}
                              sx={{ textTransform: "none", width: 130 }}
                            >
                              {reportado ? "Reportado" : "Reportar"}
                            </Button>
                          </span>
                        </Tooltip>
                        <Tooltip title={!reportado && inst.estado !== "mantenimiento" ? "No hay reporte para completar mantenimiento" : reporte?.estadoNuevo === "fuera_servicio" ? "No se puede completar mantenimiento de un equipo fuera de servicio" : completado ? "Eliminar mantenimiento" : inst.estado !== "mantenimiento" ? "El equipo no está en mantenimiento" : "Confirmar mantenimiento realizado"}>
                          <span>
                            <Button
                              size="small"
                              variant={completado ? "contained" : "outlined"}
                              color="success"
                              startIcon={<CheckCircle fontSize="small" />}
                              onClick={() => onCompletarMantenimiento?.(inst)}
                              disabled={reporte?.estadoNuevo === "fuera_servicio" || (!completado && inst.estado !== "mantenimiento")}
                              sx={{ textTransform: "none", width: 130 }}
                            >
                              {completado ? "Completado" : "Mantenimiento"}
                            </Button>
                          </span>
                        </Tooltip>
                      </Box>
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
