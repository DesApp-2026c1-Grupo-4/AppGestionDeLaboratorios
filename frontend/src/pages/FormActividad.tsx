import {
  Box,
  Button,
  CircularProgress,
  FormControl,
  FormHelperText,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { AddOutlined, ArrowBackOutlined, DeleteOutlined } from "@mui/icons-material";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Controller, useForm } from "react-hook-form";
import { apiActividades, apiLaboratorios, apiRecursos, apiTiposRecurso } from "../services/api";
import { useSnackbar } from "../hooks/useSnackbar";
import type { TipoRecurso, Recurso } from "../types";

interface RecursoRow {
  recursoId: number;
  tipoId: number;
  cantidad: number;
}

interface FormValues {
  nombre: string;
  descripcion: string;
  laboratorioId: number;
}

export function FormActividad() {
  const { id } = useParams<{ id: string }>();
  const isEditing = !!id;
  const navigate = useNavigate();
  const { mostrarSnackbar } = useSnackbar();

  const [laboratorios, setLaboratorios] = useState<{ id: number; nombre: string }[]>([]);
  const [tipos, setTipos] = useState<TipoRecurso[]>([]);
  const [recursos, setRecursos] = useState<Recurso[]>([]);
  const [recursosActividad, setRecursosActividad] = useState<RecursoRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [selectedTipo, setSelectedTipo] = useState("");
  const [selectedRecurso, setSelectedRecurso] = useState("");
  const [selectedCantidad, setSelectedCantidad] = useState("1");

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({ defaultValues: { nombre: "", descripcion: "", laboratorioId: 0 } });

  useEffect(() => {
    const init = async () => {
      try {
        const [labs, tiposData, recursosData] = await Promise.all([
          apiLaboratorios.getAll(),
          apiTiposRecurso.getAll(),
          apiRecursos.getAll(),
        ]);
        setLaboratorios(labs);
        setTipos(tiposData);
        setRecursos(recursosData);

        if (isEditing) {
          const actividad = await apiActividades.getById(Number(id));
          reset({
            nombre: actividad.nombre,
            descripcion: actividad.descripcion ?? "",
            laboratorioId: actividad.laboratorioId ?? 0,
          });
          setRecursosActividad(
            actividad.recursos.map((r) => ({
              recursoId: r.recursoId,
              tipoId: r.tipoId,
              cantidad: r.cantidad,
            }))
          );
        }
      } catch {
        mostrarSnackbar("Error al cargar datos.", "error");
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [id, isEditing, reset, mostrarSnackbar]);

  const filteredRecursos = selectedTipo
    ? recursos.filter((r) => r.tipo.id === Number(selectedTipo))
    : [];

  const agregarRecurso = () => {
    const recursoId = Number(selectedRecurso);
    const tipoId = Number(selectedTipo);
    const cantidad = Number(selectedCantidad);

    if (!recursoId || !tipoId || cantidad < 1) return;
    if (recursosActividad.some((r) => r.recursoId === recursoId)) {
      mostrarSnackbar("El recurso ya fue agregado.", "error");
      return;
    }

    setRecursosActividad((prev) => [...prev, { recursoId, tipoId, cantidad }]);
    setSelectedRecurso("");
    setSelectedCantidad("1");
  };

  const quitarRecurso = (index: number) => {
    setRecursosActividad((prev) => prev.filter((_, i) => i !== index));
  };

  const onSubmit = async (data: FormValues) => {
    if (recursosActividad.length === 0) {
      mostrarSnackbar("Debe agregar al menos un recurso.", "error");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        nombre: data.nombre,
        descripcion: data.descripcion || undefined,
        laboratorioId: data.laboratorioId,
        recursos: recursosActividad,
      };

      if (isEditing) {
        await apiActividades.update(Number(id), payload);
        mostrarSnackbar("Actividad actualizada correctamente.", "success");
      } else {
        await apiActividades.create(payload);
        mostrarSnackbar("Actividad creada correctamente.", "success");
      }
      navigate("/actividades");
    } catch {
      mostrarSnackbar(`No se pudo ${isEditing ? "actualizar" : "crear"} la actividad.`, "error");
    } finally {
      setSaving(false);
    }
  };

  const getRecursoNombre = (recursoId: number) => recursos.find((r) => r.id === recursoId)?.nombre ?? "-";
  const getTipoNombre = (tipoId: number) => tipos.find((t) => t.id === tipoId)?.nombre ?? "-";

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3, maxWidth: 800, mx: "auto" }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 3 }}>
        <IconButton onClick={() => navigate("/actividades")}>
          <ArrowBackOutlined />
        </IconButton>
        <Typography variant="h5">{isEditing ? "Editar Actividad" : "Nueva Actividad"}</Typography>
      </Box>

      <form onSubmit={handleSubmit(onSubmit)}>
        <Stack spacing={3}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>Información general</Typography>
            <Stack spacing={2}>
              <Controller
                name="nombre"
                control={control}
                rules={{ required: "El nombre es obligatorio", minLength: { value: 3, message: "Mínimo 3 caracteres" } }}
                render={({ field }) => (
                  <TextField {...field} label="Nombre" error={!!errors.nombre} helperText={errors.nombre?.message} required />
                )}
              />
              <Controller
                name="descripcion"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="Descripción" multiline rows={3} />
                )}
              />
              <Controller
                name="laboratorioId"
                control={control}
                rules={{ validate: (v) => v > 0 || "Debe seleccionar un laboratorio" }}
                render={({ field }) => (
                  <FormControl error={!!errors.laboratorioId}>
                    <InputLabel>Laboratorio</InputLabel>
                    <Select {...field} label="Laboratorio" value={field.value || ""}>
                      <MenuItem value={0} disabled>Seleccionar laboratorio...</MenuItem>
                      {laboratorios.map((l) => (
                        <MenuItem key={l.id} value={l.id}>{l.nombre}</MenuItem>
                      ))}
                    </Select>
                    {errors.laboratorioId && <FormHelperText>{errors.laboratorioId.message}</FormHelperText>}
                  </FormControl>
                )}
              />
            </Stack>
          </Paper>

          <Paper sx={{ p: 3 }}>
            <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>Recursos</Typography>

            <Stack direction="row" spacing={2} sx={{ mb: 2 }} alignItems="flex-end">
              <FormControl size="small" sx={{ minWidth: 150 }}>
                <InputLabel>Tipo</InputLabel>
                <Select
                  value={selectedTipo}
                  label="Tipo"
                  onChange={(e) => { setSelectedTipo(e.target.value); setSelectedRecurso(""); }}
                >
                  <MenuItem value="">Seleccionar...</MenuItem>
                  {tipos.map((t) => (
                    <MenuItem key={t.id} value={t.id}>{t.nombre}</MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl size="small" sx={{ minWidth: 200 }} disabled={!selectedTipo}>
                <InputLabel>Recurso</InputLabel>
                <Select
                  value={selectedRecurso}
                  label="Recurso"
                  onChange={(e) => setSelectedRecurso(e.target.value)}
                >
                  <MenuItem value="">Seleccionar...</MenuItem>
                  {filteredRecursos.map((r) => (
                    <MenuItem key={r.id} value={r.id}>{r.nombre}</MenuItem>
                  ))}
                </Select>
              </FormControl>
              <TextField
                size="small"
                label="Cantidad"
                type="number"
                value={selectedCantidad}
                onChange={(e) => setSelectedCantidad(e.target.value)}
                slotProps={{ htmlInput: { min: 1 } }}
                sx={{ width: 100 }}
              />
              <Button
                variant="outlined"
                startIcon={<AddOutlined />}
                onClick={agregarRecurso}
                disabled={!selectedRecurso || !selectedTipo || Number(selectedCantidad) < 1}
              >
                Agregar
              </Button>
            </Stack>

            {recursosActividad.length === 0 ? (
              <Typography color="text.secondary" variant="body2">No hay recursos agregados.</Typography>
            ) : (
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Recurso</TableCell>
                      <TableCell>Tipo</TableCell>
                      <TableCell align="right">Cantidad</TableCell>
                      <TableCell align="right" width={50}></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {recursosActividad.map((row, i) => (
                      <TableRow key={i}>
                        <TableCell>{getRecursoNombre(row.recursoId)}</TableCell>
                        <TableCell>{getTipoNombre(row.tipoId)}</TableCell>
                        <TableCell align="right">{row.cantidad}</TableCell>
                        <TableCell align="right">
                          <Tooltip title="Quitar">
                            <IconButton size="small" color="error" onClick={() => quitarRecurso(i)}>
                              <DeleteOutlined fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Paper>

          <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 2 }}>
            <Button variant="outlined" onClick={() => navigate("/actividades")}>Cancelar</Button>
            <Button type="submit" variant="contained" disabled={saving}>
              {saving ? "Guardando..." : isEditing ? "Actualizar" : "Crear"}
            </Button>
          </Box>
        </Stack>
      </form>
    </Box>
  );
}
