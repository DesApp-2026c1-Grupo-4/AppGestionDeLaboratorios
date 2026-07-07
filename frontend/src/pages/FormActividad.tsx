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
  TextField,
  Typography,
} from "@mui/material";
import { ArrowBackOutlined, BiotechOutlined } from "@mui/icons-material";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Controller, useForm } from "react-hook-form";
import { apiActividades, apiLaboratorios, apiRecursos, apiStock } from "../services/api";
import { SeccionRecursosForm, type RecursoItem } from "../components/FormPedidoYEditarPedido/SeccionRecursosForm";
import { useSnackbar } from "../hooks/useSnackbar";
import type { Recurso, StockRecurso } from "../types";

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
  const [allRecursos, setAllRecursos] = useState<Recurso[]>([]);
  const [stockMap, setStockMap] = useState<Record<number, number>>({});
  const [recursosData, setRecursosData] = useState<{
    id: string; recursoId: number; tipoId: number;
    nombre: string; tipoNombre: string; cantidad: number;
  }[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({ defaultValues: { nombre: "", descripcion: "", laboratorioId: 0 } });

  useEffect(() => {
    const init = async () => {
      try {
        const [labs, recursos, stock] = await Promise.all([
          apiLaboratorios.getAll(),
          apiRecursos.getAll(),
          apiStock.getAgrupados(),
        ]);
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
        setStockMap(map);

        if (isEditing) {
          const actividad = await apiActividades.getById(Number(id));
          reset({
            nombre: actividad.nombre,
            descripcion: actividad.descripcion ?? "",
            laboratorioId: actividad.laboratorioId ?? 0,
          });
          setRecursosData(
            actividad.recursos.map((r) => {
              const recurso = recursos.find((re) => re.id === r.recursoId);
              return {
                id: crypto.randomUUID(),
                recursoId: r.recursoId,
                tipoId: r.tipoId,
                nombre: recurso?.nombre ?? `Recurso #${r.recursoId}`,
                tipoNombre: recurso?.tipo?.nombre ?? "",
                cantidad: r.cantidad,
              };
            })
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

  const recursosItems: RecursoItem[] = useMemo(
    () =>
      recursosData.map((r) => ({
        id: r.id,
        recursoId: r.recursoId,
        nombre: r.nombre,
        cantidad: r.cantidad,
        tipoNombre: r.tipoNombre,
      })),
    [recursosData],
  );

  const recursosDisponibles = useMemo(
    () => allRecursos.filter((r) => !recursosData.some((rd) => rd.recursoId === r.id)),
    [allRecursos, recursosData],
  );

  const handleOpenModal = useCallback(() => setModalOpen(true), []);
  const handleCloseModal = useCallback(() => setModalOpen(false), []);

  const handleConfirmAdd = useCallback(
    (recurso: Recurso, cantidad: number) => {
      setRecursosData((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          recursoId: recurso.id,
          tipoId: recurso.tipo?.id ?? 0,
          nombre: recurso.nombre,
          tipoNombre: recurso.tipo?.nombre ?? "",
          cantidad,
        },
      ]);
      setModalOpen(false);
    },
    [],
  );

  const handleRemove = useCallback((index: number) => {
    setRecursosData((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const handleUpdateCantidad = useCallback((index: number, cantidad: number) => {
    setRecursosData((prev) =>
      prev.map((item, i) => (i === index ? { ...item, cantidad } : item)),
    );
  }, []);

  const onSubmit = async (data: FormValues) => {
    if (recursosData.length === 0) {
      mostrarSnackbar("Debe agregar al menos un recurso.", "error");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        nombre: data.nombre,
        descripcion: data.descripcion || undefined,
        laboratorioId: data.laboratorioId,
        recursos: recursosData.map((r) => ({
          recursoId: r.recursoId,
          tipoId: r.tipoId,
          cantidad: r.cantidad,
        })),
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
                rules={{
                  validate: (v) => v > 0 || "Debe seleccionar un laboratorio",
                }}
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

          <Paper sx={{ p: 3 }}>
            <SeccionRecursosForm
              seccion={{ id: "actividad", titulo: "Recursos Necesarios", obligatorio: false }}
              titulo="Recursos"
              items={recursosItems}
              remove={recursosItems.length > 0 ? handleRemove : undefined}
              updateCantidad={handleUpdateCantidad}
              recursosDisponibles={recursosDisponibles}
              stockPorRecurso={stockMap}
              unidadMap={{}}
              color="primary.main"
              icon={<BiotechOutlined color="primary" />}
              chipColor="primary"
              modalOpen={modalOpen}
              onOpenModal={handleOpenModal}
              onCloseModal={handleCloseModal}
              onConfirmAdd={handleConfirmAdd}
            />
          </Paper>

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
