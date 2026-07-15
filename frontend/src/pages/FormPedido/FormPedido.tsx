import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  CircularProgress,
  Container,
  Paper,
  Typography,
  Alert,
} from "@mui/material";
import { SaveOutlined, PostAddOutlined } from "@mui/icons-material";
import { useForm, useWatch } from "react-hook-form";
import { getCurrentUser } from "../../utils/auth";
import { apiDocentes, apiLaboratorios, apiRecursos, apiStock, apiPedidos, apiActividades, type Recurso, type RecursosAgrupados, type Actividad } from "../../services/api";
import type { Docente, StockRecurso, RecursoItemForm } from "../../types";
import { useRecursosForm } from "../../hooks/useRecursosForm";
import { useInformacionPedido } from "../../hooks/useInformacionPedido";
import { SECCIONES_RECURSOS, type FormPedidoFormValues } from "./formPedidoConfig";
import { InformacionPedido } from "../../components/FormPedidoYEditarPedido/InformacionPedido";
import { SeccionRecursosForm } from "../../components/FormPedidoYEditarPedido/SeccionRecursosForm";
import { useSnackbar } from "../../hooks/useSnackbar";
import { getJornadasDisponibles } from "../../utils/jornadaHorario";
import type { Jornada } from "../../types";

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
  const submitRef = useRef(false);

  const [loading, setLoading] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [docentes, setDocentes] = useState<Docente[]>([]);
  const [laboratorios, setLaboratorios] = useState<{ id: number; nombre: string; capacidad: number; edificio: { id: number; nombre: string; ubicacion: string } }[]>([]);
  const [recursosAgrupados, setRecursosAgrupados] = useState<RecursosAgrupados | null>(null);
  const [stockPorRecurso, setStockPorRecurso] = useState<Record<number, number>>({});
  const [error, setError] = useState<string | null>(null);
  const { mostrarSnackbar } = useSnackbar();

  const recursoUnidadMap = useMemo(() => {
    const map: Record<number, string> = {};
    for (const r of recursosAgrupados?.equipos ?? []) if (r.unidad) map[r.id] = r.unidad;
    for (const r of recursosAgrupados?.materiales ?? []) if (r.unidad) map[r.id] = r.unidad;
    for (const r of recursosAgrupados?.reactivos ?? []) if (r.unidad) map[r.id] = r.unidad;
    return map;
  }, [recursosAgrupados]);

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

  const stockPorRecursoCombinado = useMemo(() => ({
    ...stockPorRecurso,
    ...equiposStockPorRecurso,
  }), [stockPorRecurso, equiposStockPorRecurso]);

  const {
    recursosPorSeccion,
    validarRecursosObligatorios,
    recursoGlobalError,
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
    stockPorRecurso: stockPorRecursoCombinado,
    validarStock: true,
    unidadMap: recursoUnidadMap,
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
    apiActividades.getAll().then((data) => {
      setActividades(data.sort((a, b) => a.nombre.localeCompare(b.nombre)));
    }).catch(() => {});
  }, []);

  const handleActividadChange = (actividadId: number) => {
    setSelectedActividadId(actividadId);
    const actividad = actividades.find((a) => a.id === actividadId);
    if (!actividad) return;

    setValue("actividad", actividad.nombre);

    const labDisponible = actividad.laboratorioId
      && laboratoriosDisponibles.some((l) => l.id === actividad.laboratorioId);

    if (actividad.laboratorioId && labDisponible) {
      aplicarActividad(actividad);
    } else if (actividad.laboratorioId && !labDisponible && watchedFecha && watchedJornada) {
      mostrarSnackbar("El laboratorio de la actividad no está disponible para esa fecha/jornada.", "error");
      setValue("laboratorioId", 0);
      setValue("equipos", []);
      setValue("materiales", []);
      setValue("reactivos", []);
    }
  };

  const aplicarActividad = useCallback((actividad: Actividad) => {
    setValue("laboratorioId", actividad.laboratorioId!);

    const recursoMap = new Map<number, string>();
    const recursoUnidadMap = new Map<number, string | undefined>();
    if (recursosAgrupados) {
      for (const r of recursosAgrupados.equipos) { recursoMap.set(r.id, r.nombre); recursoUnidadMap.set(r.id, r.unidad); }
      for (const r of recursosAgrupados.materiales) { recursoMap.set(r.id, r.nombre); recursoUnidadMap.set(r.id, r.unidad); }
      for (const r of recursosAgrupados.reactivos) { recursoMap.set(r.id, r.nombre); recursoUnidadMap.set(r.id, r.unidad); }
    }

    const equipos: RecursoItemForm[] = [];
    const materiales: RecursoItemForm[] = [];
    const reactivos: RecursoItemForm[] = [];

    for (const r of actividad.recursos) {
      const item: RecursoItemForm = { recursoId: r.recursoId, nombre: recursoMap.get(r.recursoId) ?? "", cantidad: Number(r.cantidad), unidad: recursoUnidadMap.get(r.recursoId) ?? undefined };
      if (r.tipoId === 1) equipos.push(item);
      else if (r.tipoId === 2) materiales.push(item);
      else if (r.tipoId === 3) reactivos.push(item);
    }

    setValue("equipos", equipos);
    setValue("materiales", materiales);
    setValue("reactivos", reactivos);
  }, [recursosAgrupados, setValue]);

  useEffect(() => {
    if (selectedActividadId === 0 || modoActividad !== "predefinida") return;
    if (!watchedFecha || !watchedJornada) return;

    const actividad = actividades.find((a) => a.id === selectedActividadId);
    if (!actividad || !actividad.laboratorioId) return;

    const labDisponible = laboratoriosDisponibles.some((l) => l.id === actividad.laboratorioId);
    const currentLabId = getValues("laboratorioId");

    if (labDisponible && currentLabId !== actividad.laboratorioId) {
      aplicarActividad(actividad);
    }
  }, [selectedActividadId, watchedFecha, watchedJornada, laboratoriosDisponibles, modoActividad, actividades, aplicarActividad, setValue, getValues]);

  const handleOpenModal = (tipo: "equipos" | "materiales" | "reactivos") => {
    setModalAbierto({ ...modalAbierto, [tipo]: true });
  };

  const handleCloseModal = (tipo: "equipos" | "materiales" | "reactivos") => {
    setModalAbierto({ ...modalAbierto, [tipo]: false });
  };

  const handleAgregarRecurso = async (tipo: "equipos" | "materiales" | "reactivos", recurso: Recurso, cantidad: number) => {
    const appendFn = tipo === "equipos" ? recursosPorSeccion.equipo.append : tipo === "materiales" ? recursosPorSeccion.material.append : recursosPorSeccion.reactivo.append;
    const result = await appendFn({ recursoId: recurso.id, nombre: recurso.nombre, cantidad, unidad: recurso.unidad });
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

    const disponibles = getJornadasDisponibles(data.fecha);
    if (!disponibles.includes(data.jornada as Jornada)) {
      mostrarSnackbar("La jornada seleccionada ya no está disponible para esta fecha", "error");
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
        actividadId: selectedActividadId || undefined,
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
      <Paper sx={{ p: 4, mb: 3, borderRadius: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 4 }}>
          <PostAddOutlined color="primary" sx={{ fontSize: 28 }} />
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            Nuevo Pedido de Laboratorio
          </Typography>
        </Box>

        <form onSubmit={(e) => { e.preventDefault(); void handleSubmit(onSubmit, onInvalidSubmit)(e); }}>
          <InformacionPedido
            control={control}
            errors={errors}
            laboratorios={laboratoriosDisponibles}
            docentes={docentes}
            modo="crear"
            modoActividad={modoActividad}
            onModoActividadChange={(val) => {
              setModoActividad(val);
              if (val === "desde_cero") {
                setSelectedActividadId(0);
                setValue("actividad", "");
                setValue("equipos", []);
                setValue("materiales", []);
                setValue("reactivos", []);
              }
            }}
            actividades={actividades}
            selectedActividadId={selectedActividadId}
            onActividadChange={handleActividadChange}
            laboratorioDisabled={laboratorioDisabled}
            laboratorioDisabledMessage={laboratorioDisabledMessage}
            laboratorioError={laboratorioError}
          />

          {SECCIONES_RECURSOS.map((seccion) => {
            const recursos = recursosPorSeccion[seccion.id];

            const disponibles = seccion.id === "equipo" 
              ? equiposDisponibles.filter((r) => !equiposIdsEnUso.includes(r.id) && (equiposStockPorRecurso[r.id] ?? 0) > 0)
              : seccion.id === "material"
              ? (recursosAgrupados?.materiales ?? []).filter((r) => !materialesIdsEnUso.includes(r.id))
              : (recursosAgrupados?.reactivos ?? []).filter((r) => !reactivosIdsEnUso.includes(r.id));

            const color = seccion.id === "equipo" 
              ? 'equipos.main'
              : seccion.id === "material" 
              ? 'materiales.main'
              : 'reactivos.main';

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
                unidadMap={recursoUnidadMap}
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

          {recursoGlobalError && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {recursoGlobalError}
            </Alert>
          )}

          <Box sx={{ mt: 4, display: "flex", justifyContent: "flex-end", gap: 2 }}>
            <Button
              variant="outlined"
              onClick={() => navigate("/pedidos")}
              sx={{ fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'error.main', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' } }}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="outlined"
              startIcon={guardando ? <CircularProgress size={20} color="primary" /> : <SaveOutlined />}
              disabled={guardando || isSubmitting}
              sx={{ fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'primary.main', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' } }}
            >
              {guardando ? "Creando..." : "Crear Pedido"}
            </Button>
          </Box>
        </form>
      </Paper>

    </Container>
  );
}