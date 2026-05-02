import { type KeyboardEvent, useEffect, useState } from "react";
import {
  Box,
  CircularProgress,
  Container,
  Paper,
  Typography,
  Button,
} from "@mui/material";
import { useForm } from "react-hook-form";
import { FormInformacionGeneral } from "../../components/FormInformacionGeneral";
import { SeccionRecursosForm } from "../../components/SeccionRecursosForm";
import { useRecursosForm } from "../../hooks/useRecursosForm";
import {
  FORM_DEFAULT_VALUES,
  SECCIONES_RECURSOS,
  type FormPedidoFormValues,
} from "./formPedidoConfig";
import { useNavigate } from "react-router-dom";
import { apiDocentes, apiLaboratorios, apiRecursos, apiPedidos, type PedidoCreacionPayload } from "../../services/api";

export function FormPedido() {
  const navigate = useNavigate();
  const hoy = new Date();
  const fechaMinima = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, "0")}-${String(hoy.getDate()).padStart(2, "0")}`;
  const minTextoLargo = 3;

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [docentes, setDocentes] = useState<import('../../services/api').Docente[]>([]);
  const [laboratorios, setLaboratorios] = useState<import('../../services/api').Laboratorio[]>([]);
  const [recursosData, setRecursosData] = useState<import('../../services/api').Recurso[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [docentesData, laboratoriosData, recursosData] = await Promise.all([
          apiDocentes.getAll(),
          apiLaboratorios.getAll(),
          apiRecursos.getAll(),
        ]);
        setDocentes(docentesData);
        setLaboratorios(laboratoriosData);
        setRecursosData(recursosData);
      } catch (err) {
        setErrorMsg("Error al cargar los datos. Por favor intente de nuevo.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const {
    control,
    register,
    handleSubmit,
    reset,
    getValues,
    setValue,
    trigger,
    setError,
    clearErrors,
    watch,
    formState: { errors, touchedFields, isSubmitted },
  } = useForm<FormPedidoFormValues>({
    defaultValues: FORM_DEFAULT_VALUES,
    mode: "onTouched",
  });

  const {
    recursosPorSeccion,
    getErrorRecurso,
    getMensajeErrorLista,
    getValidacionRecurso,
    validarRecursosObligatorios,
  } = useRecursosForm({
    control,
    getValues,
    setValue,
    trigger,
    setError,
    clearErrors,
    errors,
    touchedFields,
    isSubmitted,
  });

  const blockMinusKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "-") e.preventDefault();
  };

  const getErrorFormulario = (campo: keyof FormPedidoFormValues) => {
    if (!isSubmitted && !touchedFields[campo]) {
      return "";
    }

    return errors[campo]?.message ?? "";
  };

  const errorFecha = getErrorFormulario("fecha");
  const errorCantidadAlumnos = getErrorFormulario("cantidadAlumnos");
  const errorDocenteId = getErrorFormulario("docenteId");
  const errorActividad = getErrorFormulario("actividad");
  const errorLaboratorioId = getErrorFormulario("laboratorioId");
  const errorJornada = getErrorFormulario("jornada");

  const manejarEnvio = async (data: FormPedidoFormValues) => {
    if (!validarRecursosObligatorios()) {
      return;
    }

    if (!data.jornada || !data.cantidadAlumnos || !data.docenteId || data.docenteId === 0 || !data.laboratorioId || data.laboratorioId === 0) {
      alert("Por favor complete todos los campos obligatorios");
      return;
    }

    try {
      const payload: PedidoCreacionPayload = {
        fecha: data.fecha,
        jornada: data.jornada,
        actividad: data.actividad,
        cantidadAlumnos: Number(data.cantidadAlumnos),
        docenteId: data.docenteId,
        laboratorioId: data.laboratorioId,
        comentarios: data.comentarios,
        equipos: data.equipos.map(r => ({ recursoId: r.recursoId, cantidad: r.cantidad })),
        materiales: data.materiales.map(r => ({ recursoId: r.recursoId, cantidad: r.cantidad })),
        reactivos: data.reactivos.map(r => ({ recursoId: r.recursoId, cantidad: r.cantidad })),
      };

      await apiPedidos.create(payload);

      alert("Pedido creado exitosamente");
      reset(FORM_DEFAULT_VALUES);
      navigate("/pedidos");
    } catch (err) {
      alert("Error al crear el pedido. Por favor intente de nuevo.");
      console.error(err);
    }
  };

  if (loading || !docentes.length || !laboratorios.length) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "50vh" }}>        <CircularProgress />
      </Box>
    );
  }

  if (errorMsg) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Typography color="error" align="center">
          {errorMsg}
        </Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography
        variant="h4"
        component="h2"
        gutterBottom
        align="center"
        sx={{ mb: 4 }}
      >
        Nuevo Pedido de Laboratorio
      </Typography>

      <Paper elevation={20} sx={{ p: 4 }}>
        <form onSubmit={handleSubmit(manejarEnvio)}>
          <FormInformacionGeneral
            control={control}
            register={register}
            errorMessages={{
              fecha: errorFecha,
              cantidadAlumnos: errorCantidadAlumnos,
              docenteId: errorDocenteId,
              actividad: errorActividad,
              laboratorioId: errorLaboratorioId,
              jornada: errorJornada,
            }}
            fechaMinima={fechaMinima}
            minTextoLargo={minTextoLargo}
            blockMinusKey={blockMinusKey}
            docentes={docentes}
            laboratorios={laboratorios}
          />

          {recursosData.length > 0 && SECCIONES_RECURSOS.map((seccion) => {
            const listaError = getMensajeErrorLista(seccion.id);
            const nombreError = getErrorRecurso(seccion.id, "nombre");
            const cantidadError = getErrorRecurso(seccion.id, "cantidad");
            const recursos = recursosPorSeccion[seccion.id] as any;

            return (
              <SeccionRecursosForm
                key={seccion.id}
                seccion={seccion.id}
                titulo={seccion.titulo}
                items={recursos.items}
                append={recursos.append}
                remove={recursos.remove}
                register={register}
                setValue={setValue}
                watch={watch}
                errorLista={listaError}
                errorNombre={nombreError}
                errorCantidad={cantidadError}
                blockMinusKey={blockMinusKey}
                getValidacionRecurso={getValidacionRecurso}
                recursos={recursosData}
              />
            );
          })}

          <Button
            type="submit"
            variant="contained"
            size="large"
            fullWidth
            sx={{ mt: 3 }}
          >
            Crear Pedido
          </Button>
        </form>
      </Paper>
    </Container>
  );
}