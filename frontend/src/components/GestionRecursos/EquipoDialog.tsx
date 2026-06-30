import { useState, useEffect, useRef, useMemo } from "react";
import { Box, Button, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle, Divider, FormControlLabel, MenuItem, Paper, Stack, Switch, TextField, Typography, useMediaQuery, useTheme } from "@mui/material";
import type { Equipo, Recurso, Laboratorio } from "../../utils/transformaciones";

interface EquipoDialogProps {
  open: boolean;
  equipo: Equipo | null;
  recursos: Recurso[];
  laboratorios: Laboratorio[];
  onClose: () => void;
  onGuardar: (
    equipoData: Omit<Equipo, "id">,
    id?: number,
    nuevoRecurso?: Pick<Recurso, "nombre" | "unidad" | "requiere_preparacion"> & { tipo_nombre: string },
    comentario?: string,
  ) => void;
}

export function EquipoDialog({ open, equipo, recursos, laboratorios, onClose, onGuardar }: EquipoDialogProps) {
  const isEdit = !!equipo;
  const isMobile = useMediaQuery(useTheme().breakpoints.down("sm"));

  const [modoNuevo, setModoNuevo] = useState(false);
  const [comentario, setComentario] = useState("");
  const [estadoInicial, setEstadoInicial] = useState<Equipo["estado"] | null>(null);

  const emptyInst = useMemo(() => ({
    recurso_id: 0,
    estado: "disponible" as Equipo["estado"],
    laboratorio_id: 0,
    es_movible: false,
    cantidad_usos: 10,
  }), []);
  const [inst, setInst] = useState(emptyInst);

  const emptyRec = useMemo(() => ({ nombre: "", requiere_preparacion: false }), []);
  const [rec, setRec] = useState(emptyRec);

  const [touched, setTouched] = useState({ recurso_id: false, laboratorio_id: false, nombre: false });
  const wasOpen = useRef(false);
  const lastActiveRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (open && !wasOpen.current) lastActiveRef.current = document.activeElement as HTMLElement | null;
  }, [open]);

  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | null = null;
    if (open && !wasOpen.current) {
      t = setTimeout(() => {
        setTouched({ recurso_id: false, laboratorio_id: false, nombre: false });
        setModoNuevo(false);
        setRec(emptyRec);
        setComentario("");
        if (equipo) {
          setEstadoInicial(equipo.estado);
          setInst({
            recurso_id: equipo.recurso_id,
            estado: equipo.estado,
            laboratorio_id: equipo.laboratorio_id,
            es_movible: equipo.es_movible,
            cantidad_usos: equipo.cantidad_usos ?? 10,
          });
        } else {
          setEstadoInicial(null);
          setInst(emptyInst);
        }
      }, 0);
    }
    wasOpen.current = open;
    return () => { if (t) clearTimeout(t); };
  }, [open, equipo, emptyInst, emptyRec]);

  const errorsInst = {
    recurso_id: !modoNuevo && inst.recurso_id === 0,
    laboratorio_id: inst.laboratorio_id === 0,
  };
  const errorsCantidadUsos = !isEdit && inst.cantidad_usos <= 0;
  const errorsRec = {
    nombre: modoNuevo && !rec.nombre.trim(),
  };
  const hasErrors = errorsCantidadUsos || Object.values({ ...errorsInst, ...errorsRec }).some(Boolean);

  const laboratorioAsignado = laboratorios.find(l => l.id === inst.laboratorio_id);

  const handleGuardar = () => {
    setTouched({ recurso_id: true, laboratorio_id: true, nombre: true });
    if (hasErrors) return;
    if (modoNuevo) {
      if (!laboratorioAsignado) return;

      onGuardar(
        { ...inst, recurso_id: 0 },
        equipo?.id,
        {
          nombre: rec.nombre,
          unidad: "unidades",
          requiere_preparacion: rec.requiere_preparacion,
          tipo_nombre: "equipo",
        }
      );
    } else {
      onGuardar(inst, equipo?.id, undefined, comentario || undefined);
    }
    onClose();
  };

  const handleBlur = (field: keyof typeof touched) => {
    setTouched(prev => ({ ...prev, [field]: true }));
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      fullScreen={isMobile}
      slotProps={{ transition: { onExited: () => { const lastActive = lastActiveRef.current; if (lastActive && document.contains(lastActive)) lastActive.focus(); } } }}
    >
      <DialogTitle sx={{ fontWeight: 700, pb: 1 }}>{isEdit ? "Editar Equipo" : "Nuevo Equipo"}</DialogTitle>
      <DialogContent sx={{ '& .MuiOutlinedInput-root fieldset': { borderColor: 'grey.300' }, '& .MuiOutlinedInput-root:hover fieldset': { borderColor: 'grey.400' }, '& .MuiOutlinedInput-root.Mui-focused fieldset': { borderColor: 'primary.main' }, '& .MuiOutlinedInput-input': { color: 'grey.700' }, '& .MuiInputLabel-root': { color: 'grey.400' }, '& .MuiInputLabel-root.Mui-focused': { color: 'primary.main' } }}>
        <Stack spacing={2.5} sx={{ mt: 1 }}>
          {!isEdit && (
            <Box sx={{ display: "flex", borderRadius: 1, border: "1px solid", borderColor: "divider", overflow: "hidden" }}>
              <Button
                fullWidth disableElevation
                variant={!modoNuevo ? "contained" : "text"}
                sx={{ borderRadius: 0, py: 1 }}
                onClick={() => setModoNuevo(false)}
              >
                Tipo existente
              </Button>
              <Divider orientation="vertical" flexItem />
              <Button
                fullWidth disableElevation
                variant={modoNuevo ? "contained" : "text"}
                sx={{ borderRadius: 0, py: 1 }}
                onClick={() => setModoNuevo(true)}
              >
                + Nuevo tipo
              </Button>
            </Box>
          )}

            {!isEdit && !modoNuevo && (
            <TextField
              select
              label="Tipo de equipo (catálogo)"
              fullWidth
              value={inst.recurso_id || ""}
              onChange={e => setInst(f => ({ ...f, recurso_id: Number(e.target.value) }))}
              onBlur={() => handleBlur('recurso_id')}
              error={touched.recurso_id && errorsInst.recurso_id}
              helperText={touched.recurso_id && errorsInst.recurso_id ? "Seleccioná un tipo de equipo" : ""}
            >
              {recursos.map(r => (
                <MenuItem key={r.id} value={r.id}>{r.nombre}</MenuItem>
              ))}
            </TextField>
          )}

          {!isEdit && modoNuevo && (
            <Paper variant="outlined" sx={{ p: 2, borderRadius: 1.5 }}>
              <Typography variant="caption" color="text.secondary" sx={{ mb: 1.5, display: "block", fontWeight: 600 }}>
                Datos del nuevo tipo de equipo
              </Typography>
              <Stack spacing={2}>
                <TextField
                  label="Nombre del equipo"
                  fullWidth size="small"
                  value={rec.nombre}
                  onChange={e => setRec(r => ({ ...r, nombre: e.target.value }))}
                  onBlur={() => handleBlur('nombre')}
                  error={touched.nombre && errorsRec.nombre}
                  helperText={touched.nombre && errorsRec.nombre ? "Requerido" : ""}
                />
              </Stack>
            </Paper>
          )}

          {isEdit && (
            <TextField
              select
              label="Tipo de equipo"
              fullWidth
              disabled
              value={inst.recurso_id}
            >
              {recursos.map(r => (
                <MenuItem key={r.id} value={r.id}>{r.nombre}</MenuItem>
              ))}
            </TextField>
          )}

          {isEdit && estadoInicial === "fuera_servicio" && (
            <FormControlLabel
              control={
                <Checkbox
                  checked={inst.estado === "disponible"}
                  onChange={e => setInst(f => ({ ...f, estado: e.target.checked ? "disponible" as Equipo["estado"] : "fuera_servicio" as Equipo["estado"] }))}
                />
              }
              label="Disponible"
            />
          )}
          {isEdit && estadoInicial && inst.estado !== estadoInicial && (
            <TextField
              label="Comentario sobre el cambio de estado"
              fullWidth
              multiline
              minRows={2}
              maxRows={4}
              value={comentario}
              onChange={e => setComentario(e.target.value)}
            />
          )}
          <TextField
            select label="Laboratorio asignado" fullWidth
            value={inst.laboratorio_id || ""}
            onChange={e => setInst(f => ({ ...f, laboratorio_id: Number(e.target.value) }))}
            onBlur={() => handleBlur('laboratorio_id')}
            error={touched.laboratorio_id && errorsInst.laboratorio_id}
            helperText={touched.laboratorio_id && errorsInst.laboratorio_id ? "Requerido" : ""}
          >
            <MenuItem value={0}>Seleccionar laboratorio...</MenuItem>
            {laboratorios.map(l => (
              <MenuItem key={l.id} value={l.id}>{l.nombre}</MenuItem>
            ))}
          </TextField>
          {!isEdit && (
            <TextField
              label="Cantidad total de usos"
              type="number"
              fullWidth
              value={inst.cantidad_usos}
              onChange={e => {
                const val = e.target.value;
                if (val === "") return;
                const num = Number(val);
                if (!isNaN(num)) setInst(f => ({ ...f, cantidad_usos: num }));
              }}
              error={errorsCantidadUsos}
              helperText={errorsCantidadUsos ? "Debe ser mayor a 0" : ""}
              slotProps={{ htmlInput: { min: 1 } }}
            />
          )}
          <FormControlLabel
            control={
              <Switch
                checked={inst.es_movible}
                onChange={e => setInst(f => ({ ...f, es_movible: e.target.checked }))}
                color="primary"
              />
            }
            label="Es movible"
          />
        </Stack>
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