import { useState, useEffect, useRef, useMemo } from "react";
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Divider, FormControlLabel, MenuItem, Paper, Stack, Switch, TextField, Typography, useMediaQuery, useTheme } from "@mui/material";
import type { Equipo, Recurso, Laboratorio, Edificio } from "../../utils/transformaciones";

interface EquipoDialogProps {
  open: boolean;
  equipo: Equipo | null;
  recursos: Recurso[];
  laboratorios: Laboratorio[];
  edificios: Edificio[];
  onClose: () => void;
  onGuardar: (
    equipoData: Omit<Equipo, "id">,
    id?: number,
    nuevoRecurso?: Pick<Recurso, "nombre" | "unidad" | "edificio_id" | "requiere_preparacion"> & { tipo_nombre: string }
  ) => void;
}

export function EquipoDialog({ open, equipo, recursos, laboratorios, edificios, onClose, onGuardar }: EquipoDialogProps) {
  const isEdit = !!equipo;
  const isMobile = useMediaQuery(useTheme().breakpoints.down("sm"));

  const [modoNuevo, setModoNuevo] = useState(false);

  const emptyInst = useMemo(() => ({
    recurso_id: recursos[0]?.id ?? 0,
    estado: "disponible" as Equipo["estado"],
    laboratorio_id: 0,
    es_movible: false,
  }), [recursos]);
  const [inst, setInst] = useState(emptyInst);

  const emptyRec = useMemo(() => ({ nombre: "", unidad: "unidad", edificio_id: 0, requiere_preparacion: false }), []);
  const [rec, setRec] = useState(emptyRec);

  const [touched, setTouched] = useState({ recurso_id: false, laboratorio_id: false, nombre: false, unidad: false });
  const wasOpen = useRef(false);
  const lastActiveRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (open && !wasOpen.current) lastActiveRef.current = document.activeElement as HTMLElement | null;
  }, [open]);

  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | null = null;
    if (open && !wasOpen.current) {
      t = setTimeout(() => {
        setTouched({ recurso_id: false, laboratorio_id: false, nombre: false, unidad: false });
        setModoNuevo(false);
        setRec(emptyRec);
        if (equipo) {
          setInst({
            recurso_id: equipo.recurso_id,
            estado: equipo.estado,
            laboratorio_id: equipo.laboratorio_id,
            es_movible: equipo.es_movible,
          });
        } else {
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
  const errorsRec = {
    nombre: modoNuevo && !rec.nombre.trim(),
    unidad: modoNuevo && !rec.unidad.trim(),
  };
  const hasErrors = Object.values({ ...errorsInst, ...errorsRec }).some(Boolean);

  const handleGuardar = () => {
    setTouched({ recurso_id: true, laboratorio_id: true, nombre: true, unidad: true });
    if (hasErrors) return;
    if (modoNuevo) {
      onGuardar({ ...inst, recurso_id: 0 }, equipo?.id, { ...rec, tipo_nombre: "equipo" });
    } else {
      onGuardar(inst, equipo?.id);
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
      <DialogTitle>{isEdit ? "Editar Equipo" : "Nuevo Equipo"}</DialogTitle>
      <DialogContent>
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
              value={inst.recurso_id}
              onChange={e => setInst(f => ({ ...f, recurso_id: Number(e.target.value) }))}
              onBlur={() => handleBlur('recurso_id')}
              error={touched.recurso_id && errorsInst.recurso_id}
              helperText={touched.recurso_id && errorsInst.recurso_id ? "Requerido" : ""}
            >
              <MenuItem value={0}>Seleccionar tipo...</MenuItem>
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
                <TextField
                  label="Unidad de medida"
                  fullWidth size="small"
                  placeholder="ej: unidad, set, kit…"
                  value={rec.unidad}
                  onChange={e => setRec(r => ({ ...r, unidad: e.target.value }))}
                  onBlur={() => handleBlur('unidad')}
                  error={touched.unidad && errorsRec.unidad}
                  helperText={touched.unidad && errorsRec.unidad ? "Requerido" : ""}
                />
                <TextField
                  select label="Edificio" fullWidth size="small"
                  value={rec.edificio_id || ""}
                  onChange={e => setRec(r => ({ ...r, edificio_id: Number(e.target.value) }))}
                >
                  <MenuItem value={0}>Seleccionar edificio...</MenuItem>
                  {edificios.map(e => (
                    <MenuItem key={e.id} value={e.id}>{e.nombre}</MenuItem>
                  ))}
                </TextField>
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

          <TextField
            select label="Estado" fullWidth
            value={inst.estado}
            onChange={e => setInst(f => ({ ...f, estado: e.target.value as Equipo["estado"] }))}
          >
            <MenuItem value="disponible">Disponible</MenuItem>
            <MenuItem value="mantenimiento">Mantenimiento</MenuItem>
            <MenuItem value="fuera_servicio">Fuera de servicio</MenuItem>
          </TextField>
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
      <DialogActions>
        <Button onClick={onClose} variant="outlined">Cancelar</Button>
        <Button onClick={handleGuardar} variant="contained">
          {isEdit ? "Guardar cambios" : "Crear"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}