import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  CircularProgress,
  Container,
  Paper,
  Typography,
  RadioGroup,
  Radio,
  FormControlLabel,
  FormControl,
  FormLabel,
  Select,
  MenuItem,
  useTheme,
} from "@mui/material";
import { ArrowBack, Save } from "@mui/icons-material";
import { useForm, useWatch } from "react-hook-form";
import { getRoleHome, getCurrentUser } from "../../utils/auth";
import { apiDocentes, apiLaboratorios, apiRecursos, apiStock, apiPedidos, apiActividades, type Recurso, type RecursosAgrupados, type Actividad } from "../../services/api";
import type { Docente, StockRecurso, RecursoItemForm } from "../../types";
import { useRecursosForm } from "../../hooks/useRecursosForm";
import { useInformacionPedido } from "../../hooks/useInformacionPedido";
import { SECCIONES_RECURSOS, type FormPedidoFormValues } from "./formPedidoConfig";
import { InformacionPedido } from "../../components/FormPedidoYEditarPedido/InformacionPedido";
import { SeccionRecursosForm } from "../../components/FormPedidoYEditarPedido/SeccionRecursosForm";
import { useSnackbar } from "../../hooks/useSnackbar";

const DEFAULT_VALUES: FormPedidoFormValues = {
  fecha: "",
  actividad: "",
  laboratorioId: 0,
  jornada: "",
  cantidadAlumnos: "",
  docenteId: 0,
  comentarios: "",
  equipos: [],
  materiales: [],
  reactivos: [],
  equipoDraft: { recursoId: 0, nombre: "", cantidad: "" },
  materialDraft: { recursoId: 0, nombre: "", cantidad: "" },
  reactivoDraft: { recursoId: 0, nombre: "", cantidad: "" },
};

export function FormPedido() {
  const navigate = useNavigate();
  const theme = useTheme();
  const submitRef = useRef(false);

  const [loading, setLoading] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [docentes, setDocentes] = useState<Docente[]>([]);
  const [laboratorios, setLaboratorios] = useState<{ id: number; nombre: string; capacidad: number; edificio: { id: number; nombre: string; ubicacion: string } }[]>([]);
  const [recursosAgrupados, setRecursosAgrupados] = useState<RecursosAgrupados | null>(null);
  const [stockPorRecurso, setStockPorRecurso] = useState<Record<number, number>>({});
  const [error, setError] = useState<string | null>(null);
  const { mostrarSnackbar } = useSnackbar();

  const [modoActividad, setModoActividad] = useState<"desde_cero" | "predefinida">("desde_cero");
  const [actividades, setActividades] = useState<Actividad[]>([]);
  const [selectedActividadId, setSelectedActividadId] = useState<number>(0);

  const [modalAbierto, setModalAbierto] = useState<{ equipos: boolean; materiales: boolean; reactivos: boolean }>({
    equipos: false,
    materiales: false,
    reactivos: false,
  });

  const {
    control,
    handleSubmit,
    formState: { errors, touchedFields, isSubmitted, isSubmitting },
    getValues,
    setValue,
    trigger,
    setError: setFormError,
    clearErrors,
  } = useForm<FormPedidoFormValues>({
    defaultValues: DEFAULT_VALUES,
    mode: "onChange",
  });

  const mostrarSnackbarErrorGeneral = useCallback(() => {
    mostrarSnackbar("Error al crear pedido, complete correctamente los campos", "error");
  }, [mostrarSnackbar]);

  const {
    recursosPorSeccion,
    getMensajeErrorLista,
    validarRecursosObligatorios,
  } = useRecursosForm({
    control,
    getValues,
    setValue,
    trigger,
    setError: setFormError,
    clearErrors,
    errors,
    touchedFields,
    isSubmitted,
    stockPorRecurso,
    validarStock: true,
  });

  const handleEquiposNoDisponiblesRemovidos = useCallback(() => {
    mostrarSnackbar("Se eliminaron equipos no disponibles para ese edificio.", "error");
  }, [mostrarSnackbar]);

  const handleLaboratorioNoDisponibleRemovido = useCallback(() => {
    mostrarSnackbar("Se eliminó el laboratorio seleccionado porque no está disponible para la nueva fecha o jornada.", "error");
  }, [mostrarSnackbar]);

  const watchedFecha = useWatch({ control, name: "fecha" }) as string;
  const watchedJornada = useWatch({ control, name: "jornada" }) as string;
  const watchedLaboratorioId = (useWatch({ control, name: "laboratorioId" }) as number) || 0;

  const {
    laboratorioDisabled,
    laboratorioDisabledMessage,
    laboratorioError,
    laboratoriosDisponibles,
    equiposDisabled,
    equiposDisabledMessage,
    equiposDisponibles,
    equiposStockPorRecurso,
  } = useInformacionPedido({
    fecha: watchedFecha,
    jornada: watchedJornada,
    laboratorioId: watchedLaboratorioId,
    getValues,
    setValue,
    laboratorios,
    onEquiposNoDisponiblesRemovidos: handleEquiposNoDisponiblesRemovidos,
    onLaboratorioNoDisponibleRemovido: handleLaboratorioNoDisponibleRemovido,
  });


  useEffect(() => {
    const fetchData = async () => {
      try {
        const [docentesData, laboratoriosData, recursosAgrupadosData] = await Promise.all([
          apiDocentes.getAll(),
          apiLaboratorios.getAll(),
          apiRecursos.getAgrupados(),
        ]);
        setDocentes(docentesData);
        setLaboratorios(laboratoriosData);
        setRecursosAgrupados(recursosAgrupadosData);

        const currentUser = getCurrentUser();
        if (currentUser?.role === "Docente") {
          setValue("docenteId", currentUser.docenteId ?? 0, { shouldDirty: false, shouldValidate: false });
        }

        const todosRecursos = [
          ...recursosAgrupadosData.equipos,
          ...recursosAgrupadosData.materiales,
          ...recursosAgrupadosData.reactivos,
        ];

        const stockMap: Record<number, number> = {};
        await Promise.all(
          todosRecursos.map(async (r) => {
            try {
              const stockRecords = await apiStock.getByRecursoId(r.id) as StockRecurso[] | null;
              const total = Array.isArray(stockRecords)
                ? stockRecords.reduce((acc, s: StockRecurso) => acc + (s.cantidadActual ?? 0), 0)
                : 0;
              stockMap[r.id] = total;
            } catch {
              stockMap[r.id] = 0;
            }
          })
        );
        setStockPorRecurso(stockMap);
      } catch (err) {
        setError("Error al cargar los datos. Por favor intente de nuevo.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [setValue]);

  useEffect(() => {
    apiActividades.getAll().then(setActividades).catch(() => {});
  }, []);

  const handleActividadChange = (actividadId: number) => {
    setSelectedActividadId(actividadId);
    const actividad = actividades.find((a) => a.id === actividadId);
    if (!actividad) return;

    setValue("actividad", actividad.nombre);

    if (actividad.laboratorioId) {
      setValue("laboratorioId", actividad.laboratorioId);
    }

    const equipos: RecursoItemForm[] = [];
    const materiales: RecursoItemForm[] = [];
    const reactivos: RecursoItemForm[] = [];

    for (const r of actividad.recursos) {
      const item: RecursoItemForm = { recursoId: r.recursoId, nombre: "", cantidad: Number(r.cantidad) };
      if (r.tipoId === 1) equipos.push(item);
      else if (r.tipoId === 2) materiales.push(item);
      else if (r.tipoId === 3) reactivos.push(item);
    }

    setValue("equipos", equipos);
    setValue("materiales", materiales);
    setValue("reactivos", reactivos);
  };

  const handleOpenModal = (tipo: "equipos" | "materiales" | "reactivos") => {
    setModalAbierto({ ...modalAbierto, [tipo]: true });
  };

  const handleCloseModal = (tipo: "equipos" | "materiales" | "reactivos") => {
    setModalAbierto({ ...modalAbierto, [tipo]: false });
  };

  const handleAgregarRecurso = async (tipo: "equipos" | "materiales" | "reactivos", recurso: Recurso, cantidad: number) => {
    const appendFn = tipo === "equipos" ? recursosPorSeccion.equipo.append : tipo === "materiales" ? recursosPorSeccion.material.append : recursosPorSeccion.reactivo.append;
    const result = await appendFn({ recursoId: recurso.id, nombre: recurso.nombre, cantidad });
    if (!result) {
      mostrarSnackbar("No se pudo agregar el recurso. Verifique que no esté duplicado y tenga stock disponible.", "error");
    }
    handleCloseModal(tipo);
  };

  const onSubmit = async (data: FormPedidoFormValues) => {
    if (submitRef.current) return;
    
    const recursosValidos = validarRecursosObligatorios();
    if (!recursosValidos) {
      mostrarSnackbarErrorGeneral();
      return;
    }

    if (!data.docenteId || data.docenteId === 0) {
      mostrarSnackbar("Debe seleccionar un docente", "error");
      return;
    }

    if (!data.jornada || !data.cantidadAlumnos || !data.laboratorioId || data.laboratorioId === 0) {
      mostrarSnackbar("Por favor complete todos los campos obligatorios", "error");
      return;
    }

    const comentariosValue = data.comentarios?.trim() === "" ? undefined : data.comentarios?.trim();

    submitRef.current = true;
    setGuardando(true);
    try {
      const created = await apiPedidos.create({
        fecha: data.fecha,
        jornada: data.jornada,
        actividad: data.actividad,
        cantidadAlumnos: Number(data.cantidadAlumnos),
        docenteId: data.docenteId,
        laboratorioId: data.laboratorioId,
        comentarios: comentariosValue,
        equipos: data.equipos.map((e) => ({ recursoId: e.recursoId, cantidad: Number(e.cantidad) })),
        materiales: data.materiales.map((m) => ({ recursoId: m.recursoId, cantidad: Number(m.cantidad) })),
        reactivos: data.reactivos.map((r) => ({ recursoId: r.recursoId, cantidad: Number(r.cantidad) })),
      });

      mostrarSnackbar("Pedido creado exitosamente", "success");
      setTimeout(() => {
        navigate(`/pedidos/${created.id}`);
      }, 3000);
    } catch (err) {
      mostrarSnackbar("Error al crear el pedido. Por favor intente de nuevo.", "error");
      console.error(err);
      setGuardando(false);
      submitRef.current = false;
    }
  };

  const onInvalidSubmit = () => {
    mostrarSnackbarErrorGeneral();
    validarRecursosObligatorios();
  };

  if (loading) {
    return (
      <Container sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "50vh" }}>
        <CircularProgress />
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Typography color="error" align="center">{error}</Typography>
      </Container>
    );
  }

  const equiposIdsEnUso = getValues("equipos").map((e) => e.recursoId);
  const materialesIdsEnUso = getValues("materiales").map((m) => m.recursoId);
  const reactivosIdsEnUso = getValues("reactivos").map((r) => r.recursoId);

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Button startIcon={<ArrowBack />} onClick={() => navigate(getRoleHome())} sx={{ mb: 2 }}>
        Volver al inicio
      </Button>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h5" sx={{ mb: 3, fontWeight: 700 }}>
          Nuevo Pedido de Laboratorio
        </Typography>

        <form onSubmit={(e) => { e.preventDefault(); void handleSubmit(onSubmit, onInvalidSubmit)(e); }}>
          <Paper sx={{ p: 2, mb: 3, bgcolor: "grey.50" }}>
            <FormControl component="fieldset">
              <FormLabel component="legend" sx={{ fontWeight: 600, mb: 1 }}>
                Modo de creación
              </FormLabel>
              <RadioGroup
                value={modoActividad}
                onChange={(e) => {
                  const val = e.target.value as "desde_cero" | "predefinida";
                  setModoActividad(val);
                  if (val === "desde_cero") {
                    setSelectedActividadId(0);
                    setValue("actividad", "");
                    setValue("equipos", []);
                    setValue("materiales", []);
                    setValue("reactivos", []);
                  }
                }}
                row
              >
                <FormControlLabel value="desde_cero" control={<Radio size="small" />} label="Crear desde cero" />
                <FormControlLabel value="predefinida" control={<Radio size="small" />} label="Usar actividad predefinida" />
              </RadioGroup>
            </FormControl>

            {modoActividad === "predefinida" && (
              <FormControl fullWidth sx={{ mt: 1.5 }}>
                <Select
                  value={selectedActividadId}
                  onChange={(e) => handleActividadChange(e.target.value as number)}
                  displayEmpty
                  size="small"
                >
                  <MenuItem value={0} disabled>Seleccionar actividad...</MenuItem>
                  {actividades.map((a) => (
                    <MenuItem key={a.id} value={a.id}>{a.nombre}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}
          </Paper>

          <InformacionPedido
            control={control}
            errors={errors}
            laboratorios={laboratoriosDisponibles}
            docentes={docentes}
            modo="crear"
            laboratorioDisabled={laboratorioDisabled}
            laboratorioDisabledMessage={laboratorioDisabledMessage}
            laboratorioError={laboratorioError}
          />

          {SECCIONES_RECURSOS.map((seccion) => {
            const recursos = recursosPorSeccion[seccion.id];
            const listaError = getMensajeErrorLista(seccion.id);

            const disponibles = seccion.id === "equipo" 
              ? equiposDisponibles.filter((r) => !equiposIdsEnUso.includes(r.id))
              : seccion.id === "material"
              ? (recursosAgrupados?.materiales ?? []).filter((r) => !materialesIdsEnUso.includes(r.id))
              : (recursosAgrupados?.reactivos ?? []).filter((r) => !reactivosIdsEnUso.includes(r.id));

            const color = seccion.id === "equipo" 
              ? theme.palette.equipos.main 
              : seccion.id === "material" 
              ? theme.palette.materiales.main 
              : theme.palette.reactivos.main;

            const tipoKey = seccion.id === "equipo" ? "equipos" : seccion.id === "material" ? "materiales" : "reactivos";

            return (
              <SeccionRecursosForm
                key={seccion.id}
                seccion={seccion}
                titulo={seccion.titulo}
                items={recursos.items}
                remove={recursos.remove}
                updateCantidad={recursos.update}
                recursosDisponibles={disponibles}
                stockPorRecurso={seccion.id === "equipo" ? equiposStockPorRecurso : stockPorRecurso}
                errorLista={listaError}
                color={color}
                modalOpen={modalAbierto[tipoKey]}
                onOpenModal={() => handleOpenModal(tipoKey)}
                onCloseModal={() => handleCloseModal(tipoKey)}
                onConfirmAdd={(recurso, cantidad) => handleAgregarRecurso(tipoKey, recurso, cantidad)}
                agregarDisabled={seccion.id === "equipo" ? equiposDisabled : false}
                agregarDisabledMessage={seccion.id === "equipo" ? equiposDisabledMessage : undefined}
              />
            );
          })}

          <Box sx={{ mt: 4, display: "flex", justifyContent: "flex-end", gap: 2 }}>
            <Button variant="outlined" onClick={() => navigate("/pedidos")}>
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="contained"
              startIcon={guardando ? <CircularProgress size={20} color="inherit" /> : <Save />}
              disabled={guardando || isSubmitting}
            >
              {guardando ? "Creando..." : "Crear Pedido"}
            </Button>
          </Box>
        </form>
      </Paper>

    </Container>
  );
}