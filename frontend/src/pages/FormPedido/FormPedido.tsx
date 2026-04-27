import { type KeyboardEvent } from "react";
import {
  Container,
  Paper,
  Typography,
  Button,
} from "@mui/material";
import { useForm } from "react-hook-form";
import { type FormularioPedido, type Jornada, type RecursoItem } from "../../types";
import { FormInformacionGeneral } from "../../components/FormInformacionGeneral";
import { SeccionRecursos } from "../../components/SeccionRecursosForm";
import { useRecursosForm } from "../../hooks/useRecursosForm";
import {
  FORM_DEFAULT_VALUES,
  SECCIONES_RECURSOS,
  type FormPedidoFormValues,
} from "./formPedidoConfig";
import { addPedido } from "../../mocks/pedidos";
import { addPedidoDetalle } from "../../mocks/pedidoDetalle";
import { useNavigate } from "react-router-dom";

export function FormPedido() {
  const navigate = useNavigate();
  const hoy = new Date();
  const fechaMinima = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, "0")}-${String(hoy.getDate()).padStart(2, "0")}`;
  const minTextoLargo = 3;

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

  const getErrorFormulario = (campo: keyof FormularioPedido) => {
    if (!isSubmitted && !touchedFields[campo]) {
      return "";
    }

    return errors[campo]?.message ?? "";
  };

  const errorFecha = getErrorFormulario("fecha");
  const errorCantidadAlumnos = getErrorFormulario("cantidadAlumnos");
  const errorNombreProfesor = getErrorFormulario("nombreProfesor");
  const errorActividad = getErrorFormulario("actividad");
  const errorLaboratorio = getErrorFormulario("laboratorio");
  const errorJornada = getErrorFormulario("jornada");


  const manejarEnvio = (data: FormPedidoFormValues) => {
    if (!validarRecursosObligatorios()) {
      return;
    }

    if (!data.jornada || !data.cantidadAlumnos) {
      alert("Por favor complete todos los campos obligatorios");
      return;
    }

    const jornada = data.jornada as Jornada;
    const cantidadAlumnos = Number(data.cantidadAlumnos);

    const pedidoBase = {
      fecha: data.fecha,
      jornada: jornada,
      laboratorio: data.laboratorio,
      estado: "Pendiente" as const,
      nombreProfesor: data.nombreProfesor,
    };

    const newId = addPedido(pedidoBase);

    addPedidoDetalle({
      id: newId,
      fecha: data.fecha,
      actividad: data.actividad,
      laboratorio: data.laboratorio,
      jornada: jornada,
      cantidadAlumnos: cantidadAlumnos,
      nombreProfesor: data.nombreProfesor,
      estado: "Pendiente",
      equipos: data.equipos as RecursoItem[],
      materiales: data.materiales as RecursoItem[],
      reactivos: data.reactivos as RecursoItem[],
      comentarios: data.comentarios ?? "",
    });

    alert("Pedido creado exitosamente");
    reset(FORM_DEFAULT_VALUES);
    navigate("/pedidos");
  };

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
              nombreProfesor: errorNombreProfesor,
              actividad: errorActividad,
              laboratorio: errorLaboratorio,
              jornada: errorJornada,
            }}
            fechaMinima={fechaMinima}
            minTextoLargo={minTextoLargo}
            blockMinusKey={blockMinusKey}
          />

          {SECCIONES_RECURSOS.map((seccion) => {
            const listaError = getMensajeErrorLista(seccion.id);
            const nombreError = getErrorRecurso(seccion.id, "nombre");
            const cantidadError = getErrorRecurso(seccion.id, "cantidad");
            const recursos = recursosPorSeccion[seccion.id];

            return (
              <SeccionRecursos
                key={seccion.id}
                seccion={seccion.id}
                titulo={seccion.titulo}
                items={recursos.items}
                append={recursos.append}
                remove={recursos.remove}
                errorLista={listaError}
                errorNombre={nombreError}
                errorCantidad={cantidadError}
                register={register}
                blockMinusKey={blockMinusKey}
                getValidacionRecurso={getValidacionRecurso}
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
