import { useMemo, useState, useEffect } from "react";
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Paper,
  Stack,
  TextField,
  Typography,
  useTheme,
} from "@mui/material";
import { Add as AddIcon } from "@mui/icons-material";
import { DeleteOutlined as DeleteIcon, SaveOutlined } from "@mui/icons-material";
import { PrecisionManufacturingOutlined, Inventory2Outlined, ScienceOutlined } from "@mui/icons-material";
import type { RecursoItem, VerificacionEquipo, VerificacionMaterial, VerificacionReactivo, RecursosAgrupados } from "../../types";
import type { Recurso } from "../../services/api";
import { ModalAgregarRecurso } from "../FormPedidoYEditarPedido/ModalAgregarRecurso";
import { formatearCantidad } from "../../utils/formatearCantidad";

interface RecursosEditablesProps {
  equiposIniciales: RecursoItem[];
  materialesIniciales: RecursoItem[];
  reactivosIniciales: RecursoItem[];
  verificacion: {
    equipos: VerificacionEquipo[];
    materiales: VerificacionMaterial[];
    reactivos: VerificacionReactivo[];
  };
  stockPorRecurso?: Record<string, number>;
  recursosAgrupados?: RecursosAgrupados | null;
  equiposDisponiblesEdificio?: Recurso[];
  editable?: boolean;
  mensaje?: string;
  onGuardarCantidad: (section: "equipos" | "materiales" | "reactivos", itemId: string, cantidad: number) => Promise<{ éxito: boolean; mensaje: string }>;
  onEliminarRecurso: (section: "equipos" | "materiales" | "reactivos", itemId: string) => Promise<{ éxito: boolean; mensaje: string }>;
  onAgregarRecurso: (section: "equipos" | "materiales" | "reactivos", recursoId: number, cantidad: number) => Promise<{ éxito: boolean; mensaje: string }>;
  onRecursosChange: (equipos: RecursoItem[], materiales: RecursoItem[], reactivos: RecursoItem[]) => void;
  onActualizarCantidadOriginal: (section: "equipos" | "materiales" | "reactivos", itemId: string, cantidad: number) => void;
  onHayCambiosSinGuardar: (hayCambios: boolean) => void;
  onMostrarSnackbar: (mensaje: string, tipo: "success" | "error") => void;
}

type Section = "equipos" | "materiales" | "reactivos";

export function RecursosEditables({
  equiposIniciales,
  materialesIniciales,
  reactivosIniciales,
  verificacion,
  stockPorRecurso,
  recursosAgrupados,
  equiposDisponiblesEdificio,
  editable = true,
  onGuardarCantidad,
  onEliminarRecurso,
  onAgregarRecurso,
  onRecursosChange,
  onActualizarCantidadOriginal,
  onHayCambiosSinGuardar,
  onMostrarSnackbar,
}: RecursosEditablesProps) {
  const theme = useTheme();

  const [equipos, setEquipos] = useState(equiposIniciales);
  const [materiales, setMateriales] = useState(materialesIniciales);
  const [reactivos, setReactivos] = useState(reactivosIniciales);
  const [guardandoId, setGuardandoId] = useState<string | null>(null);
  const [sinGuardar, setSinGuardar] = useState<Set<string>>(new Set());
  const [draftValues, setDraftValues] = useState<Record<string, string>>({});
  const [confirmacionAbierta, setConfirmacionAbierta] = useState(false);
  const [confirmacionTipo, setConfirmacionTipo] = useState<"guardar" | "eliminar" | null>(null);
  const [confirmacionData, setConfirmacionData] = useState<{
    section: Section;
    itemId: string;
    nombre: string;
  } | null>(null);
  const [sectionAgregando, setSectionAgregando] = useState<Section | null>(null);

  useEffect(() => {
    setEquipos(equiposIniciales);
    setMateriales(materialesIniciales);
    setReactivos(reactivosIniciales);
    setDraftValues({});
  }, [equiposIniciales, materialesIniciales, reactivosIniciales]);

  const stockPorRecursoNum = useMemo(() => {
    if (!stockPorRecurso) return {};
    const map: Record<number, number> = {};
    for (const [key, val] of Object.entries(stockPorRecurso)) {
      map[Number(key)] = val;
    }
    return map;
  }, [stockPorRecurso]);

  const notifyChange = (newEquipos: RecursoItem[], newMateriales: RecursoItem[], newReactivos: RecursoItem[], itemId?: string, esCambio?: boolean) => {
    setEquipos(newEquipos);
    setMateriales(newMateriales);
    setReactivos(newReactivos);
    onRecursosChange(newEquipos, newMateriales, newReactivos);

    if (itemId && esCambio !== undefined) {
      const newSinGuardar = new Set(sinGuardar);
      if (esCambio) {
        newSinGuardar.add(itemId);
      } else {
        newSinGuardar.delete(itemId);
      }
      setSinGuardar(newSinGuardar);
      onHayCambiosSinGuardar(newSinGuardar.size > 0);
    }
  };

  const handleCantidadChange = (
    section: Section,
    itemId: string,
    cantidad: number
  ) => {
    const getItem = (items: RecursoItem[]) => items.find(i => i.id === itemId);
    const cantidadOriginal = getItem([...equipos, ...materiales, ...reactivos])?.cantidadOriginal;
    const esCambio = cantidadOriginal !== undefined && cantidad !== cantidadOriginal;
    
    const mapFn = (item: RecursoItem) =>
      item.id === itemId ? { ...item, cantidad: isNaN(cantidad) ? item.cantidad : cantidad } : item;

    if (section === "equipos") {
      const newEquipos = equipos.map(mapFn);
      notifyChange(newEquipos, materiales, reactivos, itemId, esCambio);
    }
    if (section === "materiales") {
      const newMateriales = materiales.map(mapFn);
      notifyChange(equipos, newMateriales, reactivos, itemId, esCambio);
    }
    if (section === "reactivos") {
      const newReactivos = reactivos.map(mapFn);
      notifyChange(equipos, materiales, newReactivos, itemId, esCambio);
    }
  };

  const handleRemoveItem = async (section: Section, itemId: string) => {
    const totalRecursos = equipos.length + materiales.length + reactivos.length;
    const esUltimoRecurso = totalRecursos === 1;

    if (esUltimoRecurso) {
      return { 
        éxito: false, 
        mensaje: "No se puede eliminar el único recurso del pedido. El pedido debe tener al menos un recurso." 
      };
    }

    try {
      const resultado = await onEliminarRecurso(section, itemId);
      return resultado;
    } catch (err) {
      const mensaje = err instanceof Error ? err.message : "Error al eliminar recurso";
      return { éxito: false, mensaje };
    }
  };

  const ejecutarGuardar = async (section: Section, item: RecursoItem, stockDisponible: number | undefined) => {
    if (stockDisponible !== undefined && item.cantidad > stockDisponible) {
      onMostrarSnackbar(`Cantidad solicitada (${formatearCantidad(item.cantidad)}) excede el stock disponible (${stockDisponible})`, "error");
      return;
    }
    setGuardandoId(item.id);
    try {
      const resultado = await onGuardarCantidad(section, item.id, item.cantidad);
      onMostrarSnackbar(resultado.mensaje, resultado.éxito ? "success" : "error");
      if (resultado.éxito) {
        onActualizarCantidadOriginal(section, item.id, item.cantidad);
        const newSinGuardar = new Set(sinGuardar);
        newSinGuardar.delete(item.id);
        setSinGuardar(newSinGuardar);
        onHayCambiosSinGuardar(newSinGuardar.size > 0);
      }
      setGuardandoId(null);
    } catch (err) {
      onMostrarSnackbar(err instanceof Error ? err.message : "Error al guardar", "error");
      setGuardandoId(null);
    }
  };

  const removeItemFromSection = (section: Section, itemId: string) => {
    const newSinGuardar = new Set(sinGuardar);
    newSinGuardar.delete(itemId);
    setSinGuardar(newSinGuardar);
    onHayCambiosSinGuardar(newSinGuardar.size > 0);

    if (section === "equipos") {
      const newEquipos = equipos.filter((item) => item.id !== itemId);
      notifyChange(newEquipos, materiales, reactivos);
    }
    if (section === "materiales") {
      const newMateriales = materiales.filter((item) => item.id !== itemId);
      notifyChange(equipos, newMateriales, reactivos);
    }
    if (section === "reactivos") {
      const newReactivos = reactivos.filter((item) => item.id !== itemId);
      notifyChange(equipos, materiales, newReactivos);
    }
  };

  const handleConfirmarAccion = async () => {
    if (!confirmacionData || !confirmacionTipo) return;
    const { section, itemId, nombre } = confirmacionData;
    setConfirmacionAbierta(false);

    if (confirmacionTipo === "guardar") {
      const item = [...equipos, ...materiales, ...reactivos].find((i) => i.id === itemId);
      if (!item) return;
      const verifItem = [...verificacion.equipos, ...verificacion.materiales, ...verificacion.reactivos].find((v) => String(v.id) === itemId);
      const stockDisponible = verifItem
        ? ("disponible" in verifItem
            ? (verifItem as VerificacionEquipo).disponible
            : (verifItem as VerificacionMaterial | VerificacionReactivo).stockActual)
        : undefined;
      await ejecutarGuardar(section, item, stockDisponible);
    } else {
      const resultado = await handleRemoveItem(section, itemId);
      if (resultado.éxito) {
        onMostrarSnackbar(`"${nombre}" eliminado correctamente.`, "success");
        removeItemFromSection(section, itemId);
      } else {
        onMostrarSnackbar(resultado.mensaje, "error");
      }
    }
    setConfirmacionData(null);
    setConfirmacionTipo(null);
  };

  const handleAgregarRecurso = async (recurso: Recurso, cantidad: number) => {
    if (!sectionAgregando) return;
    const resultado = await onAgregarRecurso(sectionAgregando, recurso.id, cantidad);
    onMostrarSnackbar(resultado.mensaje, resultado.éxito ? "success" : "error");
    if (resultado.éxito) {
      setSectionAgregando(null);
    }
  };

  const recursos = useMemo(
    () => [
      { label: "Equipos", items: equipos, icon: <PrecisionManufacturingOutlined />, color: theme.palette.equipos.main, verif: verificacion.equipos, section: "equipos" as Section },
      { label: "Materiales", items: materiales, icon: <Inventory2Outlined />, color: theme.palette.materiales.main, verif: verificacion.materiales, section: "materiales" as Section },
      { label: "Reactivos", items: reactivos, icon: <ScienceOutlined />, color: theme.palette.reactivos.main, verif: verificacion.reactivos, section: "reactivos" as Section },
    ],
    [equipos, materiales, reactivos, verificacion, theme]
  );

  const recursosExistentesIds = useMemo(() => {
    const ids = new Set<number>();
    for (const item of [...equipos, ...materiales, ...reactivos]) {
      ids.add(Number(item.id));
    }
    return ids;
  }, [equipos, materiales, reactivos]);

  const equiposIdsEnEdificio = useMemo(() => {
    if (!equiposDisponiblesEdificio) return null;
    return new Set(equiposDisponiblesEdificio.map(r => r.id));
  }, [equiposDisponiblesEdificio]);

  const recursosDisponiblesPorSeccion = useMemo(() => {
    if (!recursosAgrupados) return { equipos: [] as Recurso[], materiales: [] as Recurso[], reactivos: [] as Recurso[] };
    return {
      equipos: recursosAgrupados.equipos.filter(r => {
        if (recursosExistentesIds.has(r.id)) return false;
        if (equiposIdsEnEdificio && !equiposIdsEnEdificio.has(r.id)) return false;
        return true;
      }),
      materiales: recursosAgrupados.materiales.filter(r => !recursosExistentesIds.has(r.id)),
      reactivos: recursosAgrupados.reactivos.filter(r => !recursosExistentesIds.has(r.id)),
    };
  }, [recursosAgrupados, recursosExistentesIds, equiposIdsEnEdificio]);

  return (
    <>
      {recursos.map((recurso) => (
        <Paper key={recurso.label} variant="outlined" sx={{ p: 3, mb: 3, borderRadius: 2, borderColor: 'grey.300' }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
            {recurso.icon}
            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: recurso.color }}>
              {recurso.label}
            </Typography>
          </Box>

          {recurso.items.length === 0 ? (
            <Typography color="text.secondary" sx={{ mb: 2 }}>No hay ítems registrados.</Typography>
          ) : (
            <Stack spacing={2} sx={{ mb: 2 }}>
              {recurso.items.map((item) => {
                const verifItem = recurso.verif.find((v) => v && String(v.id) === item.id);
                const suficiente = verifItem?.suficiente ?? true;
                const stockDisponible = verifItem
                  ? ("disponible" in verifItem
                      ? (verifItem as VerificacionEquipo).disponible
                      : (verifItem as VerificacionMaterial | VerificacionReactivo).stockActual)
                  : undefined;
                const section = recurso.section;
                const esReactivo = section === "reactivos";
                const tieneDraft = draftValues[item.id] !== undefined;
                const valorDraft = tieneDraft ? draftValues[item.id] : null;
                const cantidadInvalida = stockDisponible !== undefined && (
                  (tieneDraft && valorDraft !== "" && (Number(valorDraft) <= 0 || Number(valorDraft) > stockDisponible)) ||
                  (!tieneDraft && (item.cantidad <= 0 || item.cantidad > stockDisponible))
                );
                const hayCambio = item.cantidad !== item.cantidadOriginal ||
                  (tieneDraft && valorDraft !== "" && Number(valorDraft) !== item.cantidadOriginal);
                const syncDraft = (id: string) => {
                  const draft = draftValues[id];
                  if (draft === undefined) return;
                  setDraftValues(prev => { const { [id]: _unused, ...rest } = prev; void _unused; return rest; });
                  if (draft === "") return;
                  const num = esReactivo ? parseFloat(draft) : parseInt(draft, 10);
                  if (esReactivo ? num >= 0.01 : num >= 1) {
                    handleCantidadChange(section, id, num);
                  }
                };

                return (
                  <Box
                    key={item.id}
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 1,
                      p: 1.5,
                      borderRadius: 1,
                      bgcolor: suficiente ? "transparent" : "error.lighter",
                      border: "1px solid",
                      borderColor: suficiente ? "grey.300" : "error.main",
                    }}
                  >
                    <Box sx={{ display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap" }}>
                      <Box sx={{ flex: "1 1 auto", minWidth: "150px" }}>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {item.nombre}
                        </Typography>
                        <Typography variant="caption" sx={{ color: "text.secondary" }}>
                          ID: {item.id}
                        </Typography>
                      </Box>

                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <Typography variant="caption" sx={{ color: "text.secondary" }}>
                          Solicitado:
                        </Typography>
                        <TextField
                          type="text"
                          inputMode={esReactivo ? "decimal" : "numeric"}
                          size="small"
                          value={draftValues[item.id] ?? formatearCantidad(item.cantidad)}
                          disabled={!editable}
                          error={cantidadInvalida}
                          onChange={(event) => {
                            if (!editable) return;
                            const val = event.target.value;
                            const regex = esReactivo ? /^\d*\.?\d{0,2}$/ : /^\d+$/;
                            if (val === "" || regex.test(val)) {
                              setDraftValues(prev => ({ ...prev, [item.id]: val }));
                            }
                          }}
                          onBlur={() => syncDraft(item.id)}
                          sx={{ width: 80, '& .MuiOutlinedInput-notchedOutline': { borderColor: 'grey.300' }, '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'grey.400' }, '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: 'primary.main' } }}
                        />
                      </Box>

                      {verifItem && (
                        <Typography variant="caption" sx={{ color: "text.secondary" }}>
                          Stock: {" "}
                          <strong style={{ color: suficiente ? theme.palette.success.main : theme.palette.error.main }}>
                            {"disponible" in verifItem
                              ? formatearCantidad((verifItem as VerificacionEquipo).disponible)
                              : formatearCantidad((verifItem as VerificacionMaterial | VerificacionReactivo).stockActual)}
                          </strong>
                        </Typography>
                      )}
                    </Box>
                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mt: 0.5 }}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={guardandoId === item.id ? <CircularProgress size={16} color="inherit" /> : <SaveOutlined fontSize="small" />}
                          disabled={!editable || guardandoId === item.id || !hayCambio}
                          onClick={() => {
                            if (!editable) return;
                            syncDraft(item.id);
                            setConfirmacionData({
                              section: recurso.section,
                              itemId: item.id,
                              nombre: item.nombre,
                            });
                            setConfirmacionTipo("guardar");
                            setConfirmacionAbierta(true);
                          }}
                          sx={{ textTransform: "none", bgcolor: 'white', borderColor: 'grey.300', fontWeight: 700 }}
                        >
                          Guardar cambio
                        </Button>
                        {hayCambio && (
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => {
                              setDraftValues(prev => {
                                const { [item.id]: _unused, ...rest } = prev;
                                void _unused;
                                return rest;
                              });
                              if (item.cantidadOriginal !== undefined) {
                                handleCantidadChange(section, item.id, item.cantidadOriginal);
                              }
                            }}
                            sx={{ textTransform: "none", bgcolor: 'white', borderColor: 'grey.300' }}
                          >
                            Restablecer
                          </Button>
                        )}
                      </Box>

                      {(() => {
                          const totalRecursos = equipos.length + materiales.length + reactivos.length;
                          const esUltimoRecurso = totalRecursos === 1;
                          return (
                          <Button
                            size="small"
                            variant="outlined"
                            color="error"
                            startIcon={<DeleteIcon />}
                            disabled={!editable || esUltimoRecurso}
                            onClick={() => {
                              if (!editable) return;
                              setConfirmacionData({
                                section: recurso.section,
                                itemId: item.id,
                                nombre: item.nombre,
                              });
                              setConfirmacionTipo("eliminar");
                              setConfirmacionAbierta(true);
                            }}
                            sx={{ textTransform: "none", bgcolor: 'white' }}
                          >
                            Eliminar
                          </Button>
                          );
                        })()}
                    </Box>
                  </Box>
                );
              })}
            </Stack>
          )}
          {editable && (
            <Button
              size="small"
              variant="outlined"
              startIcon={<AddIcon />}
              onClick={() => setSectionAgregando(recurso.section)}
              sx={{ textTransform: "none", fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300' }}
            >
              Agregar {recurso.label.toLowerCase()}
            </Button>
          )}
        </Paper>
      ))}
      {sectionAgregando && (
        <ModalAgregarRecurso
          open={!!sectionAgregando}
          onClose={() => setSectionAgregando(null)}
          onConfirm={handleAgregarRecurso}
          titulo={sectionAgregando === "equipos" ? "equipo" : sectionAgregando === "materiales" ? "material" : "reactivo"}
          recursosDisponibles={recursosDisponiblesPorSeccion[sectionAgregando]}
          stockPorRecurso={stockPorRecursoNum}
        />
      )}
      <Dialog open={confirmacionAbierta} onClose={() => setConfirmacionAbierta(false)}>
        <DialogTitle>
          {confirmacionTipo === "guardar" ? "Guardar cambio" : "Eliminar recurso"}
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            {confirmacionTipo === "guardar"
              ? `¿Está seguro de que desea guardar el cambio de cantidad para "${confirmacionData?.nombre}"?`
              : `¿Está seguro de que desea eliminar "${confirmacionData?.nombre}" del pedido?`}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmacionAbierta(false)} sx={{ textTransform: "none", fontWeight: 700 }}>
            Cancelar
          </Button>
          <Button onClick={handleConfirmarAccion} color={confirmacionTipo === "eliminar" ? "error" : "primary"} variant="contained" sx={{ textTransform: "none", fontWeight: 700 }}>
            {confirmacionTipo === "guardar" ? "Guardar" : "Eliminar"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
