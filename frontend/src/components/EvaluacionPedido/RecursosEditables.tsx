import { useMemo, useState, useEffect } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Paper,
  Stack,
  TextField,
  Typography,
  useTheme,
} from "@mui/material";
import { DeleteOutlined as DeleteIcon, SaveOutlined } from "@mui/icons-material";
import { PrecisionManufacturingOutlined, Inventory2Outlined, ScienceOutlined } from "@mui/icons-material";
import type { RecursoItem, VerificacionEquipo, VerificacionMaterial, VerificacionReactivo } from "../../types";
import { formatearCantidad, sugerirRedondeoMultiplos } from "../../utils/formatearCantidad";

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
  editable?: boolean;
  mensaje?: string;
  onGuardarCantidad: (section: "equipos" | "materiales" | "reactivos", itemId: string, cantidad: number) => Promise<{ éxito: boolean; mensaje: string }>;
  onEliminarRecurso: (section: "equipos" | "materiales" | "reactivos", itemId: string) => Promise<{ éxito: boolean; mensaje: string }>;
  onRecursosChange: (equipos: RecursoItem[], materiales: RecursoItem[], reactivos: RecursoItem[]) => void;
  onActualizarCantidadOriginal: (section: "equipos" | "materiales" | "reactivos", itemId: string, cantidad: number) => void;
  onHayCambiosSinGuardar: (hayCambios: boolean) => void;
}

export function RecursosEditables({
  equiposIniciales,
  materialesIniciales,
  reactivosIniciales,
  verificacion,
  editable = true,
  onGuardarCantidad,
  onEliminarRecurso,
  onRecursosChange,
  onActualizarCantidadOriginal,
  onHayCambiosSinGuardar,
}: RecursosEditablesProps) {
  const theme = useTheme();

  const [equipos, setEquipos] = useState(equiposIniciales);
  const [materiales, setMateriales] = useState(materialesIniciales);
  const [reactivos, setReactivos] = useState(reactivosIniciales);
  const [guardandoId, setGuardandoId] = useState<string | null>(null);
  const [sinGuardar, setSinGuardar] = useState<Set<string>>(new Set());
  const [mensajePorItem, setMensajePorItem] = useState<Record<string, { tipo: "success" | "error"; mensaje: string }>>({});
  const [draftValues, setDraftValues] = useState<Record<string, string>>({});

  useEffect(() => {
    setEquipos(equiposIniciales);
    setMateriales(materialesIniciales);
    setReactivos(reactivosIniciales);
    setDraftValues({});
  }, [equiposIniciales, materialesIniciales, reactivosIniciales]);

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
    section: "equipos" | "materiales" | "reactivos",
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

  const handleRemoveItem = async (section: "equipos" | "materiales" | "reactivos", itemId: string) => {
    const esUltimoRecursoOblicatorio = 
      (section === "equipos" && equipos.length === 1) || 
      (section === "materiales" && materiales.length === 1) ||
      (section === "reactivos" && reactivos.length === 1);

    if (esUltimoRecursoOblicatorio) {
      return { 
        éxito: false, 
        mensaje: `No se puede eliminar el último ${section === "equipos" ? "equipo" : section === "materiales" ? "material" : "reactivo"}. El pedido debe tener al menos uno.` 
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

  const removeItemFromSection = (section: "equipos" | "materiales" | "reactivos", itemId: string) => {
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

  const recursos = useMemo(
    () => [
      { label: "Equipos", items: equipos, icon: <PrecisionManufacturingOutlined />, color: theme.palette.equipos.main, verif: verificacion.equipos },
      { label: "Materiales", items: materiales, icon: <Inventory2Outlined />, color: theme.palette.materiales.main, verif: verificacion.materiales },
      { label: "Reactivos", items: reactivos, icon: <ScienceOutlined />, color: theme.palette.reactivos.main, verif: verificacion.reactivos },
    ],
    [equipos, materiales, reactivos, verificacion, theme]
  );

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
            <Typography color="text.secondary">No hay ítems registrados.</Typography>
          ) : (
            <Stack spacing={2}>
              {recurso.items.map((item) => {
                const verifItem = recurso.verif.find((v) => v && String(v.id) === item.id);
                const suficiente = verifItem?.suficiente ?? true;
                const stockDisponible = verifItem
                  ? ("disponible" in verifItem
                      ? (verifItem as VerificacionEquipo).disponible
                      : (verifItem as VerificacionMaterial | VerificacionReactivo).stockActual)
                  : undefined;
                const section = recurso.label.toLowerCase() as "equipos" | "materiales" | "reactivos";
                const esReactivo = section === "reactivos";
                const tieneDraft = draftValues[item.id] !== undefined;
                const valorDraft = tieneDraft ? draftValues[item.id] : null;
                const esMultiploValido = !esReactivo || !tieneDraft || valorDraft === "" || Number(valorDraft) % 0.25 === 0;
                const cantidadInvalida = stockDisponible !== undefined && (
                  (tieneDraft && valorDraft !== "" && (Number(valorDraft) <= 0 || Number(valorDraft) > stockDisponible || (esReactivo && Number(valorDraft) % 0.25 !== 0))) ||
                  (!tieneDraft && (item.cantidad <= 0 || item.cantidad > stockDisponible))
                );
                const textoMultiplo = esReactivo && tieneDraft && valorDraft !== "" && Number(valorDraft) >= 0.25 && !esMultiploValido
                  ? `La cantidad debe ser múltiplo de 0.25. ${sugerirRedondeoMultiplos(Number(valorDraft))}`
                  : null;
                const syncDraft = (id: string) => {
                  const draft = draftValues[id];
                  if (draft === undefined) return;
                  setDraftValues(prev => { const { [id]: _unused, ...rest } = prev; void _unused; return rest; });
                  if (draft === "") return;
                  const num = esReactivo ? parseFloat(draft) : parseInt(draft, 10);
                  if (esReactivo ? num >= 0.25 : num >= 1) {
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
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={guardandoId === item.id ? <CircularProgress size={16} color="inherit" /> : <SaveOutlined fontSize="small" />}
                        disabled={!editable || guardandoId === item.id || item.cantidad === item.cantidadOriginal}
                        onClick={async () => {
                          if (!editable) return;
                          syncDraft(item.id);
                          if (stockDisponible !== undefined && item.cantidad > stockDisponible) {
                            setMensajePorItem(prev => ({
                              ...prev,
                              [item.id]: {
                                tipo: "error",
                                mensaje: `Cantidad solicitada (${formatearCantidad(item.cantidad)}) excede el stock disponible (${stockDisponible})`,
                              }
                            }));
                            return;
                          }
                          setGuardandoId(item.id);
                          try {
                            const resultado = await onGuardarCantidad(
                              recurso.label.toLowerCase() as "equipos" | "materiales" | "reactivos",
                              item.id,
                              item.cantidad
                            );
                            setMensajePorItem(prev => ({
                              ...prev,
                              [item.id]: {
                                tipo: resultado.éxito ? "success" : "error",
                                mensaje: resultado.mensaje
                              }
                            }));
                            if (resultado.éxito) {
                              onActualizarCantidadOriginal(
                                recurso.label.toLowerCase() as "equipos" | "materiales" | "reactivos",
                                item.id,
                                item.cantidad
                              );
                              const newSinGuardar = new Set(sinGuardar);
                              newSinGuardar.delete(item.id);
                              setSinGuardar(newSinGuardar);
                              onHayCambiosSinGuardar(newSinGuardar.size > 0);
                            }
                            setTimeout(() => {
                              setGuardandoId(null);
                              setMensajePorItem(prev => {
                                const updated = { ...prev };
                                delete updated[item.id];
                                return updated;
                              });
                            }, 4000);
                          } catch (err) {
                            setMensajePorItem(prev => ({
                              ...prev,
                              [item.id]: {
                                tipo: "error",
                                mensaje: err instanceof Error ? err.message : "Error al guardar"
                              }
                            }));
                            setGuardandoId(null);
                            setTimeout(() => {
                              setMensajePorItem(prev => {
                                const updated = { ...prev };
                                delete updated[item.id];
                                return updated;
                              });
                            }, 5000);
                          }
                        }}
                        sx={{ textTransform: "none", bgcolor: 'white', borderColor: 'grey.300', fontWeight: 700 }}
                      >
                        Guardar cambio
                      </Button>

                      {(() => {
                          const esUltimoRecursoOblicatorio = 
                            (recurso.label === "Equipos" && equipos.length === 1) || 
                            (recurso.label === "Materiales" && materiales.length === 1) ||
                            (recurso.label === "Reactivos" && reactivos.length === 1);
                          return (
                          <Button
                            size="small"
                            variant="outlined"
                            color="error"
                            startIcon={<DeleteIcon />}
                            disabled={!editable || esUltimoRecursoOblicatorio}
                            onClick={async () => {
                              if (!editable) return;
                              try {
                                const section = recurso.label.toLowerCase() as "equipos" | "materiales" | "reactivos";
                                const resultado = await handleRemoveItem(
                                  section,
                                  item.id
                                );
                                setMensajePorItem(prev => ({
                                  ...prev,
                                  [item.id]: {
                                    tipo: resultado.éxito ? "success" : "error",
                                    mensaje: resultado.mensaje
                                  }
                                }));

                                setTimeout(() => {
                                  setMensajePorItem(prev => {
                                    const updated = { ...prev };
                                    delete updated[item.id];
                                    return updated;
                                  });

                                  if (resultado.éxito) {
                                    removeItemFromSection(section, item.id);
                                  }
                                }, 4000);
                              } catch (err) {
                                setMensajePorItem(prev => ({
                                  ...prev,
                                  [item.id]: {
                                    tipo: "error",
                                    mensaje: err instanceof Error ? err.message : "Error al eliminar"
                                  }
                                }));
                                setTimeout(() => {
                                  setMensajePorItem(prev => {
                                    const updated = { ...prev };
                                    delete updated[item.id];
                                    return updated;
                                  });
                                }, 5000);
                              }
                            }}
                            sx={{ textTransform: "none", bgcolor: 'white' }}
                          >
                            Eliminar
                          </Button>
                          );
                        })()}
                    </Box>
                    {textoMultiplo && (
                      <Alert severity="error" sx={{ mt: 1 }}>
                        <Typography variant="body2">{textoMultiplo}</Typography>
                      </Alert>
                    )}
                    {mensajePorItem[item.id] && (
                      <Alert severity={mensajePorItem[item.id].tipo} sx={{ mt: 1 }}>
                        <Typography variant="body2">{mensajePorItem[item.id].mensaje}</Typography>
                      </Alert>
                    )}
                  </Box>
                );
              })}
            </Stack>
          )}
        </Paper>
      ))}
    </>
  );
}