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
import { useSnackbar } from "../../hooks/useSnackbar";
import { formatearCantidad } from "../../utils/formatearCantidad";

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
  const navigate = useNavigate();
  const { mostrarSnackbar } = useSnackbar();

  const [busqueda, setBusqueda] = useState("");
  const [filtroPrep, setFiltroPrep] = useState<string[]>([]);
  const [filtroReutilizable, setFiltroReutilizable] = useState<string[]>([]);

  const sustanciasBasicas = useMemo(() =>
    recursos.filter(r => r.tipo_nombre === "sustancia_basica"),
    [recursos]
  );

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Recurso | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Recurso | null>(null);
  const [stockByEdificioOpen, setStockByEdificioOpen] = useState<{ recurso: Recurso; stockEntries: Stock[]; operacion: "sumar" | "restar" } | null>(null);

  const getStock = (id: number) => stock.filter(s => s.recurso_id === id).reduce((sum, s) => sum + Number(s.cantidad_actual), 0);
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
    });
  }, [recursos, tipoId, busqueda, filtroPrep, filtroReutilizable]);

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

  return (
    <>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 2, flexWrap: "wrap", gap: 2 }}>
        <FiltrosBuscador
          searchValue={busqueda}
          onSearchChange={setBusqueda}
          searchPlaceholder={`Buscar ${tipoLabel.toLowerCase()}...`}
          grupos={tipoId !== "sustancia_basica" ? [
            {
              titulo: "Preparación previa",
              opciones: [
                { label: "Con prep.", value: "con_prep" },
                { label: "Sin prep.", value: "sin_prep" },
              ],
            },
            ...(tipoId !== "reactivo" ? [{
              titulo: "Reutilizable",
              opciones: [
                { label: "Reutilizable", value: "reutilizable" },
                { label: "No reutilizable", value: "no_reutilizable" },
              ],
            }] : []),
          ] : []}
          valoresFiltros={[...filtroPrep, ...filtroReutilizable]}
          onFiltroChange={(vals) => {
            const prep = vals.filter(v => v === "con_prep" || v === "sin_prep");
            const reutilizable = vals.filter(v => v === "reutilizable" || v === "no_reutilizable");
            setFiltroPrep(prep);
            setFiltroReutilizable(reutilizable);
          }}
        />
        <Button variant="contained" startIcon={<Add />} onClick={handleNuevo}>
          Nuevo {tipoLabel}
        </Button>
      </Box>

      {tipoId !== "sustancia_basica" && (
        <Alert severity="info" icon={<InfoOutlined fontSize="small" />} sx={{ mb: 2, py: 0, px: 1.5, "& .MuiAlert-message": { py: 1 } }}>
          <Typography variant="caption">
            Para materiales y reactivos no reutilizables, el stock mostrado es el disponible (lo reservado ya está descontado).
          </Typography>
        </Alert>
      )}

      <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: "grey.50" }}>
              <TableCell sx={{ fontWeight: 600 }}>Nombre</TableCell>
              {tipoId !== "sustancia_basica" && <TableCell sx={{ fontWeight: 600 }}>Prep. previa</TableCell>}
              {tipoId !== "sustancia_basica" && tipoId !== "reactivo" && <TableCell sx={{ fontWeight: 600 }}>Reutilizable</TableCell>}
              <TableCell sx={{ fontWeight: 600 }} align="center">Stock</TableCell>
              <TableCell sx={{ fontWeight: 600 }} align="right">Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filtrados.length === 0 ? (
              <TableRow>
                <TableCell colSpan={tipoId !== "sustancia_basica" ? 5 : 3} sx={{ textAlign: "center", py: 4, color: "text.secondary" }}>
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
                      <Typography variant="caption" color="text.disabled">ID #{r.id}</Typography>
                    </TableCell>
                    {tipoId !== "sustancia_basica" && (
                      <TableCell>
                        {r.requiere_preparacion
                          ? <Chip label="Sí" size="small" color="warning" variant="outlined" />
                          : <Chip label="No" size="small" variant="outlined" />}
                      </TableCell>
                    )}
                    {tipoId !== "sustancia_basica" && tipoId !== "reactivo" && (
                      <TableCell>
                        {r.es_reutilizable
                          ? <Chip label="Sí" size="small" color="primary" variant="outlined" />
                          : <Chip label="No" size="small" variant="outlined" />}
                      </TableCell>
                    )}
                    <TableCell align="center">
                      {r.tipo_nombre === 'reactivo' && r.requiere_preparacion ? (
                        <Chip
                          label={`${formatearCantidad(stockActual)} ${r.unidad || "unidades"}`}
                          size="small"
                          color={stockActual === 0 ? "error" : "default"}
                          sx={{
                            minWidth: 64,
                            cursor: 'pointer',
                            ...(stockActual > 0 && stockActual < 5 && {
                              bgcolor: "warning.light",
                              color: "white",
                            }),
                          }}
                          onClick={() => void handleOpenStockByEdificio(r, "sumar")}
                        />
                      ) : (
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
                            label={`${formatearCantidad(stockActual)} ${r.unidad || "unidades"}`}
                            size="small"
                            color={stockActual === 0 ? "error" : "default"}
                            sx={{
                              minWidth: 64,
                              cursor: 'pointer',
                              ...(stockActual > 0 && stockActual < 5 && {
                                bgcolor: "warning.light",
                                color: "white",
                              }),
                            }}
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
        sustanciasBasicas={sustanciasBasicas}
        hasStock={editTarget ? getStock(editTarget.id) > 0 : false}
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
    </>
  );
}