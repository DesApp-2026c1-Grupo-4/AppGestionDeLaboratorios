import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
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
import { useForm, useWatch } from "react-hook-form";
import { getRoleHome, getCurrentUser } from "../../utils/auth";
import { apiDocentes, apiLaboratorios, apiRecursos, apiStock, apiPedidos, type Recurso, type RecursosAgrupados } from "../../services/api";
import type { Docente, StockRecurso } from "../../types";
import { useRecursosForm } from "../../hooks/useRecursosForm";
import { useInformacionPedido } from "../../hooks/useInformacionPedido";
import { SECCIONES_RECURSOS, type FormPedidoFormValues } from "./formPedidoConfig";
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
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: "success" | "error" }>({
    open: false,
    message: "",
    severity: "success",
  });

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
    setSnackbar({
      open: true,
      message: "Error al crear pedido, complete correctamente los campos",
      severity: "error",
    });
  }, []);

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
    setSnackbar({
      open: true,
      message: "Se eliminaron equipos no disponibles para ese edificio.",
      severity: "error",
    });
  }, []);

  const handleLaboratorioNoDisponibleRemovido = useCallback(() => {
    setSnackbar({
      open: true,
      message: "Se eliminó el laboratorio seleccionado porque no está disponible para la nueva fecha o jornada.",
      severity: "error",
    });
  }, []);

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
    if (submitRef.current) return;
    
    const recursosValidos = validarRecursosObligatorios();
    if (!recursosValidos) {
      mostrarSnackbarErrorGeneral();
      return;
    }

    if (!data.docenteId || data.docenteId === 0) {
      setSnackbar({ open: true, message: "Debe seleccionar un docente", severity: "error" });
      return;
    }

    if (!data.jornada || !data.cantidadAlumnos || !data.laboratorioId || data.laboratorioId === 0) {
      setSnackbar({ open: true, message: "Por favor complete todos los campos obligatorios", severity: "error" });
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
        equipos: data.equipos.map((e) => ({ recursoId: e.recursoId, cantidad: e.cantidad })),
        materiales: data.materiales.map((m) => ({ recursoId: m.recursoId, cantidad: m.cantidad })),
        reactivos: data.reactivos.map((r) => ({ recursoId: r.recursoId, cantidad: r.cantidad })),
      });

      setSnackbar({ open: true, message: "Pedido creado exitosamente", severity: "success" });
      setTimeout(() => {
        navigate(`/pedidos/${created.id}`);
      }, 3000);
    } catch (err) {
      setSnackbar({ open: true, message: "Error al crear el pedido. Por favor intente de nuevo.", severity: "error" });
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

      <Snackbar
        open={snackbar.open}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
}