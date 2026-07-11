import { useState, useMemo, useEffect } from "react";
import { DeleteOutlined, EditOutlined, CloseOutlined, FilterListOutlined, SortOutlined } from "@mui/icons-material";
import { Box, Button, Chip, Dialog, DialogTitle, DialogContent, DialogActions, Checkbox, FormLabel, Grid, Divider, IconButton, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tooltip, Typography, useMediaQuery, useTheme } from "@mui/material";
import type { Laboratorio, Edificio } from "../../utils/transformaciones";
import { LaboratorioDialog } from "./LaboratorioDialog";
import { DeleteDialog } from "./DeleteDialog";
import { TablaHeader } from "../TablaHeader";
import { PaginationControls } from "./PaginationControls";

interface LaboratoriosTablaProps {
  laboratorios: Laboratorio[];
  edificios: Edificio[];
  onCrear: (data: Omit<Laboratorio, "id">) => void;
  onEditar: (id: number, data: Omit<Laboratorio, "id">) => void;
  onEliminar: (id: number) => void;
}

export function LaboratoriosTabla({ laboratorios, edificios, onCrear, onEditar, onEliminar }: LaboratoriosTablaProps) {
  const isMobile = useMediaQuery(useTheme().breakpoints.down("sm"));
  const [busqueda, setBusqueda] = useState("");
  const [filtrosEdificio, setFiltrosEdificio] = useState<string[]>([]);
  const STORAGE_KEY = "gestionRecursos_laboratorios";
  const [page, setPage] = useState(() => {
    try { const v = localStorage.getItem(`${STORAGE_KEY}_page`); return v ? Number(v) : 1; } catch { return 1; }
  });
  const [rowsPerPage, setRowsPerPage] = useState(() => {
    try { const v = localStorage.getItem(`${STORAGE_KEY}_rowsPerPage`); return v ? Number(v) : 10; } catch { return 10; }
  });

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Laboratorio | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Laboratorio | null>(null);
  const [filtroDialogOpen, setFiltroDialogOpen] = useState(false);
  const [filtroSeleccionado, setFiltroSeleccionado] = useState<string[]>([]);
  const [sortDialogOpen, setSortDialogOpen] = useState(false);
  const [sortBy, setSortBy] = useState("nombre");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  const getEdificio = (id: number) => edificios.find(e => e.id === id);

  const filtrados = useMemo(() => {
    return laboratorios.filter(l => {
      if (busqueda && !l.nombre.toLowerCase().includes(busqueda.toLowerCase())) return false;
      if (filtrosEdificio.length > 0 && !filtrosEdificio.includes(String(l.edificio_id))) return false;
      return true;
    }).sort((a, b) => {
      let cmp = 0;
      switch (sortBy) {
        case "nombre": cmp = a.nombre.localeCompare(b.nombre); break;
        case "edificio": {
          const ea = edificios.find(e => e.id === a.edificio_id)?.nombre ?? "";
          const eb = edificios.find(e => e.id === b.edificio_id)?.nombre ?? "";
          cmp = ea.localeCompare(eb);
          break;
        }
        case "capacidad": cmp = a.capacidad - b.capacidad; break;
      }
      return sortDirection === "asc" ? cmp : -cmp;
    });
  }, [laboratorios, busqueda, filtrosEdificio, sortBy, sortDirection, edificios]);

  if (filtrados.length > 0 && page > Math.ceil(filtrados.length / rowsPerPage)) {
    setPage(1);
  }

  const paginados = useMemo(() => {
    const start = (page - 1) * rowsPerPage;
    return filtrados.slice(start, start + rowsPerPage);
  }, [filtrados, page, rowsPerPage]);

  useEffect(() => { try { localStorage.setItem(`${STORAGE_KEY}_page`, String(page)); } catch { /* ignore */ } }, [page, STORAGE_KEY]);
  useEffect(() => { try { localStorage.setItem(`${STORAGE_KEY}_rowsPerPage`, String(rowsPerPage)); } catch { /* ignore */ } }, [rowsPerPage, STORAGE_KEY]);

  const hayFiltrosActivos = filtrosEdificio.length > 0;
  const haySortActivo = sortBy !== "nombre" || sortDirection !== "asc";

  const sortOptions = useMemo(() => [
    { field: "nombre", label: "Nombre" },
    { field: "edificio", label: "Edificio" },
    { field: "capacidad", label: "Capacidad" },
  ], []);

  const filtrosChips = useMemo(() => {
    return filtrosEdificio.map(edId => {
      const ed = edificios.find(e => String(e.id) === edId);
      return { label: ed?.nombre ?? `Edificio ${edId}`, onDelete: () => setFiltrosEdificio(filtrosEdificio.filter(v => v !== edId)) };
    });
  }, [filtrosEdificio, edificios]);

  const sortChip = useMemo(() => {
    if (!haySortActivo) return null;
    const opt = sortOptions.find(o => o.field === sortBy);
    return { label: `Orden: ${opt?.label ?? sortBy} ${sortDirection === "asc" ? "↑" : "↓"}`, onDelete: () => { setSortBy("nombre"); setSortDirection("asc"); } };
  }, [haySortActivo, sortBy, sortDirection, sortOptions]);

  const handleAbrirFiltros = () => {
    setFiltroSeleccionado([...filtrosEdificio]);
    setFiltroDialogOpen(true);
  };

  const handleAplicarFiltros = () => {
    setFiltrosEdificio(filtroSeleccionado);
    setFiltroDialogOpen(false);
  };

  const handleLimpiarFiltros = () => {
    setFiltroSeleccionado([]);
    setFiltrosEdificio([]);
  };

  const handleLimpiarTodo = () => {
    setBusqueda("");
    setFiltrosEdificio([]);
    setSortBy("nombre");
    setSortDirection("asc");
    setPage(1);
  };

  const handleEditar = (l: Laboratorio) => { setEditTarget(l); setDialogOpen(true); };
  const handleNuevo = () => { setEditTarget(null); setDialogOpen(true); };

  const handleGuardar = (data: Omit<Laboratorio, "id">, id?: number) => {
    if (id !== undefined) onEditar(id, data);
    else onCrear(data);
  };

  return (
    <>
      <TablaHeader
        busqueda={busqueda}
        onBusquedaChange={setBusqueda}
        placeholder="Buscar laboratorio..."
        hayFiltrosActivos={hayFiltrosActivos}
        haySortActivo={haySortActivo}
        cantidadFiltros={filtrosChips.length}
        mostrarFiltrar={edificios.length > 0}
        mostrarOrdenar={true}
        mostrarCrear={true}
        crearLabel="Nuevo Laboratorio"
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
                <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }}>Nombre</TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }}>Edificio</TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }} align="center">Capacidad</TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }} align="right">Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtrados.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} sx={{ textAlign: "center", py: 4, color: "text.secondary" }}>
                    Sin laboratorios registrados.
                  </TableCell>
                </TableRow>
              ) : (
                paginados.map(l => {
                  const edificio = getEdificio(l.edificio_id);
                  return (
                    <TableRow key={l.id} hover sx={{ '&:nth-of-type(even)': { bgcolor: 'grey.50' }, '& .MuiTableCell-root': { borderColor: 'grey.100', py: 2 } }}>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>{l.nombre}</Typography>
                      </TableCell>
                      <TableCell>
                        <Box>
                          <Typography variant="body2" color="text.secondary">
                            {edificio?.nombre ?? `Edificio ${l.edificio_id}`}
                          </Typography>
                          {edificio && (
                            <Typography variant="caption" color="text.disabled">{edificio.ubicacion}</Typography>
                          )}
                        </Box>
                      </TableCell>
                      <TableCell align="center">
                        <Chip label={`${l.capacidad} alumnos`} size="small" variant="outlined" sx={{ fontWeight: 700, borderRadius: 1.5 }} />
                      </TableCell>
                      <TableCell align="right">
                        <Box sx={{ display: "flex", gap: 0.5, justifyContent: "flex-end" }}>
                          <Tooltip title="Editar">
<IconButton size="small" color="secondary" onClick={() => handleEditar(l)}>
                               <EditOutlined fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Eliminar">
                            <IconButton size="small" color="error" onClick={() => setDeleteTarget(l)}>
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
            Sin laboratorios registrados.
          </Paper>
        ) : (
          paginados.map(l => {
            const edificio = getEdificio(l.edificio_id);
            return (
              <Paper key={l.id} variant="outlined" sx={{ p: 2, borderRadius: 2, borderColor: 'grey.300', boxShadow: 'none' }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 1, mb: 1.25 }}>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>Laboratorio</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>{l.nombre}</Typography>
                  </Box>
                  <Box sx={{ display: "flex", gap: 0.25, flexShrink: 0 }}>
                    <Tooltip title="Editar">
                      <IconButton size="small" color="primary" onClick={() => handleEditar(l)}>
                        <EditOutlined fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Eliminar">
                      <IconButton size="small" color="error" onClick={() => setDeleteTarget(l)}>
                        <DeleteOutlined fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </Box>
                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1 }}>
                  <Paper variant="outlined" sx={{ p: 1.25, borderRadius: 1.5, borderColor: 'grey.300', bgcolor: 'grey.50' }}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>Edificio</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700, mt: 0.5 }}>
                      {edificio?.nombre ?? `Edificio ${l.edificio_id}`}
                    </Typography>
                    {edificio?.ubicacion && (
                      <Typography variant="caption" color="text.disabled">{edificio.ubicacion}</Typography>
                    )}
                  </Paper>
                  <Paper variant="outlined" sx={{ p: 1.25, borderRadius: 1.5, borderColor: 'grey.300', bgcolor: 'grey.50' }}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>Capacidad</Typography>
                    <Chip label={`${l.capacidad} alumnos`} size="small" variant="outlined" sx={{ mt: 0.5, fontWeight: 700, borderRadius: 1.5 }} />
                  </Paper>
                </Box>
              </Paper>
            );
          })
        )}
      </Box>
      )}

      <PaginationControls count={filtrados.length} page={page} rowsPerPage={rowsPerPage} onPageChange={setPage} onRowsPerPageChange={setRowsPerPage} label="Laboratorios por página" />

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
          <FormLabel sx={{ fontWeight: 600, color: "text.primary", mb: 1.5, display: "block", fontSize: "0.9rem" }}>Edificio</FormLabel>
          <Grid container spacing={1.5}>
            {edificios.map(ed => (
              <Grid size={{ xs: 12, sm: 4 }} key={ed.id}>
                <Paper variant="outlined" sx={{ p: 1, cursor: "pointer", transition: "all 0.2s ease", borderRadius: 1.5, border: "1px solid", borderColor: filtroSeleccionado.includes(String(ed.id)) ? "primary.main" : "divider", bgcolor: "transparent", height: "100%", "&:hover": { borderColor: "primary.main", bgcolor: "action.hover" } }}
                  onClick={() => { setFiltroSeleccionado(prev => {
                          const ids = edificios.map(e => String(e.id));
                          const nuevos = prev.filter(v => !ids.includes(v));
                          const val = String(ed.id);
                          if (nuevos.includes(val)) {
                            return nuevos.filter(v => v !== val);
                          }
                          return [...nuevos, val];
                        }); }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, pointerEvents: "none" }}>
                    <Checkbox checked={filtroSeleccionado.includes(String(ed.id))} size="small" sx={{ p: 0, flexShrink: 0 }} />
                    <Typography variant="body2" sx={{ fontSize: "0.85rem", fontWeight: 500 }}>{ed.nombre}</Typography>
                  </Box>
                </Paper>
              </Grid>
            ))}
          </Grid>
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
          <Button onClick={() => { setSortBy("nombre"); setSortDirection("asc"); setSortDialogOpen(false); }} variant="outlined" size="small"
            sx={{ flex: { sm: 1 }, width: { xs: '100%' }, fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'grey.700', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' } }}>
            Limpiar todo
          </Button>
          <Button onClick={() => setSortDialogOpen(false)} variant="outlined" size="small"
            sx={{ flex: { sm: 1 }, width: { xs: '100%' }, fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'error.main', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' } }}>
            Cerrar
          </Button>
        </DialogActions>
      </Dialog>

      <LaboratorioDialog
        open={dialogOpen}
        laboratorio={editTarget}
        edificios={edificios}
        onClose={() => setDialogOpen(false)}
        onGuardar={handleGuardar}
      />

      <DeleteDialog
        open={!!deleteTarget}
        nombre={deleteTarget?.nombre ?? ""}
        onConfirm={() => { if (deleteTarget) { onEliminar(deleteTarget.id); setDeleteTarget(null); } }}
        onClose={() => setDeleteTarget(null)}
      />
    </>
  );
}