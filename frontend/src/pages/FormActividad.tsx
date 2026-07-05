import { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Box,
  Button,
  CircularProgress,
  Container,
  FormControl,
  FormHelperText,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  TextField,
  Typography,
  useTheme,
} from "@mui/material";
import { Save } from "@mui/icons-material";
import { useForm, Controller } from "react-hook-form";
import { apiActividades, apiEquipos, apiLaboratorios, apiRecursos, type Recurso, type RecursosAgrupados } from "../services/api";
import type { ActividadRecursoPayload, CreateActividadPayload, UpdateActividadPayload } from "../types";
import { toLocalLaboratorio } from "../utils/transformaciones";
import { useRecursosActividadForm, type FormActividadValues } from "../hooks/useRecursosActividadForm";
import { useSnackbar } from "../hooks/useSnackbar";
import { SeccionRecursosForm } from "../components/FormPedidoYEditarPedido/SeccionRecursosForm";

const DEFAULT_VALUES: FormActividadValues = {
  nombre: "",
  descripcion: "",
  laboratorioId: 0,
  equipos: [],
  materiales: [],
  reactivos: [],
};

export function FormActividad() {
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  const navigate = useNavigate();
  const theme = useTheme();
  const { mostrarSnackbar } = useSnackbar();

  const [loading, setLoading] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [laboratorios, setLaboratorios] = useState<{ id: number; nombre: string; capacidad: number; edificio: { id: number; nombre: string; ubicacion: string } }[]>([]);
  const [recursosAgrupados, setRecursosAgrupados] = useState<RecursosAgrupados | null>(null);
  const [equiposPorEdificio, setEquiposPorEdificio] = useState<Record<number, Recurso[]>>({});
  const [modalAbierto, setModalAbierto] = useState<{ equipos: boolean; materiales: boolean; reactivos: boolean }>({
    equipos: false,
    materiales: false,
    reactivos: false,
  });

  const {
    control,
    handleSubmit,
    formState: { errors },
    getValues,
    setValue,
    watch,
    reset,
  } = useForm<FormActividadValues>({
    defaultValues: DEFAULT_VALUES,
  });

  const watchedLaboratorioId = watch("laboratorioId");

  const laboratorioSeleccionado = laboratorios.find(l => l.id === watchedLaboratorioId);

  const {
    equipos,
    materiales,
    reactivos,
    appendRecurso,
    removeRecurso,
    updateCantidad,
  } = useRecursosActividadForm({ control, getValues, setValue, trigger: () => Promise.resolve(true), errors });

  const equiposDisponibles = useMemo(() => {
    if (!laboratorioSeleccionado?.edificio?.id) return [];
    return equiposPorEdificio[laboratorioSeleccionado.edificio.id] ?? [];
  }, [laboratorioSeleccionado, equiposPorEdificio]);

  const equiposIdsEnUso = equipos.map(e => e.recursoId!).filter(Boolean);
  const equiposDisponiblesFiltrados = equiposDisponibles.filter(r => !equiposIdsEnUso.includes(r.id));
  const materialesIdsEnUso = materiales.map(m => m.recursoId!).filter(Boolean);
  const materialesDisponibles = (recursosAgrupados?.materiales ?? []).filter(r => !materialesIdsEnUso.includes(r.id));
  const reactivosIdsEnUso = reactivos.map(r => r.recursoId!).filter(Boolean);
  const reactivosDisponibles = (recursosAgrupados?.reactivos ?? []).filter(r => !reactivosIdsEnUso.includes(r.id));

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [labsRes, recursosRes] = await Promise.all([
          apiLaboratorios.getAll(),
          apiRecursos.getAgrupados(),
        ]);
        setLaboratorios(labsRes);
        setRecursosAgrupados(recursosRes);

        if (isEdit && id) {
          const actividad = await apiActividades.getById(Number(id));
          reset({
            nombre: actividad.nombre,
            descripcion: actividad.descripcion ?? "",
            laboratorioId: actividad.laboratorioId ?? 0,
            equipos: actividad.recursos.filter(r => r.tipoId === 1).map(r => ({
              recursoId: r.recursoId,
              nombre: "",
              cantidad: Number(r.cantidad),
            })),
            materiales: actividad.recursos.filter(r => r.tipoId === 2).map(r => ({
              recursoId: r.recursoId,
              nombre: "",
              cantidad: Number(r.cantidad),
            })),
            reactivos: actividad.recursos.filter(r => r.tipoId === 3).map(r => ({
              recursoId: r.recursoId,
              nombre: "",
              cantidad: Number(r.cantidad),
            })),
          });
        }
      } catch (error) {
        console.error("Error al cargar datos:", error);
        mostrarSnackbar("Error al cargar los datos", "error");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [isEdit, id, reset, mostrarSnackbar]);

  useEffect(() => {
    if (!laboratorioSeleccionado?.edificio?.id) return;

    const fetchEquipos = async () => {
      try {
        const response = await apiEquipos.getByEdificio(laboratorioSeleccionado.edificio.id);
        const unicos = new Map<number, Recurso>();
        response.forEach(eq => {
          if (eq.recurso && !unicos.has(eq.recurso.id)) {
            unicos.set(eq.recurso.id, eq.recurso);
          }
        });
        setEquiposPorEdificio(prev => ({
          ...prev,
          [laboratorioSeleccionado.edificio.id]: Array.from(unicos.values()),
        }));
      } catch (error) {
        console.error("Error al cargar equipos:", error);
      }
    };

    fetchEquipos();
  }, [laboratorioSeleccionado?.edificio?.id]);

  const handleLaboratorioChange = (nuevoLaboratorioId: number) => {
    setValue("laboratorioId", nuevoLaboratorioId);

    const lab = laboratorios.find(l => l.id === nuevoLaboratorioId);
    if (!lab?.edificio?.id) return;

    const equiposActuales = getValues("equipos");
    const equiposEnEdificio = equiposPorEdificio[lab.edificio.id] ?? [];
    const equiposCompatibles = equiposActuales.filter(eq =>
      equiposEnEdificio.some(e => e.id === eq.recursoId)
    );

    if (equiposCompatibles.length < equiposActuales.length) {
      setValue("equipos", equiposCompatibles);
      mostrarSnackbar("Se eliminaron equipos no compatibles con el nuevo laboratorio.", "error");
    }
  };

  const handleOpenModal = (tipo: "equipos" | "materiales" | "reactivos") => {
    setModalAbierto(prev => ({ ...prev, [tipo]: true }));
  };

  const handleCloseModal = (tipo: "equipos" | "materiales" | "reactivos") => {
    setModalAbierto(prev => ({ ...prev, [tipo]: false }));
  };

  const handleAgregarRecurso = async (
    tipo: "equipos" | "materiales" | "reactivos",
    recurso: Recurso,
    cantidad: number,
  ) => {
    const ok = await appendRecurso(tipo, { recursoId: recurso.id, nombre: recurso.nombre, cantidad });
    if (ok) handleCloseModal(tipo);
  };

  const onSubmit = async (data: FormActividadValues) => {
    if (!data.nombre.trim()) {
      mostrarSnackbar("El nombre de la actividad es obligatorio", "error");
      return;
    }

    if (!data.laboratorioId || data.laboratorioId === 0) {
      mostrarSnackbar("Debe seleccionar un laboratorio", "error");
      return;
    }

    const tieneRecursos = data.equipos.length > 0 || data.materiales.length > 0 || data.reactivos.length > 0;
    if (!tieneRecursos) {
      mostrarSnackbar("La actividad debe tener al menos un recurso asignado", "error");
      return;
    }

    const recursos: ActividadRecursoPayload[] = [
      ...data.equipos.map(e => ({ recursoId: e.recursoId!, tipoId: 1, cantidad: e.cantidad })),
      ...data.materiales.map(m => ({ recursoId: m.recursoId!, tipoId: 2, cantidad: m.cantidad })),
      ...data.reactivos.map(r => ({ recursoId: r.recursoId!, tipoId: 3, cantidad: r.cantidad })),
    ];

    setGuardando(true);
    try {
      if (isEdit && id) {
        const payload: UpdateActividadPayload = {
          nombre: data.nombre.trim(),
          descripcion: data.descripcion.trim() || undefined,
          laboratorioId: data.laboratorioId,
          recursos,
        };
        await apiActividades.update(Number(id), payload);
        mostrarSnackbar("Actividad actualizada correctamente", "success");
      } else {
        const payload: CreateActividadPayload = {
          nombre: data.nombre.trim(),
          descripcion: data.descripcion.trim() || undefined,
          laboratorioId: data.laboratorioId,
          recursos,
        };
        await apiActividades.create(payload);
        mostrarSnackbar("Actividad creada correctamente", "success");
      }
      navigate("/actividades");
    } catch (error) {
      console.error("Error al guardar actividad:", error);
      mostrarSnackbar("Error al guardar la actividad", "error");
    } finally {
      setGuardando(false);
    }
  };

  if (loading) {
    return (
      <Container sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "50vh" }}>
        <CircularProgress />
      </Container>
    );
  }

  const seccionColor = (tipo: "equipo" | "material" | "reactivo") => {
    if (tipo === "equipo") return theme.palette.equipos.main;
    if (tipo === "material") return theme.palette.materiales.main;
    return theme.palette.reactivos.main;
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h5" sx={{ mb: 3, fontWeight: 700 }}>
          {isEdit ? "Editar Actividad" : "Nueva Actividad"}
        </Typography>

        <form onSubmit={handleSubmit(onSubmit)}>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
            <Controller
              name="nombre"
              control={control}
              rules={{ required: "El nombre es obligatorio" }}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  label="Nombre de la actividad"
                  error={!!errors.nombre}
                  helperText={errors.nombre?.message as string}
                  placeholder="Ej: Microscopía de Células"
                />
              )}
            />

            <Controller
              name="descripcion"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  label="Descripción (opcional)"
                  multiline
                  rows={3}
                  placeholder="Descripción de la actividad..."
                />
              )}
            />

            <Controller
              name="laboratorioId"
              control={control}
              rules={{
                required: "Debe seleccionar un laboratorio",
                validate: (value) => !value || value === 0 ? "Debe seleccionar un laboratorio" : true,
              }}
              render={({ field }) => (
                <FormControl fullWidth error={!!errors.laboratorioId}>
                  <InputLabel id="laboratorio-label">Laboratorio</InputLabel>
                  <Select
                    {...field}
                    labelId="laboratorio-label"
                    label="Laboratorio"
                    value={field.value || ""}
                    onChange={e => handleLaboratorioChange(Number(e.target.value))}
                  >
                    <MenuItem value={0}>Seleccionar laboratorio...</MenuItem>
                    {laboratorios.map(lab => (
                      <MenuItem key={lab.id} value={lab.id}>{lab.nombre}</MenuItem>
                    ))}
                  </Select>
                  {errors.laboratorioId && (
                    <FormHelperText>{errors.laboratorioId.message as string}</FormHelperText>
                  )}
                </FormControl>
              )}
            />

            <SeccionRecursosForm
              seccion={{ id: "equipo", titulo: "Equipos Necesarios", obligatorio: false }}
              titulo="Equipos"
              items={equipos}
              remove={(index) => removeRecurso("equipos", index)}
              updateCantidad={(index, cantidad) => updateCantidad("equipos", index, cantidad)}
              recursosDisponibles={equiposDisponiblesFiltrados}
              color={seccionColor("equipo")}
              modalOpen={modalAbierto.equipos}
              onOpenModal={() => handleOpenModal("equipos")}
              onCloseModal={() => handleCloseModal("equipos")}
              onConfirmAdd={(recurso, cantidad) => handleAgregarRecurso("equipos", recurso, cantidad)}
              agregarDisabled={!laboratorioSeleccionado}
              agregarDisabledMessage="Seleccioná un laboratorio para ver los equipos disponibles"
            />

            <SeccionRecursosForm
              seccion={{ id: "material", titulo: "Materiales", obligatorio: false }}
              titulo="Materiales"
              items={materiales}
              remove={(index) => removeRecurso("materiales", index)}
              updateCantidad={(index, cantidad) => updateCantidad("materiales", index, cantidad)}
              recursosDisponibles={materialesDisponibles}
              color={seccionColor("material")}
              modalOpen={modalAbierto.materiales}
              onOpenModal={() => handleOpenModal("materiales")}
              onCloseModal={() => handleCloseModal("materiales")}
              onConfirmAdd={(recurso, cantidad) => handleAgregarRecurso("materiales", recurso, cantidad)}
            />

            <SeccionRecursosForm
              seccion={{ id: "reactivo", titulo: "Reactivos", obligatorio: false }}
              titulo="Reactivos"
              items={reactivos}
              remove={(index) => removeRecurso("reactivos", index)}
              updateCantidad={(index, cantidad) => updateCantidad("reactivos", index, cantidad)}
              recursosDisponibles={reactivosDisponibles}
              color={seccionColor("reactivo")}
              modalOpen={modalAbierto.reactivos}
              onOpenModal={() => handleOpenModal("reactivos")}
              onCloseModal={() => handleCloseModal("reactivos")}
              onConfirmAdd={(recurso, cantidad) => handleAgregarRecurso("reactivos", recurso, cantidad)}
            />
          </Box>

          <Box sx={{ mt: 4, display: "flex", justifyContent: "flex-end", gap: 2 }}>
            <Button variant="outlined" onClick={() => navigate("/actividades")}>
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="contained"
              startIcon={guardando ? <CircularProgress size={20} color="inherit" /> : <Save />}
              disabled={guardando}
            >
              {guardando ? "Guardando..." : isEdit ? "Guardar cambios" : "Crear Actividad"}
            </Button>
          </Box>
        </form>
      </Paper>
    </Container>
  );
}
