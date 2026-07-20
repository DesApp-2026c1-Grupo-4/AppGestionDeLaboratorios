import { useState, useEffect, useRef, useMemo } from "react";
import {
  Autocomplete,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Stack,
  Switch,
  Tab,
  Tabs,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { DeleteOutlined } from "@mui/icons-material";
import type { Recurso, RecursoSinId } from "../../utils/transformaciones";
import { apiReactivosSustancias } from "../../services/api";
import { useSnackbar } from "../../hooks/useSnackbar";

interface SustanciaData {
  sustanciaId: number;
  cantidad: number;
  id?: number;
}

interface SustanciaVinculada {
  sustanciaId: number;
  nombre: string;
  cantidad: number;
  id?: number;
}

interface RecursoDialogProps {
  open: boolean;
  tipoId: "material" | "reactivo" | "sustancia_basica";
  recurso: Recurso | null;
  onClose: () => void;
  onGuardar: (data: RecursoSinId, id?: number, sustancias?: SustanciaData[]) => Promise<number | undefined>;
  sustanciasBasicas?: Array<{ id: number; nombre: string }>;
  hasStock?: boolean;
}

export function RecursoDialog({ open, tipoId, recurso, onClose, onGuardar, sustanciasBasicas = [], hasStock = false }: RecursoDialogProps) {
  const isEdit = !!recurso;
  const tipoLabel = tipoId === "material" ? "Material" : tipoId === "sustancia_basica" ? "Sustancia básica" : "Reactivo";
  const isMobile = useMediaQuery(useTheme().breakpoints.down("sm"));
  const { mostrarSnackbar } = useSnackbar();
  const showTabs = isEdit && tipoId === "reactivo" && recurso!.requiere_preparacion;
  const [tab, setTab] = useState(0);

  const emptyForm = useMemo(() => ({ nombre: "", requiere_preparacion: false, es_reutilizable: false, unidad: "" }), []);
  const [form, setForm] = useState(isEdit ? { nombre: recurso!.nombre, requiere_preparacion: recurso!.requiere_preparacion, es_reutilizable: recurso!.es_reutilizable, unidad: recurso!.unidad } : emptyForm);
  const [touched, setTouched] = useState({ nombre: false, unidad: false });
  const wasOpen = useRef(false);
  const lastActiveRef = useRef<HTMLElement | null>(null);
  const [sustanciasVinculadas, setSustanciasVinculadas] = useState<SustanciaVinculada[]>([]);
  const [selectedSustancia, setSelectedSustancia] = useState<{ id: number; nombre: string } | null>(null);
  const [cantidadSustancia, setCantidadSustancia] = useState("");
  const [sustanciaDrafts, setSustanciaDrafts] = useState<Record<number, string>>({});

  useEffect(() => {
    if (open && !wasOpen.current) {
      lastActiveRef.current = document.activeElement as HTMLElement | null;
      lastActiveRef.current?.blur();
    }
  }, [open]);

  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | null = null;
    if (open && !wasOpen.current) {
      t = setTimeout(() => {
        if (recurso) {
          setForm({
            nombre: recurso.nombre,
            requiere_preparacion: recurso.requiere_preparacion,
            es_reutilizable: recurso.es_reutilizable,
            unidad: recurso.unidad,
          });
        } else {
          setForm(emptyForm);
        }
        setTouched({ nombre: false, unidad: false });
        setSustanciasVinculadas([]);
        setSelectedSustancia(null);
        setCantidadSustancia("");
        setSustanciaDrafts({});
        setTab(0);
      }, 0);
    }
    wasOpen.current = open;
    return () => { if (t) clearTimeout(t); };
  }, [open, recurso, emptyForm]);

  useEffect(() => {
    if (open && isEdit && recurso && recurso.requiere_preparacion && tipoId === "reactivo") {
      apiReactivosSustancias.getByReactivo(recurso.id).then(links => {
        setSustanciasVinculadas(links.map(l => ({
          sustanciaId: l.sustanciaId,
          nombre: l.sustancia?.nombre ?? "",
          cantidad: Number(l.cantidad),
          id: l.id,
        })));
      }).catch(() => {});
    }
  }, [open, isEdit, recurso, tipoId]);

  const errors = {
    nombre: !form.nombre.trim(),
    unidad: !form.unidad.trim(),
  };
  const hasErrors = Object.values(errors).some(Boolean);
  const sustanciasDisponibles = sustanciasBasicas.filter(
    s => !sustanciasVinculadas.some(v => v.sustanciaId === s.id)
  );

  const handleAgregarSustancia = () => {
    if (!selectedSustancia || !cantidadSustancia || Number(cantidadSustancia) <= 0) return;
    setSustanciasVinculadas(prev => [...prev, {
      sustanciaId: selectedSustancia.id,
      nombre: selectedSustancia.nombre,
      cantidad: Number(cantidadSustancia),
    }]);
    setSelectedSustancia(null);
    setCantidadSustancia("");
  };

  const handleEliminarSustancia = (index: number) => {
    setSustanciasVinculadas(prev => prev.filter((_, i) => i !== index));
  };

  const handleCambiarCantidadSustancia = (index: number, cantidad: number) => {
    if (cantidad <= 0) return;
    setSustanciasVinculadas(prev => prev.map((s, i) => i === index ? { ...s, cantidad } : s));
  };

  const handleGuardar = async () => {
    setTouched({ nombre: true, unidad: true });
    if (tipoId === "reactivo" && form.requiere_preparacion && sustanciasVinculadas.length === 0) {
      mostrarSnackbar("Debe agregar al menos una sustancia básica para un reactivo con preparación.", "error");
      return;
    }
    if (hasErrors) return;
    try {
      const sustanciasAGuardar = form.requiere_preparacion
        ? sustanciasVinculadas.map(s => ({ sustanciaId: s.sustanciaId, cantidad: s.cantidad, id: s.id }))
        : undefined;
      await onGuardar({ ...form, tipo_nombre: tipoId }, recurso?.id, sustanciasAGuardar);
      onClose();
      mostrarSnackbar(isEdit ? "Recurso actualizado correctamente" : "Recurso creado correctamente", "success");
    } catch (error) {
      const mensaje = (error as { response?: { data?: { message?: string } } })?.response?.data?.message;
      mostrarSnackbar(mensaje || "Error al guardar. Intentá de nuevo.", "error");
    }
  };

  const handleBlur = (field: keyof typeof touched) => {
    setTouched(prev => ({ ...prev, [field]: true }));
  };

  const renderCamposBasicos = () => (
    <Stack spacing={2.5} sx={{ mt: 2.5 }}>
      <TextField
        label="Nombre"
        fullWidth
        value={form.nombre}
        onChange={e => setForm(f => ({ ...f, nombre: e.target.value }))}
        onBlur={() => handleBlur('nombre')}
        error={touched.nombre && errors.nombre}
        helperText={touched.nombre && errors.nombre ? "Requerido" : ""}
      />
      <TextField
        label="Unidad de medida"
        fullWidth
        placeholder="ej: litro, gramo, unidad, caja…"
        value={form.unidad}
        onChange={e => setForm(f => ({ ...f, unidad: e.target.value }))}
        onBlur={() => handleBlur('unidad')}
        error={touched.unidad && errors.unidad}
        helperText={touched.unidad && errors.unidad ? "Requerido" : ""}
      />
      {tipoId === "reactivo" && (
        <FormControlLabel
          control={
            <Switch
              checked={form.requiere_preparacion}
              onChange={e => {
                setForm(f => ({ ...f, requiere_preparacion: e.target.checked }));
                if (!e.target.checked) setSustanciasVinculadas([]);
              }}
              color="warning"
              disabled={hasStock}
            />
          }
          label={hasStock ? "Requiere preparación previa (no editable, tiene stock asociado)" : "Requiere preparación previa"}
        />
      )}
      {tipoId !== "sustancia_basica" && tipoId !== "reactivo" && (
        <FormControlLabel
          control={
            <Switch
              checked={form.es_reutilizable}
              onChange={e => setForm(f => ({ ...f, es_reutilizable: e.target.checked }))}
              color="primary"
            />
          }
          label="Es reutilizable"
        />
      )}
    </Stack>
  );

  const renderSustancias = () => (
    <Stack spacing={2.5} sx={{ mt: 1 }}>
      <Typography variant="subtitle2">
        Sustancias básicas requeridas
      </Typography>
      <Typography variant="caption" color="text.secondary">
        Seleccioná las sustancias básicas que componen este reactivo y la cantidad necesaria por unidad.
      </Typography>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ alignItems: { xs: "stretch", sm: "flex-end" } }}>
        <Autocomplete
          options={sustanciasDisponibles}
          getOptionLabel={opt => opt.nombre}
          value={selectedSustancia}
          onChange={(_, v) => setSelectedSustancia(v)}
          renderInput={params => (
            <TextField {...params} size="small" label="Sustancia básica" />
          )}
          size="small"
          sx={{ flex: 1, minWidth: { sm: 200 } }}
        />
        <TextField
          type="number"
          size="small"
          label="Cantidad"
          value={cantidadSustancia}
          onChange={e => setCantidadSustancia(e.target.value)}
          slotProps={{ htmlInput: { min: 0.01, step: 0.01 } }}
          sx={{ width: { xs: "100%", sm: 110 } }}
        />
        <Button
          variant="outlined"
          size="small"
          onClick={handleAgregarSustancia}
          disabled={!selectedSustancia || !cantidadSustancia || Number(cantidadSustancia) <= 0}
          sx={{ width: { xs: "100%", sm: "auto" }, height: 40 }}
        >
          Agregar
        </Button>
      </Stack>

      {sustanciasVinculadas.length === 0 ? (
        <Typography variant="body2" color="warning.main" sx={{ fontStyle: "italic" }}>
          * Al menos una sustancia básica es requerida.
        </Typography>
      ) : (
        <List dense disablePadding>
          {sustanciasVinculadas.map((s, i) => (
            <ListItem key={i} sx={{ px: 0, flexWrap: { xs: "wrap", sm: "nowrap" }, gap: { xs: 0.5, sm: 0 } }}>
              <ListItemText
                primary={s.nombre}
                slotProps={{ primary: { variant: "body2" } }}
                sx={{ mr: 1, minWidth: { xs: "100%", sm: 0 }, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", mb: { xs: 0.5, sm: 0 } }}
              />
              <TextField
                type="number"
                size="small"
                value={sustanciaDrafts[i] ?? String(s.cantidad)}
                onChange={e => {
                  const val = e.target.value;
                  if (val === "" || /^\d+(\.\d*)?$/.test(val)) {
                    setSustanciaDrafts(prev => ({ ...prev, [i]: val }));
                  }
                }}
                onBlur={() => {
                  const draft = sustanciaDrafts[i];
                  if (draft === undefined) return;
                  setSustanciaDrafts(prev => { const { [i]: _unused, ...rest } = prev; void _unused; return rest; });
                  if (draft === "") return;
                  const num = Number(draft);
                  if (num > 0) handleCambiarCantidadSustancia(i, num);
                }}
                slotProps={{ htmlInput: { min: 0.01, step: 0.01, style: { width: 90 } } }}
                sx={{ width: { xs: "100%", sm: 120 }, mr: 1, flexShrink: 0 }}
              />
              <IconButton edge="end" size="small" onClick={() => handleEliminarSustancia(i)} sx={{ flexShrink: 0, alignSelf: { xs: "flex-end", sm: "center" } }}>
                <DeleteOutlined fontSize="small" color="error" />
              </IconButton>
            </ListItem>
          ))}
        </List>
      )}
    </Stack>
  );

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      fullScreen={isMobile}
      slotProps={{ transition: { onExited: () => { const lastActive = lastActiveRef.current; if (lastActive && document.contains(lastActive)) lastActive.focus(); } } }}
    >
      <DialogTitle sx={{ fontWeight: 700, pb: 1 }}>
        {isEdit ? `Editar ${tipoLabel}` : `Nuevo ${tipoLabel}`}
      </DialogTitle>
      {showTabs && (
        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ px: 3 }}>
          <Tab label="Editar" />
          <Tab label="Sustancias básicas" />
        </Tabs>
      )}
      <DialogContent sx={{ '& .MuiOutlinedInput-root fieldset': { borderColor: 'grey.300' }, '& .MuiOutlinedInput-root:hover fieldset': { borderColor: 'grey.400' }, '& .MuiOutlinedInput-root.Mui-focused fieldset': { borderColor: 'primary.main' }, '& .MuiOutlinedInput-input': { color: 'grey.700' }, '& .MuiInputLabel-root': { color: 'grey.400' }, '& .MuiInputLabel-root.Mui-focused': { color: 'primary.main' } }}>
        {showTabs ? (
          tab === 0 ? renderCamposBasicos() : renderSustancias()
        ) : (
          <>
            {renderCamposBasicos()}
            {tipoId === "reactivo" && form.requiere_preparacion && renderSustancias()}
          </>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button
          onClick={onClose}
          variant="outlined"
          sx={{ fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'error.main', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' } }}
        >
          Cancelar
        </Button>
        <Button
          onClick={handleGuardar}
          variant="outlined"
          sx={{ fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'primary.main', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' } }}
        >
          {isEdit ? "Guardar cambios" : "Crear"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}