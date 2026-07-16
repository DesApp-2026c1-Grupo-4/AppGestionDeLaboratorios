import { useState, useMemo, useEffect } from "react";
import {
  AddOutlined,
  DeleteOutlined,
  EditOutlined,
  InfoOutlined,
  RemoveOutlined,
} from "@mui/icons-material";
import { HistoryOutlined } from "@mui/icons-material";
import {
  Alert,
  Box,
  Button,
  Chip,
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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Checkbox,
  FormLabel,
  Grid,
  Divider,
} from "@mui/material";
import { CloseOutlined, FilterListOutlined, SortOutlined } from "@mui/icons-material";
import type { Recurso, Stock, RecursoSinId } from "../../utils/transformaciones";
import { RecursoDialog } from "./RecursoDialog";
import { DeleteDialog } from "./DeleteDialog";
import { StockByEdificioDialog } from "./StockByEdificioDialog";
import { TablaHeader } from "../TablaHeader";
import { useNavigate } from "react-router-dom";
import { apiStock } from "../../services/api";
import { toLocalStock } from "../../utils/transformaciones";
import { useSnackbar } from "../../hooks/useSnackbar";
import { formatearCantidad } from "../../utils/formatearCantidad";
import { PaginationControls } from "./PaginationControls";

interface SustanciaData {
  sustanciaId: number;
  cantidad: number;
  id?: number;
}

interface RecursosTablaProps {
  tipoId: "material" | "reactivo" | "sustancia_basica";
  recursos: Recurso[];
  stock: Stock[];
  edificios?: { id: number; nombre: string; ubicacion?: string }[];
  onCrear: (data: RecursoSinId, sustancias?: SustanciaData[]) => Promise<number | undefined>;
  onEditar: (id: number, data: RecursoSinId, sustancias?: SustanciaData[]) => void;
  onEliminar: (id: number) => Promise<void>;
  onStock: (recursoId: number, op: "sumar" | "restar", cantidad: number, tipoMovimiento?: string, edificioId?: number) => void;
  onHistorial?: (recursoId: number) => void;
}

export function RecursosTabla({ tipoId, recursos, stock, edificios = [], onCrear, onEditar, onEliminar, onStock, onHistorial }: RecursosTablaProps) {
  const tipoLabel = tipoId === "material" ? "Material" : tipoId === "sustancia_basica" ? "Sustancia básica" : "Reactivo";
  const paginationLabel = tipoId === "material" ? "Materiales por página" : tipoId === "sustancia_basica" ? "Sustancias básicas por página" : "Reactivos por página";
  const navigate = useNavigate();
  const { mostrarSnackbar } = useSnackbar();

  const [busqueda, setBusqueda] = useState("");
  const [filtroPrep, setFiltroPrep] = useState<string[]>([]);
  const [filtroReutilizable, setFiltroReutilizable] = useState<string[]>([]);

  const [sortBy, setSortBy] = useState<string>("nombre");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  const sustanciasBasicas = useMemo(() =>
    recursos.filter(r => r.tipo_nombre === "sustancia_basica"),
    [recursos]
  );

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Recurso | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Recurso | null>(null);
  const [stockByEdificioOpen, setStockByEdificioOpen] = useState<{ recurso: Recurso; stockEntries: Stock[]; operacion: "sumar" | "restar" } | null>(null);

  const [filtroDialogOpen, setFiltroDialogOpen] = useState(false);
  const [filtroSeleccionado, setFiltroSeleccionado] = useState<string[]>([]);

  const [sortDialogOpen, setSortDialogOpen] = useState(false);

  const isMobile = useMediaQuery(useTheme().breakpoints.down("sm"));
  const STORAGE_KEY = `gestionRecursos_${tipoId}`;
  const [page, setPage] = useState(() => {
    try { const v = localStorage.getItem(`${STORAGE_KEY}_page`); return v ? Number(v) : 1; } catch { return 1; }
  });
  const [rowsPerPage, setRowsPerPage] = useState(() => {
    try { const v = localStorage.getItem(`${STORAGE_KEY}_rowsPerPage`); return v ? Number(v) : 10; } catch { return 10; }
  });

  const filtrados = useMemo(() => {
    return recursos.filter(r => {
      if (r.tipo_nombre !== tipoId) return false;
      if (busqueda && !r.nombre.toLowerCase().includes(busqueda.toLowerCase())) return false;
      if (tipoId !== "sustancia_basica") {
        if (filtroPrep.length > 0) {
          const soloConPrep = filtroPrep.includes("con_prep") && !filtroPrep.includes("sin_prep");
          const soloSinPrep = filtroPrep.includes("sin_prep") && !filtroPrep.includes("con_prep");
          if (soloConPrep && !r.requiere_preparacion) return false;
          if (soloSinPrep && r.requiere_preparacion) return false;
        }
        if (filtroReutilizable.length > 0) {
          const soloReutilizable = filtroReutilizable.includes("reutilizable") && !filtroReutilizable.includes("no_reutilizable");
          const soloNoReutilizable = filtroReutilizable.includes("no_reutilizable") && !filtroReutilizable.includes("reutilizable");
          if (soloReutilizable && !r.es_reutilizable) return false;
          if (soloNoReutilizable && r.es_reutilizable) return false;
        }
      }
      return true;
    }).sort((a, b) => {
      switch (sortBy) {
        case "nombre": return sortDirection === "asc" ? a.nombre.localeCompare(b.nombre) : b.nombre.localeCompare(a.nombre);
        case "stock": {
          const stockA = stock.filter(s => s.recurso_id === a.id).reduce((sum, s) => sum + Number(s.cantidad_actual), 0);
          const stockB = stock.filter(s => s.recurso_id === b.id).reduce((sum, s) => sum + Number(s.cantidad_actual), 0);
          return sortDirection === "asc" ? stockA - stockB : stockB - stockA;
        }
        default: return sortDirection === "asc" ? a.nombre.localeCompare(b.nombre) : b.nombre.localeCompare(a.nombre);
      }
    });
  }, [recursos, tipoId, busqueda, filtroPrep, filtroReutilizable, sortBy, sortDirection, stock]);

  if (filtrados.length > 0 && page > Math.ceil(filtrados.length / rowsPerPage)) {
    setPage(1);
  }

  const paginados = useMemo(() => {
    const start = (page - 1) * rowsPerPage;
    return filtrados.slice(start, start + rowsPerPage);
  }, [filtrados, page, rowsPerPage]);

  useEffect(() => { try { localStorage.setItem(`${STORAGE_KEY}_page`, String(page)); } catch { /* ignore */ } }, [page, STORAGE_KEY]);
  useEffect(() => { try { localStorage.setItem(`${STORAGE_KEY}_rowsPerPage`, String(rowsPerPage)); } catch { /* ignore */ } }, [rowsPerPage, STORAGE_KEY]);

  const handleEditar = (r: Recurso) => { setEditTarget(r); setDialogOpen(true); };
  const handleNuevo = () => { setEditTarget(null); setDialogOpen(true); };

  const handleOpenStockByEdificio = async (recurso: Recurso, operacion: "sumar" | "restar") => {
    try {
      const stockEntries = await apiStock.getByRecursoId(recurso.id);
      setStockByEdificioOpen({ recurso, stockEntries: stockEntries.map(toLocalStock), operacion });
    } catch (error) {
      console.error("Error al cargar el stock por edificio:", error);
      setStockByEdificioOpen({ recurso, stockEntries: [], operacion });
    }
  };

  const handleGuardar = async (data: RecursoSinId, id?: number, sustancias?: SustanciaData[]): Promise<number | undefined> => {
    if (id !== undefined) {
      await onEditar(id, data, sustancias);
      return id;
    } else {
      return await onCrear(data, sustancias);
    }
  };

  const filtroGrupos = useMemo(() => {
    if (tipoId === "material") {
      return [{
        titulo: "Reutilizable",
        opciones: [
          { label: "Reutilizable", value: "reutilizable" },
          { label: "No reutilizable", value: "no_reutilizable" },
        ],
      }];
    }
    if (tipoId === "reactivo") {
      return [{
        titulo: "Preparación previa",
        opciones: [
          { label: "Con prep.", value: "con_prep" },
          { label: "Sin prep.", value: "sin_prep" },
        ],
      }];
    }
    return [];
  }, [tipoId]);

  const hayFiltrosActivos = filtroPrep.length > 0 || filtroReutilizable.length > 0;
  const haySortActivo = sortBy !== "nombre" || sortDirection !== "asc";

  const filtrosChips = useMemo(() => {
    const chips: { label: string; onDelete: () => void }[] = [];
    if (filtroPrep.includes("con_prep")) chips.push({ label: "Con prep.", onDelete: () => setFiltroPrep(filtroPrep.filter(v => v !== "con_prep")) });
    if (filtroPrep.includes("sin_prep")) chips.push({ label: "Sin prep.", onDelete: () => setFiltroPrep(filtroPrep.filter(v => v !== "sin_prep")) });
    if (filtroReutilizable.includes("reutilizable")) chips.push({ label: "Reutilizable", onDelete: () => setFiltroReutilizable(filtroReutilizable.filter(v => v !== "reutilizable")) });
    if (filtroReutilizable.includes("no_reutilizable")) chips.push({ label: "No reutilizable", onDelete: () => setFiltroReutilizable(filtroReutilizable.filter(v => v !== "no_reutilizable")) });
    return chips;
  }, [filtroPrep, filtroReutilizable]);

  const sortChip = useMemo(() => {
    if (!haySortActivo) return null;
    const sortLabel = sortBy === "nombre" ? "Nombre" : sortBy === "stock" ? "Stock" : "Nombre";
    return { label: `Orden: ${sortLabel} ${sortDirection === "asc" ? "↑" : "↓"}`, onDelete: () => { setSortBy("nombre"); setSortDirection("asc"); } };
  }, [haySortActivo, sortBy, sortDirection]);

  const handleAbrirFiltros = () => {
    setFiltroSeleccionado([...filtroPrep, ...filtroReutilizable]);
    setFiltroDialogOpen(true);
  };

  const handleAplicarFiltros = () => {
    const prep = filtroSeleccionado.filter(v => v === "con_prep" || v === "sin_prep");
    const reutilizable = filtroSeleccionado.filter(v => v === "reutilizable" || v === "no_reutilizable");
    setFiltroPrep(prep);
    setFiltroReutilizable(reutilizable);
    setFiltroDialogOpen(false);
  };

  const handleLimpiarFiltros = () => {
    setFiltroSeleccionado([]);
    setFiltroPrep([]);
    setFiltroReutilizable([]);
  };

  const handleAbrirSort = () => setSortDialogOpen(true);

  const handleLimpiarTodo = () => {
    setBusqueda("");
    setFiltroPrep([]);
    setFiltroReutilizable([]);
    setSortBy("nombre");
    setSortDirection("asc");
    setPage(1);
  };

  const sortOptions = [
    { field: "nombre", label: "Nombre" },
    { field: "stock", label: "Stock" },
  ];

  return (
    <>
      <TablaHeader
        busqueda={busqueda}
        onBusquedaChange={setBusqueda}
        placeholder={`Buscar ${tipoLabel.toLowerCase()}...`}
        hayFiltrosActivos={hayFiltrosActivos}
        haySortActivo={haySortActivo}
        cantidadFiltros={filtrosChips.length}
        mostrarFiltrar={filtroGrupos.length > 0}
        mostrarOrdenar={true}
        mostrarCrear={true}
        crearLabel={`${tipoId === "sustancia_basica" ? "Nueva" : "Nuevo"} ${tipoLabel}`}
        onCreateClick={handleNuevo}
        onAbrirFiltros={handleAbrirFiltros}
        onAbrirSort={handleAbrirSort}
        filtrosChips={filtrosChips}
        sortChip={sortChip}
        onLimpiarTodo={handleLimpiarTodo}
      />

      {tipoId !== "sustancia_basica" && (
        <Alert severity="info" icon={<InfoOutlined fontSize="small" />} sx={{ mb: 2, py: 0, px: 1.5, "& .MuiAlert-message": { py: 1 } }}>
          <Typography variant="caption">
            Para materiales y reactivos no reutilizables, el stock mostrado es el disponible (lo reservado ya está descontado).
          </Typography>
        </Alert>
      )}

      {!isMobile && (
        <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: "white", '& th': { borderBottom: '1px solid', borderBottomColor: 'grey.300' } }}>
                <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }}>Nombre</TableCell>
                {tipoId === "reactivo" && <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }} align="center">Prep. previa</TableCell>}
                {tipoId !== "sustancia_basica" && tipoId !== "reactivo" && <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }} align="center">Reutilizable</TableCell>}
                <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }} align="center">Stock</TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }} align="right">Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtrados.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={tipoId !== "sustancia_basica" ? 4 : 3} sx={{ textAlign: "center", py: 4, color: "text.secondary" }}>
                    Sin {tipoLabel.toLowerCase()}s registrados.
                  </TableCell>
                </TableRow>
              ) : (
paginados.map(r => {
                    const stockEntries = stock.filter(s => s.recurso_id === r.id);
                    const stockActual = stockEntries.reduce((sum, s) => sum + Number(s.cantidad_actual), 0);
                    const realEntries = stockEntries.filter(s => 'edificio' in s);
                    const tieneHistorial = realEntries.length > 0;
                    const labelStock = tieneHistorial
                      ? `${formatearCantidad(stockActual)} ${r.unidad || "unidades"}`
                      : "Sin stock";
                    const colorStock = stockActual > 5
                      ? 'success.main'
                      : stockActual > 0
                      ? 'warning.main'
                      : tieneHistorial
                      ? 'error.main'
                      : 'text.disabled';
                    return (
                    <TableRow key={r.id} hover sx={{ '&:nth-of-type(even)': { bgcolor: 'grey.50' }, '& .MuiTableCell-root': { borderColor: 'grey.100', py: 2 } }}>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>{r.nombre}</Typography>
                        <Typography variant="caption" color="text.disabled">ID #{r.id}</Typography>
                      </TableCell>
                      {tipoId === "reactivo" && (
                        <TableCell align="center">
                          {r.requiere_preparacion
                            ? <Chip label="Sí" size="small" color="info" variant="outlined" sx={{ fontWeight: 700, borderRadius: 1.5, borderColor: 'grey.300' }} />
                            : <Chip label="No" size="small" variant="outlined" sx={{ fontWeight: 700, borderRadius: 1.5, borderColor: 'grey.300' }} />}
                        </TableCell>
                      )}
                      {tipoId !== "sustancia_basica" && tipoId !== "reactivo" && (
                        <TableCell align="center">
                          {r.es_reutilizable
                            ? <Chip label="Sí" size="small" color="primary" variant="outlined" sx={{ fontWeight: 700, borderRadius: 1.5, borderColor: 'grey.300' }} />
                            : <Chip label="No" size="small" variant="outlined" sx={{ fontWeight: 700, borderRadius: 1.5, borderColor: 'grey.300' }} />}
                        </TableCell>
                      )}
                      <TableCell align="center">
                        {r.tipo_nombre === 'reactivo' && r.requiere_preparacion ? (
                          <Chip
                            label={labelStock}
                            size="small"
                            variant="outlined"
                            sx={{
                              minWidth: 64, cursor: 'pointer', bgcolor: 'transparent', borderColor: 'grey.300',
                              color: colorStock,
                            }}
                            onClick={() => void handleOpenStockByEdificio(r, "sumar")}
                          />
                        ) : (
                          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 0.5 }}>
                            <Tooltip title="Restar stock">
                              <span>
                                <IconButton size="small" onClick={() => void handleOpenStockByEdificio(r, "restar")} sx={{ p: 0.25, color: 'error.main' }}>
                                  <RemoveOutlined fontSize="small" />
                                </IconButton>
                              </span>
                            </Tooltip>
                            <Chip
                              label={labelStock}
                              size="small"
                              variant="outlined"
                              sx={{
                                minWidth: 64, cursor: 'pointer', bgcolor: 'transparent', borderColor: 'grey.300',
                                color: colorStock,
                              }}
                              onClick={() => void handleOpenStockByEdificio(r, "sumar")}
                            />
                            <Tooltip title="Sumar stock">
                              <IconButton size="small" onClick={() => void handleOpenStockByEdificio(r, "sumar")} sx={{ p: 0.25, color: 'success.main' }}>
                                <AddOutlined fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </Box>
                        )}
                      </TableCell>
                      <TableCell align="right">
                        <Box sx={{ display: "flex", gap: 0.5, justifyContent: "flex-end" }}>
                          {r.requiere_preparacion && (
                            <Tooltip title="Detalle de preparación">
                              <IconButton size="small" color="info" onClick={() => navigate(`/recurso/${r.id}`)}>
                                <InfoOutlined fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                          {tieneHistorial && (
                            <Tooltip title="Historial">
                              <IconButton size="small" color="secondary" onClick={() => (onHistorial ? onHistorial(r.id) : navigate(`/historial/${r.id}`))}>
                                <HistoryOutlined fontSize="small" sx={{ color: "#f06292" }} />
                              </IconButton>
                            </Tooltip>
                          )}
                          <Tooltip title="Editar">
                            <IconButton size="small" color="secondary" onClick={() => handleEditar(r)}>
                              <EditOutlined fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Eliminar">
                            <IconButton size="small" color="error" onClick={() => setDeleteTarget(r)}>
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
            Sin {tipoLabel.toLowerCase()}s registrados.
          </Paper>
        ) : (
          paginados.map(r => {
const stockEntries = stock.filter(s => s.recurso_id === r.id);
            const stockActual = stockEntries.reduce((sum, s) => sum + Number(s.cantidad_actual), 0);
            const realEntries = stockEntries.filter(s => 'edificio' in s);
            const tieneHistorial = realEntries.length > 0;
            const labelStock = tieneHistorial
              ? `${formatearCantidad(stockActual)} ${r.unidad || "unidades"}`
              : "Sin stock";
            const colorStock = stockActual > 5
              ? 'success.dark'
              : stockActual > 0
              ? 'warning.dark'
              : tieneHistorial
              ? 'error.main'
              : 'text.disabled';
            return (
              <Paper key={r.id} variant="outlined" sx={{ p: 2, borderRadius: 2, borderColor: 'grey.300', boxShadow: 'none' }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 1, mb: 1.25 }}>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>Nombre</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>{r.nombre}</Typography>
                    <Typography variant="caption" color="text.disabled">ID #{r.id}</Typography>
                  </Box>
                  <Box sx={{ display: "flex", gap: 0.25, flexShrink: 0 }}>
                    {r.requiere_preparacion && (
                      <Tooltip title="Detalle de preparación">
                        <IconButton size="small" color="info" onClick={() => navigate(`/recurso/${r.id}`)}>
                          <InfoOutlined fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                    {tieneHistorial && (
                      <Tooltip title="Historial">
                        <IconButton size="small" color="secondary" onClick={() => (onHistorial ? onHistorial(r.id) : navigate(`/historial/${r.id}`))}>
                          <HistoryOutlined fontSize="small" sx={{ color: "#f06292" }} />
                        </IconButton>
                      </Tooltip>
                    )}
                    <Tooltip title="Editar">
                      <IconButton size="small" color="primary" onClick={() => handleEditar(r)}>
                        <EditOutlined fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Eliminar">
                      <IconButton size="small" color="error" onClick={() => setDeleteTarget(r)}>
                        <DeleteOutlined fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </Box>
                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1 }}>
                  {tipoId === "reactivo" && (
                    <Paper variant="outlined" sx={{ p: 1.25, borderRadius: 1.5, borderColor: 'grey.300', bgcolor: 'grey.50' }}>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>Prep. previa</Typography>
                      {r.requiere_preparacion
                        ? <Chip label="Con prep." size="small" color="info" variant="outlined" sx={{ mt: 0.5, fontWeight: 700, borderRadius: 1.5 }} />
                        : <Chip label="Sin prep." size="small" variant="outlined" sx={{ mt: 0.5, fontWeight: 700, borderRadius: 1.5 }} />
                      }
                    </Paper>
                  )}
                  {tipoId !== "sustancia_basica" && tipoId !== "reactivo" && (
                    <Paper variant="outlined" sx={{ p: 1.25, borderRadius: 1.5, borderColor: 'grey.300', bgcolor: 'grey.50' }}>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>Reutilizable</Typography>
                      {r.es_reutilizable
                        ? <Chip label="Sí" size="small" color="primary" variant="outlined" sx={{ mt: 0.5, fontWeight: 700, borderRadius: 1.5 }} />
                        : <Chip label="No" size="small" variant="outlined" sx={{ mt: 0.5, fontWeight: 700, borderRadius: 1.5 }} />
                      }
                    </Paper>
                  )}
                  <Paper variant="outlined" sx={{ p: 1.25, borderRadius: 1.5, borderColor: 'grey.300', bgcolor: 'grey.50', gridColumn: tipoId === "sustancia_basica" ? '1 / -1' : undefined }}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>Stock</Typography>
                    <Button
                      variant="outlined"
                      onClick={() => void handleOpenStockByEdificio(r, "sumar")}
                      disableRipple
                      sx={{
                        mt: 0.5, textTransform: 'none', fontWeight: 600, fontSize: '0.8125rem',
                        px: 1, py: 0, minHeight: 24, lineHeight: 1.4,
                        bgcolor: 'white', '&:hover': { bgcolor: 'grey.50' },
                        color: colorStock,
                        borderColor: stockActual > 5 ? 'success.main' : stockActual > 0 ? 'warning.main' : tieneHistorial ? 'error.main' : 'grey.300',
                      }}
                    >
                      {labelStock}
                    </Button>
                  </Paper>
                </Box>
              </Paper>
            );
          })
        )}
      </Box>
      )}

      <PaginationControls count={filtrados.length} page={page} rowsPerPage={rowsPerPage} onPageChange={setPage} onRowsPerPageChange={setRowsPerPage} label={paginationLabel} />

      <RecursoDialog
        open={dialogOpen}
        recurso={editTarget}
        tipoId={tipoId}
        onClose={() => setDialogOpen(false)}
        onGuardar={handleGuardar}
        sustanciasBasicas={sustanciasBasicas}
        hasStock={editTarget ? stock.filter(s => s.recurso_id === editTarget.id).length > 0 : false}
      />

      <DeleteDialog
        open={!!deleteTarget}
        nombre={deleteTarget?.nombre ?? ""}
        onConfirm={() => {
          if (!deleteTarget) return;
          onEliminar(deleteTarget.id)
            .then(() => { mostrarSnackbar("Recurso eliminado correctamente", "success"); })
            .catch(() => { mostrarSnackbar("Error al eliminar el recurso", "error"); })
            .finally(() => setDeleteTarget(null));
        }}
        onClose={() => setDeleteTarget(null)}
      />

      <StockByEdificioDialog
        open={!!stockByEdificioOpen}
        recurso={stockByEdificioOpen?.recurso ?? null}
        stockEntries={stockByEdificioOpen?.stockEntries ?? []}
        edificios={(edificios ?? []).map((edificio) => ({
          id: edificio.id,
          nombre: edificio.nombre,
          ubicacion: edificio.ubicacion ?? "",
        }))}
        initialOperacion={stockByEdificioOpen?.operacion}
        readOnly={stockByEdificioOpen?.recurso?.tipo_nombre === 'reactivo' && !!stockByEdificioOpen?.recurso?.requiere_preparacion}
        onClose={() => setStockByEdificioOpen(null)}
        onGuardar={async (recursoId, op, cantidad, tipoMovimiento, edificioId) => { await onStock(recursoId, op, cantidad, tipoMovimiento, edificioId); setStockByEdificioOpen(null); }}
      />

      {/* Filter dialog */}
      <Dialog
        open={filtroDialogOpen}
        onClose={() => setFiltroDialogOpen(false)}
        maxWidth="sm"
        fullWidth
        slotProps={{ paper: { sx: { borderRadius: 2 } } }}
      >
        <DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", pb: 1 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <FilterListOutlined color="primary" aria-hidden="true" />
            <Typography variant="h6" sx={{ fontWeight: 600 }}>Filtros</Typography>
          </Box>
          <IconButton size="small" onClick={() => setFiltroDialogOpen(false)} aria-label="Cerrar">
            <CloseOutlined fontSize="small" />
          </IconButton>
        </DialogTitle>
        <Divider />
        <DialogContent sx={{ pt: 2 }}>
          {filtroGrupos.map((grupo, idx) => (
            <Box key={grupo.titulo} sx={{ mb: idx < filtroGrupos.length - 1 ? 3 : 0 }}>
              {idx > 0 && <Divider sx={{ mb: 2 }} />}
              <FormLabel sx={{ fontWeight: 600, color: "text.primary", mb: 1.5, display: "block", fontSize: "0.9rem" }}>
                {grupo.titulo}
              </FormLabel>
              <Grid container spacing={1.5}>
                {grupo.opciones.map(f => (
                  <Grid size={{ xs: 12, sm: 4 }} key={f.value}>
                    <Paper
                      variant="outlined"
                      sx={{
                        p: 1, cursor: "pointer", transition: "all 0.2s ease", borderRadius: 1.5, border: "1px solid",
                        borderColor: filtroSeleccionado.includes(f.value) ? "primary.main" : "divider",
                        bgcolor: "transparent", height: "100%",
                        "&:hover": { borderColor: "primary.main", bgcolor: "action.hover" },
                      }}
                      onClick={() => {
                        setFiltroSeleccionado(prev => {
                          const grupoValores = grupo.opciones.map(o => o.value);
                          const nuevos = prev.filter(v => !grupoValores.includes(v));
                          if (nuevos.includes(f.value)) {
                            return nuevos.filter(v => v !== f.value);
                          }
                          return [...nuevos, f.value];
                        });
                      }}
                    >
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, pointerEvents: "none" }}>
                        <Checkbox checked={filtroSeleccionado.includes(f.value)} size="small" sx={{ p: 0, flexShrink: 0 }} />
                        <Typography variant="body2" sx={{ fontSize: "0.85rem", fontWeight: 500 }}>{f.label}</Typography>
                      </Box>
                    </Paper>
                  </Grid>
                ))}
              </Grid>
            </Box>
          ))}
        </DialogContent>
        <Divider />
        <DialogActions sx={{ px: 3, py: 2, flexDirection: { xs: "column", sm: "row" }, gap: 1, justifyContent: "center", '& > :not(:first-of-type)': { ml: 0 } }}>
          <Button onClick={handleLimpiarFiltros} variant="outlined" size="small"
            sx={{ flex: { sm: 1 }, width: { xs: '100%' }, fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'grey.700', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' } }}>
            Limpiar todo
          </Button>
          <Button onClick={() => setFiltroDialogOpen(false)} variant="outlined" size="small"
            sx={{ flex: { sm: 1 }, width: { xs: '100%' }, fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'error.main', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' } }}>
            Cancelar
          </Button>
          <Button onClick={handleAplicarFiltros} variant="outlined" size="small"
            sx={{ flex: { sm: 1 }, width: { xs: '100%' }, fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'primary.main', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' } }}>
            Filtrar
          </Button>
        </DialogActions>
      </Dialog>

      {/* Sort dialog */}
      <Dialog
        open={sortDialogOpen}
        onClose={() => setSortDialogOpen(false)}
        maxWidth="xs"
        fullWidth
        slotProps={{ paper: { sx: { borderRadius: 2 } } }}
      >
        <DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", pb: 1 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <SortOutlined color="primary" aria-hidden="true" />
            <Typography variant="h6" sx={{ fontWeight: 600 }}>Ordenar</Typography>
          </Box>
          <IconButton size="small" onClick={() => setSortDialogOpen(false)} aria-label="Cerrar">
            <CloseOutlined fontSize="small" />
          </IconButton>
        </DialogTitle>
        <Divider />
        <DialogContent sx={{ pt: 2 }}>
          {sortOptions.map(opt => (
            <Paper
              key={opt.field}
              variant="outlined"
              sx={{
                p: 1.5, mb: 1, cursor: "pointer", borderRadius: 1.5,
                border: "1px solid",
                borderColor: sortBy === opt.field ? "primary.main" : "divider",
                "&:hover": { borderColor: "primary.main", bgcolor: "action.hover" },
              }}
              onClick={() => {
                if (sortBy === opt.field) {
                  setSortDirection(prev => prev === "asc" ? "desc" : "asc");
                } else {
                  setSortBy(opt.field);
                  setSortDirection("asc");
                }
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <Typography variant="body2" sx={{ fontWeight: sortBy === opt.field ? 700 : 500 }}>
                  {opt.label}
                </Typography>
                {sortBy === opt.field && (
                  <Typography variant="body2" color="primary.main" sx={{ fontWeight: 700 }}>
                    {sortDirection === "asc" ? "↑" : "↓"}
                  </Typography>
                )}
              </Box>
            </Paper>
          ))}
        </DialogContent>
        <Divider />
        <DialogActions sx={{ px: 3, py: 2, flexDirection: { xs: "column", sm: "row" }, gap: 1, justifyContent: "center", '& > :not(:first-of-type)': { ml: 0 } }}>
          <Button onClick={() => { setSortBy("nombre"); setSortDirection("asc"); setSortDialogOpen(false); }} variant="outlined" size="small"
            sx={{ flex: { sm: 1 }, width: { xs: '100%' }, fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'grey.700', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' } }}>
            Limpiar todo
          </Button>
          <Button onClick={() => setSortDialogOpen(false)} variant="outlined" size="small"
            sx={{ flex: { sm: 1 }, width: { xs: '100%' }, fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'error.main', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' } }}>
            Cerrar
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
