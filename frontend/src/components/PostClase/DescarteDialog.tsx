import { useEffect, useState } from "react";
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  InputLabel,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  Select,
  MenuItem,
} from "@mui/material";
import { AddOutlined, EditOutlined, BusinessOutlined, DeleteSweepOutlined, WarningAmberOutlined, CloseOutlined, DeleteOutlined } from "@mui/icons-material";
import { formatearCantidad, sugerirRedondeoMultiplos } from "../../utils/formatearCantidad";

interface EntradaDescarte {
  movimientoId: number;
  cantidad:     number;
  edificioId?:  number;
}

interface EdificioOption {
  id:       number;
  nombre:   string;
  cantidad: number;
  total?:   number;
}

interface DescarteDialogProps {
  open:           boolean;
  recursoNombre:  string;
  recursoUnidad:  string;
  tipo:           "expirado" | "rotura";
  esReactivo?:    boolean;
  existente:      EntradaDescarte | null;
  existingEntries?: EntradaDescarte[];
  edificioId?:    number;
  edificiosDisponibles: EdificioOption[];
  onClose:        () => void;
  onConfirmar:    (cantidad: number, edificioId?: number) => void;
  onEliminar:     (movimientoId: number) => void;
}

export function DescarteDialog({
  open,
  recursoNombre,
  recursoUnidad,
  tipo,
  esReactivo = false,
  existente,
  existingEntries,
  edificioId: initialEdificioId,
  edificiosDisponibles,
  onClose,
  onConfirmar,
  onEliminar,
}: DescarteDialogProps) {
  const edificiosConRegistro = new Set(
    (existingEntries ?? []).map((e) => e.edificioId).filter((id): id is number => id != null)
  );
  const puedeCrear = edificiosDisponibles.some((ed) => !edificiosConRegistro.has(ed.id));
  const puedeEditar = (existingEntries ?? []).length > 0;
  const puedeEliminar = puedeEditar;

  const [closing, setClosing] = useState(false);
  const [step, setStep] = useState<"elegir" | "form">("elegir");
  const [modo, setModo] = useState<"crear" | "editar" | "eliminar">(
    puedeEditar ? "editar" : "crear"
  );
  const [edificioId, setEdificioId] = useState<number | "">(initialEdificioId ?? "");
  const [cantidad, setCantidad] = useState(existente ? String(Number(existente.cantidad)) : "");

  useEffect(() => {
    if (!open) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setClosing(false);
    setStep("elegir");
    setModo(puedeEditar ? "editar" : "crear");
    setEdificioId(initialEdificioId ?? "");
    setCantidad(existente ? String(Number(existente.cantidad)) : "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const edificiosFiltrados = modo === "crear"
    ? edificiosDisponibles.filter((ed) => !edificiosConRegistro.has(ed.id))
    : edificiosDisponibles.filter((ed) => edificiosConRegistro.has(ed.id));

  useEffect(() => {
    if (step !== "elegir") return;
    if (edificiosFiltrados.length > 0) return;
    const otroModo = modo === "crear" ? (puedeEditar ? "editar" : "crear")
      : modo === "editar" ? (puedeCrear ? "crear" : "editar")
        : (puedeCrear ? "crear" : "editar");
    if (otroModo !== modo) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setModo(otroModo);
      setEdificioId("");
      setCantidad("");
    }
  }, [step, modo, edificiosFiltrados.length, puedeCrear, puedeEditar]);

  const edificioSeleccionado = edificiosFiltrados.find((e) => e.id === edificioId);
  const cantEdificio = Number(edificioSeleccionado?.cantidad ?? 0);
  const maxDelEdificio = edificioId !== "" ? cantEdificio : 0;
  const cantNum = Number(cantidad) || 0;
  const minCant = esReactivo ? 0.25 : 1;
  const esMultiploValido = !esReactivo || cantNum === 0 || cantNum % 0.25 === 0;
  const isValid = edificioId !== "" && cantNum >= minCant && cantNum <= maxDelEdificio && esMultiploValido;
  const errorMsg = edificioId === ""
    ? ""
    : cantNum > maxDelEdificio
      ? `Stock insuficiente: el edificio "${edificioSeleccionado?.nombre}" dispone de ${formatearCantidad(cantEdificio)} ${recursoUnidad}`
      : cantNum < minCant
        ? `Debe ser al menos ${minCant}`
        : !esMultiploValido
          ? `La cantidad debe ser múltiplo de 0.25. ${sugerirRedondeoMultiplos(cantNum)}`
          : "";

  const handleClose = () => { setClosing(true); onClose(); };

  if (step === "elegir") {
    return (
      <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap", fontWeight: 700 }}>
          <IconButton size="small" onClick={handleClose} sx={{ mr: -0.5 }}>
            <CloseOutlined fontSize="small" />
          </IconButton>
          <BusinessOutlined color="action" />
          Gestionar{" "}
          <Chip label={tipo === "expirado" ? "Expirado" : "Rotura"} size="small" color={tipo === "rotura" ? "error" : "default"} sx={{ borderRadius: 1.5 }} />
          <Typography variant="body2" color="text.secondary" sx={{ ml: { xs: 0, sm: "auto" } }}>{recursoNombre}</Typography>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ p: 1.5, bgcolor: "grey.50", borderRadius: 1, mb: 2 }}>
            <Typography variant="caption" color="text.secondary">
              Total consumido: {formatearCantidad(edificiosDisponibles.reduce((s, e) => s + Number(e.total ?? e.cantidad), 0))} {recursoUnidad}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
              Registrado: {formatearCantidad((existingEntries ?? []).reduce((s, e) => s + Number(e.cantidad), 0))} {recursoUnidad}
            </Typography>
          </Box>

          <ToggleButtonGroup
            value={modo}
            exclusive
            onChange={(_, v) => { if (v) { setModo(v); setEdificioId(""); setCantidad(""); } }}
            fullWidth size="small" sx={{ mb: 2 }}
          >
            <ToggleButton value="crear" sx={{ textTransform: "none" }} disabled={!puedeCrear}>
              Crear
            </ToggleButton>
            <ToggleButton value="editar" sx={{ textTransform: "none" }} disabled={!puedeEditar}>
              Editar
            </ToggleButton>
            <ToggleButton value="eliminar" sx={{ textTransform: "none" }} disabled={!puedeEliminar}>
              Eliminar
            </ToggleButton>
          </ToggleButtonGroup>

          <Typography variant="subtitle2" sx={{ mb: 1 }}>
            {modo === "crear" ? "Seleccionar edificio" : modo === "editar" ? "Seleccionar registro a editar" : "Seleccionar registro a eliminar"}
          </Typography>

          {edificiosFiltrados.length === 0 ? (
            <Typography variant="body2" color="text.secondary" sx={{ textAlign: "center", py: 2 }}>
              {modo === "crear" ? "Todos los edificios ya tienen un registro de este tipo" : "No hay registros"}
            </Typography>
          ) : (
            <Stack spacing={0.5}>
              {edificiosFiltrados.map((ed) => {
                const entry = modo !== "crear"
                  ? (existingEntries ?? []).find((e) => e.edificioId === ed.id)
                  : null;
                return (
                  <Box
                    key={ed.id}
                    onClick={() => {
                      if (modo === "eliminar" && entry) {
                        onEliminar(entry.movimientoId);
                        handleClose();
                      } else {
                        setEdificioId(ed.id);
                        if (entry) setCantidad(String(Number(entry.cantidad)));
                        setStep("form");
                      }
                    }}
                    sx={{
                      display: "flex", alignItems: "center", gap: 1, p: 1,
                      borderRadius: 1, border: "1px solid", borderColor: "divider",
                      cursor: "pointer", "&:hover": { bgcolor: "action.hover" },
                    }}
                  >
                    {modo === "eliminar" ? <DeleteOutlined fontSize="small" color="error" /> : <BusinessOutlined fontSize="small" color="action" />}
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>{ed.nombre}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {modo === "crear"
                          ? `${formatearCantidad(ed.total ?? ed.cantidad)} ${recursoUnidad} usados`
                          : `${formatearCantidad(entry?.cantidad ?? 0)} ${recursoUnidad} registrados`
                        }
                      </Typography>
                    </Box>
                    {modo === "crear" && <AddOutlined fontSize="small" color="primary" />}
                    {modo === "editar" && <EditOutlined fontSize="small" color="secondary" />}
                    {modo === "eliminar" && <DeleteOutlined fontSize="small" color="error" />}
                  </Box>
                );
              })}
            </Stack>
          )}
        </DialogContent>
        <DialogActions />
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap", fontWeight: 700 }}>
        <IconButton size="small" onClick={handleClose} sx={{ mr: -0.5 }}>
          <CloseOutlined fontSize="small" />
        </IconButton>
        {modo === "editar" ? <EditOutlined color="secondary" /> : <DeleteSweepOutlined color={tipo === "rotura" ? "error" : "action"} />}
        {modo === "editar" ? "Editar" : "Crear"} —{" "}
        <Chip
          label={tipo === "expirado" ? "Expirado" : "Rotura"}
          size="small"
          color={tipo === "rotura" ? "error" : "default"}
          sx={{ ml: 0.5, borderRadius: 1.5 }}
        />
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2.5} sx={{ mt: 1 }}>
          <Box sx={{ p: 1.5, bgcolor: "grey.50", borderRadius: 1 }}>
            <Typography variant="caption" color="text.secondary">Recurso</Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>{recursoNombre}</Typography>
            {edificioSeleccionado && (
              <Typography variant="caption" color="text.secondary" sx={{ display: "flex", alignItems: "center", gap: 0.5, mt: 0.5 }}>
                <BusinessOutlined fontSize="inherit" />
                Edificio: {edificioSeleccionado.nombre}
              </Typography>
            )}
            <Typography variant="caption" color="text.secondary">
              Máximo disponible: {formatearCantidad(maxDelEdificio)} {recursoUnidad}
            </Typography>
            {modo === "crear" && (
              <Box sx={{ mt: 0.5, display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                {edificiosFiltrados.map((ed) => (
                  <Chip key={ed.id} label={`${ed.nombre}: ${formatearCantidad(ed.total ?? ed.cantidad)} ${recursoUnidad}`} size="small" variant="outlined" sx={{ borderRadius: 1.5, borderColor: "grey.300" }} />
                ))}
              </Box>
            )}
          </Box>

          {modo === "crear" && edificiosFiltrados.length > 1 && (
            <FormControl fullWidth size="small">
              <InputLabel id="edificio-label">Edificio</InputLabel>
              <Select
                labelId="edificio-label" label="Edificio"
                value={edificioId}
                onChange={(e) => { setEdificioId(e.target.value as number); setCantidad(""); }}
              >
                <MenuItem value="" disabled>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1, color: "text.secondary" }}>
                      <BusinessOutlined fontSize="small" />
                    Seleccionar edificio
                  </Box>
                </MenuItem>
                {edificiosFiltrados.map((ed) => (
                  <MenuItem key={ed.id} value={ed.id}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <BusinessOutlined fontSize="small" sx={{ color: "text.secondary" }} />
                      <Box>
                        <Typography variant="body2">{ed.nombre}</Typography>
                        <Typography variant="caption" color="text.secondary">{formatearCantidad(ed.total ?? ed.cantidad)} {recursoUnidad}</Typography>
                      </Box>
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          )}

          <TextField
            label="Cantidad"
            type="number" fullWidth size="small"
            value={cantidad}
            onChange={(e) => setCantidad(e.target.value)}
            slotProps={{ htmlInput: { min: minCant, max: maxDelEdificio || 999999, step: esReactivo ? 0.25 : 1 } }}
            autoFocus
            disabled={edificioId === "" && edificiosFiltrados.length > 1}
          />

          {!closing && errorMsg && (
            <Chip
              icon={<WarningAmberOutlined />}
              label={errorMsg}
              color="error"
              size="small"
              variant="outlined"
              sx={{ alignSelf: "flex-start", height: "auto", borderRadius: 1.5, borderColor: "grey.300", "& .MuiChip-label": { whiteSpace: "normal", display: "block" } }}
            />
          )}

          {!closing && !errorMsg && edificioId !== "" && (
            <Chip
              label={`Máx. ${formatearCantidad(maxDelEdificio)} ${recursoUnidad}`}
              size="small"
              variant="outlined"
              sx={{ alignSelf: "flex-start", borderRadius: 1.5, borderColor: "grey.300" }}
            />
          )}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ flexDirection: { xs: "column", sm: "row" }, gap: 1 }}>
        <Button onClick={() => { setStep("elegir"); setCantidad(""); setEdificioId(""); }} color="inherit" fullWidth sx={{ textTransform: "none", fontWeight: 700, bgcolor: "white", borderColor: "grey.300" }} variant="outlined">
          Volver
        </Button>
        <Button
          onClick={() => { if (isValid) { onConfirmar(cantNum, edificioId || undefined); handleClose(); } }}
          variant="contained"
          color={modo === "editar" ? "primary" : tipo === "rotura" ? "error" : "inherit"}
          disabled={!isValid}
          fullWidth
          sx={{ textTransform: "none", fontWeight: 700 }}
        >
          {modo === "editar" ? "Guardar cambios" : "Registrar"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
