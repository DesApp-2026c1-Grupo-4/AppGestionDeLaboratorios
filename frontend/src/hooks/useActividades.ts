import { useState, useCallback } from "react";
import { apiActividades, apiLaboratorios } from "../services/api";
import type { Actividad, CreateActividadPayload, UpdateActividadPayload } from "../types";
import { useSnackbar } from "./useSnackbar";

export function useActividades() {
  const { mostrarSnackbar } = useSnackbar();
  const [actividades, setActividades] = useState<Actividad[]>([]);
  const [loading, setLoading] = useState(false);
  const [laboratorios, setLaboratorios] = useState<{ id: number; nombre: string }[]>([]);

  const fetchActividades = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiActividades.getAll();
      setActividades(data);
    } catch {
      mostrarSnackbar("No se pudieron cargar las actividades.", "error");
    } finally {
      setLoading(false);
    }
  }, [mostrarSnackbar]);

  const fetchLaboratorios = useCallback(async () => {
    try {
      const data = await apiLaboratorios.getAll();
      setLaboratorios(data);
    } catch {
      mostrarSnackbar("No se pudieron cargar los laboratorios.", "error");
    }
  }, [mostrarSnackbar]);

  const createActividad = useCallback(async (payload: CreateActividadPayload) => {
    try {
      await apiActividades.create(payload);
      mostrarSnackbar("Actividad creada correctamente.", "success");
      await fetchActividades();
      return true;
    } catch {
      mostrarSnackbar("No se pudo crear la actividad.", "error");
      return false;
    }
  }, [mostrarSnackbar, fetchActividades]);

  const updateActividad = useCallback(async (id: number, payload: UpdateActividadPayload) => {
    try {
      await apiActividades.update(id, payload);
      mostrarSnackbar("Actividad actualizada correctamente.", "success");
      await fetchActividades();
      return true;
    } catch {
      mostrarSnackbar("No se pudo actualizar la actividad.", "error");
      return false;
    }
  }, [mostrarSnackbar, fetchActividades]);

  const deleteActividad = useCallback(async (id: number) => {
    try {
      await apiActividades.delete(id);
      mostrarSnackbar("Actividad eliminada correctamente.", "success");
      await fetchActividades();
      return true;
    } catch {
      mostrarSnackbar("No se pudo eliminar la actividad.", "error");
      return false;
    }
  }, [mostrarSnackbar, fetchActividades]);

  return {
    actividades,
    loading,
    laboratorios,
    fetchActividades,
    fetchLaboratorios,
    createActividad,
    updateActividad,
    deleteActividad,
  };
}
