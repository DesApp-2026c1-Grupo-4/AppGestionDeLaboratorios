import {
  Alert,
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
  TextField,
  Typography,
} from "@mui/material";
import { ArrowBackOutlined, SaveOutlined } from "@mui/icons-material";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { apiActividades, apiLaboratorios, apiRecursos } from "../services/api";
import { SeccionRecursosActividad } from "../components/SeccionRecursosActividad";
import { useSnackbar } from "../hooks/useSnackbar";
import type { Recurso, RecursosPorEdificio } from "../types";

interface ActividadRecursoFormItem {
  id: string;
  recursoId: number;
  tipoId: number;
  cantidad: number;
  nombre: string;
  tipoNombre: string;
}

interface FormActividadValues {
  nombre: string;
  descripcion: string;
  laboratorioId: number;
  equipos: ActividadRecursoFormItem[];
  materiales: ActividadRecursoFormItem[];
  reactivos: ActividadRecursoFormItem[];
}

const TIPOS_SECCION: Record<string, { filtro: string; color: string; chipColor: "success" | "primary" | "secondary" }> = {
  equipos: { filtro: "equipo", color: "equipos.main", chipColor: "success" },
  materiales: { filtro: "material", color: "materiales.main", chipColor: "primary" },
  reactivos: { filtro: "reactivo", color: "reactivos.main", chipColor: "secondary" },
} as const;

type SeccionKey = keyof typeof TIPOS_SECCION;

const SECCIONES = [
  { key: "equipos", titulo: "Equipos" },
  { key: "materiales", titulo: "Materiales" },
  { key: "reactivos", titulo: "Reactivos" },
] as const;

const CANTIDAD_POR_DEFECTO: Record<SeccionKey, number> = {
  equipos: 1,
  materiales: 1,
  reactivos: 0.01,
};

let nextId = 1;
function newItem(recurso: Recurso, cantidad: number, tipoId: number): ActividadRecursoFormItem {
  return { id: `new_${nextId++}`, recursoId: recurso.id, tipoId, cantidad, nombre: recurso.nombre, tipoNombre: recurso.tipo?.nombre ?? "" };
}

export function FormActividad() {
  const { id } = useParams<{ id: string }>();
  const isEditing = !!id;
  const navigate = useNavigate();
  const { mostrarSnackbar } = useSnackbar();

  const [laboratorios, setLaboratorios] = useState<{ id: number; nombre: string; edificio: { id: number } }[]>([]);
  const [recursosPorEdificio, setRecursosPorEdificio] = useState<RecursosPorEdificio | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [cargandoRecursos, setCargandoRecursos] = useState(false);
  const [recursoGlobalError, setRecursoGlobalError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    watch,
    getValues,
    formState: { errors },
  } = useForm<FormActividadValues>({
    defaultValues: {
      nombre: "", descripcion: "", laboratorioId: 0,
      equipos: [], materiales: [], reactivos: [],
    },
  });

  // eslint-disable-next-line react-hooks/incompatible-library
  const laboratorioId = watch("laboratorioId");

  const { fields: equiposFields, append: appendEquipo, remove: removeEquipo, replace: replaceEquipo } =
    useFieldArray({ control, name: "equipos" });
  const { fields: materialesFields, append: appendMaterial, remove: removeMaterial, replace: replaceMaterial } =
    useFieldArray({ control, name: "materiales" });
  const { fields: reactivosFields, append: appendReactivo, remove: removeReactivo, replace: replaceReactivo } =
    useFieldArray({ control, name: "reactivos" });

  const fieldsPorSeccion: Record<SeccionKey, typeof equiposFields> = {
    equipos: equiposFields, materiales: materialesFields, reactivos: reactivosFields,
  };

  const appendPorSeccion: Record<SeccionKey, (item: ActividadRecursoFormItem) => void> = {
    equipos: appendEquipo, materiales: appendMaterial, reactivos: appendReactivo,
  };

  const removePorSeccion: Record<SeccionKey, (index: number) => void> = {
    equipos: removeEquipo, materiales: removeMaterial, reactivos: removeReactivo,
  };

  const laboratorioSeleccionado = useMemo(
    () => laboratorios.find((l) => l.id === laboratorioId),
    [laboratorios, laboratorioId],
  );

  useEffect(() => {
    if (!laboratorioSeleccionado) {
      setRecursosPorEdificio(null);
      return;
    }
    const edificioId = laboratorioSeleccionado.edificio.id;
    let mounted = true;
    setCargandoRecursos(true);
    apiActividades.getRecursosPorEdificio(edificioId)
      .then((data) => {
        if (!mounted) return;
        setRecursosPorEdificio(data);

        const nuevosIds = new Set([
          ...data.equipos.map((r) => r.id),
          ...data.materiales.map((r) => r.id),
          ...data.reactivos.map((r) => r.id),
        ]);
        const currentEquipos: ActividadRecursoFormItem[] = getValues("equipos") ?? [];
        const currentMateriales: ActividadRecursoFormItem[] = getValues("materiales") ?? [];
        const currentReactivos: ActividadRecursoFormItem[] = getValues("reactivos") ?? [];
        const keepEquipos = currentEquipos.filter((f) => nuevosIds.has(f.recursoId));
        const keepMateriales = currentMateriales.filter((f) => nuevosIds.has(f.recursoId));
        const keepReactivos = currentReactivos.filter((f) => nuevosIds.has(f.recursoId));
        if (
          keepEquipos.length !== currentEquipos.length ||
          keepMateriales.length !== currentMateriales.length ||
          keepReactivos.length !== currentReactivos.length
        ) {
          replaceEquipo(keepEquipos);
          replaceMaterial(keepMateriales);
          replaceReactivo(keepReactivos);
          mostrarSnackbar("Se eliminaron recursos no disponibles en el nuevo laboratorio.", "success");
        }
        if (mounted) setCargandoRecursos(false);
      })
      .catch(() => {
        if (mounted) setCargandoRecursos(false);
      });
    return () => { mounted = false; };
  }, [laboratorioSeleccionado, getValues, replaceEquipo, replaceMaterial, replaceReactivo, mostrarSnackbar]);

  useEffect(() => {
    let mounted = true;
    const init = async () => {
      try {
        const [labs, allRecursos] = await Promise.all([
          apiLaboratorios.getAll(),
          apiRecursos.getAll(),
        ]);
        if (!mounted) return;
        setLaboratorios(labs);

        const nameMap: Record<number, string> = {};
        for (const rec of allRecursos) {
          nameMap[rec.id] = rec.nombre;
        }

        if (isEditing) {
          const actividad = await apiActividades.getById(Number(id));
          if (!mounted) return;

          const equipos: ActividadRecursoFormItem[] = [];
          const materiales: ActividadRecursoFormItem[] = [];
          const reactivos: ActividadRecursoFormItem[] = [];

          const CANTIDAD_MIN: Record<number, number> = { 1: 1, 2: 1, 3: 0.001 };
          for (const r of actividad.recursos) {
            const cantidadMinima = CANTIDAD_MIN[r.tipoId] ?? 0.001;
            const item: ActividadRecursoFormItem = {
              id: `existing_${r.id}`,
              recursoId: r.recursoId,
              tipoId: r.tipoId,
              cantidad: r.cantidad >= 0.001 ? r.cantidad : cantidadMinima,
              nombre: nameMap[r.recursoId] ?? `Recurso #${r.recursoId}`,
              tipoNombre: r.tipoId === 1 ? "equipo" : r.tipoId === 2 ? "material" : "reactivo",
            };
            if (r.tipoId === 1) equipos.push(item);
            else if (r.tipoId === 2) materiales.push(item);
            else if (r.tipoId === 3) reactivos.push(item);
          }

          reset({
            nombre: actividad.nombre,
            descripcion: actividad.descripcion ?? "",
            laboratorioId: actividad.laboratorioId ?? 0,
            equipos,
            materiales,
            reactivos,
          });
        }
      } catch {
        mostrarSnackbar("Error al cargar datos.", "error");
      } finally {
        if (mounted) setLoading(false);
      }
    };
    init();
    return () => { mounted = false; };
  }, [id, isEditing, reset, mostrarSnackbar]);

  const idsEnUso = useMemo(() => {
    const allItems = [...equiposFields, ...materialesFields, ...reactivosFields];
    return new Set(allItems.map((f) => f.recursoId));
  }, [equiposFields, materialesFields, reactivosFields]);

  const disponiblesPorSeccion = useMemo(() => {
    if (!recursosPorEdificio) {
      return { equipos: [] as Recurso[], materiales: [] as Recurso[], reactivos: [] as Recurso[] };
    }
    return {
      equipos: recursosPorEdificio.equipos.filter((r) => !idsEnUso.has(r.id)),
      materiales: recursosPorEdificio.materiales.filter((r) => !idsEnUso.has(r.id)),
      reactivos: recursosPorEdificio.reactivos.filter((r) => !idsEnUso.has(r.id)),
    };
  }, [recursosPorEdificio, idsEnUso]);

  const handleAdd = useCallback(
    (tipo: SeccionKey, recurso: Recurso, cantidad: number) => {
      const appendFn = appendPorSeccion[tipo];
      appendFn(newItem(recurso, cantidad, recurso.tipo?.id ?? 0));
    },
    [], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const handleRemove = useCallback(
    (tipo: SeccionKey, index: number) => {
      removePorSeccion[tipo](index);
    },
    [], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const mostrarSnackbarErrorGeneral = useCallback(() => {
    mostrarSnackbar(`No se pudo ${isEditing ? "guardar" : "crear"} la actividad. Complete correctamente los campos.`, "error");
  }, [mostrarSnackbar, isEditing]);

  const onInvalidSubmit = useCallback(() => {
    mostrarSnackbarErrorGeneral();
  }, [mostrarSnackbarErrorGeneral]);

  const onSubmit = async (data: FormActividadValues) => {
    setRecursoGlobalError(null);
    if (!data.laboratorioId || data.laboratorioId <= 0) {
      setRecursoGlobalError("Debe seleccionar un laboratorio.");
      mostrarSnackbar("Debe seleccionar un laboratorio.", "error");
      return;
    }
    const totalItems = data.equipos.length + data.materiales.length + data.reactivos.length;
    if (totalItems === 0) {
      mostrarSnackbar("Debe agregar al menos un recurso.", "error");
      return;
    }
    const recursoInvalido = [...data.equipos, ...data.materiales, ...data.reactivos].find((r) => r.cantidad < 0.001);
    if (recursoInvalido) {
      const msg = `El recurso "${recursoInvalido.nombre}" debe tener una cantidad mínima de ${recursoInvalido.tipoId === 3 ? "0.001" : "1"}.`;
      setRecursoGlobalError(msg);
      mostrarSnackbar(msg, "error");
      return;
    }
    setSaving(true);
    try {
      const recursos = [
        ...data.equipos,
        ...data.materiales,
        ...data.reactivos,
      ].map((r) => ({
        recursoId: r.recursoId,
        tipoId: r.tipoId,
        cantidad: Number(r.cantidad),
      }));

      const payload = {
        nombre: data.nombre,
        descripcion: data.descripcion || null,
        laboratorioId: data.laboratorioId,
        recursos,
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
        <IconButton size="small" onClick={() => navigate("/actividades")}>
          <ArrowBackOutlined />
        </IconButton>
        <Typography variant="h5">{isEditing ? "Editar Actividad" : "Nueva Actividad"}</Typography>
      </Box>

      <form onSubmit={handleSubmit(onSubmit, onInvalidSubmit)}>
        <Stack spacing={3}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
              Información general
            </Typography>
            <Stack spacing={2}>
              <Controller
                name="nombre"
                control={control}
                rules={{
                  required: "El nombre es obligatorio",
                  minLength: { value: 3, message: "Mínimo 3 caracteres" },
                }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Nombre"
                    error={!!errors.nombre}
                    helperText={errors.nombre?.message}
                  />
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
                      <MenuItem value={0} disabled>
                        Seleccionar laboratorio...
                      </MenuItem>
                      {laboratorios.map((l) => (
                        <MenuItem key={l.id} value={l.id}>
                          {l.nombre}
                        </MenuItem>
                      ))}
                    </Select>
                    {errors.laboratorioId && (
                      <FormHelperText>{errors.laboratorioId.message}</FormHelperText>
                    )}
                  </FormControl>
                )}
              />
              <Alert severity="info" sx={{ mt: 1, py: 0, '& .MuiAlert-message': { py: 0.75 } }}>
                Por defecto, la cantidad se establece en 1 para equipos y materiales, y en 0.01 para reactivos.
              </Alert>
            </Stack>
          </Paper>

          {SECCIONES.map(({ key, titulo }) => {
            const config = TIPOS_SECCION[key];
            const fields = fieldsPorSeccion[key];
            const disponibles = disponiblesPorSeccion[key];

            return (
              <Paper key={key} sx={{ p: 3 }}>
                <SeccionRecursosActividad
                  titulo={titulo}
                  color={config.color}
                  chipColor={config.chipColor}
                  selectedItems={fields as unknown as Parameters<typeof SeccionRecursosActividad>[0]['selectedItems']}
                  availableRecursos={disponibles}
                  cantidadPorDefecto={CANTIDAD_POR_DEFECTO[key]}
                  onAdd={(r, c) => handleAdd(key, r, c)}
                  onRemove={(index) => handleRemove(key, index)}
                />
              </Paper>
            );
          })}

          {recursoGlobalError && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {recursoGlobalError}
            </Alert>
          )}

          {cargandoRecursos && (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, py: 2, px: 2, bgcolor: "grey.50", borderRadius: 1.5, mt: 2 }}>
              <CircularProgress size={16} />
              <Typography variant="body2" color="text.secondary">Cargando recursos del edificio...</Typography>
            </Box>
          )}
          {saving && (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, py: 2, px: 2, bgcolor: "grey.50", borderRadius: 1.5, mt: 2 }}>
              <CircularProgress size={16} />
              <Typography variant="body2" color="text.secondary">Guardando actividad...</Typography>
            </Box>
          )}

          <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 2 }}>
            <Button
              variant="outlined"
              onClick={() => navigate("/actividades")}
              sx={{ fontWeight: 700, bgcolor: "white", borderColor: "grey.300", color: "error.main", "&:hover": { bgcolor: "white", borderColor: "grey.400" } }}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="outlined"
              startIcon={saving ? <CircularProgress size={20} color="primary" /> : <SaveOutlined />}
              disabled={saving || cargandoRecursos}
              sx={{ fontWeight: 700, bgcolor: "white", borderColor: "grey.300", color: "primary.main", "&:hover": { bgcolor: "white", borderColor: "grey.400" } }}
            >
              {saving ? "Guardando..." : isEditing ? "Actualizar" : "Crear"}
            </Button>
          </Box>
        </Stack>
      </form>
    </Box>
  );
}
