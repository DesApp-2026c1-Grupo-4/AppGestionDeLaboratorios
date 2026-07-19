import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Box,
  Button,
  CircularProgress,
  Container,
  Paper,
  Typography,
  Alert,
  useTheme,
} from "@mui/material";
import { ArrowBackOutlined, SaveOutlined } from "@mui/icons-material";
import { useForm, useWatch } from "react-hook-form";
import { useSnackbar } from "../../hooks/useSnackbar";
import { getCurrentUser } from "../../utils/auth";
import { apiPedidos, apiRecursos, apiLaboratorios, apiStock, apiActividades, type Recurso, type RecursosAgrupados } from "../../services/api";
import type { PedidoDetalle, StockRecurso, Actividad, RecursoItemForm } from "../../types";
import { useRecursosForm } from "../../hooks/useRecursosForm";
import { useInformacionPedido } from "../../hooks/useInformacionPedido";
import { SECCIONES_RECURSOS, type FormPedidoFormValues } from "../FormPedido/formPedidoConfig";
import { InformacionPedido } from "../../components/FormPedidoYEditarPedido/InformacionPedido";
import { SeccionRecursosForm } from "../../components/FormPedidoYEditarPedido/SeccionRecursosForm";
import { getJornadasDisponibles } from "../../utils/jornadaHorario";
import type { Jornada } from "../../types";
import { UnauthorizedError, ServerError } from "../../components/ErrorDisplay";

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

export function EdicionPedido() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const theme = useTheme();
  const submitRef = useRef(false);

  const currentUser = getCurrentUser();
  const role = currentUser?.role;
  const docenteId = currentUser?.docenteId;
  const backToList = role === "Docente" ? "/docente/mis-pedidos" : "/pedidos";

  const [loading, setLoading] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [pedido, setPedido] = useState<PedidoDetalle | null>(null);
  const [recursosAgrupados, setRecursosAgrupados] = useState<RecursosAgrupados | null>(null);
  const [laboratorios, setLaboratorios] = useState<{ id: number; nombre: string; capacidad: number; edificio: { id: number; nombre: string; ubicacion: string } }[]>([]);
  const [stockPorRecurso, setStockPorRecurso] = useState<Record<number, number>>({});
  const [modalAbierto, setModalAbierto] = useState<{ equipos: boolean; materiales: boolean; reactivos: boolean }>({
    equipos: false,
    materiales: false,
    reactivos: false,
  });
  const [selectedActividad, setSelectedActividad] = useState<Actividad | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { mostrarSnackbar } = useSnackbar();

  const mostrarSnackbarErrorGeneral = useCallback(() => {
    mostrarSnackbar("Error al editar pedido, complete correctamente los campos", "error");
  }, [mostrarSnackbar]);

  const {
    control,
    handleSubmit,
    formState: { errors, touchedFields, isSubmitted, isSubmitting },
    reset,
    getValues,
    setValue,
    trigger,
    setError: setFormError,
    clearErrors,
  } = useForm<FormPedidoFormValues>({
    defaultValues: DEFAULT_VALUES,
    mode: "onChange",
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

  const recursoUnidadMap = useMemo(() => {
    const map: Record<number, string> = {};
    for (const r of recursosAgrupados?.equipos ?? []) if (r.unidad) map[r.id] = r.unidad;
    for (const r of recursosAgrupados?.materiales ?? []) if (r.unidad) map[r.id] = r.unidad;
    for (const r of recursosAgrupados?.reactivos ?? []) if (r.unidad) map[r.id] = r.unidad;
    return map;
  }, [recursosAgrupados]);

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
      if (!id) return;
      try {
        setLoading(true);
        const [pedidoData, recursosAgrupadosData, laboratoriosData] = await Promise.all([
          apiPedidos.getById(Number(id)),
          apiRecursos.getAgrupados(),
          apiLaboratorios.getAll(),
        ]);

        if (pedidoData.estado !== "Pendiente") {
          setError("Este pedido no puede ser editado porque su estado no es Pendiente.");
          setLoading(false);
          return;
        }

        if (role === "Docente" && docenteId && pedidoData.docente.id !== docenteId) {
          setError("No tienes permiso para editar este pedido.");
          setLoading(false);
          return;
        }

        setPedido(pedidoData);
        setRecursosAgrupados(recursosAgrupadosData);
        setLaboratorios(laboratoriosData);

        if (pedidoData.actividadRef?.id) {
          try {
            const allActividades = await apiActividades.getAll();
            const match = allActividades.find((a) => a.id === pedidoData.actividadRef!.id);
            if (match) setSelectedActividad(match);
          } catch { /* ignore */ }
        }

        const equiposPedido = pedidoData.pedidoRecursos
          .filter((pr) => pr.recurso.tipo.nombre === "equipo")
          .map((pr) => ({ recursoId: pr.recurso.id, nombre: pr.recurso.nombre, cantidad: Number(pr.cantidad), unidad: pr.recurso.unidad }));
        const materialesPedido = pedidoData.pedidoRecursos
          .filter((pr) => pr.recurso.tipo.nombre === "material")
          .map((pr) => ({ recursoId: pr.recurso.id, nombre: pr.recurso.nombre, cantidad: Number(pr.cantidad), unidad: pr.recurso.unidad }));
        const reactivosPedido = pedidoData.pedidoRecursos
          .filter((pr) => pr.recurso.tipo.nombre === "reactivo")
          .map((pr) => ({ recursoId: pr.recurso.id, nombre: pr.recurso.nombre, cantidad: Number(pr.cantidad), unidad: pr.recurso.unidad }));

        reset({
          ...DEFAULT_VALUES,
          fecha: pedidoData.fecha,
          cantidadAlumnos: String(pedidoData.cantidadAlumnos) as FormPedidoFormValues["cantidadAlumnos"],
          actividad: pedidoData.actividad,
          laboratorioId: pedidoData.laboratorio.id ?? 0,
          jornada: pedidoData.jornada,
          comentarios: pedidoData.comentarios || "",
          docenteId: pedidoData.docente.id,
          equipos: equiposPedido as FormPedidoFormValues["equipos"],
          materiales: materialesPedido as FormPedidoFormValues["materiales"],
          reactivos: reactivosPedido as FormPedidoFormValues["reactivos"],
        });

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
        setError(err instanceof Error ? err.message : "Error al cargar el pedido");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, reset, role, docenteId]);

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
    if (!selectedActividad || !selectedActividad.laboratorioId) return;
    if (!watchedFecha || !watchedJornada) return;

    const labDisponible = laboratoriosDisponibles.some((l) => l.id === selectedActividad.laboratorioId);
    const currentLabId = getValues("laboratorioId");

    if (labDisponible && currentLabId !== selectedActividad.laboratorioId) {
      aplicarActividad(selectedActividad);
    }
  }, [selectedActividad, watchedFecha, watchedJornada, laboratoriosDisponibles, aplicarActividad, setValue, getValues]);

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
    if (!pedido) return;
    if (submitRef.current) return;

    if (!validarRecursosObligatorios()) {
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
      await apiPedidos.update(pedido.id, {
        fecha: data.fecha,
        jornada: data.jornada,
        actividad: data.actividad,
        cantidadAlumnos: Number(data.cantidadAlumnos),
        comentarios: comentariosValue,
        laboratorioId: data.laboratorioId as number,
        actividadId: pedido.actividadRef?.id || undefined,
        equipos: data.equipos.map((e) => ({ recursoId: e.recursoId, cantidad: Number(e.cantidad) })),
        materiales: data.materiales.map((m) => ({ recursoId: m.recursoId, cantidad: Number(m.cantidad) })),
        reactivos: data.reactivos.map((r) => ({ recursoId: r.recursoId, cantidad: Number(r.cantidad) })),
      });

      mostrarSnackbar("Pedido actualizado correctamente", "success");
      setTimeout(() => navigate(`/pedidos/${pedido.id}`), 3000);
    } catch (err) {
      mostrarSnackbar(err instanceof Error ? err.message : "Error al guardar los cambios", "error");
      setGuardando(false);
      submitRef.current = false;
    }
  };

  const onInvalidSubmit = () => {
    mostrarSnackbarErrorGeneral();
  };

  if (loading) {
    return (
      <Container sx={{ display: "flex", justifyContent: "center", py: 8 }}>
        <CircularProgress />
      </Container>
    );
  }

  if (error) {
    const isPermisoError = error.includes("permiso");
    const isEstadoError = error.includes("estado no es Pendiente");
    
    if (isPermisoError) {
      return <UnauthorizedError onGoBack={() => navigate(backToList)} />;
    }
    if (isEstadoError) {
      return <ServerError message={error} onGoBack={() => navigate(backToList)} showRetry={false} />;
    }
    return <ServerError message={error} onRetry={() => window.location.reload()} onGoBack={() => navigate(backToList)} />;
  }

  const equiposIdsEnUso = getValues("equipos").map((e) => e.recursoId);
  const materialesIdsEnUso = getValues("materiales").map((m) => m.recursoId);
  const reactivosIdsEnUso = getValues("reactivos").map((r) => r.recursoId);

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Button startIcon={<ArrowBackOutlined />} onClick={() => navigate(backToList)} sx={{ mb: 2 }}>
        Volver a la lista
      </Button>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h5" sx={{ mb: 3, fontWeight: 700 }}>
          Editar Pedido
        </Typography>

        <form onSubmit={(e) => { e.preventDefault(); void handleSubmit(onSubmit, onInvalidSubmit)(e); }}>
          <InformacionPedido
            control={control}
            errors={errors}
            laboratorios={laboratoriosDisponibles}
            modo="editar"
            nombreDocente={pedido?.docente.nombre || ""}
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
              ? theme.palette.equipos.main 
              : seccion.id === "material" 
              ? theme.palette.materiales.main 
              : theme.palette.reactivos.main;

            const tipoKey = seccion.id === "equipo" ? "equipos" : seccion.id === "material" ? "materiales" : "reactivos";
            const cantidadMinima = seccion.obligatorio ? 1 : 0;
            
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
                cantidadMinima={cantidadMinima}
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
              onClick={() => navigate(backToList)}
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
              {guardando ? "Guardando..." : "Guardar Cambios"}
            </Button>
          </Box>
        </form>
      </Paper>

    </Container>
  );
}