import { useState, useEffect, useMemo, useRef } from "react";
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
import { useForm } from "react-hook-form";
import { getRoleHome } from "../../utils/auth";
import { apiDocentes, apiLaboratorios, apiRecursos, apiStock, apiPedidos, apiDisponibilidad, type Recurso } from "../../services/api";
import type { Docente } from "../../types";
import { useRecursosForm } from "../../hooks/useRecursosForm";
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
  const [recursosData, setRecursosData] = useState<Recurso[]>([]);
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

  const [laboratorioDisabled, setLaboratorioDisabled] = useState(true);
  const [laboratorioDisabledMessage, setLaboratorioDisabledMessage] = useState("Seleccione fecha y jornada para ver laboratorios disponibles");
  const [laboratorioError, setLaboratorioError] = useState<string | undefined>();
  const [equiposDisabled, setEquiposDisabled] = useState(true);
  const [equiposDisabledMessage, setEquiposDisabledMessage] = useState("Seleccione un laboratorio para agregar equipos");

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
      try {
        const [docentesData, laboratoriosData, recursosDataResult] = await Promise.all([
          apiDocentes.getAll(),
          apiLaboratorios.getAll(),
          apiRecursos.getAll(),
        ]);
        setDocentes(docentesData);
        setLaboratorios(laboratoriosData);
        setRecursosData(recursosDataResult);

        const stockMap: Record<number, number> = {};
        await Promise.all(
          recursosDataResult.map(async (r) => {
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
        setError("Error al cargar los datos. Por favor intente de nuevo.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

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
    if (submitRef.current) return;
    
    const recursosValidos = validarRecursosObligatorios();
    if (!recursosValidos) {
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
      await apiPedidos.create({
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
        const roleHome = getRoleHome();
        navigate(roleHome === "/docente" ? "/docente/mis-pedidos" : "/pedidos");
      }, 3000);
    } catch (err) {
      setSnackbar({ open: true, message: "Error al crear el pedido. Por favor intente de nuevo.", severity: "error" });
      console.error(err);
      setGuardando(false);
      submitRef.current = false;
    }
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

        <form onSubmit={(e) => { e.preventDefault(); void handleSubmit(onSubmit)(e); }}>
          <InformacionPedido
            control={control}
            errors={errors}
            laboratorios={laboratorios}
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