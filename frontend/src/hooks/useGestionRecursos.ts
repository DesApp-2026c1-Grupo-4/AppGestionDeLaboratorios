import { useState, useCallback } from "react";
import { apiRecursos, apiEquipos, apiLaboratorios, apiEdificios, apiStock } from "../services/api";
import {
  toLocalRecurso,
  toLocalStock,
  toLocalEquipo,
  toLocalLaboratorio,
  type Recurso,
  type Equipo,
  type Laboratorio,
  type Stock,
  type RecursoSinId,
  type EquipoSinId,
  type LaboratorioSinId,
  type Edificio,
} from "../utils/transformaciones";

const TIPO_NOMBRE_A_ID: Record<string, number> = {
  material: 53,
  reactivo: 54,
  equipo: 52,
};

const initRecursos = async (): Promise<Recurso[]> => {
  const res = await apiRecursos.getAll();
  return res.map(toLocalRecurso);
};

const initStock = async (): Promise<Stock[]> => {
  const res = await apiStock.getAll();
  return res.map(toLocalStock);
};

const initEquipos = async (): Promise<Equipo[]> => {
  const res = await apiEquipos.getAll();
  return res.map(toLocalEquipo);
};

const initLaboratorios = async (): Promise<Laboratorio[]> => {
  const res = await apiLaboratorios.getAll();
  return res.map(toLocalLaboratorio);
};

const initEdificios = async (): Promise<Edificio[]> => {
  return apiEdificios.getAll();
};

export function useGestionRecursos() {
  const [recursos, setRecursos] = useState<Recurso[]>([]);
  const [stock, setStock] = useState<Stock[]>([]);
  const [equipos, setEquipos] = useState<Equipo[]>([]);
  const [laboratorios, setLaboratorios] = useState<Laboratorio[]>([]);
  const [edificios, setEdificios] = useState<Edificio[]>([]);
  const [loading, setLoading] = useState(true);

  const inicializar = useCallback(async () => {
    try {
      setLoading(true);
      const [recursosRes, stockRes, equiposRes, labsRes, edificRes] = await Promise.all([
        initRecursos(),
        initStock(),
        initEquipos(),
        initLaboratorios(),
        initEdificios(),
      ]);
      setRecursos(recursosRes);
      setStock(stockRes);
      setEquipos(equiposRes);
      setLaboratorios(labsRes);
      setEdificios(edificRes);
    } catch (error) {
      console.error("Error al cargar datos:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  const crearRecurso = async (data: RecursoSinId & { tipo_nombre?: string }) => {
    try {
      const tipoId = data.tipo_nombre ? TIPO_NOMBRE_A_ID[data.tipo_nombre] : (data.tipo_id ?? 53);
      const res = await apiRecursos.create({
        nombre: data.nombre,
        tipoId,
        edificioId: data.edificio_id,
        unidad: data.unidad,
        requierePreparacion: data.requiere_preparacion,
      });
      setRecursos(prev => [...prev, toLocalRecurso(res)]);
      setStock(prev => [...prev, { recurso_id: res.id, cantidad_actual: 0 }]);
    } catch (error) {
      console.error("Error al crear recurso:", error);
    }
  };

  const editarRecurso = async (id: number, data: RecursoSinId & { tipo_nombre?: string }) => {
    try {
      const tipoId = data.tipo_nombre ? TIPO_NOMBRE_A_ID[data.tipo_nombre] : (data.tipo_id ?? 53);
      await apiRecursos.update(id, {
        nombre: data.nombre,
        tipoId,
        edificioId: data.edificio_id,
        unidad: data.unidad,
        requierePreparacion: data.requiere_preparacion,
      });
      setRecursos(prev => prev.map(r => r.id === id ? { ...r, ...data, tipo_id: tipoId } : r));
    } catch (error) {
      console.error("Error al editar recurso:", error);
    }
  };

  const eliminarRecurso = async (id: number) => {
    try {
      await apiRecursos.delete(id);
      setRecursos(prev => prev.filter(r => r.id !== id));
      setStock(prev => prev.filter(s => s.recurso_id !== id));
    } catch (error) {
      console.error("Error al eliminar recurso:", error);
    }
  };

  const actualizarStock = async (recursoId: number, op: "sumar" | "restar", cantidad: number) => {
    try {
      const tipoMovimiento = op === "sumar" ? "ingreso" : "uso";
      await apiStock.createMovimiento({ recursoId, cantidad, tipo: tipoMovimiento });
      setStock(prev => prev.map(s =>
        s.recurso_id === recursoId
          ? { ...s, cantidad_actual: op === "sumar" ? s.cantidad_actual + cantidad : s.cantidad_actual - cantidad }
          : s
      ));
    } catch (error) {
      console.error("Error al actualizar stock:", error);
    }
  };

  const crearEquipo = async (data: EquipoSinId) => {
    try {
      const res = await apiEquipos.create({
        recursoId: data.recurso_id,
        estado: data.estado,
        laboratorioId: data.laboratorio_id,
        esMovible: data.es_movible,
      });
      setEquipos(prev => [...prev, toLocalEquipo(res)]);
    } catch (error) {
      console.error("Error al crear equipo:", error);
    }
  };

  const editarEquipo = async (id: number, data: EquipoSinId) => {
    try {
      await apiEquipos.update(id, {
        recursoId: data.recurso_id,
        estado: data.estado,
        laboratorioId: data.laboratorio_id,
        esMovible: data.es_movible,
      });
      setEquipos(prev => prev.map(e => e.id === id ? { ...e, ...data } : e));
    } catch (error) {
      console.error("Error al editar equipo:", error);
    }
  };

  const eliminarEquipo = async (id: number) => {
    try {
      await apiEquipos.delete(id);
      setEquipos(prev => prev.filter(e => e.id !== id));
    } catch (error) {
      console.error("Error al eliminar equipo:", error);
    }
  };

  const crearEquipoConNuevoRecurso = async (
    recursoData: Pick<Recurso, "nombre" | "unidad" | "edificio_id" | "requiere_preparacion">,
    equipoData: Omit<Equipo, "id" | "recurso_id">
  ) => {
    try {
      const resRecurso = await apiRecursos.create({
        nombre: recursoData.nombre,
        tipoId: 3,
        edificioId: recursoData.edificio_id,
        unidad: recursoData.unidad,
        requierePreparacion: recursoData.requiere_preparacion,
      });
      const recursoLocal = toLocalRecurso(resRecurso);
      setRecursos(prev => [...prev, recursoLocal]);

      const resEquipo = await apiEquipos.create({
        recursoId: resRecurso.id,
        estado: equipoData.estado,
        laboratorioId: equipoData.laboratorio_id,
        esMovible: equipoData.es_movible,
      });
      setEquipos(prev => [...prev, toLocalEquipo(resEquipo)]);
    } catch (error) {
      console.error("Error al crear equipo con nuevo recurso:", error);
    }
  };

  const crearLaboratorio = async (data: LaboratorioSinId) => {
    try {
      const res = await apiLaboratorios.create({
        nombre: data.nombre,
        capacidad: data.capacidad,
        edificioId: data.edificio_id,
      });
      setLaboratorios(prev => [...prev, toLocalLaboratorio(res)]);
    } catch (error) {
      console.error("Error al crear laboratorio:", error);
    }
  };

  const editarLaboratorio = async (id: number, data: LaboratorioSinId) => {
    try {
      await apiLaboratorios.update(id, {
        nombre: data.nombre,
        capacidad: data.capacidad,
        edificioId: data.edificio_id,
      });
      setLaboratorios(prev => prev.map(l => l.id === id ? { ...l, ...data } : l));
    } catch (error) {
      console.error("Error al editar laboratorio:", error);
    }
  };

  const eliminarLaboratorio = async (id: number) => {
    try {
      await apiLaboratorios.delete(id);
      setLaboratorios(prev => prev.filter(l => l.id !== id));
    } catch (error) {
      console.error("Error al eliminar laboratorio:", error);
    }
  };

  const crearEdificio = async (data: Omit<Edificio, "id">) => {
    try {
      const res = await apiEdificios.create(data);
      setEdificios(prev => [...prev, res]);
    } catch (error) {
      console.error("Error al crear edificio:", error);
    }
  };

  const editarEdificio = async (id: number, data: Omit<Edificio, "id">) => {
    try {
      await apiEdificios.update(id, data);
      setEdificios(prev => prev.map(e => e.id === id ? { ...e, ...data } : e));
    } catch (error) {
      console.error("Error al editar edificio:", error);
    }
  };

  const eliminarEdificio = async (id: number) => {
    try {
      await apiEdificios.delete(id);
      setEdificios(prev => prev.filter(e => e.id !== id));
    } catch (error) {
      console.error("Error al eliminar edificio:", error);
    }
  };

  const getStock = (recursoId: number) => {
    return stock.find(s => s.recurso_id === recursoId)?.cantidad_actual ?? 0;
  };

  return {
    loading,
    inicializar,
    recursos,
    stock,
    equipos,
    laboratorios,
    edificios,
    getStock,
    crearRecurso,
    editarRecurso,
    eliminarRecurso,
    actualizarStock,
    crearEquipo,
    editarEquipo,
    eliminarEquipo,
    crearEquipoConNuevoRecurso,
    crearLaboratorio,
    editarLaboratorio,
    eliminarLaboratorio,
    crearEdificio,
    editarEdificio,
    eliminarEdificio,
  };
}