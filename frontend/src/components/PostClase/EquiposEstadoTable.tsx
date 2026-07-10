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
  BuildOutlined,
  CheckCircleOutlined,
  EditOutlined,
  PrecisionManufacturingOutlined,
  ReportProblemOutlined,
  WarningOutlined,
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
  mantenimiento:  <BuildOutlined fontSize="small" />,
  fuera_servicio: <WarningOutlined fontSize="small" />,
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

  const headerSx = { fontWeight: 600, color: "grey.700", textTransform: "uppercase", fontSize: "0.75rem" };

  return (
    <Paper variant="outlined" sx={{ borderRadius: 2, overflow: "hidden", borderColor: "grey.300" }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, px: 3, py: 2, borderBottom: 1, borderColor: "grey.300", bgcolor: "white" }}>
        <PrecisionManufacturingOutlined fontSize="small" sx={{ color: theme.palette.equipos.main }} />
        <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "primary.main" }}>
          Estado de equipos
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
          Reportá fallas o necesidades de mantenimiento surgidas durante la clase
        </Typography>
      </Box>

      {(() => {
        const renderActions = (inst: EquipoInstancia, reporte: EquipoHistorial | undefined, completado: EquipoHistorial | undefined, reportado: boolean) => {
          const tooltipReporte = completado
            ? completado.tipo === "arreglo"
              ? "Equipo reparado"
              : "Mantenimiento ya completado"
            : reportado
            ? "Editar reporte"
            : "Reportar estado del equipo";

          const colorBotonReporte = reportado
            ? reporte!.estadoNuevo === "mantenimiento" ? "warning" : "error"
            : "warning" as const;

          const iconoBotonReporte = reportado
            ? iconoReporte[reporte!.estadoNuevo] ?? <EditOutlined fontSize="small" sx={{ color: "secondary.main" }} />
            : <ReportProblemOutlined fontSize="small" />;

          return (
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
              <Tooltip title={completado?.tipo === "arreglo" ? "Equipo reparado" : !reportado && inst.estado !== "mantenimiento" ? "No hay reporte para completar mantenimiento" : reporte?.estadoNuevo === "fuera_servicio" ? "No se puede completar mantenimiento de un equipo fuera de servicio" : completado ? "Eliminar mantenimiento" : inst.estado !== "mantenimiento" ? "El equipo no está en mantenimiento" : "Confirmar mantenimiento realizado"}>
                <span>
                  <Button
                    size="small"
                    variant={completado ? "contained" : "outlined"}
                    color="success"
                    startIcon={<CheckCircleOutlined fontSize="small" />}
                    onClick={() => onCompletarMantenimiento?.(inst)}
                    disabled={completado?.tipo === "arreglo" || reporte?.estadoNuevo === "fuera_servicio" || (!completado && inst.estado !== "mantenimiento")}
                    sx={{ textTransform: "none", width: 130 }}
                  >
                    {completado ? "Completado" : "Mantenimiento"}
                  </Button>
                </span>
              </Tooltip>
            </Box>
          );
        };

        return (
          <>
            {/* Desktop: table */}
            <Box sx={{ display: { xs: "none", sm: "block" } }}>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: "white" }}>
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
                        const base = chipConfig[inst.estado];
                        const tipo = getNombreTipo(inst.recurso_id);
                        const reporte = reportesEquiposMap.get(inst.id);
                        const completado = completadosEquiposMap.get(inst.id);
                        const reportado = !!reporte;

                        return (
                          <TableRow key={inst.id} hover>
                            <TableCell align="center">
                              <Box sx={{ display: "flex", alignItems: "center", gap: 1, justifyContent: "center" }}>
                                <PrecisionManufacturingOutlined fontSize="small" sx={{ color: theme.palette.equipos.main }} />
                                <Typography variant="body2" sx={{ fontWeight: 500 }}>{tipo}</Typography>
                              </Box>
                            </TableCell>
                            <TableCell align="center">
                              <Chip label={`#${inst.id}`} size="small" variant="outlined" sx={{ borderRadius: 1.5, borderColor: "grey.300" }} />
                            </TableCell>
                            <TableCell align="center">
                              <Chip label={base.label} size="small" color={base.color} sx={{ borderRadius: 1.5 }} />
                            </TableCell>
                            <TableCell align="center">
                              {renderActions(inst, reporte, completado, reportado)}
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>

            {/* Mobile: cards */}
            <Box sx={{ display: { xs: "flex", sm: "none" }, flexDirection: "column", gap: 1.5 }}>
              {equiposPedido.length === 0 ? (
                <Paper variant="outlined" sx={{ p: 3, textAlign: "center", color: "text.secondary" }}>
                  Este pedido no tiene equipos.
                </Paper>
              ) : instancias.length === 0 ? (
                <Paper variant="outlined" sx={{ p: 3, textAlign: "center", color: "text.secondary" }}>
                  No se encontraron instancias de equipo asociadas.
                </Paper>
              ) : (
                instancias.map((inst) => {
                  const base = chipConfig[inst.estado];
                  const tipo = getNombreTipo(inst.recurso_id);
                  const reporte = reportesEquiposMap.get(inst.id);
                  const completado = completadosEquiposMap.get(inst.id);
                  const reportado = !!reporte;

                  return (
                    <Paper key={inst.id} variant="outlined" sx={{ p: 2, borderRadius: 2, borderColor: "grey.300" }}>
                      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 1 }}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                          <PrecisionManufacturingOutlined fontSize="small" sx={{ color: theme.palette.equipos.main }} />
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>{tipo}</Typography>
                        </Box>
                        <Chip label={`#${inst.id}`} size="small" variant="outlined" sx={{ borderRadius: 1.5, borderColor: "grey.300" }} />
                      </Box>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.5 }}>
                        <Typography variant="caption" color="text.secondary">Estado:</Typography>
                        <Chip label={base.label} size="small" color={base.color} sx={{ borderRadius: 1.5 }} />
                      </Box>
                      {renderActions(inst, reporte, completado, reportado)}
                    </Paper>
                  );
                })
              )}
            </Box>
          </>
        );
      })()}
    </Paper>
  );
}
