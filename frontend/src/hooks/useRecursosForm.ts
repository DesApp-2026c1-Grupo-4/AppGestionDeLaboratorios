import { useCallback, useRef, useEffect } from "react";
import {
  useFieldArray,
  type Control,
  type FieldArrayWithId,
  type FieldErrors,
  type FieldNamesMarkedBoolean,
  type UseFormClearErrors,
  type UseFormGetValues,
  type UseFormSetError,
  type UseFormSetValue,
  type UseFormTrigger,
} from "react-hook-form";
import { type RecursoItemForm } from "../types";
import {
  CAMPO_ARRAY_POR_SECCION,
  CAMPO_BORRADOR_POR_SECCION,
  SECCIONES_RECURSOS,
  type FormPedidoFormValues,
  type NombreArrayRecurso,
  type NuevoRecurso,
  type SeccionRecurso,
} from "../pages/FormPedido/formPedidoConfig";

type UseRecursosFormParams = {
  control: Control<FormPedidoFormValues>;
  getValues: UseFormGetValues<FormPedidoFormValues>;
  setValue: UseFormSetValue<FormPedidoFormValues>;
  trigger: UseFormTrigger<FormPedidoFormValues>;
  setError: UseFormSetError<FormPedidoFormValues>;
  clearErrors: UseFormClearErrors<FormPedidoFormValues>;
  errors: FieldErrors<FormPedidoFormValues>;
  touchedFields: FieldNamesMarkedBoolean<FormPedidoFormValues>;
  isSubmitted: boolean;
};

type AppendRecursoFn = () => Promise<void>;
type RemoveRecursoFn = (index: number) => void;

type RecursosSeccion = {
  items: FieldArrayWithId<FormPedidoFormValues, NombreArrayRecurso, "id">[];
  append: AppendRecursoFn;
  remove: RemoveRecursoFn;
};

type RecursosPorSeccion = Record<SeccionRecurso, RecursosSeccion>;

type ValidacionRecursoFn = (value: string) => boolean | string;

type ValidacionRecursoGetter = (
  seccion: SeccionRecurso,
  campo: keyof NuevoRecurso
) => ValidacionRecursoFn;

export function useRecursosForm({
  control,
  getValues,
  setValue,
  trigger,
  setError,
  clearErrors,
  errors,
  touchedFields,
  isSubmitted,
}: UseRecursosFormParams) {
  const seccionValidando = useRef<SeccionRecurso | null>(null);
  const errorsRef = useRef(errors);
  
  useEffect(() => {
    errorsRef.current = errors;
  }, [errors]);

  const {
    fields: equipos,
    append: appendEquipoBase,
    remove: removeEquipoBase,
  } = useFieldArray({
    control,
    name: "equipos",
  });
  const {
    fields: materiales,
    append: appendMaterialBase,
    remove: removeMaterialBase,
  } = useFieldArray({
    control,
    name: "materiales",
  });
  const {
    fields: reactivos,
    append: appendReactivoBase,
    remove: removeReactivoBase,
  } = useFieldArray({
    control,
    name: "reactivos",
  });

  const getValidacionRecurso = useCallback<ValidacionRecursoGetter>(
    (seccion, campo) => {
      if (campo === "nombre") {
        return (value: string) =>
          seccionValidando.current !== seccion ||
          value.trim().length > 0 ||
          "Debe seleccionar un recurso.";
      }

      return (value: string) =>
        seccionValidando.current !== seccion ||
        (Boolean(value) && Number(value) >= 1) ||
        "La cantidad debe ser mayor o igual a 1.";
    },
    []
  );

  const appendRecurso = useCallback(
    async (seccion: SeccionRecurso, appendFn: (value: RecursoItemForm) => void) => {
      const campoBorrador = CAMPO_BORRADOR_POR_SECCION[seccion];
      const nombreCampo = `${campoBorrador}.nombre` as const;
      const cantidadCampo = `${campoBorrador}.cantidad` as const;
      const recursoIdCampo = `${campoBorrador}.recursoId` as const;

      seccionValidando.current = seccion;
      const esValido = await trigger([nombreCampo, cantidadCampo, recursoIdCampo]);
      if (!esValido) {
        seccionValidando.current = null;
        return;
      }
      seccionValidando.current = null;

      const nuevo = getValues(campoBorrador);

      if (!nuevo.recursoId) {
        setError(campoBorrador, { type: "manual", message: "Debe seleccionar un recurso" });
        return;
      }

      const campoArray = CAMPO_ARRAY_POR_SECCION[seccion];
      const recursosExistentes = getValues(campoArray);
      const duplicado = recursosExistentes.find((r) => r.recursoId === nuevo.recursoId);
      if (duplicado) {
        setError(`${campoBorrador}.nombre` as const, { type: "manual", message: "El recurso ya fue agregado" });
        return;
      }

      const recurso: RecursoItemForm = {
        recursoId: nuevo.recursoId,
        nombre: nuevo.nombre.trim(),
        cantidad: Number(nuevo.cantidad),
      };

      appendFn(recurso);
      clearErrors(CAMPO_ARRAY_POR_SECCION[seccion]);
      setValue(campoBorrador, { recursoId: 0, nombre: "", cantidad: "" }, { shouldDirty: false, shouldValidate: false });
      clearErrors([nombreCampo, cantidadCampo, recursoIdCampo]);
    },
    [clearErrors, getValues, setValue, setError, trigger]
  );

  const removeRecurso = useCallback(
    (seccion: SeccionRecurso, removeFn: (index: number) => void) => {
      return (index: number) => {
        removeFn(index);
        clearErrors(CAMPO_ARRAY_POR_SECCION[seccion]);
      };
    },
    [clearErrors]
  );

  const recursosPorSeccion: RecursosPorSeccion = {
    equipo: {
      items: equipos,
      append: () => appendRecurso("equipo", appendEquipoBase),
      remove: removeRecurso("equipo", removeEquipoBase),
    },
    material: {
      items: materiales,
      append: () => appendRecurso("material", appendMaterialBase),
      remove: removeRecurso("material", removeMaterialBase),
    },
    reactivo: {
      items: reactivos,
      append: () => appendRecurso("reactivo", appendReactivoBase),
      remove: removeRecurso("reactivo", removeReactivoBase),
    },
  };

  const getErrorRecurso = (seccion: SeccionRecurso, campo: keyof NuevoRecurso) => {
    const campoBorrador = CAMPO_BORRADOR_POR_SECCION[seccion];
    const touchedDraft = (touchedFields[campoBorrador] as Record<keyof NuevoRecurso, boolean> | undefined)?.[campo];
    const erroresBorrador = errorsRef.current[campoBorrador] as
      | Record<keyof NuevoRecurso, { message?: string } | undefined>
      | undefined;
    const mensaje = erroresBorrador?.[campo]?.message ?? "";
    if (!isSubmitted && !touchedDraft && !mensaje) {
      return "";
    }

    return mensaje;
  };

  const getMensajeErrorLista = (seccion: SeccionRecurso) => {
    const campoArray = CAMPO_ARRAY_POR_SECCION[seccion];
    return (errorsRef.current[campoArray] as { message?: string } | undefined)?.message ?? "";
  };

  const validarRecursosObligatorios = () => {
    let recursosSonValidos = true;

    SECCIONES_RECURSOS.forEach((seccion) => {
      const campoArray = CAMPO_ARRAY_POR_SECCION[seccion.id];
      const recursos = getValues(campoArray);

      if (seccion.obligatorio && recursos.length === 0) {
        setError(campoArray, {
          type: "manual",
          message: `Debe agregar al menos un ítem en ${seccion.titulo.toLowerCase()}.`,
        });
        recursosSonValidos = false;
      } else {
        clearErrors(campoArray);
      }
    });

    return recursosSonValidos;
  };

  return {
    recursosPorSeccion,
    getErrorRecurso,
    getMensajeErrorLista,
    getValidacionRecurso,
    validarRecursosObligatorios,
  };
}