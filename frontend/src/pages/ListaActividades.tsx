import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Add, AssignmentOutlined, DeleteOutlined, Edit } from "@mui/icons-material";
import { Box, Button, Chip, IconButton, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tooltip, Typography } from "@mui/material";
import { DeleteDialog } from "../components/GestionRecursos/DeleteDialog";
import { useActividades } from "../hooks/useActividades";
import { useSnackbar } from "../hooks/useSnackbar";
import type { Actividad } from "../services/api";

export function ListaActividades() {
  const navigate = useNavigate();
  const { mostrarSnackbar } = useSnackbar();
  const { loading, inicializar, actividades, eliminarActividad } = useActividades();
  const [deleteTarget, setDeleteTarget] = useState<Actividad | null>(null);

  useEffect(() => { inicializar(); }, [inicializar]);

  const handleEliminar = async () => {
    if (!deleteTarget) return;
    await eliminarActividad(deleteTarget.id);
    setDeleteTarget(null);
    mostrarSnackbar(`Actividad "${deleteTarget.nombre}" eliminada`, "success");
  };

  return (
    <Box sx={{ maxWidth: 1100, mx: "auto", px: { xs: 2, sm: 3 }, py: 4 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 3 }}>
        <Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 0.5 }}>
            <AssignmentOutlined color="primary" sx={{ fontSize: 28 }} />
            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              Actividades
            </Typography>
          </Box>
          <Typography variant="body2" color="text.secondary">
            Actividades predefinidas con recursos asignados. Creá, editá y eliminá actividades.
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} onClick={() => navigate("/actividades/nueva")}>
          Nueva Actividad
        </Button>
      </Box>

      <Box sx={{ display: { xs: "none", sm: "block" } }}>
        <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: "grey.50" }}>
                <TableCell sx={{ fontWeight: 600 }}>Nombre</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Laboratorio</TableCell>
                <TableCell sx={{ fontWeight: 600 }} align="center">Equipos</TableCell>
                <TableCell sx={{ fontWeight: 600 }} align="center">Materiales</TableCell>
                <TableCell sx={{ fontWeight: 600 }} align="center">Reactivos</TableCell>
                <TableCell sx={{ fontWeight: 600 }} align="right">Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {actividades.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} sx={{ textAlign: "center", py: 4, color: "text.secondary" }}>
                    Sin actividades registradas.
                  </TableCell>
                </TableRow>
              ) : (
                actividades.map(act => {
                  const equipos = act.recursos.filter(r => r.tipoId === 1).length;
                  const materiales = act.recursos.filter(r => r.tipoId === 2).length;
                  const reactivos = act.recursos.filter(r => r.tipoId === 3).length;
                  return (
                    <TableRow key={act.id} hover>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {act.nombre}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary">
                          {act.laboratorio?.nombre ?? "Sin laboratorio"}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Chip label={equipos} size="small" color={equipos > 0 ? "primary" : "default"} variant="outlined" />
                      </TableCell>
                      <TableCell align="center">
                        <Chip label={materiales} size="small" color={materiales > 0 ? "primary" : "default"} variant="outlined" />
                      </TableCell>
                      <TableCell align="center">
                        <Chip label={reactivos} size="small" color={reactivos > 0 ? "primary" : "default"} variant="outlined" />
                      </TableCell>
                      <TableCell align="right">
                        <Box sx={{ display: "flex", gap: 0.5, justifyContent: "flex-end" }}>
                          <Tooltip title="Editar">
                            <IconButton size="small" color="primary" onClick={() => navigate(`/actividades/${act.id}/editar`)}>
                              <Edit fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Eliminar">
                            <IconButton size="small" color="error" onClick={() => setDeleteTarget(act)}>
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
      </Box>

      <Box sx={{ display: { xs: "flex", sm: "none" }, flexDirection: "column", gap: 1.5 }}>
        {actividades.length === 0 ? (
          <Paper variant="outlined" sx={{ p: 3, textAlign: "center", color: "text.secondary" }}>
            Sin actividades registradas.
          </Paper>
        ) : (
          actividades.map(act => {
            const equipos = act.recursos.filter(r => r.tipoId === 1).length;
            const materiales = act.recursos.filter(r => r.tipoId === 2).length;
            const reactivos = act.recursos.filter(r => r.tipoId === 3).length;
            return (
              <Paper key={act.id} variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 1 }}>
                  <Box>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {act.nombre}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {act.laboratorio?.nombre ?? "Sin laboratorio"}
                    </Typography>
                  </Box>
                  <Box sx={{ display: "flex", gap: 0.25 }}>
                    <Tooltip title="Editar">
                      <IconButton size="small" color="primary" onClick={() => navigate(`/actividades/${act.id}/editar`)}>
                        <Edit fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Eliminar">
                      <IconButton size="small" color="error" onClick={() => setDeleteTarget(act)}>
                        <DeleteOutlined fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </Box>
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, alignItems: "center" }}>
                  <Chip label={`${equipos} equipos`} size="small" variant="outlined" />
                  <Chip label={`${materiales} materiales`} size="small" variant="outlined" />
                  <Chip label={`${reactivos} reactivos`} size="small" variant="outlined" />
                </Box>
              </Paper>
            );
          })
        )}
      </Box>

      <DeleteDialog
        open={!!deleteTarget}
        nombre={deleteTarget?.nombre ?? ""}
        onConfirm={handleEliminar}
        onClose={() => setDeleteTarget(null)}
      />
    </Box>
  );
}
