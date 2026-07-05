import { useState, useCallback } from "react";
import { apiActividades, apiLaboratorios, apiRecursos } from "../services/api";
import { toLocalLaboratorio } from "../utils/transformaciones";
import { useSnackbar } from "./useSnackbar";
import type { Actividad, CreateActividadPayload, UpdateActividadPayload, RecursosAgrupados } from "../services/api";
import type { Laboratorio } from "../utils/transformaciones";

export function useActividades() {
  const { mostrarSnackbar } = useSnackbar();
  const [loading, setLoading] = useState(true);
  const [actividades, setActividades] = useState<Actividad[]>([]);
  const [laboratorios, setLaboratorios] = useState<Laboratorio[]>([]);
  const [recursosAgrupados, setRecursosAgrupados] = useState<RecursosAgrupados | null>(null);

  const inicializar = useCallback(async () => {
    try {
      setLoading(true);
      const [actividadesRes, labsRes, recursosRes] = await Promise.all([
        apiActividades.getAll(),
        apiLaboratorios.getAll(),
        apiRecursos.getAgrupados(),
      ]);
      setActividades(actividadesRes);
      setLaboratorios(labsRes.map(toLocalLaboratorio));
      setRecursosAgrupados(recursosRes);
    } catch (error) {
      console.error("Error al cargar actividades:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  const crearActividad = useCallback(async (data: CreateActividadPayload) => {
    try {
      await apiActividades.create(data);
      await inicializar();
      mostrarSnackbar("Actividad creada correctamente", "success");
    } catch (error) {
      console.error("Error al crear actividad:", error);
      mostrarSnackbar("Error al crear la actividad", "error");
      throw error;
    }
  }, [inicializar, mostrarSnackbar]);

  const editarActividad = useCallback(async (id: number, data: UpdateActividadPayload) => {
    try {
      await apiActividades.update(id, data);
      await inicializar();
      mostrarSnackbar("Actividad actualizada correctamente", "success");
    } catch (error) {
      console.error("Error al editar actividad:", error);
      mostrarSnackbar("Error al actualizar la actividad", "error");
      throw error;
    }
  }, [inicializar, mostrarSnackbar]);

  const eliminarActividad = useCallback(async (id: number) => {
    try {
      await apiActividades.delete(id);
      setActividades(prev => prev.filter(a => a.id !== id));
      mostrarSnackbar("Actividad eliminada correctamente", "success");
    } catch (error) {
      console.error("Error al eliminar actividad:", error);
      mostrarSnackbar("Error al eliminar la actividad", "error");
    }
  }, [mostrarSnackbar]);

  return {
    loading,
    inicializar,
    actividades,
    laboratorios,
    recursosAgrupados,
    crearActividad,
    editarActividad,
    eliminarActividad,
  };
}
