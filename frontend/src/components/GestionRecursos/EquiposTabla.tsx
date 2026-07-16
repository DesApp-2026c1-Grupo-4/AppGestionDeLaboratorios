import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { BuildCircleOutlined, DeleteOutlined, EditOutlined, HistoryOutlined, CloseOutlined, FilterListOutlined, SortOutlined, WarningAmberOutlined } from "@mui/icons-material";
import { Box, Button, Chip, Dialog, DialogTitle, DialogContent, DialogActions, Checkbox, FormLabel, Grid, Divider, IconButton, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Tooltip, Typography, useMediaQuery } from "@mui/material";
import type { EquipoDetallado, Edificio } from "../../types";
import type { Equipo, Recurso, Laboratorio } from "../../utils/transformaciones";
import { EquipoDialog } from "./EquipoDialog";
import { DeleteDialog } from "./DeleteDialog";
import { ConfirmDialog } from "./ConfirmDialog";
import { TablaHeader } from "../TablaHeader";
import { PaginationControls } from "./PaginationControls";

const estadoEquipoConfig: Record<string, { color: "success" | "warning" | "error"; label: string }> = {
  disponible: { color: "success", label: "Disponible" },
  mantenimiento: { color: "warning", label: "Mantenimiento" },
  fuera_servicio: { color: "error", label: "Fuera de servicio" },
};

interface EquiposTablaProps {
  equiposDetallados: EquipoDetallado[];
  recursos: Recurso[];
  laboratorios: Laboratorio[];
  edificios: Edificio[];
  onCrear: (data: Omit<Equipo, "id">) => void;
  onEditar: (id: number, data: Omit<Equipo, "id">, comentario?: string) => void;
  onEliminar: (id: number) => void;
  onCrearConNuevoRecurso: (
    recursoData: Pick<Recurso, "nombre" | "unidad" | "requiere_preparacion"> & { tipo_nombre: string },
    equipoData: Omit<Equipo, "id" | "recurso_id">
  ) => void;
  onArreglarEquipo?: (id: number) => void;
  onReportarFueraServicio?: (id: number, comentario?: string | null) => void;
}

function toLocalEquipo(detallado: EquipoDetallado): Equipo {
  return {
    id: detallado.id,
    recurso_id: detallado.recurso?.id ?? 0,
    estado: detallado.estado as Equipo["estado"],
    laboratorio_id: detallado.laboratorio?.id ?? 0,
    es_movible: detallado.esMovible,
    cantidad_usos: detallado.usosRestantes,
  };
}

export function EquiposTabla({ equiposDetallados, recursos, laboratorios, edificios, onCrear, onEditar, onEliminar, onCrearConNuevoRecurso, onArreglarEquipo, onReportarFueraServicio }: EquiposTablaProps) {
  const navigate = useNavigate();
  const [busqueda, setBusqueda] = useState("");
  const [filtrosEstado, setFiltrosEstado] = useState<string[]>([]);
  const [filtrosLaboratorio, setFiltrosLaboratorio] = useState<string[]>([]);
  const [filtroMovible, setFiltroMovible] = useState<string[]>([]);

  const isMobile = useMediaQuery('(max-width: 900px)');
  const STORAGE_KEY = "gestionRecursos_equipos";
  const [page, setPage] = useState(() => {
    try { const v = localStorage.getItem(`${STORAGE_KEY}_page`); return v ? Number(v) : 1; } catch { return 1; }
  });
  const [rowsPerPage, setRowsPerPage] = useState(() => {
    try { const v = localStorage.getItem(`${STORAGE_KEY}_rowsPerPage`); return v ? Number(v) : 10; } catch { return 10; }
  });
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Equipo | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<EquipoDetallado | null>(null);
  const [arreglarConfirmOpen, setArreglarConfirmOpen] = useState(false);
  const [arreglarTarget, setArreglarTarget] = useState<EquipoDetallado | null>(null);
  const [reportConfirmOpen, setReportConfirmOpen] = useState(false);
  const [reportTarget, setReportTarget] = useState<EquipoDetallado | null>(null);
  const [reportComentario, setReportComentario] = useState("");
  const [filtroDialogOpen, setFiltroDialogOpen] = useState(false);
  const [filtroSeleccionado, setFiltroSeleccionado] = useState<string[]>([]);
  const [sortDialogOpen, setSortDialogOpen] = useState(false);
  const [sortBy, setSortBy] = useState("recurso.nombre");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  const filtrosEstadoOpciones = [
    { label: "Disponible", value: "disponible" },
    { label: "Mantenimiento", value: "mantenimiento" },
    { label: "Fuera de servicio", value: "fuera_servicio" },
  ];

  const filtrosLaboratorioOpciones = useMemo(() =>
    laboratorios.map(l => ({ label: l.nombre, value: String(l.id) })),
  [laboratorios]);

  const hayFiltrosActivos = filtrosEstado.length > 0 || filtrosLaboratorio.length > 0 || filtroMovible.length > 0;
  const haySortActivo = sortBy !== "recurso.nombre" || sortDirection !== "asc";

  const sortOptions = useMemo(() => [
    { field: "recurso.nombre", label: "Tipo" },
    { field: "estado", label: "Estado" },
    { field: "laboratorio", label: "Laboratorio" },
    { field: "usos", label: "Usos restantes" },
  ], []);

  const filtrados = useMemo(() => {
    return equiposDetallados.filter(eq => {
      const nombreRecurso = eq.recurso?.nombre?.toLowerCase() ?? "";
      if (busqueda && !nombreRecurso.includes(busqueda.toLowerCase())) return false;
      if (filtrosEstado.length > 0 && !filtrosEstado.includes(eq.estado)) return false;
      if (filtrosLaboratorio.length > 0 && !filtrosLaboratorio.includes(String(eq.laboratorio?.id ?? 0))) return false;
      if (filtroMovible.length > 0) {
        const soloMovible = filtroMovible.includes("movible") && !filtroMovible.includes("no_movible");
        const soloNoMovible = filtroMovible.includes("no_movible") && !filtroMovible.includes("movible");
        if (soloMovible && !eq.esMovible) return false;
        if (soloNoMovible && eq.esMovible) return false;
      }
      return true;
    }).sort((a, b) => {
      let cmp = 0;
      switch (sortBy) {
        case "recurso.nombre": cmp = (a.recurso?.nombre ?? "").localeCompare(b.recurso?.nombre ?? ""); break;
        case "estado": cmp = a.estado.localeCompare(b.estado); break;
        case "laboratorio": cmp = (a.laboratorio?.nombre ?? "").localeCompare(b.laboratorio?.nombre ?? ""); break;
        case "usos": cmp = (a.usosRestantes ?? 0) - (b.usosRestantes ?? 0); break;
      }
      return sortDirection === "asc" ? cmp : -cmp;
    });
  }, [equiposDetallados, busqueda, filtrosEstado, filtrosLaboratorio, filtroMovible, sortBy, sortDirection]);

  if (filtrados.length > 0 && page > Math.ceil(filtrados.length / rowsPerPage)) {
    setPage(1);
  }

  const paginados = useMemo(() => {
    const start = (page - 1) * rowsPerPage;
    return filtrados.slice(start, start + rowsPerPage);
  }, [filtrados, page, rowsPerPage]);

  useEffect(() => { try { localStorage.setItem(`${STORAGE_KEY}_page`, String(page)); } catch { /* ignore */ } }, [page, STORAGE_KEY]);
  useEffect(() => { try { localStorage.setItem(`${STORAGE_KEY}_rowsPerPage`, String(rowsPerPage)); } catch { /* ignore */ } }, [rowsPerPage, STORAGE_KEY]);

  const handleEditar = (eq: EquipoDetallado) => {
    setEditTarget(toLocalEquipo(eq));
    setDialogOpen(true);
  };
  const handleNuevo = () => { setEditTarget(null); setDialogOpen(true); };

  const handleGuardar = async (
    equipoData: Omit<Equipo, "id">,
    id?: number,
    nuevoRecurso?: Pick<Recurso, "nombre" | "unidad" | "requiere_preparacion"> & { tipo_nombre: string },
    comentario?: string
  ) => {
    if (nuevoRecurso) {
      await onCrearConNuevoRecurso(nuevoRecurso, equipoData);
    } else if (id !== undefined) {
      await onEditar(id, equipoData, comentario);
    } else {
      await onCrear(equipoData);
    }
  };

  const recursosCatalogo = recursos.filter(r => r.tipo_nombre === "equipo");

  const filtrosChips = useMemo(() => {
    const chips: { label: string; onDelete: () => void }[] = [];
    if (filtrosEstado.includes("disponible")) chips.push({ label: "Disponible", onDelete: () => setFiltrosEstado(filtrosEstado.filter(v => v !== "disponible")) });
    if (filtrosEstado.includes("mantenimiento")) chips.push({ label: "Mantenimiento", onDelete: () => setFiltrosEstado(filtrosEstado.filter(v => v !== "mantenimiento")) });
    if (filtrosEstado.includes("fuera_servicio")) chips.push({ label: "Fuera de servicio", onDelete: () => setFiltrosEstado(filtrosEstado.filter(v => v !== "fuera_servicio")) });
    filtrosLaboratorio.forEach(labId => {
      const lab = laboratorios.find(l => String(l.id) === labId);
      if (lab) chips.push({ label: lab.nombre, onDelete: () => setFiltrosLaboratorio(filtrosLaboratorio.filter(v => v !== labId)) });
    });
    if (filtroMovible.includes("movible")) chips.push({ label: "Movible", onDelete: () => setFiltroMovible(filtroMovible.filter(v => v !== "movible")) });
    if (filtroMovible.includes("no_movible")) chips.push({ label: "No movible", onDelete: () => setFiltroMovible(filtroMovible.filter(v => v !== "no_movible")) });
    return chips;
  }, [filtrosEstado, filtrosLaboratorio, filtroMovible, laboratorios]);

  const sortChip = useMemo(() => {
    if (!haySortActivo) return null;
    const opt = sortOptions.find(o => o.field === sortBy);
    return { label: `Orden: ${opt?.label ?? sortBy} ${sortDirection === "asc" ? "↑" : "↓"}`, onDelete: () => { setSortBy("recurso.nombre"); setSortDirection("asc"); } };
  }, [haySortActivo, sortBy, sortDirection, sortOptions]);

  const handleAbrirFiltros = () => {
    setFiltroSeleccionado([...filtrosEstado, ...filtrosLaboratorio, ...filtroMovible]);
    setFiltroDialogOpen(true);
  };

  const handleAplicarFiltros = () => {
    const est = filtroSeleccionado.filter(v => ["disponible", "mantenimiento", "fuera_servicio"].includes(v));
    const labs = filtroSeleccionado.filter(v => !isNaN(Number(v)) && !["movible", "no_movible"].includes(v));
    const mov = filtroSeleccionado.filter(v => v === "movible" || v === "no_movible");
    setFiltrosEstado(est);
    setFiltrosLaboratorio(labs);
    setFiltroMovible(mov);
    setFiltroDialogOpen(false);
  };

  const handleLimpiarFiltros = () => {
    setFiltroSeleccionado([]);
    setFiltrosEstado([]);
    setFiltrosLaboratorio([]);
    setFiltroMovible([]);
  };

  const handleLimpiarTodo = () => {
    setBusqueda("");
    setFiltrosEstado([]);
    setFiltrosLaboratorio([]);
    setFiltroMovible([]);
    setSortBy("recurso.nombre");
    setSortDirection("asc");
    setPage(1);
  };

  return (
    <>
      <TablaHeader
        busqueda={busqueda}
        onBusquedaChange={setBusqueda}
        placeholder="Buscar equipo..."
        hayFiltrosActivos={hayFiltrosActivos}
        haySortActivo={haySortActivo}
        cantidadFiltros={filtrosChips.length}
        mostrarFiltrar={true}
        mostrarOrdenar={true}
        mostrarCrear={true}
        crearLabel="Nuevo Equipo"
        onCreateClick={handleNuevo}
        onAbrirFiltros={handleAbrirFiltros}
        onAbrirSort={() => setSortDialogOpen(true)}
        filtrosChips={filtrosChips}
        sortChip={sortChip}
        onLimpiarTodo={handleLimpiarTodo}
      />

      {!isMobile && (
        <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: "white", '& th': { borderBottom: '1px solid', borderBottomColor: 'grey.300' } }}>
                <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }}>Tipo</TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }}>Estado</TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }} align="center">Usos restantes</TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }}>Laboratorio</TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }}>Edificio</TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }} align="center">Movible</TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }} align="right">Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtrados.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} sx={{ textAlign: "center", py: 4, color: "text.secondary" }}>
                    Sin equipos registrados.
                  </TableCell>
                </TableRow>
              ) : (
                paginados.map(eq => {
                  const estadoCfg = estadoEquipoConfig[eq.estado];
                  return (
                    <TableRow key={eq.id} hover sx={{ '&:nth-of-type(even)': { bgcolor: 'grey.50' }, '& .MuiTableCell-root': { borderColor: 'grey.100', py: 2 } }}>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {eq.recurso?.nombre ?? `Recurso ${eq.recurso?.id}`}
                        </Typography>
                        <Typography variant="caption" color="text.disabled">ID inst. #{eq.id}</Typography>
                      </TableCell>
                      <TableCell>
                        <Chip label={estadoCfg.label} size="small" color={estadoCfg.color} variant="outlined" sx={{ fontWeight: 700, borderRadius: 1.5 }} />
                      </TableCell>
                      <TableCell align="center">
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {eq.usosRestantes}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary">{eq.laboratorio?.nombre ?? "Sin laboratorio"}</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary">
                          {eq.laboratorio?.edificio?.nombre ?? (
                            (() => {
                              const lab = laboratorios.find(l => l.id === (eq.laboratorio?.id ?? 0));
                              if (!lab) return "Sin edificio";
                              const ed = edificios.find(e => e.id === lab.edificio_id);
                              return ed?.nombre ?? "Sin edificio";
                            })()
                          )}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        {eq.esMovible
                          ? <Chip label="Sí" size="small" color="primary" variant="outlined" sx={{ fontWeight: 700, borderRadius: 1.5 }} />
                          : <Chip label="No" size="small" variant="outlined" sx={{ fontWeight: 700, borderRadius: 1.5 }} />}
                      </TableCell>
<TableCell align="right">
                        <Box sx={{ display: "flex", gap: 0.5, justifyContent: "flex-end" }}>
                          {eq.estado !== "fuera_servicio" && onReportarFueraServicio && (
                            <Tooltip title="Reportar fuera de servicio">
                              <IconButton size="small" color="warning" onClick={() => { setReportTarget(eq); setReportComentario(""); setReportConfirmOpen(true); }}>
                                <WarningAmberOutlined fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                          {eq.estado === "fuera_servicio" && onArreglarEquipo && (
                            <Tooltip title="Volver a disponible">
                              <IconButton size="small" color="success" onClick={() => { setArreglarTarget(eq); setArreglarConfirmOpen(true); }}>
                                <BuildCircleOutlined fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                          <Tooltip title="Ver historial">
                            <IconButton size="small" color="secondary" onClick={() => navigate(`/equipos/${eq.id}/historial`)}>
                              <HistoryOutlined fontSize="small" sx={{ color: "#f06292" }} />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Editar">
                            <IconButton size="small" color="secondary" onClick={() => handleEditar(eq)}>
                              <EditOutlined fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Eliminar">
                            <IconButton size="small" color="error" onClick={() => setDeleteTarget(eq)}>
                              <DeleteOutlined fontSize="small" />
                            </IconButton>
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
      )}

      {isMobile && (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
        {filtrados.length === 0 ? (
          <Paper variant="outlined" sx={{ p: 3, textAlign: "center", color: "text.secondary", borderRadius: 2, borderColor: 'grey.300' }}>
            Sin equipos registrados.
          </Paper>
        ) : (
          paginados.map(eq => {
            const estadoCfg = estadoEquipoConfig[eq.estado];
            const edificioNombre = eq.laboratorio?.edificio?.nombre ?? (
              (() => {
                const lab = laboratorios.find(l => l.id === (eq.laboratorio?.id ?? 0));
                if (!lab) return "Sin edificio";
                const ed = edificios.find(e => e.id === lab.edificio_id);
                return ed?.nombre ?? "Sin edificio";
              })()
            );
            return (
              <Paper key={eq.id} variant="outlined" sx={{ p: 2, borderRadius: 2, borderColor: 'grey.300', boxShadow: 'none' }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 1, mb: 1.25 }}>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>Tipo</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                      {eq.recurso?.nombre ?? `Recurso ${eq.recurso?.id}`}
                    </Typography>
                    <Typography variant="caption" color="text.disabled">ID inst. #{eq.id}</Typography>
                  </Box>
                  <Box sx={{ display: "flex", gap: 0.25 }}>
                    {eq.estado !== "fuera_servicio" && onReportarFueraServicio && (
                      <Tooltip title="Reportar fuera de servicio">
                        <IconButton size="small" color="error" onClick={() => { setReportTarget(eq); setReportComentario(""); setReportConfirmOpen(true); }}>
                          <WarningAmberOutlined fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                    {eq.estado === "fuera_servicio" && onArreglarEquipo && (
                      <Tooltip title="Volver a disponible">
                        <IconButton size="small" color="success" onClick={() => { setArreglarTarget(eq); setArreglarConfirmOpen(true); }}>
                          <BuildCircleOutlined fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                    <Tooltip title="Ver historial">
                      <IconButton size="small" color="secondary" onClick={() => navigate(`/equipos/${eq.id}/historial`)}>
                        <HistoryOutlined fontSize="small" sx={{ color: "#f06292" }} />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Editar">
                      <IconButton size="small" color="primary" onClick={() => handleEditar(eq)}>
                        <EditOutlined fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Eliminar">
                      <IconButton size="small" color="error" onClick={() => setDeleteTarget(eq)}>
                        <DeleteOutlined fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </Box>
                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1 }}>
                  <Paper variant="outlined" sx={{ p: 1.25, borderRadius: 1.5, borderColor: 'grey.300', bgcolor: 'grey.50' }}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>Estado</Typography>
                    <Chip label={estadoCfg.label} size="small" color={estadoCfg.color} variant="outlined" sx={{ mt: 0.5, fontWeight: 700, borderRadius: 1.5 }} />
                  </Paper>
                  <Paper variant="outlined" sx={{ p: 1.25, borderRadius: 1.5, borderColor: 'grey.300', bgcolor: 'grey.50' }}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>Usos restantes</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700, mt: 0.5 }}>{eq.usosRestantes}</Typography>
                  </Paper>
                  <Paper variant="outlined" sx={{ p: 1.25, borderRadius: 1.5, borderColor: 'grey.300', bgcolor: 'grey.50', gridColumn: '1 / -1' }}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>Ubicación</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700, mt: 0.5 }}>
                      {eq.laboratorio?.nombre ?? "Sin laboratorio"} · {edificioNombre}
                    </Typography>
                  </Paper>
                  <Paper variant="outlined" sx={{ p: 1.25, borderRadius: 1.5, borderColor: 'grey.300', bgcolor: 'grey.50', gridColumn: '1 / -1' }}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>Movible</Typography>
                    {eq.esMovible
                      ? <Chip label="Sí" size="small" color="primary" variant="outlined" sx={{ mt: 0.5, fontWeight: 700, borderRadius: 1.5 }} />
                      : <Chip label="No" size="small" variant="outlined" sx={{ mt: 0.5, fontWeight: 700, borderRadius: 1.5 }} />}
                  </Paper>
                </Box>
              </Paper>
            );
          })
        )}
      </Box>
      )}

      <PaginationControls count={filtrados.length} page={page} rowsPerPage={rowsPerPage} onPageChange={setPage} onRowsPerPageChange={setRowsPerPage} label="Equipos por página" />

      {/* Filter dialog */}
      <Dialog open={filtroDialogOpen} onClose={() => setFiltroDialogOpen(false)} maxWidth="sm" fullWidth slotProps={{ paper: { sx: { borderRadius: 2 } } }}>
        <DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", pb: 1 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <FilterListOutlined color="primary" aria-hidden="true" />
            <Typography variant="h6" sx={{ fontWeight: 600 }}>Filtros</Typography>
          </Box>
          <IconButton size="small" onClick={() => setFiltroDialogOpen(false)} aria-label="Cerrar">
            <CloseOutlined fontSize="small" />
          </IconButton>
        </DialogTitle>
        <Divider />
        <DialogContent sx={{ pt: 2 }}>
          {[
            { titulo: "Estado", opciones: filtrosEstadoOpciones },
            { titulo: "Laboratorio", opciones: filtrosLaboratorioOpciones },
            { titulo: "Movilidad", opciones: [{ label: "Movible", value: "movible" }, { label: "No movible", value: "no_movible" }] },
          ].map((grupo, idx) => (
            <Box key={grupo.titulo} sx={{ mb: idx < 2 ? 3 : 0 }}>
              {idx > 0 && <Divider sx={{ mb: 2 }} />}
              <FormLabel sx={{ fontWeight: 600, color: "text.primary", mb: 1.5, display: "block", fontSize: "0.9rem" }}>{grupo.titulo}</FormLabel>
              <Grid container spacing={1.5}>
{grupo.opciones.map(f => (
                    <Grid size={{ xs: 12, sm: 4 }} key={f.value}>
                      <Paper variant="outlined" sx={{ p: 1, cursor: "pointer", transition: "all 0.2s ease", borderRadius: 1.5, border: "1px solid", borderColor: filtroSeleccionado.includes(f.value) ? "primary.main" : "divider", bgcolor: "transparent", height: "100%", "&:hover": { borderColor: "primary.main", bgcolor: "action.hover" } }}
                        onClick={() => { setFiltroSeleccionado(prev => {
                          const grupoValores = grupo.opciones.map(o => o.value);
                          const nuevos = prev.filter(v => !grupoValores.includes(v));
                          if (nuevos.includes(f.value)) {
                            return nuevos.filter(v => v !== f.value);
                          }
                          return [...nuevos, f.value];
                        }); }}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, pointerEvents: "none" }}>
                        <Checkbox checked={filtroSeleccionado.includes(f.value)} size="small" sx={{ p: 0, flexShrink: 0 }} />
                        <Typography variant="body2" sx={{ fontSize: "0.85rem", fontWeight: 500 }}>{f.label}</Typography>
                      </Box>
                    </Paper>
                  </Grid>
                ))}
              </Grid>
            </Box>
          ))}
        </DialogContent>
        <Divider />
        <DialogActions sx={{ px: 3, py: 2, flexDirection: { xs: "column", sm: "row" }, gap: 1, justifyContent: "center", '& > :not(:first-of-type)': { ml: 0 } }}>
          <Button onClick={handleLimpiarFiltros} variant="outlined" size="small"
            sx={{ flex: { sm: 1 }, width: { xs: '100%' }, fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'grey.700', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' } }}>
            Limpiar todo
          </Button>
          <Button onClick={() => setFiltroDialogOpen(false)} variant="outlined" size="small"
            sx={{ flex: { sm: 1 }, width: { xs: '100%' }, fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'error.main', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' } }}>
            Cancelar
          </Button>
          <Button onClick={handleAplicarFiltros} variant="outlined" size="small"
            sx={{ flex: { sm: 1 }, width: { xs: '100%' }, fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'primary.main', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' } }}>
            Filtrar
          </Button>
        </DialogActions>
      </Dialog>

      {/* Sort dialog */}
      <Dialog open={sortDialogOpen} onClose={() => setSortDialogOpen(false)} maxWidth="xs" fullWidth slotProps={{ paper: { sx: { borderRadius: 2 } } }}>
        <DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", pb: 1 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <SortOutlined color="primary" aria-hidden="true" />
            <Typography variant="h6" sx={{ fontWeight: 600 }}>Ordenar</Typography>
          </Box>
          <IconButton size="small" onClick={() => setSortDialogOpen(false)} aria-label="Cerrar">
            <CloseOutlined fontSize="small" />
          </IconButton>
        </DialogTitle>
        <Divider />
        <DialogContent sx={{ pt: 2 }}>
          {sortOptions.map(opt => (
            <Paper key={opt.field} variant="outlined" sx={{ p: 1.5, mb: 1, cursor: "pointer", borderRadius: 1.5, border: "1px solid", borderColor: sortBy === opt.field ? "primary.main" : "divider", "&:hover": { borderColor: "primary.main", bgcolor: "action.hover" } }}
              onClick={() => { if (sortBy === opt.field) { setSortDirection(prev => prev === "asc" ? "desc" : "asc"); } else { setSortBy(opt.field); setSortDirection("asc"); } }}>
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <Typography variant="body2" sx={{ fontWeight: sortBy === opt.field ? 700 : 500 }}>{opt.label}</Typography>
                {sortBy === opt.field && <Typography variant="body2" color="primary.main" sx={{ fontWeight: 700 }}>{sortDirection === "asc" ? "↑" : "↓"}</Typography>}
              </Box>
            </Paper>
          ))}
        </DialogContent>
        <Divider />
        <DialogActions sx={{ px: 3, py: 2, flexDirection: { xs: "column", sm: "row" }, gap: 1, justifyContent: "center", '& > :not(:first-of-type)': { ml: 0 } }}>
          <Button onClick={() => { setSortBy("recurso.nombre"); setSortDirection("asc"); setSortDialogOpen(false); }} variant="outlined" size="small"
            sx={{ flex: { sm: 1 }, width: { xs: '100%' }, fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'grey.700', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' } }}>
            Limpiar todo
          </Button>
          <Button onClick={() => setSortDialogOpen(false)} variant="outlined" size="small"
            sx={{ flex: { sm: 1 }, width: { xs: '100%' }, fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'error.main', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' } }}>
            Cerrar
          </Button>
        </DialogActions>
      </Dialog>

      <EquipoDialog
        open={dialogOpen}
        equipo={editTarget}
        recursos={recursosCatalogo}
        laboratorios={laboratorios}
        onClose={() => setDialogOpen(false)}
        onGuardar={handleGuardar}
      />

      <DeleteDialog
        open={!!deleteTarget}
        nombre={deleteTarget ? (deleteTarget.recurso?.nombre ?? "Equipo") + ` #${deleteTarget.id}` : ""}
        onConfirm={() => { if (deleteTarget) { onEliminar(deleteTarget.id); setDeleteTarget(null); } }}
        onClose={() => setDeleteTarget(null)}
      />

      <ConfirmDialog
        open={arreglarConfirmOpen}
        titulo="Volver a disponible"
        mensaje={`¿Seguro que querés volver a poner disponible el equipo "${arreglarTarget ? (arreglarTarget.recurso?.nombre ?? `Equipo #${arreglarTarget.id}`) : ""}"?`}
        icono={<BuildCircleOutlined color="success" />}
        botonConfirmar="Confirmar"
        colorConfirmar="success"
        onConfirm={() => {
          if (arreglarTarget && onArreglarEquipo) {
            onArreglarEquipo(arreglarTarget.id);
          }
          setArreglarConfirmOpen(false);
          setArreglarTarget(null);
        }}
        onClose={() => setArreglarConfirmOpen(false)}
      />

      {/* Reportar fuera de servicio — confirmación */}
      <Dialog open={reportConfirmOpen} onClose={() => setReportConfirmOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1, fontWeight: 700 }}>
          <WarningAmberOutlined color="error" />
          Reportar como fuera de servicio
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <Typography variant="body2" color="text.secondary">
              ¿Estás seguro? Todos los pedidos aceptados que tengan este equipo reservado serán revertidos a <strong>Pendiente</strong> y se eliminarán sus reservas, tareas y movimientos de stock.
            </Typography>
            <TextField
              label="Comentario (opcional)"
              value={reportComentario}
              onChange={e => setReportComentario(e.target.value)}
              multiline
              rows={2}
              size="small"
              fullWidth
              placeholder="Ej: Equipo dañado, requiere reparación"
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setReportConfirmOpen(false)} variant="outlined" sx={{ fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'error.main' }}>
            Cancelar
          </Button>
          <Button
            onClick={() => {
              if (reportTarget && onReportarFueraServicio) {
                onReportarFueraServicio(reportTarget.id, reportComentario || null);
              }
              setReportConfirmOpen(false);
              setReportTarget(null);
            }}
            variant="contained"
            color="error"
            sx={{ fontWeight: 700 }}
          >
            Confirmar
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}