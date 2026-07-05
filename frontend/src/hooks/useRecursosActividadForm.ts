import { useCallback } from "react";
import { useFieldArray, type Control, type UseFormGetValues, type UseFormSetValue, type UseFormTrigger, type FieldErrors } from "react-hook-form";
import type { RecursoItemForm } from "../types";
import { useSnackbar } from "./useSnackbar";

export type FormActividadValues = {
  nombre: string;
  descripcion: string;
  laboratorioId: number;
  equipos: RecursoItemForm[];
  materiales: RecursoItemForm[];
  reactivos: RecursoItemForm[];
};

type UseRecursosActividadFormParams = {
  control: Control<FormActividadValues>;
  getValues: UseFormGetValues<FormActividadValues>;
  setValue: UseFormSetValue<FormActividadValues>;
  trigger: UseFormTrigger<FormActividadValues>;
  errors: FieldErrors<FormActividadValues>;
};

export function useRecursosActividadForm({
  control,
  getValues,
  setValue,
  trigger,
  errors,
}: UseRecursosActividadFormParams) {
  const { mostrarSnackbar } = useSnackbar();

  const {
    fields: equipos,
    append: appendEquipo,
    remove: removeEquipo,
    update: updateEquipo,
  } = useFieldArray({ control, name: "equipos" });

  const {
    fields: materiales,
    append: appendMaterial,
    remove: removeMaterial,
    update: updateMaterial,
  } = useFieldArray({ control, name: "materiales" });

  const {
    fields: reactivos,
    append: appendReactivo,
    remove: removeReactivo,
    update: updateReactivo,
  } = useFieldArray({ control, name: "reactivos" });

  const appendRecurso = useCallback(async (
    tipo: "equipos" | "materiales" | "reactivos",
    recurso: RecursoItemForm,
  ): Promise<boolean> => {
    const appendFn = tipo === "equipos" ? appendEquipo : tipo === "materiales" ? appendMaterial : appendReactivo;
    const itemsActuales = getValues(tipo);

    const duplicado = itemsActuales.find(r => r.recursoId === recurso.recursoId);
    if (duplicado) {
      mostrarSnackbar("El recurso ya fue agregado", "error");
      return false;
    }

    if (recurso.cantidad < 1) {
      mostrarSnackbar("La cantidad debe ser al menos 1", "error");
      return false;
    }

    appendFn(recurso);
    return true;
  }, [appendEquipo, appendMaterial, appendReactivo, getValues, mostrarSnackbar]);

  const removeRecurso = useCallback((
    tipo: "equipos" | "materiales" | "reactivos",
    index: number,
  ) => {
    const removeFn = tipo === "equipos" ? removeEquipo : tipo === "materiales" ? removeMaterial : removeReactivo;
    removeFn(index);
  }, [removeEquipo, removeMaterial, removeReactivo]);

  const updateCantidad = useCallback((
    tipo: "equipos" | "materiales" | "reactivos",
    index: number,
    cantidad: number,
  ) => {
    const updateFn = tipo === "equipos" ? updateEquipo : tipo === "materiales" ? updateMaterial : updateReactivo;
    const itemsActuales = getValues(tipo);
    updateFn(index, { ...itemsActuales[index], cantidad });
  }, [updateEquipo, updateMaterial, updateReactivo, getValues]);

  return {
    equipos,
    materiales,
    reactivos,
    appendRecurso,
    removeRecurso,
    updateCantidad,
  };
}
