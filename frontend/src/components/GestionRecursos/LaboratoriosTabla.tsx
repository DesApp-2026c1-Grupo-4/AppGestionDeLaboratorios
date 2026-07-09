import { useState, useMemo, useEffect } from "react";
import { AddOutlined, DeleteOutlined, EditOutlined } from "@mui/icons-material";
import { Box, Button, Chip, IconButton, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tooltip, Typography, useMediaQuery, useTheme } from "@mui/material";
import type { Laboratorio, Edificio } from "../../utils/transformaciones";
import { LaboratorioDialog } from "./LaboratorioDialog";
import { DeleteDialog } from "./DeleteDialog";
import { FiltrosBuscador } from "./FiltrosBuscador";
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

  const getEdificio = (id: number) => edificios.find(e => e.id === id);

  const filtrosEdificioOpciones = useMemo(() =>
    edificios.map(e => ({ label: e.nombre, value: String(e.id) })),
  [edificios]);

  const filtrados = useMemo(() => {
    return laboratorios.filter(l => {
      if (busqueda && !l.nombre.toLowerCase().includes(busqueda.toLowerCase())) return false;
      if (filtrosEdificio.length > 0 && !filtrosEdificio.includes(String(l.edificio_id))) return false;
      return true;
    });
  }, [laboratorios, busqueda, filtrosEdificio]);

  const paginados = useMemo(() => {
    const start = (page - 1) * rowsPerPage;
    return filtrados.slice(start, start + rowsPerPage);
  }, [filtrados, page, rowsPerPage]);

  useEffect(() => {
    if (page > Math.ceil(filtrados.length / rowsPerPage) && filtrados.length > 0) setPage(1);
  }, [filtrados.length, rowsPerPage, page]);

  useEffect(() => { try { localStorage.setItem(`${STORAGE_KEY}_page`, String(page)); } catch {} }, [page, STORAGE_KEY]);
  useEffect(() => { try { localStorage.setItem(`${STORAGE_KEY}_rowsPerPage`, String(rowsPerPage)); } catch {} }, [rowsPerPage, STORAGE_KEY]);

  const handleEditar = (l: Laboratorio) => { setEditTarget(l); setDialogOpen(true); };
  const handleNuevo = () => { setEditTarget(null); setDialogOpen(true); };

  const handleGuardar = (data: Omit<Laboratorio, "id">, id?: number) => {
    if (id !== undefined) onEditar(id, data);
    else onCrear(data);
  };

  return (
    <>
      <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, justifyContent: "space-between", alignItems: { xs: "stretch", sm: "flex-start" }, mb: 2, gap: 2 }}>
        <FiltrosBuscador
          searchValue={busqueda}
          onSearchChange={setBusqueda}
          searchPlaceholder="Buscar laboratorio..."
          grupos={[
            {
              titulo: "Edificio",
              opciones: filtrosEdificioOpciones,
            },
          ]}
          valoresFiltros={filtrosEdificio}
          onFiltroChange={setFiltrosEdificio}
        />
        <Button variant="outlined" startIcon={<AddOutlined />} onClick={handleNuevo} sx={{ fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'primary.main', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' }, width: { xs: "100%", sm: "auto" } }}>
          Nuevo Laboratorio
        </Button>
      </Box>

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

      {!isMobile && <PaginationControls count={filtrados.length} page={page} rowsPerPage={rowsPerPage} onPageChange={setPage} onRowsPerPageChange={setRowsPerPage} label="Laboratorios por página" />}
      {isMobile && <PaginationControls count={filtrados.length} page={page} rowsPerPage={rowsPerPage} onPageChange={setPage} onRowsPerPageChange={setRowsPerPage} label="Laboratorios por página" />}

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