import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  AddOutlined,
  BiotechOutlined,
  DeleteOutlined,
  EditOutlined,
  SearchOutlined,
} from "@mui/icons-material";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiActividades } from "../services/api";
import { useSnackbar } from "../hooks/useSnackbar";
import type { Actividad } from "../types";

const ROWS_PER_PAGE = 10;

export function ListaActividades() {
  const navigate = useNavigate();
  const { mostrarSnackbar } = useSnackbar();
  const [actividades, setActividades] = useState<Actividad[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await apiActividades.getAll();
        if (mounted) setActividades(data);
      } catch {
        mostrarSnackbar("No se pudieron cargar las actividades.", "error");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [mostrarSnackbar]);

  const filtered = useMemo(
    () =>
      actividades.filter((a) =>
        a.nombre.toLowerCase().includes(search.toLowerCase()),
      ),
    [actividades, search],
  );

  const pageData = useMemo(
    () => filtered.slice(page * ROWS_PER_PAGE, (page + 1) * ROWS_PER_PAGE),
    [filtered, page],
  );

  const handleDelete = async () => {
    if (deleteId === null) return;
    try {
      await apiActividades.delete(deleteId);
      mostrarSnackbar("Actividad eliminada correctamente.", "success");
      setActividades((prev) => prev.filter((a) => a.id !== deleteId));
    } catch {
      mostrarSnackbar("No se pudo eliminar la actividad.", "error");
    } finally {
      setDeleteId(null);
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3, flexWrap: "wrap", gap: 2 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <BiotechOutlined color="primary" sx={{ fontSize: 28 }} />
          <Typography variant="h5">Actividades</Typography>
          {!loading && (
            <Chip
              label={`${actividades.length} total`}
              size="small"
              variant="outlined"
              sx={{ fontWeight: 600, borderRadius: 1.5, ml: 1 }}
            />
          )}
        </Box>
        <Button
          variant="contained"
          startIcon={<AddOutlined />}
          onClick={() => navigate("/actividades/nueva")}
          sx={{ textTransform: "none", fontWeight: 700, borderRadius: 1.5 }}
        >
          Nueva Actividad
        </Button>
      </Box>

      {!loading && (
        <TextField
          size="small"
          placeholder="Buscar por nombre..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(0); }}
          slotProps={{ input: { startAdornment: <SearchOutlined sx={{ mr: 1, color: "text.secondary", fontSize: 20 }} /> } }}
          sx={{ mb: 2, maxWidth: 350 }}
        />
      )}

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
          <CircularProgress />
        </Box>
      ) : pageData.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: "center" }}>
          <Typography color="text.secondary">
            {search ? "No se encontraron actividades con ese nombre." : "No hay actividades registradas."}
          </Typography>
        </Paper>
      ) : (
        <>
          <TableContainer component={Paper} sx={{ display: { xs: "none", md: "block" } }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ textTransform: "uppercase", letterSpacing: "0.05em", fontSize: "0.75rem", color: "primary.main", fontWeight: 700 }}>Nombre</TableCell>
                  <TableCell sx={{ textTransform: "uppercase", letterSpacing: "0.05em", fontSize: "0.75rem", color: "primary.main", fontWeight: 700 }}>Descripción</TableCell>
                  <TableCell sx={{ textTransform: "uppercase", letterSpacing: "0.05em", fontSize: "0.75rem", color: "primary.main", fontWeight: 700 }}>Laboratorio</TableCell>
                  <TableCell sx={{ textTransform: "uppercase", letterSpacing: "0.05em", fontSize: "0.75rem", color: "primary.main", fontWeight: 700 }} align="center">Recursos</TableCell>
                  <TableCell sx={{ textTransform: "uppercase", letterSpacing: "0.05em", fontSize: "0.75rem", color: "primary.main", fontWeight: 700 }} align="right">Acciones</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {pageData.map((a) => (
                  <TableRow
                    key={a.id}
                    hover
                    sx={{ "&:nth-of-type(even)": { bgcolor: "grey.50" } }}
                  >
                    <TableCell sx={{ fontWeight: 600 }}>{a.nombre}</TableCell>
                    <TableCell sx={{ maxWidth: 300, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {a.descripcion || "-"}
                    </TableCell>
                    <TableCell>{a.laboratorio?.nombre || "-"}</TableCell>
                    <TableCell align="center">
                      <Chip label={a.recursos?.length ?? 0} size="small" variant="outlined" sx={{ fontWeight: 600, borderRadius: 1.5 }} />
                    </TableCell>
                    <TableCell align="right">
                      <Tooltip title="Editar">
                        <span>
                          <IconButton size="small" onClick={() => navigate(`/actividades/${a.id}/editar`)}>
                            <EditOutlined fontSize="small" />
                          </IconButton>
                        </span>
                      </Tooltip>
                      <Tooltip title="Eliminar">
                        <span>
                          <IconButton size="small" color="error" onClick={() => setDeleteId(a.id)}>
                            <DeleteOutlined fontSize="small" />
                          </IconButton>
                        </span>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          <Box sx={{ display: { xs: "block", md: "none" } }}>
            {pageData.map((a) => (
              <Paper key={a.id} variant="outlined" sx={{ p: 2, mb: 1.5, borderRadius: 1.5 }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <Box>
                    <Typography sx={{ fontWeight: 600 }}>{a.nombre}</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                      {a.laboratorio?.nombre ? `Laboratorio: ${a.laboratorio.nombre}` : "Sin laboratorio"}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Recursos: {a.recursos?.length ?? 0}
                    </Typography>
                  </Box>
                  <Box sx={{ display: "flex", gap: 0.5 }}>
                    <IconButton size="small" onClick={() => navigate(`/actividades/${a.id}/editar`)}>
                      <EditOutlined fontSize="small" />
                    </IconButton>
                    <IconButton size="small" color="error" onClick={() => setDeleteId(a.id)}>
                      <DeleteOutlined fontSize="small" />
                    </IconButton>
                  </Box>
                </Box>
              </Paper>
            ))}
          </Box>

          <TablePagination
            component="div"
            count={filtered.length}
            page={page}
            onPageChange={(_, p) => setPage(p)}
            rowsPerPage={ROWS_PER_PAGE}
            rowsPerPageOptions={[ROWS_PER_PAGE]}
            sx={{
              ".MuiTablePagination-toolbar": { justifyContent: "center" },
              ".MuiTablePagination-spacer": { display: "none" },
              ".MuiTablePagination-selectLabel": { display: "none" },
              ".MuiTablePagination-select": { display: "none" },
              ".MuiTablePagination-displayedRows": { fontWeight: 600, fontSize: "0.875rem" },
            }}
          />
        </>
      )}

      <Dialog open={deleteId !== null} onClose={() => setDeleteId(null)}>
        <DialogTitle>Confirmar eliminación</DialogTitle>
        <DialogContent>
          <DialogContentText>
            ¿Está seguro de que desea eliminar esta actividad? Esta acción no se puede deshacer.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteId(null)} sx={{ textTransform: "none", fontWeight: 700 }}>Cancelar</Button>
          <Button onClick={handleDelete} color="error" variant="contained" sx={{ textTransform: "none", fontWeight: 700 }}>Eliminar</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
