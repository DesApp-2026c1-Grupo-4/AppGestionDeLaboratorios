import { useState, useEffect, useRef, useMemo } from "react";
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Divider, FormControlLabel, MenuItem, Stack, Switch, TextField, Typography, useMediaQuery, useTheme } from "@mui/material";
import { WarningAmberOutlined } from "@mui/icons-material";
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
  onReportarFueraServicio?: (id: number, comentario?: string | null) => void;
}

export function EquipoDialog({ open, equipo, recursos, laboratorios, onClose, onGuardar, onReportarFueraServicio }: EquipoDialogProps) {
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

  const [reportConfirmOpen, setReportConfirmOpen] = useState(false);
  const [reportComentario, setReportComentario] = useState("");

  const [touched, setTouched] = useState({ recurso_id: false, laboratorio_id: false, nombre: false });
  const wasOpen = useRef(false);
  const lastActiveRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (open && !wasOpen.current) {
      const active = document.activeElement as HTMLElement | null;
      if (active) active.blur();
      lastActiveRef.current = active;
    }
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

  const handleGuardar = async () => {
    setTouched({ recurso_id: true, laboratorio_id: true, nombre: true });
    if (hasErrors) return;
    try {
      if (modoNuevo) {
        if (!laboratorioAsignado) return;
        await onGuardar(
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
        await onGuardar(inst, equipo?.id, undefined, comentario || undefined);
      }
      onClose();
    } catch {
      // error handled by parent, keep dialog open
    }
  };

  const handleBlur = (field: keyof typeof touched) => {
    setTouched(prev => ({ ...prev, [field]: true }));
  };

  const handleReportar = async () => {
    if (!equipo || !onReportarFueraServicio) return;
    await onReportarFueraServicio(equipo.id, reportComentario || null);
    setReportConfirmOpen(false);
    onClose();
  };

  return (
    <>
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
            <Box sx={{ display: "flex", borderRadius: 1, border: "1px solid", borderColor: "divider", overflow: "hidden", flexShrink: 0 }}>
              <Button
                fullWidth disableElevation
                variant={!modoNuevo ? "contained" : "text"}
                sx={{ borderRadius: 0, py: 1, whiteSpace: "nowrap", minWidth: 0 }}
                onClick={() => setModoNuevo(false)}
              >
                Tipo existente
              </Button>
              <Divider orientation="vertical" flexItem />
              <Button
                fullWidth disableElevation
                variant={modoNuevo ? "contained" : "text"}
                sx={{ borderRadius: 0, py: 1, whiteSpace: "nowrap", minWidth: 0 }}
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
            <TextField
              label="Nombre del nuevo tipo de equipo"
              fullWidth size="small"
              value={rec.nombre}
              onChange={e => setRec(r => ({ ...r, nombre: e.target.value }))}
              onBlur={() => handleBlur('nombre')}
              error={touched.nombre && errorsRec.nombre}
              helperText={touched.nombre && errorsRec.nombre ? "Requerido" : ""}
            />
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
      <DialogActions sx={{ px: 3, pb: 2, flexDirection: { xs: "column", sm: "row" }, gap: 1, '& > :not(:first-of-type)': { ml: { sm: 1, xs: 0 } } }}>
        {isEdit && onReportarFueraServicio && (
          <Button
            onClick={() => { setReportComentario(""); setReportConfirmOpen(true); }}
            variant="outlined"
            color="error"
            size="small"
            startIcon={<WarningAmberOutlined />}
            sx={{ fontWeight: 700, bgcolor: 'white', width: { xs: '100%', sm: 'auto' }, order: { xs: 0, sm: 0 } }}
          >
            Reportar
          </Button>
        )}
        <Box sx={{ display: "flex", gap: 1, ml: { sm: isEdit && onReportarFueraServicio ? "auto" : 0 }, width: { xs: '100%', sm: 'auto' }, order: { xs: 1, sm: 1 } }}>
          <Button
            onClick={onClose}
            variant="outlined"
            sx={{ fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'error.main', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' }, flex: { xs: 1, sm: 'none' } }}
          >
            Cancelar
          </Button>
          <Button
            onClick={handleGuardar}
            variant="outlined"
            sx={{ fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'primary.main', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' }, flex: { xs: 1, sm: 'none' } }}
          >
            {isEdit ? "Guardar cambios" : "Crear"}
          </Button>
        </Box>
      </DialogActions>
    </Dialog>

    {/* Reportar fuera de servicio — confirmación */}
    <Dialog open={reportConfirmOpen} onClose={() => setReportConfirmOpen(false)} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1, fontWeight: 700 }}>
        <WarningAmberOutlined color="error" />
        Reportar como fuera de servicio
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <Typography variant="body2" color="text.secondary">
            ¿Estás seguro? Todos los pedidos aceptados que tengan este equipo reservado serán revertidos a <strong>Pendiente</strong> y se eliminarán sus reservas, tareas y movimientos de stock.
          </Typography>
          <TextField
            label="Comentario (opcional)"
            value={reportComentario}
            onChange={e => setReportComentario(e.target.value)}
            multiline
            rows={2}
            size="small"
            fullWidth
            placeholder="Ej: Equipo dañado, requiere reparación"
          />
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={() => setReportConfirmOpen(false)} variant="outlined" sx={{ fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'error.main' }}>
          Cancelar
        </Button>
        <Button onClick={handleReportar} variant="contained" color="error" sx={{ fontWeight: 700 }}>
          Confirmar
        </Button>
      </DialogActions>
    </Dialog>
    </>
  );
}