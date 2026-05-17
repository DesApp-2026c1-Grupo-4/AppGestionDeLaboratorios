import { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Box,
  Button,
  CircularProgress,
  Container,
  Paper,
  Typography,
  Alert,
  Snackbar,
  useTheme,
} from "@mui/material";
import { ArrowBack, Save } from "@mui/icons-material";
import { useForm } from "react-hook-form";
import { apiPedidos, apiRecursos, apiLaboratorios, apiStock, apiDisponibilidad, type Recurso } from "../../services/api";
import type { PedidoDetalle } from "../../types";
import { useRecursosForm } from "../../hooks/useRecursosForm";
import { SECCIONES_RECURSOS, type FormPedidoFormValues } from "../FormPedido/formPedidoConfig";
import { InformacionPedido } from "../../components/FormPedidoYEditarPedido/InformacionPedido";
import { SeccionRecursosForm } from "../../components/FormPedidoYEditarPedido/SeccionRecursosForm";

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

  const [loading, setLoading] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [pedido, setPedido] = useState<PedidoDetalle | null>(null);
  const [recursosData, setRecursosData] = useState<Recurso[]>([]);
  const [laboratorios, setLaboratorios] = useState<{ id: number; nombre: string; capacidad: number; edificio: { id: number; nombre: string; ubicacion: string } }[]>([]);
  const [stockPorRecurso, setStockPorRecurso] = useState<Record<number, number>>({});
  const [modalAbierto, setModalAbierto] = useState<{ equipos: boolean; materiales: boolean; reactivos: boolean }>({
    equipos: false,
    materiales: false,
    reactivos: false,
  });
  const [laboratorioDisabled, setLaboratorioDisabled] = useState(true);
  const [laboratorioDisabledMessage, setLaboratorioDisabledMessage] = useState("Seleccione fecha y jornada para ver laboratorios disponibles");
  const [laboratorioError, setLaboratorioError] = useState<string | undefined>();
  const [equiposDisabled, setEquiposDisabled] = useState(true);
  const [equiposDisabledMessage, setEquiposDisabledMessage] = useState("Seleccione un laboratorio para agregar equipos");
  const [error, setError] = useState<string | null>(null);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: "success" | "error" }>({
    open: false,
    message: "",
    severity: "success",
  });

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

  const recursosEquipos = useMemo(() => recursosData.filter((r) => r.tipo.nombre === "equipo"), [recursosData]);
  const recursosMateriales = useMemo(() => recursosData.filter((r) => r.tipo.nombre === "material"), [recursosData]);
  const recursosReactivos = useMemo(() => recursosData.filter((r) => r.tipo.nombre === "reactivo"), [recursosData]);

  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const [pedidoData, recursosData, laboratoriosData] = await Promise.all([
          apiPedidos.getById(Number(id)),
          apiRecursos.getAll(),
          apiLaboratorios.getAll(),
        ]);

        if (pedidoData.estado !== "Pendiente") {
          setError("Este pedido no puede ser editado porque su estado no es Pendiente.");
          setLoading(false);
          return;
        }

        setPedido(pedidoData);
        setRecursosData(recursosData);
        setLaboratorios(laboratoriosData);

        const equiposPedido = pedidoData.pedidoRecursos
          .filter((pr) => pr.recurso.tipo.nombre === "equipo")
          .map((pr) => ({ recursoId: pr.recurso.id, nombre: pr.recurso.nombre, cantidad: pr.cantidad }));
        const materialesPedido = pedidoData.pedidoRecursos
          .filter((pr) => pr.recurso.tipo.nombre === "material")
          .map((pr) => ({ recursoId: pr.recurso.id, nombre: pr.recurso.nombre, cantidad: pr.cantidad }));
        const reactivosPedido = pedidoData.pedidoRecursos
          .filter((pr) => pr.recurso.tipo.nombre === "reactivo")
          .map((pr) => ({ recursoId: pr.recurso.id, nombre: pr.recurso.nombre, cantidad: pr.cantidad }));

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

        const todosRecursos = recursosData.filter(r => r.tipo.nombre === "equipo" || r.tipo.nombre === "material" || r.tipo.nombre === "reactivo");
        
        const stockMap: Record<number, number> = {};
        await Promise.all(
          todosRecursos.map(async (r) => {
            try {
              const stock = await apiStock.getByRecursoId(r.id);
              stockMap[r.id] = stock?.cantidadActual ?? 0;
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
  }, [id, reset]);

  useEffect(() => {
    const fetchLaboratoriosDisponibles = async () => {
      const fecha = getValues("fecha");
      const jornada = getValues("jornada");

      if (!fecha || !jornada) {
        setLaboratorioDisabled(true);
        setLaboratorioDisabledMessage("Seleccione fecha y jornada para ver laboratorios disponibles");
        setLaboratorioError(undefined);
        return;
      }

      try {
        const response = await apiDisponibilidad.getLaboratorios(fecha, jornada);
        setLaboratorioDisabled(false);
        setLaboratorioDisabledMessage("");

        const laboratorioId = getValues("laboratorioId");
        if (laboratorioId && laboratorioId !== 0) {
          const labDisponible = response.laboratorios.find(l => l.id === laboratorioId && l.disponible);
          if (!labDisponible) {
            setLaboratorioError(`El laboratorio ya está reservado para el ${fecha} en la jornada ${jornada}. Seleccione otro laboratorio.`);
            setValue("laboratorioId", 0);
          } else {
            setLaboratorioError(undefined);
          }
        }
      } catch (err) {
        console.error("Error al cargar laboratorios disponibles:", err);
        setLaboratorioDisabled(true);
        setLaboratorioDisabledMessage("Error al cargar laboratorios. Intente de nuevo.");
      }
    };

    fetchLaboratoriosDisponibles();
  }, [getValues("fecha"), getValues("jornada"), setValue]);

  useEffect(() => {
    const laboratorioId = getValues("laboratorioId");
    if (!laboratorioId || laboratorioId === 0) {
      setEquiposDisabled(true);
      setEquiposDisabledMessage("Seleccione un laboratorio para agregar equipos");
    } else {
      setEquiposDisabled(false);
      setEquiposDisabledMessage("");
    }
  }, [getValues("laboratorioId")]);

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
      setSnackbar({ open: true, message: "No se pudo agregar el recurso. Verifique que no esté duplicado y tenga stock disponible.", severity: "error" });
    }
    handleCloseModal(tipo);
  };

  const onSubmit = async (data: FormPedidoFormValues) => {
    if (!pedido) return;
    if (submitRef.current) return;

    if (!validarRecursosObligatorios()) {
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
        equipos: data.equipos.map((e) => ({ recursoId: e.recursoId, cantidad: e.cantidad })),
        materiales: data.materiales.map((m) => ({ recursoId: m.recursoId, cantidad: m.cantidad })),
        reactivos: data.reactivos.map((r) => ({ recursoId: r.recursoId, cantidad: r.cantidad })),
      });

      setSnackbar({ open: true, message: "Pedido actualizado correctamente", severity: "success" });
      setTimeout(() => navigate(`/pedidos/${pedido.id}`), 3000);
    } catch (err) {
      setSnackbar({ open: true, message: err instanceof Error ? err.message : "Error al guardar los cambios", severity: "error" });
      setGuardando(false);
      submitRef.current = false;
    }
  };

  if (loading) {
    return (
      <Container sx={{ display: "flex", justifyContent: "center", py: 8 }}>
        <CircularProgress />
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>
        <Button startIcon={<ArrowBack />} onClick={() => navigate(-1)}>
          Volver
        </Button>
      </Container>
    );
  }

  const equiposIdsEnUso = getValues("equipos").map((e) => e.recursoId);
  const materialesIdsEnUso = getValues("materiales").map((m) => m.recursoId);
  const reactivosIdsEnUso = getValues("reactivos").map((r) => r.recursoId);

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Button startIcon={<ArrowBack />} onClick={() => navigate("/pedidos")} sx={{ mb: 2 }}>
        Volver a la lista
      </Button>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h5" sx={{ mb: 3, fontWeight: 700 }}>
          Editar Pedido
        </Typography>

        <form onSubmit={(e) => { e.preventDefault(); void handleSubmit(onSubmit)(e); }}>
          <InformacionPedido
            control={control}
            errors={errors}
            laboratorios={laboratorios}
            modo="editar"
            nombreDocente={pedido?.docente.nombre || ""}
            laboratorioDisabled={laboratorioDisabled}
            laboratorioDisabledMessage={laboratorioDisabledMessage}
            laboratorioError={laboratorioError}
          />

          {SECCIONES_RECURSOS.map((seccion) => {
            const recursos = recursosPorSeccion[seccion.id];
            const listaError = getMensajeErrorLista(seccion.id);

            const disponibles = seccion.id === "equipo" 
              ? recursosEquipos.filter((r) => !equiposIdsEnUso.includes(r.id))
              : seccion.id === "material"
              ? recursosMateriales.filter((r) => !materialesIdsEnUso.includes(r.id))
              : recursosReactivos.filter((r) => !reactivosIdsEnUso.includes(r.id));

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
                stockPorRecurso={stockPorRecurso}
                errorLista={listaError}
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
              {guardando ? "Guardando..." : "Guardar Cambios"}
            </Button>
          </Box>
        </form>
      </Paper>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
}