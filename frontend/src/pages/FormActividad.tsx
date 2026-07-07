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
import { ArrowBackOutlined } from "@mui/icons-material";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { apiActividades, apiLaboratorios, apiRecursos, apiStock, apiEquipos } from "../services/api";
import { SeccionRecursosForm, type RecursoItem } from "../components/FormPedidoYEditarPedido/SeccionRecursosForm";
import { useSnackbar } from "../hooks/useSnackbar";
import type { Recurso, StockRecurso } from "../types";

interface ActividadRecursoFormItem {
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

const TIPOS_SECCION = {
  equipos: { filtro: "equipo", color: "equipos.main" as const, chipColor: "success" as const },
  materiales: { filtro: "material", color: "materiales.main" as const, chipColor: "primary" as const },
  reactivos: { filtro: "reactivo", color: "reactivos.main" as const, chipColor: "secondary" as const },
} as const;

type SeccionKey = keyof typeof TIPOS_SECCION;

const SECCIONES: { key: SeccionKey; titulo: string }[] = [
  { key: "equipos", titulo: "Equipos Necesarios" },
  { key: "materiales", titulo: "Materiales" },
  { key: "reactivos", titulo: "Reactivos" },
];

export function FormActividad() {
  const { id } = useParams<{ id: string }>();
  const isEditing = !!id;
  const navigate = useNavigate();
  const { mostrarSnackbar } = useSnackbar();

  const [laboratorios, setLaboratorios] = useState<{ id: number; nombre: string }[]>([]);
  const [allRecursos, setAllRecursos] = useState<Recurso[]>([]);
  const [stockMap, setStockMap] = useState<Record<number, number>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState<Record<string, boolean>>({
    equipos: false, materiales: false, reactivos: false,
  });

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormActividadValues>({
    defaultValues: {
      nombre: "", descripcion: "", laboratorioId: 0,
      equipos: [], materiales: [], reactivos: [],
    },
  });

  const { fields: equiposFields, append: appendEquipo, remove: removeEquipo, update: updateEquipo } =
    useFieldArray({ control, name: "equipos" });
  const { fields: materialesFields, append: appendMaterial, remove: removeMaterial, update: updateMaterial } =
    useFieldArray({ control, name: "materiales" });
  const { fields: reactivosFields, append: appendReactivo, remove: removeReactivo, update: updateReactivo } =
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

  const updatePorSeccion: Record<SeccionKey, (index: number, item: ActividadRecursoFormItem) => void> = {
    equipos: updateEquipo, materiales: updateMaterial, reactivos: updateReactivo,
  };

  useEffect(() => {
    let mounted = true;
    const init = async () => {
      try {
        const [labs, recursos, stock, equiposDetallados] = await Promise.all([
          apiLaboratorios.getAll(),
          apiRecursos.getAll(),
          apiStock.getAgrupados(),
          apiEquipos.getDetallados(),
        ]);
        if (!mounted) return;
        setLaboratorios(labs);
        setAllRecursos(recursos);

        const map: Record<number, number> = {};
        const flatStock: StockRecurso[] = [
          ...stock.materiales,
          ...stock.reactivos,
          ...(stock.sustanciasBasicas ?? []),
        ];
        for (const s of flatStock) {
          map[s.recursoId] = (map[s.recursoId] ?? 0) + s.cantidadActual;
        }
        for (const eq of equiposDetallados) {
          if (eq.estado === 'disponible') {
            map[eq.recurso.id] = (map[eq.recurso.id] ?? 0) + 1;
          }
        }
        setStockMap(map);

        if (isEditing) {
          const actividad = await apiActividades.getById(Number(id));
          if (!mounted) return;

          const equipos: ActividadRecursoFormItem[] = [];
          const materiales: ActividadRecursoFormItem[] = [];
          const reactivos: ActividadRecursoFormItem[] = [];

          for (const r of actividad.recursos) {
            const recurso = recursos.find((re) => re.id === r.recursoId);
            const tipoNombre = recurso?.tipo?.nombre ?? "";
            const item: ActividadRecursoFormItem = {
              recursoId: r.recursoId,
              tipoId: r.tipoId,
              cantidad: r.cantidad,
              nombre: recurso?.nombre ?? `Recurso #${r.recursoId}`,
              tipoNombre,
            };
            if (tipoNombre === "equipo") equipos.push(item);
            else if (tipoNombre === "material") materiales.push(item);
            else if (tipoNombre === "reactivo") reactivos.push(item);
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

  const recursosPorSeccion = useMemo(() => {
    const result: Record<SeccionKey, Recurso[]> = { equipos: [], materiales: [], reactivos: [] };
    for (const key of ["equipos", "materiales", "reactivos"] as SeccionKey[]) {
      const filtro = TIPOS_SECCION[key].filtro;
      result[key] = allRecursos.filter(
        (r) => r.tipo?.nombre === filtro && !idsEnUso.has(r.id),
      );
    }
    return result;
  }, [allRecursos, idsEnUso]);

  const handleOpenModal = (tipo: SeccionKey) => {
    setModalOpen((prev) => ({ ...prev, [tipo]: true }));
  };

  const handleCloseModal = (tipo: SeccionKey) => {
    setModalOpen((prev) => ({ ...prev, [tipo]: false }));
  };

  const handleConfirmAdd = useCallback(
    (tipo: SeccionKey, recurso: Recurso, cantidad: number) => {
      const appendFn = appendPorSeccion[tipo];
      appendFn({
        recursoId: recurso.id,
        tipoId: recurso.tipo?.id ?? 0,
        cantidad,
        nombre: recurso.nombre,
        tipoNombre: recurso.tipo?.nombre ?? "",
      });
      handleCloseModal(tipo);
    },
    [], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const handleRemove = useCallback(
    (tipo: SeccionKey, index: number) => {
      removePorSeccion[tipo](index);
    },
    [], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const handleUpdateCantidad = useCallback(
    (tipo: SeccionKey, index: number, cantidad: number) => {
      const fields = fieldsPorSeccion[tipo];
      updatePorSeccion[tipo](index, { ...fields[index], cantidad } as ActividadRecursoFormItem);
    },
    [], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const toRecursoItems = (fields: readonly ActividadRecursoFormItem[]): RecursoItem[] =>
    fields.map((f) => ({
      id: (f as typeof f & { id: string }).id ?? crypto.randomUUID(),
      recursoId: f.recursoId,
      nombre: f.nombre,
      cantidad: f.cantidad,
      tipoNombre: f.tipoNombre,
    }));

  const onSubmit = async (data: FormActividadValues) => {
    const totalItems = data.equipos.length + data.materiales.length + data.reactivos.length;
    if (totalItems === 0) {
      mostrarSnackbar("Debe agregar al menos un recurso.", "error");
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
        cantidad: r.cantidad,
      }));

      const payload = {
        nombre: data.nombre,
        descripcion: data.descripcion || undefined,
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
        <IconButton onClick={() => navigate("/actividades")}>
          <ArrowBackOutlined />
        </IconButton>
        <Typography variant="h5">{isEditing ? "Editar Actividad" : "Nueva Actividad"}</Typography>
      </Box>

      <form onSubmit={handleSubmit(onSubmit)}>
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
                    required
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
            </Stack>
          </Paper>

          {SECCIONES.map(({ key, titulo }) => {
            const config = TIPOS_SECCION[key];
            const fields = fieldsPorSeccion[key];
            const disponibles = recursosPorSeccion[key];

            return (
              <Paper key={key} sx={{ p: 3 }}>
                <SeccionRecursosForm
                  seccion={{ id: key, titulo, obligatorio: false }}
                  titulo={titulo}
                  items={toRecursoItems(fields)}
                  remove={fields.length > 0 ? (index: number) => handleRemove(key, index) : undefined}
                  updateCantidad={(index, cantidad) => handleUpdateCantidad(key, index, cantidad)}
                  recursosDisponibles={disponibles}
                  stockPorRecurso={stockMap}
                  unidadMap={{}}
                  color={config.color}
                  chipColor={config.chipColor}
                  modalOpen={modalOpen[key]}
                  onOpenModal={() => handleOpenModal(key)}
                  onCloseModal={() => handleCloseModal(key)}
                  onConfirmAdd={(recurso, cantidad) => handleConfirmAdd(key, recurso, cantidad)}
                />
              </Paper>
            );
          })}

          {saving && (
            <Alert severity="info" icon={<CircularProgress size={16} />}>
              Guardando actividad...
            </Alert>
          )}

          <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 2 }}>
            <Button variant="outlined" onClick={() => navigate("/actividades")}>
              Cancelar
            </Button>
            <Button type="submit" variant="contained" disabled={saving}>
              {saving ? "Guardando..." : isEditing ? "Actualizar" : "Crear"}
            </Button>
          </Box>
        </Stack>
      </form>
    </Box>
  );
}
