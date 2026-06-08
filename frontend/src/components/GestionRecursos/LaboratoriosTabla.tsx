import { useState, useMemo } from "react";
import { Add, DeleteOutlined, Edit } from "@mui/icons-material";
import { Box, Button, Chip, IconButton, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tooltip, Typography } from "@mui/material";
import type { Laboratorio, Edificio } from "../../utils/transformaciones";
import { LaboratorioDialog } from "./LaboratorioDialog";
import { DeleteDialog } from "./DeleteDialog";
import { FiltrosBuscador } from "./FiltrosBuscador";

interface LaboratoriosTablaProps {
  laboratorios: Laboratorio[];
  edificios: Edificio[];
  onCrear: (data: Omit<Laboratorio, "id">) => void;
  onEditar: (id: number, data: Omit<Laboratorio, "id">) => void;
  onEliminar: (id: number) => void;
}

export function LaboratoriosTabla({ laboratorios, edificios, onCrear, onEditar, onEliminar }: LaboratoriosTablaProps) {
  const [busqueda, setBusqueda] = useState("");
  const [filtrosEdificio, setFiltrosEdificio] = useState<string[]>([]);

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

  const handleEditar = (l: Laboratorio) => { setEditTarget(l); setDialogOpen(true); };
  const handleNuevo = () => { setEditTarget(null); setDialogOpen(true); };

  const handleGuardar = (data: Omit<Laboratorio, "id">, id?: number) => {
    if (id !== undefined) onEditar(id, data);
    else onCrear(data);
  };

  return (
    <>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 2, flexWrap: "wrap", gap: 2 }}>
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
        <Button variant="contained" startIcon={<Add />} onClick={handleNuevo}>
          Nuevo Laboratorio
        </Button>
      </Box>

      <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: "grey.50" }}>
              <TableCell sx={{ fontWeight: 600 }}>Nombre</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Edificio</TableCell>
              <TableCell sx={{ fontWeight: 600 }} align="center">Capacidad</TableCell>
              <TableCell sx={{ fontWeight: 600 }} align="right">Acciones</TableCell>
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
              filtrados.map(l => {
                const edificio = getEdificio(l.edificio_id);
                return (
                  <TableRow key={l.id} hover>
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
                      <Chip label={`${l.capacidad} alumnos`} size="small" variant="outlined" />
                    </TableCell>
                    <TableCell align="right">
                      <Box sx={{ display: "flex", gap: 0.5, justifyContent: "flex-end" }}>
                        <Tooltip title="Editar">
                          <IconButton size="small" color="primary" onClick={() => handleEditar(l)}>
                            <Edit fontSize="small" />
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