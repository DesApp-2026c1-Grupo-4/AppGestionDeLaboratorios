import { useState, useCallback } from "react";
import { apiEquipos, apiLaboratorios, apiEdificios } from "../services/api";
import type { EquipoDetallado, Laboratorio, Edificio } from "../types";
import { useSnackbar } from "./useSnackbar";

export function useEquiposMantenimiento() {
  const { mostrarSnackbar } = useSnackbar();
  const [loading, setLoading] = useState(true);
  const [equipos, setEquipos] = useState<EquipoDetallado[]>([]);
  const [laboratorios, setLaboratorios] = useState<Laboratorio[]>([]);
  const [edificios, setEdificios] = useState<Edificio[]>([]);
  const [procesando, setProcesando] = useState<number[]>([]);
  const [completados, setCompletados] = useState<number[]>([]);

  const inicializar = useCallback(async () => {
    try {
      setLoading(true);
      setCompletados([]);
      const [equiposRes, labsRes, edificRes] = await Promise.all([
        apiEquipos.getDetallados(),
        apiLaboratorios.getAll(),
        apiEdificios.getAll(),
      ]);
      setEquipos(equiposRes.filter((e) => e.estado === "fuera_servicio"));
      setLaboratorios(labsRes);
      setEdificios(edificRes);
    } catch {
      mostrarSnackbar("Error al cargar equipos en mantenimiento.", "error");
    } finally {
      setLoading(false);
    }
  }, [mostrarSnackbar]);

  const arreglarEquipo = async (id: number) => {
    setProcesando((prev) => [...prev, id]);
    try {
      await apiEquipos.arreglarEquipo(id);
      setCompletados((prev) => [...prev, id]);
      mostrarSnackbar("Equipo vuelto a disponible correctamente.", "success");
    } catch {
      mostrarSnackbar("Error al arreglar el equipo.", "error");
    } finally {
      setProcesando((prev) => prev.filter((p) => p !== id));
    }
  };

  const equiposFiltrados = equipos;

  return { loading, equiposFiltrados, laboratorios, edificios, arreglarEquipo, inicializar, procesando, completados };
}