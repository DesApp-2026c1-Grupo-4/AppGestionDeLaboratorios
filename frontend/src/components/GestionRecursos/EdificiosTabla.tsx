import { useState, useMemo } from "react";
import { AddOutlined, DeleteOutlined, EditOutlined } from "@mui/icons-material";
import { Box, Button, IconButton, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tooltip, Typography } from "@mui/material";
import type { Edificio } from "../../utils/transformaciones";
import { EdificioDialog } from "./EdificioDialog";
import { DeleteDialog } from "./DeleteDialog";
import { FiltrosBuscador } from "./FiltrosBuscador";

interface EdificiosTablaProps {
  edificios: Edificio[];
  onCrear: (data: Omit<Edificio, "id">) => void;
  onEditar: (id: number, data: Omit<Edificio, "id">) => void;
  onEliminar: (id: number) => void;
}

export function EdificiosTabla({ edificios, onCrear, onEditar, onEliminar }: EdificiosTablaProps) {
  const [busqueda, setBusqueda] = useState("");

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

      {/* Desktop: table */}
      <Box sx={{ display: { xs: "none", sm: "block" } }}>
        <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: "grey.50" }}>
                <TableCell sx={{ fontWeight: 500, fontSize: "0.875rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.02857em", py: 1.5 }}>Nombre</TableCell>
                <TableCell sx={{ fontWeight: 500, fontSize: "0.875rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.02857em", py: 1.5 }}>Ubicación</TableCell>
                <TableCell sx={{ fontWeight: 500, fontSize: "0.875rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.02857em", py: 1.5 }} align="right">Acciones</TableCell>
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
                filtrados.map(e => (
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
      </Box>

      {/* Mobile: cards */}
      <Box sx={{ display: { xs: "flex", sm: "none" }, flexDirection: "column", gap: 1.5 }}>
        {filtrados.length === 0 ? (
          <Paper variant="outlined" sx={{ p: 3, textAlign: "center", color: "text.secondary" }}>
            Sin edificios registrados.
          </Paper>
        ) : (
          filtrados.map(e => (
            <Paper key={e.id} variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 0.5 }}>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>{e.nombre}</Typography>
                <Box sx={{ display: "flex", gap: 0.25 }}>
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
              <Typography variant="caption" color="text.secondary">{e.ubicacion}</Typography>
            </Paper>
          ))
        )}
      </Box>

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