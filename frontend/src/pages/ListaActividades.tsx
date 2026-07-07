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
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  AddOutlined,
  BiotechOutlined,
  DeleteOutlined,
  EditOutlined,
  FilterListOutlined,
  SortOutlined,
} from "@mui/icons-material";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiActividades, apiLaboratorios } from "../services/api";
import { useSnackbar } from "../hooks/useSnackbar";
import type { Actividad } from "../types";

const ROWS_PER_PAGE = 10;

type SortField = "nombre" | "laboratorio" | "recursos";
type SortDirection = "asc" | "desc";
type SortConfig = { field: SortField; direction: SortDirection };

export function ListaActividades() {
  const navigate = useNavigate();
  const { mostrarSnackbar } = useSnackbar();
  const [actividades, setActividades] = useState<Actividad[]>([]);
  const [laboratorios, setLaboratorios] = useState<{ id: number; nombre: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const [filterOpen, setFilterOpen] = useState(false);
  const [filtroLab, setFiltroLab] = useState<number | "">("");
  const [filtroLabTmp, setFiltroLabTmp] = useState<number | "">("");

  const [sortOpen, setSortOpen] = useState(false);
  const [sortConfig, setSortConfig] = useState<SortConfig>({ field: "nombre", direction: "asc" });
  const [sortTmp, setSortTmp] = useState<SortConfig>({ field: "nombre", direction: "asc" });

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

  const hayFiltrosActivos = filtroLab !== "";
  const haySortActivo = sortConfig.field !== "nombre" || sortConfig.direction !== "asc";

  const filtered = useMemo(() => {
    let result = [...actividades];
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
  }, [actividades, filtroLab, sortConfig]);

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

  const handleClearAll = () => {
    setFiltroLab("");
    setSortConfig({ field: "nombre", direction: "asc" });
    setPage(0);
  };

  return (
    <Box sx={{ minHeight: "100vh", backgroundColor: "background.default", py: 5 }}>
      <Container maxWidth="lg">
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 1, mb: 3 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <BiotechOutlined color="primary" sx={{ fontSize: 28 }} />
            <Typography variant="h5" sx={{ fontWeight: 700, lineHeight: 1.2 }}>Actividades</Typography>
            {!loading && (
              <Chip
                label={`${actividades.length} total`}
                size="small"
                variant="outlined"
                sx={{ height: 20, fontSize: "0.7rem", fontWeight: 700, borderRadius: 1.5 }}
              />
            )}
          </Box>
          <Box sx={{ display: "flex", gap: 1 }}>
            <Button
              variant="outlined"
              startIcon={<FilterListOutlined />}
              onClick={() => { setFilterOpen(true); setFiltroLabTmp(filtroLab); }}
              sx={{ textTransform: "none", fontWeight: 700, bgcolor: "white", borderColor: "grey.300", borderRadius: 1.5 }}
            >
              Filtrar
            </Button>
            <Button
              variant="outlined"
              startIcon={<SortOutlined />}
              onClick={() => { setSortOpen(true); setSortTmp(sortConfig); }}
              sx={{ textTransform: "none", fontWeight: 700, bgcolor: "white", borderColor: "grey.300", borderRadius: 1.5, color: haySortActivo ? "primary.main" : "grey.700" }}
            >
              Ordenar
            </Button>
            <Button
              variant="outlined"
              startIcon={<AddOutlined />}
              onClick={() => navigate("/actividades/nueva")}
              sx={{ textTransform: "none", fontWeight: 700, bgcolor: "white", borderColor: "grey.300", borderRadius: 1.5 }}
            >
              Nueva Actividad
            </Button>
          </Box>
        </Box>

        {(hayFiltrosActivos || haySortActivo) && (
          <Box sx={{ mb: 2, display: "flex", gap: 1, flexWrap: "wrap" }}>
            {filtroLab && (
              <Chip
                label={`Laboratorio: ${laboratorios.find((l) => l.id === filtroLab)?.nombre ?? ""}`}
                variant="outlined"
                color="primary"
                size="small"
                onDelete={() => { setFiltroLab(""); setPage(0); }}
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
            <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2, display: { xs: "none", md: "block" } }}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: "white", "& th": { borderBottom: "1px solid", borderColor: "grey.300" } }}>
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
                      sx={{ "&:nth-of-type(even)": { bgcolor: "grey.50" }, "& td": { borderColor: "grey.100", py: 2 } }}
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
        <DialogActions>
          <Button onClick={() => setFilterOpen(false)} sx={{ textTransform: "none", fontWeight: 700, color: "error.main" }}>Cancelar</Button>
          <Button
            onClick={() => { setFiltroLab(filtroLabTmp); setPage(0); setFilterOpen(false); }}
            variant="contained"
            sx={{ textTransform: "none", fontWeight: 700 }}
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
        <DialogActions>
          <Button onClick={() => setSortOpen(false)} sx={{ textTransform: "none", fontWeight: 700, color: "error.main" }}>Cancelar</Button>
          <Button
            onClick={() => { setSortConfig(sortTmp); setPage(0); setSortOpen(false); }}
            variant="contained"
            sx={{ textTransform: "none", fontWeight: 700 }}
          >
            Aplicar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
