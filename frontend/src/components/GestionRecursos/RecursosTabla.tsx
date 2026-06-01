import { useState, useMemo } from "react";
import {
  Add,
  AddCircleOutlined,
  DeleteOutlined,
  Edit,
  InfoOutlined,
  RemoveCircleOutlined,
} from "@mui/icons-material";
import { History } from "@mui/icons-material";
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
} from "@mui/material";
import type { Recurso, Stock, RecursoSinId } from "../../utils/transformaciones";
import { RecursoDialog } from "./RecursoDialog";
import { DeleteDialog } from "./DeleteDialog";
import { StockByEdificioDialog } from "./StockByEdificioDialog";
import { FiltrosBuscador } from "./FiltrosBuscador";
import { useNavigate } from "react-router-dom";
import { apiStock } from "../../services/api";
import { toLocalStock } from "../../utils/transformaciones";

interface RecursosTablaProps {
  tipoId: "material" | "reactivo";
  recursos: Recurso[];
  stock: Stock[];
  edificios?: { id: number; nombre: string; ubicacion?: string }[];
  onCrear: (data: RecursoSinId) => void;
  onEditar: (id: number, data: RecursoSinId) => void;
  onEliminar: (id: number) => void;
  onStock: (recursoId: number, op: "sumar" | "restar", cantidad: number, tipoMovimiento?: string, edificioId?: number) => void;
  onHistorial?: (recursoId: number) => void;
}

export function RecursosTabla({ tipoId, recursos, stock, edificios = [], onCrear, onEditar, onEliminar, onStock, onHistorial }: RecursosTablaProps) {
  const tipoLabel = tipoId === "material" ? "Material" : "Reactivo";
  const navigate = useNavigate();

  const [busqueda, setBusqueda] = useState("");
  const [filtroPrep, setFiltroPrep] = useState<string>("");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Recurso | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Recurso | null>(null);
  const [stockByEdificioOpen, setStockByEdificioOpen] = useState<{ recurso: Recurso; stockEntries: Stock[]; operacion: "sumar" | "restar" } | null>(null);

  const getStock = (id: number) => stock.filter(s => s.recurso_id === id).reduce((sum, s) => sum + s.cantidad_actual, 0);
  const filtrados = useMemo(() => {
    return recursos.filter(r => {
      if (r.tipo_nombre !== tipoId) return false;
      if (busqueda && !r.nombre.toLowerCase().includes(busqueda.toLowerCase())) return false;
      if (filtroPrep) {
        const necesitaPrep = r.requiere_preparacion;
        if (filtroPrep === "si" && !necesitaPrep) return false;
        if (filtroPrep === "no" && necesitaPrep) return false;
      }
      return true;
    });
  }, [recursos, tipoId, busqueda, filtroPrep]);

  const handleEditar = (r: Recurso) => { setEditTarget(r); setDialogOpen(true); };
  const handleNuevo = () => { setEditTarget(null); setDialogOpen(true); };

  const handleOpenStockByEdificio = async (recurso: Recurso, operacion: "sumar" | "restar") => {
    setStockByEdificioOpen({ recurso, stockEntries: [], operacion });
    try {
      const stockEntries = await apiStock.getByRecursoId(recurso.id);
      setStockByEdificioOpen({ recurso, stockEntries: stockEntries.map(toLocalStock), operacion });
    } catch (error) {
      console.error("Error al cargar el stock por edificio:", error);
      setStockByEdificioOpen({ recurso, stockEntries: [], operacion });
    }
  };

  const handleGuardar = (data: RecursoSinId, id?: number) => {
    if (id !== undefined) onEditar(id, data);
    else onCrear(data);
  };

  return (
    <>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 2, flexWrap: "wrap", gap: 2 }}>
        <FiltrosBuscador
          searchValue={busqueda}
          onSearchChange={setBusqueda}
          searchPlaceholder={`Buscar ${tipoLabel.toLowerCase()}...`}
          filtros={[
            { label: "Con prep.", value: "si" },
            { label: "Sin prep.", value: "no" },
          ]}
          valoresFiltros={[filtroPrep].filter(Boolean)}
          onFiltroChange={(vals) => {
            const prep = vals.find(v => v === "si" || v === "no") || "";
            setFiltroPrep(prep);
          }}
          tituloBooleano="Preparación previa"
        />
        <Button variant="contained" startIcon={<Add />} onClick={handleNuevo}>
          Nuevo {tipoLabel}
        </Button>
      </Box>

      <Alert severity="info" icon={<InfoOutlined fontSize="small" />} sx={{ mb: 2, py: 0, px: 1.5, "& .MuiAlert-message": { py: 1 } }}>
        <Typography variant="caption">
          Para materiales y reactivos no reutilizables, el stock mostrado es el disponible (lo reservado ya está descontado).
        </Typography>
      </Alert>

      <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: "grey.50" }}>
              <TableCell sx={{ fontWeight: 600 }}>Nombre</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Prep. previa</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Reutilizable</TableCell>
              <TableCell sx={{ fontWeight: 600 }} align="center">Stock</TableCell>
              <TableCell sx={{ fontWeight: 600 }} align="right">Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filtrados.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} sx={{ textAlign: "center", py: 4, color: "text.secondary" }}>
                  Sin {tipoLabel.toLowerCase()}s registrados.
                </TableCell>
              </TableRow>
            ) : (
              filtrados.map(r => {
                const stockActual = getStock(r.id);
                return (
                  <TableRow key={r.id} hover>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>{r.nombre}</Typography>
                    </TableCell>
                    <TableCell>
                      {r.requiere_preparacion
                        ? <Chip label="Sí" size="small" color="warning" variant="outlined" />
                        : <Chip label="No" size="small" variant="outlined" />}
                    </TableCell>
                    <TableCell>
                      {r.es_reutilizable
                        ? <Chip label="Sí" size="small" color="primary" variant="outlined" />
                        : <Chip label="No" size="small" variant="outlined" />}
                    </TableCell>
                    <TableCell align="center">
                      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 0.5 }}>
                        <Tooltip title="Restar stock">
                          <span>
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => void handleOpenStockByEdificio(r, "restar")}
                              sx={{ p: 0.25 }}
                            >
                              <RemoveCircleOutlined fontSize="small" />
                            </IconButton>
                          </span>
                        </Tooltip>
                        <Chip
                          label={`${stockActual} ${r.unidad || "unidades"}`}
                          size="small"
                          color={stockActual === 0 ? "error" : stockActual < 5 ? "warning" : "default"}
                          sx={{ minWidth: 64, cursor: 'pointer' }}
                          onClick={() => void handleOpenStockByEdificio(r, "sumar")}
                        />
                        <Tooltip title="Sumar stock">
                          <IconButton
                            size="small"
                            color="success"
                            onClick={() => void handleOpenStockByEdificio(r, "sumar")}
                            sx={{ p: 0.25 }}
                          >
                            <AddCircleOutlined fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                    <TableCell align="right">
                      <Box sx={{ display: "flex", gap: 0.5, justifyContent: "flex-end" }}>
                        <Tooltip title="Historial">
                          <IconButton size="small" color="secondary" onClick={() => (onHistorial ? onHistorial(r.id) : navigate(`/historial/${r.id}`))}>
                            <History fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Editar">
                          <IconButton size="small" color="primary" onClick={() => handleEditar(r)}>
                            <Edit fontSize="small" />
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

      <RecursoDialog
        open={dialogOpen}
        recurso={editTarget}
        tipoId={tipoId}
        onClose={() => setDialogOpen(false)}
        onGuardar={handleGuardar}
      />

      <DeleteDialog
        open={!!deleteTarget}
        nombre={deleteTarget?.nombre ?? ""}
        onConfirm={() => { if (deleteTarget) { onEliminar(deleteTarget.id); setDeleteTarget(null); } }}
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
        onClose={() => setStockByEdificioOpen(null)}
        onGuardar={(recursoId, op, cantidad, tipoMovimiento, edificioId) => { onStock(recursoId, op, cantidad, tipoMovimiento, edificioId); setStockByEdificioOpen(null); }}
      />
    </>
  );
}