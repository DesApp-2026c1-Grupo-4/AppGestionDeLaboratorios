import { useState, useCallback, useMemo } from "react";
import { apiEquipos } from "../services/api";
import { apiEdificios } from "../services/api";
import { useSnackbar } from "./useSnackbar";
import type { EquipoDetallado, Edificio, Laboratorio } from "../services/api";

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
        [] as Laboratorio[],
      ]);
      setEquiposDetallados(equiposRes);
      setEdificios(edificiosRes);
      const laboratorioIds = new Set(equiposRes.map(eq => eq.laboratorio?.id).filter(Boolean));
      setLaboratorios(equiposRes
        .map(eq => eq.laboratorio)
        .filter((lab): lab is { id: number; nombre: string; edificio: { id: number; nombre: string } } => !!lab)
        .filter((lab, idx, arr) => arr.findIndex(l => l.id === lab.id) === idx)
        .map(lab => ({
          id: lab.id,
          nombre: lab.nombre,
          capacidad: 0,
          edificio: lab.edificio,
        }))
      );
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
