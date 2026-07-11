import {
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Container,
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
  TableRow,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import {
  BiotechOutlined,
  DeleteOutlined,
  EditOutlined,
  FilterListOutlined,
  SortOutlined,
} from "@mui/icons-material";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiActividades, apiLaboratorios } from "../services/api";
import { FiltroDialog } from "../components/FiltroDialog";
import { SortDialog } from "../components/SortDialog";
import { TablaHeader } from "../components/TablaHeader";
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

        <TablaHeader
          busqueda={busqueda}
          onBusquedaChange={setBusqueda}
          placeholder="Buscar por nombre..."
          hayFiltrosActivos={hayFiltrosActivos}
          haySortActivo={haySortActivo}
          cantidadFiltros={(busqueda ? 1 : 0) + (filtroLab ? 1 : 0)}
          mostrarFiltrar
          mostrarOrdenar
          mostrarCrear
          crearLabel="Nueva Actividad"
          onCreateClick={() => navigate("/actividades/nueva")}
          onAbrirFiltros={() => { setFilterOpen(true); setFiltroLabTmp(filtroLab); }}
          onAbrirSort={() => { setSortOpen(true); }}
          filtrosChips={[
            ...(busqueda ? [{ label: `Búsqueda: "${busqueda}"`, onDelete: () => { setBusqueda(""); setPage(1); } }] : []),
            ...(filtroLab ? [{ label: `Laboratorio: ${laboratorios.find((l) => l.id === filtroLab)?.nombre ?? ""}`, onDelete: () => { setFiltroLab(""); setPage(1); } }] : []),
          ]}
          sortChip={haySortActivo ? { label: `Orden: ${sortConfig.field === "nombre" ? "Nombre" : sortConfig.field === "laboratorio" ? "Laboratorio" : "Recursos"} ${sortConfig.direction === "asc" ? "↑" : "↓"}`, onDelete: () => setSortConfig({ field: "nombre", direction: "asc" })} : null}
          onLimpiarTodo={handleClearAll}
        />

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

      <FiltroDialog
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        titulo="Filtrar actividades"
        icono={<FilterListOutlined color="primary" aria-hidden="true" />}
        onAplicar={() => { setFiltroLab(filtroLabTmp); setPage(1); setFilterOpen(false); }}
        textoAplicar="Aplicar"
      >
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          Filtrar por laboratorio
        </Typography>
        {laboratorios.map((l) => (
          <Paper
            key={l.id}
            variant="outlined"
            sx={{
              p: 1,
              mb: 1,
              cursor: "pointer",
              borderRadius: 1.5,
              border: "1px solid",
              borderColor: filtroLabTmp === l.id ? "primary.main" : "divider",
              "&:hover": { borderColor: "primary.main", bgcolor: "action.hover" },
            }}
            onClick={() => setFiltroLabTmp(l.id)}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, pointerEvents: "none" }}>
              <Checkbox checked={filtroLabTmp === l.id} size="small" sx={{ p: 0, flexShrink: 0 }} />
              <Typography variant="body2" sx={{ fontSize: "0.85rem", fontWeight: 500 }}>
                {l.nombre}
              </Typography>
            </Box>
          </Paper>
        ))}
      </FiltroDialog>

      <SortDialog
        open={sortOpen}
        onClose={() => setSortOpen(false)}
        titulo="Ordenar actividades"
        icono={<SortOutlined color="primary" aria-hidden="true" />}
        options={[
          { field: "nombre", label: "Nombre" },
          { field: "laboratorio", label: "Laboratorio" },
          { field: "recursos", label: "Cantidad de Recursos" },
        ]}
        value={sortConfig.field}
        direction={sortConfig.direction}
        onChange={(field, direction) => { setSortConfig({ field: field as SortField, direction: direction as SortDirection }); setPage(1); }}
        onClear={() => { setSortConfig({ field: "nombre", direction: "asc" }); setPage(1); }}
      />
    </Box>
  );
}
