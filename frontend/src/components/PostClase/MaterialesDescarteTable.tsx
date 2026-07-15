import {
  Box,
  Chip,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import {
  EditOutlined,
  Inventory2Outlined,
} from "@mui/icons-material";
import { formatearCantidad } from "../../utils/formatearCantidad";
import { type RecursoResponse } from "../../services/api";
import { useState } from "react";
import { TablaHeader } from "../TablaHeader";

interface EntradaDescarte {
  movimientoId: number;
  cantidad:     number;
  edificioId?:  number;
}

interface DescarteTarget {
  recurso:        { id: number; nombre: string; unidad?: string; tipo_nombre?: string };
  cantidadMaxima: number;
  tipo:           "expirado" | "rotura";
  edificiosDisponibles: { id: number; nombre: string; cantidad: number; total?: number }[];
  edificioId?:    number;
  existingEntries?: EntradaDescarte[];
}

interface MaterialesDescarteTableProps {
  materiales: RecursoResponse[];
  getExistentesParaTipo: (recursoId: number, tipo: "expirado" | "rotura") => EntradaDescarte[];
  getUnidad: (recursoId: number) => string;
  getCantidadMaximaDescarte: (recursoId: number, tipo: "expirado" | "rotura") => number;
  getEdificiosParaRecurso: (recursoId: number) => { id: number; nombre: string; cantidad: number }[];
  onRegistrar: (target: DescarteTarget) => void;
}



export function MaterialesDescarteTable({
  materiales,
  getExistentesParaTipo,
  getUnidad,
  getCantidadMaximaDescarte,
  getEdificiosParaRecurso,
  onRegistrar,
}: MaterialesDescarteTableProps) {
  const [busqueda, setBusqueda] = useState("");
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up(650));
  const materialesFiltrados = busqueda
    ? materiales.filter(m => m.recurso.nombre.toLowerCase().includes(busqueda.toLowerCase()))
    : materiales;
  return (
    <Paper variant="outlined" sx={{ mb: 4, borderRadius: 2, overflow: "hidden", borderColor: "grey.300" }}>
      <Box sx={{ px: 3, py: 2, borderBottom: 1, borderColor: "grey.300", bgcolor: "white" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Inventory2Outlined fontSize="small" sx={{ color: "success.main" }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "success.main" }}>
            Descartes de materiales
          </Typography>
        </Box>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          Reportar roturas o expiraciones de materiales reutilizables usados en esta clase.
        </Typography>
      </Box>

      <Box sx={{ px: 3, pt: 2 }}>
        <TablaHeader
          busqueda={busqueda}
          onBusquedaChange={setBusqueda}
          placeholder="Buscar material..."
          hayFiltrosActivos={false}
          haySortActivo={false}
          mostrarFiltrar={false}
          mostrarOrdenar={false}
          mostrarCrear={false}
          onLimpiarTodo={() => setBusqueda("")}
        />
      </Box>

      {/* Desktop: table */}
      {isDesktop && (
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: "white", '& th': { borderBottom: '1px solid', borderBottomColor: 'grey.300' } }}>
                <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5, width: "28%" }} align="center">Material</TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5, width: "14%" }} align="center">Cant. usada</TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5, width: "29%" }} align="center">Expirado</TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5, width: "29%" }} align="center">Rotura</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {materialesFiltrados.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} sx={{ textAlign: "center", py: 3, color: "text.secondary" }}>
                    {busqueda ? "No hay materiales que coincidan con la búsqueda." : "Este pedido no tiene materiales."}
                  </TableCell>
                </TableRow>
              ) : (
                materialesFiltrados.map(({ recurso }) => {
                  const entExpirado = getExistentesParaTipo(recurso.id, "expirado");
                  const entRotura   = getExistentesParaTipo(recurso.id, "rotura");
                  const unidad      = getUnidad(recurso.id);

                  const edificiosDisponibles = getEdificiosParaRecurso(recurso.id);
                  const enUsoTotal = edificiosDisponibles.reduce((s, e) => s + Number(e.cantidad), 0);
                  const makeTarget = (tipo: "expirado" | "rotura", edificioId?: number, allBuildings?: boolean): DescarteTarget => {
                    const otherTipo = tipo === "expirado" ? "rotura" : "expirado";
                    const yaOcupados = new Set(
                      getExistentesParaTipo(recurso.id, tipo).map((e) => e.edificioId)
                    );
                    const otrosPorEdificio = getExistentesParaTipo(recurso.id, otherTipo).reduce(
                      (acc, e) => { acc.set(e.edificioId ?? 0, (acc.get(e.edificioId ?? 0) ?? 0) + Number(e.cantidad)); return acc; },
                      new Map<number, number>()
                    );
                    const base = allBuildings
                      ? edificiosDisponibles
                      : edificioId
                        ? edificiosDisponibles.filter((ed) => ed.id === edificioId)
                        : edificiosDisponibles.filter((ed) => !yaOcupados.has(ed.id));
                    const disponibles = base.map((ed) => ({
                      ...ed,
                      cantidad: Math.max(0, Number(ed.cantidad) - (otrosPorEdificio.get(ed.id) ?? 0)),
                      total: Number(ed.cantidad),
                    }));
                    const max = edificioId
                      ? (disponibles.find((d) => d.id === edificioId)?.cantidad ?? 0)
                      : getCantidadMaximaDescarte(recurso.id, tipo);
                    return {
                      recurso: { id: recurso.id, nombre: recurso.nombre, unidad, tipo_nombre: recurso.tipo?.nombre },
                      cantidadMaxima: max,
                      tipo,
                      edificiosDisponibles: disponibles,
                      edificioId,
                    };
                  };

                  return (
                    <TableRow key={recurso.id} hover>
                      <TableCell align="center">
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1, justifyContent: "center" }}>
                          <Inventory2Outlined fontSize="small" sx={{ color: "success.main" }} />
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>{recurso.nombre}</Typography>
                        </Box>
                      </TableCell>

                      <TableCell align="center">
<Chip label={`${formatearCantidad(enUsoTotal)} ${unidad}`} size="small" color="success" variant="outlined" sx={{ fontWeight: 700, borderRadius: 1.5 }} />
                      </TableCell>

                      <TableCell align="center">
                        {(() => {
                          const hayDisponible = edificiosDisponibles.some((ed) => !entExpirado.some((e) => e.edificioId === ed.id));
                          if (entExpirado.length === 0 && !hayDisponible) return null;
                          return (
                            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 0.5, pl: 4 }}>
                              {entExpirado.length > 0 ? (
                                <Chip label={`${formatearCantidad(entExpirado.reduce((s, e) => s + Number(e.cantidad), 0))} ${unidad}`} size="small" color="success" variant="outlined" sx={{ fontWeight: 700, borderRadius: 1.5 }} />
                              ) : (
                                <Chip label="Sin registro" size="small" variant="outlined" sx={{ fontWeight: 700, borderRadius: 1.5, borderColor: "grey.300" }} />
                              )}
                              <IconButton size="small" color={entExpirado.length > 0 ? "inherit" : "default"}
                                onClick={() => onRegistrar({...makeTarget("expirado", undefined, true), existingEntries: entExpirado})}
                              ><EditOutlined fontSize="small" sx={{ color: "secondary.main" }} /></IconButton>
                            </Box>
                          );
                        })()}
                      </TableCell>

                      <TableCell align="center">
                        {(() => {
                          const hayDisponible = edificiosDisponibles.some((ed) => !entRotura.some((e) => e.edificioId === ed.id));
                          if (entRotura.length === 0 && !hayDisponible) return null;
                          return (
                            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 0.5, pl: 4 }}>
                              {entRotura.length > 0 ? (
                                <Chip label={`${formatearCantidad(entRotura.reduce((s, e) => s + Number(e.cantidad), 0))} ${unidad}`} size="small" color="success" variant="outlined" sx={{ fontWeight: 700, borderRadius: 1.5 }} />
                              ) : (
                                <Chip label="Sin registro" size="small" variant="outlined" sx={{ fontWeight: 700, borderRadius: 1.5, borderColor: "grey.300" }} />
                              )}
                              <IconButton size="small" color={entRotura.length > 0 ? "error" : "default"}
                                onClick={() => onRegistrar({...makeTarget("rotura", undefined, true), existingEntries: entRotura})}
                              ><EditOutlined fontSize="small" sx={{ color: "secondary.main" }} /></IconButton>
                            </Box>
                          );
                        })()}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Mobile: cards */}
      {!isDesktop && (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, p: 1.5 }}>
        {materialesFiltrados.length === 0 ? (
          <Paper variant="outlined" sx={{ p: 3, textAlign: "center", color: "text.secondary" }}>
            {busqueda ? "No hay materiales que coincidan con la búsqueda." : "Este pedido no tiene materiales."}
          </Paper>
        ) : (
          materialesFiltrados.map(({ recurso }) => {
            const entExpirado = getExistentesParaTipo(recurso.id, "expirado");
            const entRotura   = getExistentesParaTipo(recurso.id, "rotura");
            const unidad      = getUnidad(recurso.id);
            const edificiosDisponibles = getEdificiosParaRecurso(recurso.id);
            const enUsoTotal = edificiosDisponibles.reduce((s, e) => s + Number(e.cantidad), 0);

            const makeTarget = (tipo: "expirado" | "rotura", edificioId?: number, allBuildings?: boolean): DescarteTarget => {
              const otherTipo = tipo === "expirado" ? "rotura" : "expirado";
              const yaOcupados = new Set(
                getExistentesParaTipo(recurso.id, tipo).map((e) => e.edificioId)
              );
              const otrosPorEdificio = getExistentesParaTipo(recurso.id, otherTipo).reduce(
                (acc, e) => { acc.set(e.edificioId ?? 0, (acc.get(e.edificioId ?? 0) ?? 0) + Number(e.cantidad)); return acc; },
                new Map<number, number>()
              );
              const base = allBuildings
                ? edificiosDisponibles
                : edificioId
                  ? edificiosDisponibles.filter((ed) => ed.id === edificioId)
                  : edificiosDisponibles.filter((ed) => !yaOcupados.has(ed.id));
              const disponibles = base.map((ed) => ({
                ...ed,
                cantidad: Math.max(0, Number(ed.cantidad) - (otrosPorEdificio.get(ed.id) ?? 0)),
                total: Number(ed.cantidad),
              }));
              const max = edificioId
                ? (disponibles.find((d) => d.id === edificioId)?.cantidad ?? 0)
                : getCantidadMaximaDescarte(recurso.id, tipo);
              return {
                recurso: { id: recurso.id, nombre: recurso.nombre, unidad, tipo_nombre: recurso.tipo?.nombre },
                cantidadMaxima: max,
                tipo,
                edificiosDisponibles: disponibles,
                edificioId,
              };
            };

            const renderRow = (tipo: "expirado" | "rotura", entries: EntradaDescarte[]) => {
              const hayDisponible = edificiosDisponibles.some((ed) => !entries.some((e) => e.edificioId === ed.id));
              if (entries.length === 0 && !hayDisponible) return null;
              const chipColor = tipo === "expirado" ? "default" : "error";
              return (
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 1.5 }}>
                  <Chip label={tipo === "expirado" ? "Expirado" : "Rotura"} size="small" color={chipColor} variant="outlined" sx={{ fontWeight: 700, borderRadius: 1.5, minWidth: 72 }} />
                  {entries.length > 0 ? (
                    <Chip label={`${formatearCantidad(entries.reduce((s, e) => s + Number(e.cantidad), 0))} ${unidad}`} size="small" color="success" variant="outlined" sx={{ fontWeight: 700, borderRadius: 1.5 }} />
                  ) : (
                    <Chip label="Sin registro" size="small" variant="outlined" sx={{ fontWeight: 700, borderRadius: 1.5, borderColor: "grey.300" }} />
                  )}
                  <IconButton size="small" color={entries.length > 0 ? "default" : "default"}
                    onClick={() => onRegistrar({...makeTarget(tipo, undefined, true), existingEntries: entries})}
                  ><EditOutlined fontSize="small" sx={{ color: "secondary.main" }} /></IconButton>
                </Box>
              );
            };

            return (
              <Paper key={recurso.id} variant="outlined" sx={{ p: 2, borderRadius: 2, borderColor: "grey.300", boxShadow: "none" }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 1, mb: 1.25 }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1, minWidth: 0 }}>
                    <Inventory2Outlined fontSize="small" sx={{ color: "success.main", flexShrink: 0 }} />
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>Material</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>{recurso.nombre}</Typography>
                    </Box>
                  </Box>
                  <Chip label={`${formatearCantidad(enUsoTotal)} ${unidad}`} size="small" color="success" variant="outlined" sx={{ fontWeight: 700, borderRadius: 1.5, flexShrink: 0 }} />
                </Box>
                <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                  {renderRow("expirado", entExpirado)}
                  {renderRow("rotura", entRotura)}
                </Box>
              </Paper>
            );
          })
        )}
      </Box>
      )}

    </Paper>
  );
}
