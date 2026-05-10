import { useState } from "react";
import { Add, DeleteOutlined, Edit } from "@mui/icons-material";
import { Box, Button, Chip, IconButton, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tooltip, Typography } from "@mui/material";
import type { Equipo, Recurso, Laboratorio, Edificio } from "../../utils/transformaciones";
import { EquipoDialog } from "./EquipoDialog";
import { DeleteDialog } from "./DeleteDialog";

const estadoEquipoConfig: Record<string, { color: "success" | "warning" | "error"; label: string }> = {
  disponible: { color: "success", label: "Disponible" },
  mantenimiento: { color: "warning", label: "Mantenimiento" },
  fuera_servicio: { color: "error", label: "Fuera de servicio" },
};

interface EquiposTablaProps {
  equipos: Equipo[];
  recursos: Recurso[];
  laboratorios: Laboratorio[];
  edificios: Edificio[];
  onCrear: (data: Omit<Equipo, "id">) => void;
  onEditar: (id: number, data: Omit<Equipo, "id">) => void;
  onEliminar: (id: number) => void;
  onCrearConNuevoRecurso: (
    recursoData: Pick<Recurso, "nombre" | "unidad" | "edificio_id" | "requiere_preparacion">,
    equipoData: Omit<Equipo, "id" | "recurso_id">
  ) => void;
}

export function EquiposTabla({ equipos, recursos, laboratorios, edificios, onCrear, onEditar, onEliminar, onCrearConNuevoRecurso }: EquiposTablaProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Equipo | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Equipo | null>(null);

  const getRecurso = (id: number) => recursos.find(r => r.id === id);
  const getLaboratorio = (id: number) => laboratorios.find(l => l.id === id)?.nombre ?? `Lab. ${id}`;

  const handleEditar = (e: Equipo) => { setEditTarget(e); setDialogOpen(true); };
  const handleNuevo = () => { setEditTarget(null); setDialogOpen(true); };

  const handleGuardar = (
    equipoData: Omit<Equipo, "id">,
    id?: number,
    nuevoRecurso?: Pick<Recurso, "nombre" | "unidad" | "edificio_id" | "requiere_preparacion">
  ) => {
    if (nuevoRecurso) {
      const { recurso_id: _, ...instData } = equipoData;
      onCrearConNuevoRecurso(nuevoRecurso, instData);
    } else if (id !== undefined) {
      onEditar(id, equipoData);
    } else {
      onCrear(equipoData);
    }
  };

  const recursosCatalogo = recursos.filter(r => r.tipo_nombre === "equipo");

  return (
    <>
      <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 2 }}>
        <Button variant="contained" startIcon={<Add />} onClick={handleNuevo}>
          Nuevo Equipo
        </Button>
      </Box>

      <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: "grey.50" }}>
              <TableCell sx={{ fontWeight: 600 }}>Tipo</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Estado</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Laboratorio</TableCell>
              <TableCell sx={{ fontWeight: 600 }} align="center">Movible</TableCell>
              <TableCell sx={{ fontWeight: 600 }} align="right">Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {equipos.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} sx={{ textAlign: "center", py: 4, color: "text.secondary" }}>
                  Sin equipos registrados.
                </TableCell>
              </TableRow>
            ) : (
              equipos.map(eq => {
                const recurso = getRecurso(eq.recurso_id);
                const estadoCfg = estadoEquipoConfig[eq.estado];
                return (
                  <TableRow key={eq.id} hover>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {recurso?.nombre ?? `Recurso ${eq.recurso_id}`}
                      </Typography>
                      <Typography variant="caption" color="text.disabled">ID inst. #{eq.id}</Typography>
                    </TableCell>
                    <TableCell>
                      <Chip label={estadoCfg.label} size="small" color={estadoCfg.color} />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">{getLaboratorio(eq.laboratorio_id)}</Typography>
                    </TableCell>
                    <TableCell align="center">
                      {eq.es_movible
                        ? <Chip label="Sí" size="small" color="primary" variant="outlined" />
                        : <Chip label="No" size="small" variant="outlined" />}
                    </TableCell>
                    <TableCell align="right">
                      <Box sx={{ display: "flex", gap: 0.5, justifyContent: "flex-end" }}>
                        <Tooltip title="Editar">
                          <IconButton size="small" onClick={() => handleEditar(eq)}>
                            <Edit fontSize="small" />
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

      <EquipoDialog
        open={dialogOpen}
        equipo={editTarget}
        recursos={recursosCatalogo}
        laboratorios={laboratorios}
        edificios={edificios}
        onClose={() => setDialogOpen(false)}
        onGuardar={handleGuardar}
      />

      <DeleteDialog
        open={!!deleteTarget}
        nombre={deleteTarget ? (getRecurso(deleteTarget.recurso_id)?.nombre ?? "Equipo") + ` #${deleteTarget.id}` : ""}
        onConfirm={() => { if (deleteTarget) { onEliminar(deleteTarget.id); setDeleteTarget(null); } }}
        onClose={() => setDeleteTarget(null)}
      />
    </>
  );
}