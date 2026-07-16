import { useState, useCallback } from "react";
import { apiRecursos, apiEquipos, apiLaboratorios, apiEdificios, apiStock, apiTiposRecurso, apiReactivosSustancias, type TipoRecurso, type EquipoDetallado } from "../services/api";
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
import { useSnackbar } from "./useSnackbar";

const initRecursos = async (): Promise<Recurso[]> => {
  const res = await apiRecursos.getAllPaginated({ limit: 500 });
  return res.data.map(toLocalRecurso);
};

const initStock = async (): Promise<Stock[]> => {
  const res = await apiStock.getAgrupados();
  const todos = [...res.materiales, ...res.reactivos, ...(res.sustanciasBasicas ?? [])];
  return todos.map(toLocalStock);
};

const initEquipos = async (): Promise<Equipo[]> => {
  const res = await apiEquipos.getAllPaginated({ limit: 500 });
  return res.data.map(toLocalEquipo);
};

const initEquiposDetallados = async (): Promise<EquipoDetallado[]> => {
  return apiEquipos.getDetallados();
};

const initLaboratorios = async (): Promise<Laboratorio[]> => {
  const res = await apiLaboratorios.getAllPaginated({ limit: 500 });
  return res.data.map(toLocalLaboratorio);
};

const initEdificios = async (): Promise<Edificio[]> => {
  const res = await apiEdificios.getAllPaginated({ limit: 500 });
  return res.data;
};

export function useGestionRecursos() {
  const { mostrarSnackbar } = useSnackbar();
  const [recursos, setRecursos] = useState<Recurso[]>([]);
  const [stock, setStock] = useState<Stock[]>([]);
  const [equipos, setEquipos] = useState<Equipo[]>([]);
  const [equiposDetallados, setEquiposDetallados] = useState<EquipoDetallado[]>([]);

  const refreshEquiposDetallados = useCallback(async () => {
    try {
      const data = await apiEquipos.getDetallados();
      setEquiposDetallados(data);
    } catch (error) {
      console.error("Error al refrescar equipos detallados:", error);
    }
  }, []);
  const [laboratorios, setLaboratorios] = useState<Laboratorio[]>([]);
  const [edificios, setEdificios] = useState<Edificio[]>([]);
  const [tiposRecurso, setTiposRecurso] = useState<TipoRecurso[]>([]);
  const [loading, setLoading] = useState(true);

  const inicializar = useCallback(async () => {
    try {
      setLoading(true);
      const [recursosRes, stockRes, equiposRes, equiposDetalladosRes, labsRes, edificRes, tiposRes] = await Promise.all([
        initRecursos(),
        initStock(),
        initEquipos(),
        initEquiposDetallados(),
        initLaboratorios(),
        initEdificios(),
        apiTiposRecurso.getAll(),
      ]);
      setRecursos(recursosRes);
      setStock(stockRes);
      setEquipos(equiposRes);
      setEquiposDetallados(equiposDetalladosRes);
      setLaboratorios(labsRes);
      setEdificios(edificRes);
      setTiposRecurso(tiposRes);
    } catch (error) {
      console.error("Error al cargar datos:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  const getTipoIdPorNombre = (nombre: string): number => {
    const tipo = tiposRecurso.find(t => t.nombre.toLowerCase() === nombre.toLowerCase());
    return tipo?.id ?? 0;
  };

  const vincularSustancias = async (
    recursoId: number,
    sustancias: Array<{ sustanciaId: number; cantidad: number; id?: number }>,
    isEdit: boolean
  ) => {
    if (isEdit) {
      const existing = await apiReactivosSustancias.getByReactivo(recursoId);
      const incomingIds = sustancias.filter(s => s.id).map(s => s.id!);
      for (const link of existing) {
        if (!incomingIds.includes(link.id)) {
          await apiReactivosSustancias.delete(link.id).catch(() => {});
        }
      }
    }
    for (const s of sustancias) {
      if (s.id) {
        await apiReactivosSustancias.update(s.id, { cantidad: s.cantidad }).catch(() => {});
      } else {
        await apiReactivosSustancias.create({ reactivoId: recursoId, sustanciaId: s.sustanciaId, cantidad: s.cantidad }).catch(() => {});
      }
    }
  };

  const actualizarStockRecurso = async (recursoId: number) => {
    try {
      const stockEntries = await apiStock.getByRecursoId(recursoId);
      setStock(prev => [
        ...prev.filter(s => s.recurso_id !== recursoId),
        ...stockEntries.map(toLocalStock),
      ]);
    } catch {
      setStock(prev => {
        if (prev.some(s => s.recurso_id === recursoId)) return prev;
        return [...prev, { recurso_id: recursoId, cantidad_actual: 0, edificio: null }];
      });
    }
  };

  const crearRecurso = async (
    data: RecursoSinId & { tipo_nombre?: string },
    sustancias?: Array<{ sustanciaId: number; cantidad: number; id?: number }>
  ): Promise<number | undefined> => {
    const tipoId = data.tipo_nombre ? getTipoIdPorNombre(data.tipo_nombre) : (data.tipo_id ?? 0);
    if (!tipoId) throw new Error("Tipo de recurso no encontrado");
    const tipoRecurso = tiposRecurso.find(t => t.id === tipoId);
    const res = await apiRecursos.create({
      nombre: data.nombre,
      tipoId,
      unidad: data.unidad,
      requierePreparacion: data.requiere_preparacion,
      esReutilizable: data.es_reutilizable,
    });
    setRecursos(prev => [...prev, {
      id: res.id,
      nombre: res.nombre,
      tipo_id: tipoId,
      tipo_nombre: tipoRecurso?.nombre ?? data.tipo_nombre ?? "",
      unidad: data.unidad,
      requiere_preparacion: data.requiere_preparacion ?? false,
      es_reutilizable: data.es_reutilizable ?? false,
    }]);
    if (sustancias && sustancias.length > 0) {
      await vincularSustancias(res.id, sustancias, false);
      await actualizarStockRecurso(res.id);
    } else {
      setStock(prev => [...prev, { recurso_id: res.id, cantidad_actual: 0 }]);
    }
    return res.id;
  };

  const editarRecurso = async (
    id: number,
    data: RecursoSinId & { tipo_nombre?: string },
    sustancias?: Array<{ sustanciaId: number; cantidad: number; id?: number }>
  ) => {
    const tipoId = data.tipo_nombre ? getTipoIdPorNombre(data.tipo_nombre) : (data.tipo_id ?? 0);
    if (!tipoId) throw new Error("Tipo de recurso no encontrado");
    const tipoRecurso = tiposRecurso.find(t => t.id === tipoId);
    await apiRecursos.update(id, {
      nombre: data.nombre,
      tipoId,
      unidad: data.unidad,
      requierePreparacion: data.requiere_preparacion,
      esReutilizable: data.es_reutilizable,
    });
    setRecursos(prev => prev.map(r => r.id === id ? {
      ...r,
      nombre: data.nombre,
      tipo_id: tipoId,
      tipo_nombre: tipoRecurso?.nombre ?? data.tipo_nombre ?? r.tipo_nombre ?? "",
      unidad: data.unidad,
      requiere_preparacion: data.requiere_preparacion ?? false,
      es_reutilizable: data.es_reutilizable ?? false,
    } : r));
    if (sustancias !== undefined) {
      await vincularSustancias(id, sustancias, true);
      await actualizarStockRecurso(id);
    }
  };

  const eliminarRecurso = async (id: number) => {
    await apiRecursos.delete(id);
    setRecursos(prev => prev.filter(r => r.id !== id));
    setStock(prev => prev.filter(s => s.recurso_id !== id));
  };

  const actualizarStock = async (
    recursoId: number,
    op: "sumar" | "restar",
    cantidad: number,
    tipoMovimiento?: string,
    edificioId?: number
  ) => {
    try {
      type MovimientoTipo = 'ingreso' | 'en_uso' | 'desecho' | 'rotura' | 'expirado';
      const tipo: MovimientoTipo = op === 'sumar' ? 'ingreso' : ((tipoMovimiento as MovimientoTipo) || 'desecho');
      const payload: { recursoId: number; cantidad: number; tipo: MovimientoTipo; edificioId?: number } = {
        recursoId,
        cantidad,
        tipo,
      };

      if (edificioId !== undefined) {
        payload.edificioId = edificioId;
      }

      await apiStock.createMovimiento(payload);
      const fresh = await initStock();
      setStock(fresh);
      const opLabel = op === "sumar" ? "sumó" : "restó";
      const cantStr = cantidad % 1 === 0 ? String(cantidad) : cantidad.toFixed(2);
      mostrarSnackbar(`Se ${opLabel} ${cantStr} unidad(es) de stock correctamente`, "success");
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
        cantidadUsos: data.cantidad_usos ?? 10,
      });

      await apiEquipos.createHistorial({
        equipoId: res.id,
        estadoNuevo: data.estado,
        comentario: "Ingreso del equipo",
        tipo: "ingreso",
      });

      setEquipos(prev => [...prev, {
        id: res.id,
        recurso_id: data.recurso_id,
        estado: data.estado,
        laboratorio_id: data.laboratorio_id,
        es_movible: data.es_movible,
        cantidad_usos: data.cantidad_usos ?? 10,
      }]);
      mostrarSnackbar("Equipo creado correctamente", "success");
      await refreshEquiposDetallados();
    } catch (error) {
      console.error("Error al crear equipo:", error);
      mostrarSnackbar("Error al crear el equipo", "error");
    }
  };

  const editarEquipo = async (id: number, data: EquipoSinId, comentario?: string) => {
    try {
      const currentEquipo = equiposDetallados.find(e => e.id === id);
      const estadoChanged = currentEquipo && currentEquipo.estado !== data.estado;

      await apiEquipos.update(id, {
        recursoId: data.recurso_id,
        estado: data.estado,
        laboratorioId: data.laboratorio_id,
        esMovible: data.es_movible,
      });

      if (estadoChanged) {
        await apiEquipos.createHistorial({
          equipoId: id,
          estadoNuevo: data.estado,
          comentario,
          tipo: data.estado === "fuera_servicio" ? "desperfecto" : "arreglo",
        });
      }

      setEquipos(prev => prev.map(e => e.id === id ? {
        id: e.id,
        recurso_id: data.recurso_id,
        estado: data.estado,
        laboratorio_id: data.laboratorio_id,
        es_movible: data.es_movible,
        cantidad_usos: data.cantidad_usos ?? e.cantidad_usos,
      } : e));
      mostrarSnackbar("Equipo actualizado correctamente", "success");
      await refreshEquiposDetallados();
    } catch (error) {
      console.error("Error al editar equipo:", error);
      mostrarSnackbar("Error al editar el equipo", "error");
    }
  };

  const eliminarEquipo = async (id: number) => {
    try {
      await apiEquipos.delete(id);
      setEquipos(prev => prev.filter(e => e.id !== id));
      mostrarSnackbar("Equipo eliminado correctamente", "success");
      await refreshEquiposDetallados();
    } catch (error) {
      console.error("Error al eliminar equipo:", error);
      mostrarSnackbar("Error al eliminar el equipo", "error");
    }
  };

  const arreglarEquipo = async (id: number) => {
    try {
      await apiEquipos.arreglarEquipo(id);
      await refreshEquiposDetallados();
      mostrarSnackbar("Equipo vuelto a disponible correctamente", "success");
    } catch (error) {
      console.error("Error al arreglar equipo:", error);
      mostrarSnackbar("Error al volver a disponible el equipo", "error");
    }
  };

  const reportarEquipoFueraServicio = async (id: number, comentario?: string | null) => {
    try {
      const comentarioFinal = comentario
        ? `Equipo #${id} - ${comentario}`
        : `Equipo #${id} reportado como fuera de servicio`;

      await apiEquipos.createHistorial({
        equipoId: id,
        estadoNuevo: "fuera_servicio",
        comentario: comentarioFinal,
        tipo: "desperfecto",
      });

      setEquiposDetallados(prev =>
        prev.map(e => e.id === id ? { ...e, estado: "fuera_servicio" as const } : e)
      );
      setEquipos(prev =>
        prev.map(e => e.id === id ? { ...e, estado: "fuera_servicio" as const } : e)
      );
      mostrarSnackbar(`Equipo #${id} reportado como fuera de servicio`, "success");
      await refreshEquiposDetallados();
    } catch (error) {
      console.error("Error al reportar equipo como fuera de servicio:", error);
      mostrarSnackbar("Error al reportar el equipo como fuera de servicio", "error");
    }
  };

  const crearEquipoConNuevoRecurso = async (
    recursoData: Pick<Recurso, "nombre" | "unidad" | "requiere_preparacion"> & { tipo_nombre: string },
    equipoData: Omit<Equipo, "id" | "recurso_id">
  ) => {
    try {
      const tipoId = getTipoIdPorNombre(recursoData.tipo_nombre);
      if (!tipoId) throw new Error("Tipo de recurso no encontrado");
      const resRecurso = await apiRecursos.create({
        nombre: recursoData.nombre,
        tipoId,
        unidad: recursoData.unidad,
        requierePreparacion: recursoData.requiere_preparacion,
      });
      setRecursos(prev => [...prev, {
        id: resRecurso.id,
        nombre: resRecurso.nombre,
        tipo_id: tipoId,
        tipo_nombre: recursoData.tipo_nombre,
        unidad: recursoData.unidad,
        requiere_preparacion: recursoData.requiere_preparacion ?? false,
        es_reutilizable: false,
      }]);

      const resEquipo = await apiEquipos.create({
        recursoId: resRecurso.id,
        estado: equipoData.estado,
        laboratorioId: equipoData.laboratorio_id,
        esMovible: equipoData.es_movible,
        cantidadUsos: equipoData.cantidad_usos ?? 10,
      });

      await apiEquipos.createHistorial({
        equipoId: resEquipo.id,
        estadoNuevo: equipoData.estado,
        comentario: "Ingreso del equipo",
        tipo: "ingreso",
      });

      setEquipos(prev => [...prev, {
        id: resEquipo.id,
        recurso_id: resRecurso.id,
        estado: equipoData.estado,
        laboratorio_id: equipoData.laboratorio_id,
        es_movible: equipoData.es_movible,
        cantidad_usos: equipoData.cantidad_usos ?? 10,
      }]);
      mostrarSnackbar("Equipo creado correctamente", "success");
      await refreshEquiposDetallados();
    } catch (error) {
      console.error("Error al crear equipo con nuevo recurso:", error);
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      const backendMsg = err?.response?.data?.message || err?.message || "";
      const isDuplicate = backendMsg.includes("Ya existe un recurso con el nombre");
      const msg = isDuplicate
        ? 'Ya existe un tipo de equipo con ese nombre'
        : backendMsg || "Error al crear el equipo";
      mostrarSnackbar(`No se pudo crear. ${msg}`, "error");
      throw error;
    }
  };

  const crearLaboratorio = async (data: LaboratorioSinId) => {
    try {
      const res = await apiLaboratorios.create({
        nombre: data.nombre,
        capacidad: data.capacidad,
        edificioId: data.edificio_id,
      });
      setLaboratorios(prev => [...prev, {
        id: res.id,
        nombre: res.nombre,
        capacidad: res.capacidad,
        edificio_id: data.edificio_id,
      }]);
      mostrarSnackbar("Laboratorio creado correctamente", "success");
    } catch (error) {
      console.error("Error al crear laboratorio:", error);
      mostrarSnackbar("Error al crear el laboratorio", "error");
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
      mostrarSnackbar("Laboratorio actualizado correctamente", "success");
    } catch (error) {
      console.error("Error al editar laboratorio:", error);
      mostrarSnackbar("Error al editar el laboratorio", "error");
    }
  };

  const eliminarLaboratorio = async (id: number) => {
    try {
      await apiLaboratorios.delete(id);
      setLaboratorios(prev => prev.filter(l => l.id !== id));
      mostrarSnackbar("Laboratorio eliminado correctamente", "success");
    } catch (error) {
      console.error("Error al eliminar laboratorio:", error);
      mostrarSnackbar("Error al eliminar el laboratorio", "error");
    }
  };

  const crearEdificio = async (data: Omit<Edificio, "id">) => {
    try {
      const res = await apiEdificios.create(data);
      setEdificios(prev => [...prev, res]);
      mostrarSnackbar("Edificio creado correctamente", "success");
    } catch (error) {
      console.error("Error al crear edificio:", error);
      mostrarSnackbar("Error al crear el edificio", "error");
    }
  };

  const editarEdificio = async (id: number, data: Omit<Edificio, "id">) => {
    try {
      await apiEdificios.update(id, data);
      setEdificios(prev => prev.map(e => e.id === id ? { ...e, ...data } : e));
      mostrarSnackbar("Edificio actualizado correctamente", "success");
    } catch (error) {
      console.error("Error al editar edificio:", error);
      mostrarSnackbar("Error al editar el edificio", "error");
    }
  };

  const eliminarEdificio = async (id: number) => {
    try {
      await apiEdificios.delete(id);
      setEdificios(prev => prev.filter(e => e.id !== id));
      mostrarSnackbar("Edificio eliminado correctamente", "success");
    } catch (error) {
      console.error("Error al eliminar edificio:", error);
      mostrarSnackbar("Error al eliminar el edificio", "error");
    }
  };

  const getStock = (recursoId: number) => {
    return stock.filter(s => s.recurso_id === recursoId).reduce((sum, s) => sum + s.cantidad_actual, 0);
  };

  return {
    loading,
    inicializar,
    recursos,
    stock,
    equipos,
    equiposDetallados,
    laboratorios,
    edificios,
    tiposRecurso,
    getStock,
    getTipoIdPorNombre,
    crearRecurso,
    editarRecurso,
    eliminarRecurso,
    actualizarStock,
    crearEquipo,
    editarEquipo,
    eliminarEquipo,
    arreglarEquipo,
    reportarEquipoFueraServicio,
    crearEquipoConNuevoRecurso,
    crearLaboratorio,
    editarLaboratorio,
    eliminarLaboratorio,
    crearEdificio,
    editarEdificio,
    eliminarEdificio,
  };
}