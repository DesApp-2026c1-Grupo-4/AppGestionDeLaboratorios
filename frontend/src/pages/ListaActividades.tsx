import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  FormControl,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import {
  AddOutlined,
  BiotechOutlined,
  DeleteOutlined,
  EditOutlined,
  FilterListOutlined,
  SearchOutlined,
  SortOutlined,
} from "@mui/icons-material";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiActividades, apiLaboratorios } from "../services/api";
import { PaginationControls } from "../components/GestionRecursos/PaginationControls";
import { useSnackbar } from "../hooks/useSnackbar";
import type { Actividad } from "../types";

const STORAGE_KEY = "listaActividades";

type SortField = "nombre" | "laboratorio" | "recursos";
type SortDirection = "asc" | "desc";
type SortConfig = { field: SortField; direction: SortDirection };

export function ListaActividades() {
  const navigate = useNavigate();
  const { mostrarSnackbar } = useSnackbar();
  const [actividades, setActividades] = useState<Actividad[]>([]);
  const [laboratorios, setLaboratorios] = useState<{ id: number; nombre: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(() => {
    try { const v = localStorage.getItem(`${STORAGE_KEY}_page`); return v ? Number(v) : 1; } catch { return 1; }
  });
  const [rowsPerPage, setRowsPerPage] = useState(() => {
    try { const v = localStorage.getItem(`${STORAGE_KEY}_rowsPerPage`); return v ? Number(v) : 10; } catch { return 10; }
  });
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const [busqueda, setBusqueda] = useState("");
  const [filtroLab, setFiltroLab] = useState<number | "">("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [filtroLabTmp, setFiltroLabTmp] = useState<number | "">("");

  const [sortOpen, setSortOpen] = useState(false);
  const [sortConfig, setSortConfig] = useState<SortConfig>({ field: "nombre", direction: "asc" });
  const [sortTmp, setSortTmp] = useState<SortConfig>({ field: "nombre", direction: "asc" });

  const isMobile = useMediaQuery(useTheme().breakpoints.down("sm"));

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [data, labs] = await Promise.all([
          apiActividades.getAll(),
          apiLaboratorios.getAll(),
        ]);
        if (mounted) {
          setActividades(data);
          setLaboratorios(labs);
        }
      } catch {
        mostrarSnackbar("No se pudieron cargar las actividades.", "error");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [mostrarSnackbar]);

  useEffect(() => { try { localStorage.setItem(`${STORAGE_KEY}_page`, String(page)); } catch { /* ignore */ } }, [page]);
  useEffect(() => { try { localStorage.setItem(`${STORAGE_KEY}_rowsPerPage`, String(rowsPerPage)); } catch { /* ignore */ } }, [rowsPerPage]);

  const hayFiltrosActivos = busqueda !== "" || filtroLab !== "";
  const haySortActivo = sortConfig.field !== "nombre" || sortConfig.direction !== "asc";

  const filtered = useMemo(() => {
    let result = [...actividades];
    if (busqueda.trim()) {
      const q = busqueda.trim().toLowerCase();
      result = result.filter((a) => a.nombre.toLowerCase().includes(q));
    }
    if (filtroLab) {
      result = result.filter((a) => a.laboratorioId === filtroLab);
    }
    result.sort((a, b) => {
      let cmp = 0;
      if (sortConfig.field === "nombre") {
        cmp = a.nombre.localeCompare(b.nombre);
      } else if (sortConfig.field === "laboratorio") {
        cmp = (a.laboratorio?.nombre ?? "").localeCompare(b.laboratorio?.nombre ?? "");
      } else if (sortConfig.field === "recursos") {
        cmp = (a.recursos?.length ?? 0) - (b.recursos?.length ?? 0);
      }
      return sortConfig.direction === "desc" ? -cmp : cmp;
    });
    return result;
  }, [actividades, busqueda, filtroLab, sortConfig]);

  if (filtered.length > 0 && page > Math.ceil(filtered.length / rowsPerPage)) {
    setPage(1);
  }

  const pageData = useMemo(
    () => filtered.slice((page - 1) * rowsPerPage, page * rowsPerPage),
    [filtered, page, rowsPerPage],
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

  const handleClearAll = () => {
    setBusqueda("");
    setFiltroLab("");
    setSortConfig({ field: "nombre", direction: "asc" });
    setPage(1);
  };

  return (
    <Box sx={{ minHeight: "100vh", backgroundColor: "background.default", py: 5 }}>
      <Container maxWidth="lg">
        <Box sx={{ mb: 3 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 0.5 }}>
            <BiotechOutlined color="primary" sx={{ fontSize: 28 }} />
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 700, lineHeight: 1.2 }}>Actividades</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                Gestioná las actividades de laboratorio disponibles en el sistema.
              </Typography>
            </Box>
            {!loading && (
              <Chip
                label={`${actividades.length} total`}
                size="small"
                variant="outlined"
                sx={{ height: 20, fontSize: "0.7rem", fontWeight: 700, borderRadius: 1.5, mt: 0.25, alignSelf: "flex-start" }}
              />
            )}
          </Box>
        </Box>

        <Box sx={{ display: "flex", gap: 2, mb: 2, flexWrap: "wrap", alignItems: "center", justifyContent: "space-between" }}>
          <TextField
            placeholder="Buscar por nombre..."
            size="small"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            sx={{ flex: { xs: "1 1 100%", sm: "0 1 320px" }, '& .MuiOutlinedInput-root fieldset': { borderColor: 'grey.300' }, '& .MuiOutlinedInput-root:hover fieldset': { borderColor: 'grey.400' }, '& .MuiOutlinedInput-root.Mui-focused fieldset': { borderColor: 'primary.main' }, '& .MuiOutlinedInput-input': { color: 'grey.700' } }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchOutlined fontSize="small" color="action" />
                  </InputAdornment>
                ),
              },
            }}
          />
          <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
            <Button
              variant="outlined"
              startIcon={<AddOutlined />}
              onClick={() => navigate("/actividades/nueva")}
              sx={{ fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'primary.main', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' }, textTransform: "none" }}
            >
              Nueva Actividad
            </Button>
            <Button
              variant="outlined"
              startIcon={<FilterListOutlined />}
              onClick={() => { setFilterOpen(true); setFiltroLabTmp(filtroLab); }}
              sx={{ fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: hayFiltrosActivos ? 'primary.main' : 'grey.700', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' }, textTransform: "none" }}
            >
              Filtrar
            </Button>
            <Button
              variant="outlined"
              startIcon={<SortOutlined />}
              onClick={() => { setSortOpen(true); setSortTmp(sortConfig); }}
              sx={{ fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: haySortActivo ? 'primary.main' : 'grey.700', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' }, textTransform: "none" }}
            >
              Ordenar
            </Button>
          </Box>
        </Box>

        {(hayFiltrosActivos || haySortActivo) && (
          <Box sx={{ mb: 2, display: "flex", gap: 1, flexWrap: "wrap" }}>
            {busqueda && (
              <Chip
                label={`Búsqueda: "${busqueda}"`}
                variant="outlined"
                color="primary"
                size="small"
                onDelete={() => { setBusqueda(""); setPage(1); }}
                sx={{ fontWeight: 600, borderRadius: 1.5 }}
              />
            )}
            {filtroLab && (
              <Chip
                label={`Laboratorio: ${laboratorios.find((l) => l.id === filtroLab)?.nombre ?? ""}`}
                variant="outlined"
                color="primary"
                size="small"
                onDelete={() => { setFiltroLab(""); setPage(1); }}
                sx={{ fontWeight: 600, borderRadius: 1.5 }}
              />
            )}
            {haySortActivo && (
              <Chip
                label={`Orden: ${sortConfig.field === "nombre" ? "Nombre" : sortConfig.field === "laboratorio" ? "Laboratorio" : "Recursos"} ${sortConfig.direction === "asc" ? "↑" : "↓"}`}
                variant="outlined"
                color="secondary"
                size="small"
                onDelete={() => setSortConfig({ field: "nombre", direction: "asc" })}
                sx={{ fontWeight: 600, borderRadius: 1.5 }}
              />
            )}
            <Chip
              label="Limpiar todo"
              size="small"
              onClick={handleClearAll}
              sx={{ fontWeight: 600, borderRadius: 1.5 }}
            />
          </Box>
        )}

        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
            <CircularProgress />
          </Box>
        ) : pageData.length === 0 ? (
          <Paper variant="outlined" sx={{ p: 4, textAlign: "center", borderRadius: 2 }}>
            <Typography color="text.secondary">
              {filtroLab ? "No se encontraron actividades con ese filtro." : "No hay actividades registradas."}
            </Typography>
          </Paper>
        ) : (
          <>
            {!isMobile && (
              <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: "white", "& th": { borderBottom: "1px solid", borderBottomColor: "grey.300" } }}>
                      <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }}>Nombre</TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }}>Descripción</TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }}>Laboratorio</TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }} align="center">Recursos</TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }} align="right">Acciones</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {pageData.map((a) => (
                      <TableRow
                        key={a.id}
                        hover
                        sx={{ "&:nth-of-type(even)": { bgcolor: "grey.50" }, "& .MuiTableCell-root": { borderColor: "grey.100", py: 2 } }}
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
            )}

            {isMobile && (
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                {pageData.map((a) => (
                  <Paper key={a.id} variant="outlined" sx={{ p: 2, borderRadius: 2, borderColor: "grey.300", boxShadow: "none" }}>
                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 1, mb: 1.25 }}>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>Nombre</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>{a.nombre}</Typography>
                      </Box>
                      <Box sx={{ display: "flex", gap: 0.25, flexShrink: 0 }}>
                        <Tooltip title="Editar">
                          <IconButton size="small" color="primary" onClick={() => navigate(`/actividades/${a.id}/editar`)}>
                            <EditOutlined fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Eliminar">
                          <IconButton size="small" color="error" onClick={() => setDeleteId(a.id)}>
                            <DeleteOutlined fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </Box>
                    <Box sx={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 1 }}>
                      <Paper variant="outlined" sx={{ p: 1.25, borderRadius: 1.5, borderColor: "grey.300", bgcolor: "grey.50", gridColumn: "1 / -1" }}>
                        <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>Descripción</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 700, mt: 0.5 }}>
                          {a.descripcion || "-"}
                        </Typography>
                      </Paper>
                      <Paper variant="outlined" sx={{ p: 1.25, borderRadius: 1.5, borderColor: "grey.300", bgcolor: "grey.50" }}>
                        <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>Laboratorio</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 700, mt: 0.5 }}>
                          {a.laboratorio?.nombre || "Sin laboratorio"}
                        </Typography>
                      </Paper>
                      <Paper variant="outlined" sx={{ p: 1.25, borderRadius: 1.5, borderColor: "grey.300", bgcolor: "grey.50" }}>
                        <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>Recursos</Typography>
                        <Chip label={a.recursos?.length ?? 0} size="small" variant="outlined" sx={{ mt: 0.5, fontWeight: 700, borderRadius: 1.5 }} />
                      </Paper>
                    </Box>
                  </Paper>
                ))}
              </Box>
            )}

            <PaginationControls
              count={filtered.length}
              page={page}
              rowsPerPage={rowsPerPage}
              onPageChange={setPage}
              onRowsPerPageChange={setRowsPerPage}
              label="Actividades por página"
            />
          </>
        )}
      </Container>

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

      <Dialog open={filterOpen} onClose={() => setFilterOpen(false)}>
        <DialogTitle sx={{ fontWeight: 700 }}>Filtrar actividades</DialogTitle>
        <DialogContent sx={{ minWidth: 300 }}>
          <FormControl fullWidth sx={{ mt: 1 }}>
            <InputLabel>Laboratorio</InputLabel>
            <Select
              value={filtroLabTmp}
              label="Laboratorio"
              onChange={(e) => setFiltroLabTmp(e.target.value as number | "")}
            >
              <MenuItem value="">Todos</MenuItem>
              {laboratorios.map((l) => (
                <MenuItem key={l.id} value={l.id}>{l.nombre}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2, flexDirection: { xs: "column", sm: "row" }, gap: 1, justifyContent: "center", '& > :not(:first-of-type)': { ml: 0 } }}>
          <Button
            onClick={() => setFilterOpen(false)}
            variant="outlined"
            sx={{ flex: { sm: 1 }, width: { xs: '100%' }, fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'error.main', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' } }}
          >
            Cancelar
          </Button>
          <Button
            onClick={() => { setFiltroLab(filtroLabTmp); setPage(1); setFilterOpen(false); }}
            variant="outlined"
            sx={{ flex: { sm: 1 }, width: { xs: '100%' }, fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'primary.main', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' } }}
          >
            Aplicar
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={sortOpen} onClose={() => setSortOpen(false)}>
        <DialogTitle sx={{ fontWeight: 700 }}>Ordenar actividades</DialogTitle>
        <DialogContent sx={{ minWidth: 300 }}>
          <FormControl fullWidth sx={{ mt: 1 }}>
            <InputLabel>Campo</InputLabel>
            <Select
              value={sortTmp.field}
              label="Campo"
              onChange={(e) => setSortTmp({ ...sortTmp, field: e.target.value as SortField })}
            >
              <MenuItem value="nombre">Nombre</MenuItem>
              <MenuItem value="laboratorio">Laboratorio</MenuItem>
              <MenuItem value="recursos">Cantidad de Recursos</MenuItem>
            </Select>
          </FormControl>
          <FormControl fullWidth sx={{ mt: 2 }}>
            <InputLabel>Dirección</InputLabel>
            <Select
              value={sortTmp.direction}
              label="Dirección"
              onChange={(e) => setSortTmp({ ...sortTmp, direction: e.target.value as SortDirection })}
            >
              <MenuItem value="asc">Ascendente</MenuItem>
              <MenuItem value="desc">Descendente</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2, flexDirection: { xs: "column", sm: "row" }, gap: 1, justifyContent: "center", '& > :not(:first-of-type)': { ml: 0 } }}>
          <Button
            onClick={() => setSortOpen(false)}
            variant="outlined"
            sx={{ flex: { sm: 1 }, width: { xs: '100%' }, fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'error.main', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' } }}
          >
            Cancelar
          </Button>
          <Button
            onClick={() => { setSortConfig(sortTmp); setPage(1); setSortOpen(false); }}
            variant="outlined"
            sx={{ flex: { sm: 1 }, width: { xs: '100%' }, fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'primary.main', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' } }}
          >
            Aplicar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
