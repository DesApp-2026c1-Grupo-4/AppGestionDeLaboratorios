import { useState, useCallback, useMemo } from "react";
import { apiEquipos, apiEdificios, apiLaboratorios } from "../services/api";
import { toLocalLaboratorio } from "../utils/transformaciones";
import { useSnackbar } from "./useSnackbar";
import type { EquipoDetallado, Edificio } from "../types";
import type { Laboratorio } from "../utils/transformaciones";

export function useEquiposMantenimiento() {
  const { mostrarSnackbar } = useSnackbar();
  const [loading, setLoading] = useState(true);
  const [equiposDetallados, setEquiposDetallados] = useState<EquipoDetallado[]>([]);
  const [edificios, setEdificios] = useState<Edificio[]>([]);
  const [laboratorios, setLaboratorios] = useState<Laboratorio[]>([]);

  const inicializar = useCallback(async () => {
    try {
      setLoading(true);
      const [equiposRes, edificiosRes, labsRes] = await Promise.all([
        apiEquipos.getDetallados(),
        apiEdificios.getAll(),
        apiLaboratorios.getAll(),
      ]);
      setEquiposDetallados(equiposRes);
      setEdificios(edificiosRes);
      setLaboratorios(labsRes.map(toLocalLaboratorio));
    } catch (error) {
      console.error("Error al cargar equipos de mantenimiento:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  const equiposFiltrados = useMemo(() => {
    return equiposDetallados.filter(eq => eq.estado === "fuera_servicio");
  }, [equiposDetallados]);

  const arreglarEquipo = useCallback(async (id: number) => {
    try {
      await apiEquipos.arreglarEquipo(id);
      const updated = await apiEquipos.getDetallados();
      setEquiposDetallados(updated);
      mostrarSnackbar("Equipo vuelto a disponible correctamente", "success");
    } catch (error) {
      console.error("Error al arreglar equipo:", error);
      mostrarSnackbar("Error al volver a disponible el equipo", "error");
    }
  }, [mostrarSnackbar]);

  return {
    loading,
    equiposFiltrados,
    laboratorios,
    edificios,
    arreglarEquipo,
    inicializar,
  };
}
