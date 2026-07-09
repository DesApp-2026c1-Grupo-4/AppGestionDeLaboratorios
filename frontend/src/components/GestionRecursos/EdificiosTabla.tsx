import { useState, useMemo, useEffect } from "react";
import { AddOutlined, DeleteOutlined, EditOutlined } from "@mui/icons-material";
import { Box, Button, IconButton, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tooltip, Typography, useMediaQuery, useTheme } from "@mui/material";
import type { Edificio } from "../../utils/transformaciones";
import { EdificioDialog } from "./EdificioDialog";
import { DeleteDialog } from "./DeleteDialog";
import { FiltrosBuscador } from "./FiltrosBuscador";
import { PaginationControls } from "./PaginationControls";

interface EdificiosTablaProps {
  edificios: Edificio[];
  onCrear: (data: Omit<Edificio, "id">) => void;
  onEditar: (id: number, data: Omit<Edificio, "id">) => void;
  onEliminar: (id: number) => void;
}

export function EdificiosTabla({ edificios, onCrear, onEditar, onEliminar }: EdificiosTablaProps) {
  const isMobile = useMediaQuery(useTheme().breakpoints.down("sm"));
  const [busqueda, setBusqueda] = useState("");
  const STORAGE_KEY = "gestionRecursos_edificios";
  const [page, setPage] = useState(() => {
    try { const v = localStorage.getItem(`${STORAGE_KEY}_page`); return v ? Number(v) : 1; } catch { return 1; }
  });
  const [rowsPerPage, setRowsPerPage] = useState(() => {
    try { const v = localStorage.getItem(`${STORAGE_KEY}_rowsPerPage`); return v ? Number(v) : 10; } catch { return 10; }
  });

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Edificio | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Edificio | null>(null);

  const filtrados = useMemo(() => {
    if (!busqueda) return edificios;
    const lower = busqueda.toLowerCase();
    return edificios.filter(e =>
      e.nombre.toLowerCase().includes(lower) ||
      e.ubicacion.toLowerCase().includes(lower)
    );
  }, [edificios, busqueda]);

  const paginados = useMemo(() => {
    const start = (page - 1) * rowsPerPage;
    return filtrados.slice(start, start + rowsPerPage);
  }, [filtrados, page, rowsPerPage]);

  useEffect(() => {
    if (page > Math.ceil(filtrados.length / rowsPerPage) && filtrados.length > 0) setPage(1);
  }, [filtrados.length, rowsPerPage, page]);

  useEffect(() => { try { localStorage.setItem(`${STORAGE_KEY}_page`, String(page)); } catch {} }, [page, STORAGE_KEY]);
  useEffect(() => { try { localStorage.setItem(`${STORAGE_KEY}_rowsPerPage`, String(rowsPerPage)); } catch {} }, [rowsPerPage, STORAGE_KEY]);

  const handleEditar = (e: Edificio) => { setEditTarget(e); setDialogOpen(true); };
  const handleNuevo = () => { setEditTarget(null); setDialogOpen(true); };

  const handleGuardar = (data: Omit<Edificio, "id">, id?: number) => {
    if (id !== undefined) onEditar(id, data);
    else onCrear(data);
  };

  return (
    <>
      <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, justifyContent: "space-between", alignItems: { xs: "stretch", sm: "flex-start" }, mb: 2, gap: 2 }}>
        <FiltrosBuscador
          searchValue={busqueda}
          onSearchChange={setBusqueda}
          searchPlaceholder="Buscar edificio..."
          grupos={[]}
        />
        <Button variant="outlined" startIcon={<AddOutlined />} onClick={handleNuevo} sx={{ fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'primary.main', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' }, width: { xs: "100%", sm: "auto" } }}>
          Nuevo Edificio
        </Button>
      </Box>

      {!isMobile && (
        <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: "white", '& th': { borderBottom: '1px solid', borderBottomColor: 'grey.300' } }}>
                <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }}>Nombre</TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }}>Ubicación</TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }} align="right">Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtrados.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} sx={{ textAlign: "center", py: 4, color: "text.secondary" }}>
                    Sin edificios registrados.
                  </TableCell>
                </TableRow>
              ) : (
                paginados.map(e => (
                  <TableRow key={e.id} hover sx={{ '&:nth-of-type(even)': { bgcolor: 'grey.50' }, '& .MuiTableCell-root': { borderColor: 'grey.100', py: 2 } }}>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>{e.nombre}</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">{e.ubicacion}</Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Box sx={{ display: "flex", gap: 0.5, justifyContent: "flex-end" }}>
                        <Tooltip title="Editar">
<IconButton size="small" color="secondary" onClick={() => handleEditar(e)}>
                             <EditOutlined fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Eliminar">
                          <IconButton size="small" color="error" onClick={() => setDeleteTarget(e)}>
                            <DeleteOutlined fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {isMobile && (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
        {filtrados.length === 0 ? (
          <Paper variant="outlined" sx={{ p: 3, textAlign: "center", color: "text.secondary", borderRadius: 2, borderColor: 'grey.300' }}>
            Sin edificios registrados.
          </Paper>
        ) : (
          paginados.map(e => (
            <Paper key={e.id} variant="outlined" sx={{ p: 2, borderRadius: 2, borderColor: 'grey.300', boxShadow: 'none' }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 1, mb: 1.25 }}>
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>Edificio</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>{e.nombre}</Typography>
                </Box>
                <Box sx={{ display: "flex", gap: 0.25, flexShrink: 0 }}>
                  <Tooltip title="Editar">
                    <IconButton size="small" color="primary" onClick={() => handleEditar(e)}>
                      <EditOutlined fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Eliminar">
                    <IconButton size="small" color="error" onClick={() => setDeleteTarget(e)}>
                      <DeleteOutlined fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Box>
              </Box>
              <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1 }}>
                <Paper variant="outlined" sx={{ p: 1.25, borderRadius: 1.5, borderColor: 'grey.300', bgcolor: 'grey.50', gridColumn: '1 / -1' }}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>Ubicación</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700, mt: 0.5 }}>{e.ubicacion}</Typography>
                </Paper>
              </Box>
            </Paper>
          ))
        )}
      </Box>
      )}

      {!isMobile && <PaginationControls count={filtrados.length} page={page} rowsPerPage={rowsPerPage} onPageChange={setPage} onRowsPerPageChange={setRowsPerPage} label="Edificios por página" />}
      {isMobile && <PaginationControls count={filtrados.length} page={page} rowsPerPage={rowsPerPage} onPageChange={setPage} onRowsPerPageChange={setRowsPerPage} label="Edificios por página" />}

      <EdificioDialog
        open={dialogOpen}
        edificio={editTarget}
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