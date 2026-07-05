import { useCallback, useRef, useEffect, useState } from "react";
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
  stockPorRecurso?: Record<number, number>;
  validarStock?: boolean;
  unidadMap?: Record<number, string>;
};

type AppendRecursoFn = (recurso?: RecursoItemForm) => Promise<boolean>;
type RemoveRecursoFn = (index: number) => void;
type UpdateRecursoFn = (index: number, cantidad: number) => void;

type RecursosSeccion = {
  items: FieldArrayWithId<FormPedidoFormValues, NombreArrayRecurso, "id">[];
  append: AppendRecursoFn;
  remove: RemoveRecursoFn;
  update: UpdateRecursoFn;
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
  stockPorRecurso = {},
  validarStock = false,
  unidadMap = {},
}: UseRecursosFormParams) {
  const seccionValidando = useRef<SeccionRecurso | null>(null);
  const errorsRef = useRef(errors);
  const [recursoGlobalError, setRecursoGlobalError] = useState("");
  
  useEffect(() => {
    errorsRef.current = errors;
  }, [errors]);

  const {
    fields: equipos,
    append: appendEquipoBase,
    remove: removeEquipoBase,
    update: updateEquipoBase,
  } = useFieldArray({
    control,
    name: "equipos",
  });
  const {
    fields: materiales,
    append: appendMaterialBase,
    remove: removeMaterialBase,
    update: updateMaterialBase,
  } = useFieldArray({
    control,
    name: "materiales",
  });
  const {
    fields: reactivos,
    append: appendReactivoBase,
    remove: removeReactivoBase,
    update: updateReactivoBase,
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

      return (value: string) => {
        if (seccionValidando.current !== seccion) return true;
        if (!value) return seccion === "reactivo" ? "La cantidad debe ser mayor o igual a 0.25." : "La cantidad debe ser mayor o igual a 1.";
        const num = Number(value);
        if (seccion === "reactivo") {
          if (num < 0.25) return "La cantidad debe ser mayor o igual a 0.25.";
          if (num % 0.25 !== 0) return "La cantidad debe ser múltiplo de 0.25.";
          return true;
        }
        return num >= 1 ? true : "La cantidad debe ser mayor o igual a 1.";
      };
    },
    []
  );

  const appendRecurso = useCallback(
    async (seccion: SeccionRecurso, appendFn: (value: RecursoItemForm) => void, recursoRecibido?: RecursoItemForm) => {
      const campoBorrador = CAMPO_BORRADOR_POR_SECCION[seccion];
      const nombreCampo = `${campoBorrador}.nombre` as const;
      const cantidadCampo = `${campoBorrador}.cantidad` as const;
      const recursoIdCampo = `${campoBorrador}.recursoId` as const;

      let nuevo: RecursoItemForm;

      if (recursoRecibido) {
        nuevo = recursoRecibido;
      } else {
        seccionValidando.current = seccion;
        const esValido = await trigger([nombreCampo, cantidadCampo, recursoIdCampo]);
        if (!esValido) {
          seccionValidando.current = null;
          return false;
        }
        seccionValidando.current = null;

        const draft = getValues(campoBorrador);
        if (!draft.recursoId) {
          setError(campoBorrador, { type: "manual", message: "Debe seleccionar un recurso" });
          return false;
        }
        nuevo = {
          recursoId: draft.recursoId,
          nombre: draft.nombre.trim(),
          cantidad: Number(draft.cantidad),
        };
      }

      if (!nuevo.recursoId) {
        setError(campoBorrador, { type: "manual", message: "Debe seleccionar un recurso" });
        return false;
      }

      const campoArray = CAMPO_ARRAY_POR_SECCION[seccion];
      const recursosExistentes = getValues(campoArray);
      const duplicado = recursosExistentes.find((r) => r.recursoId === nuevo.recursoId);
      if (duplicado) {
        setError(`${campoBorrador}.nombre` as const, { type: "manual", message: "El recurso ya fue agregado" });
        return false;
      }

      if (validarStock && stockPorRecurso) {
        const stock = stockPorRecurso[nuevo.recursoId];
        if (stock !== undefined && nuevo.cantidad > stock) {
          setError(campoBorrador, { type: "manual", message: `Stock insuficiente. Stock disponible: ${stock} ${unidadMap[nuevo.recursoId] || "unidades"}` });
          return false;
        }
      }

      appendFn(nuevo);
      clearErrors(campoArray);
      setRecursoGlobalError("");
      setValue(campoBorrador, { recursoId: 0, nombre: "", cantidad: "" }, { shouldDirty: false, shouldValidate: false });
      clearErrors([nombreCampo, cantidadCampo, recursoIdCampo]);
      return true;
    },
    [clearErrors, getValues, setValue, setError, trigger, stockPorRecurso, validarStock, unidadMap]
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
      append: (recurso?: RecursoItemForm) => appendRecurso("equipo", appendEquipoBase, recurso),
      remove: removeRecurso("equipo", removeEquipoBase),
      update: (index: number, cantidad: number) => updateEquipoBase(index, { ...equipos[index], cantidad }),
    },
    material: {
      items: materiales,
      append: (recurso?: RecursoItemForm) => appendRecurso("material", appendMaterialBase, recurso),
      remove: removeRecurso("material", removeMaterialBase),
      update: (index: number, cantidad: number) => updateMaterialBase(index, { ...materiales[index], cantidad }),
    },
    reactivo: {
      items: reactivos,
      append: (recurso?: RecursoItemForm) => appendRecurso("reactivo", appendReactivoBase, recurso),
      remove: removeRecurso("reactivo", removeReactivoBase),
      update: (index: number, cantidad: number) => updateReactivoBase(index, { ...reactivos[index], cantidad }),
    },
  };

  const getErrorRecurso = (seccion: SeccionRecurso, campo: keyof NuevoRecurso) => {
    const campoBorrador = CAMPO_BORRADOR_POR_SECCION[seccion];
    const touchedDraft = (touchedFields[campoBorrador] as Record<keyof NuevoRecurso, boolean> | undefined)?.[campo];
    const erroresBorrador = errors[campoBorrador] as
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
    return (errors[campoArray] as { message?: string } | undefined)?.message ?? "";
  };

  const validarRecursosObligatorios = () => {
    const equipos = getValues("equipos");
    const materiales = getValues("materiales");
    const reactivos = getValues("reactivos");

    const totalItems = equipos.length + materiales.length + reactivos.length;

    if (totalItems === 0) {
      setRecursoGlobalError("Debe agregar al menos un recurso (equipo, material o reactivo).");
      return false;
    }

    setRecursoGlobalError("");
    return true;
  };

  return {
    recursosPorSeccion,
    getErrorRecurso,
    getMensajeErrorLista,
    getValidacionRecurso,
    validarRecursosObligatorios,
    recursoGlobalError,
  };
}