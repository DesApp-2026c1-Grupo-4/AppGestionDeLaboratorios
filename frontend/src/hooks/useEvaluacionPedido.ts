import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { apiPedidos, apiLaboratorios, apiRecursos, apiDisponibilidad, apiEquipos, type PedidoResponse, type Recurso } from "../services/api";
import type { RecursosAgrupados } from "../types";
import type { RecursoItem } from "../types";

export interface EvaluacionPedidoState {
  loading: boolean;
  saving: boolean;
  error: string | null;
  pedido: PedidoResponse | null;
  laboratorios: { id: number; nombre: string; capacidad: number; edificio?: { id: number } }[];
  laboratorio: string;
  justificacion: string;
  equiposEditados: RecursoItem[];
  materialesEditados: RecursoItem[];
  reactivosEditados: RecursoItem[];
  stockPorRecurso: Record<string, number>;
  hayCambiosSinGuardar: boolean;
  edificioId?: number;
  recursosAgrupados: RecursosAgrupados | null;
  equiposDisponiblesEdificio: Recurso[];
}

export interface EvaluacionPedidoActions {
  guardarLaboratorio: (laboratorio: string) => Promise<{ éxito: boolean; mensaje: string }>;
  guardarCantidad: (
    section: "equipos" | "materiales" | "reactivos",
    itemId: string,
    cantidad: number
  ) => Promise<{ éxito: boolean; mensaje: string }>;
  eliminarRecurso: (
    section: "equipos" | "materiales" | "reactivos",
    itemId: string
  ) => Promise<{ éxito: boolean; mensaje: string }>;
  agregarRecurso: (
    section: "equipos" | "materiales" | "reactivos",
    recursoId: number,
    cantidad: number
  ) => Promise<{ éxito: boolean; mensaje: string }>;
  guardarJustificacion: (value: string) => Promise<void>;
  actualizarRecursos: (equipos: RecursoItem[], materiales: RecursoItem[], reactivos: RecursoItem[]) => void;
  actualizarCantidadOriginal: (
    section: "equipos" | "materiales" | "reactivos",
    itemId: string,
    cantidad: number
  ) => void;
  actualizarHayCambiosSinGuardar: (hayCambios: boolean) => void;
  aceptarPedido: (personalMantenimientoId?: number) => Promise<{
    éxito: boolean;
    mensaje: string;
    conflictos?: string[];
    recursosInsuficientes?: Array<{
      recursoId: number;
      nombre: string;
      tipo: 'equipo' | 'material' | 'reactivo';
      solicitado: number;
      disponible: number;
    }>;
  }>;
  rechazarPedido: () => Promise<{ éxito: boolean; mensaje: string }>;
}

interface UseEvaluacionPedidoParams {
  pedidoId: number | undefined;
}

function calcularCambiosEnRecursos(
  equipos: RecursoItem[],
  materiales: RecursoItem[],
  reactivos: RecursoItem[]
) {
  const todos = [...equipos, ...materiales, ...reactivos];
  return todos.some(item => item.cantidadOriginal !== undefined && item.cantidad !== item.cantidadOriginal);
}

export function useEvaluacionPedido({ pedidoId }: UseEvaluacionPedidoParams) {
  const [state, setState] = useState<EvaluacionPedidoState>({
    loading: true,
    saving: false,
    error: null,
    pedido: null,
    laboratorios: [],
    laboratorio: "",
    justificacion: "",
    equiposEditados: [],
    materialesEditados: [],
    reactivosEditados: [],
    stockPorRecurso: {},
    hayCambiosSinGuardar: false,
    recursosAgrupados: null,
    equiposDisponiblesEdificio: [],
  });
  const stateRef = useRef(state);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const fetchCompletarStock = useCallback(async (
      pedidoId: number,
      edificioId?: number,
      fecha?: string,
      jornada?: string,
    ): Promise<Record<string, number>> => {
      const stockMap: Record<string, number> = {};
      // Pedido-specific stock (recursos already assigned)
      try {
        const stockData = await apiPedidos.getStockRecursosPedido(pedidoId, edificioId);
        for (const item of stockData.stockPorRecurso) {
          stockMap[String(item.recursoId)] = Number(item.cantidadActual);
        }
      } catch (err) {
        console.error('Error fetching pedido stock:', err);
      }
      // Available stock (disponibilidad) accounts for existing reservations
      // Equipos: filter by building (only equipment in that building)
      // Materiales/Reactivos: ALL available regardless of building
      if (fecha && jornada) {
        try {
          const [eqData, matData, reactData] = await Promise.all([
            apiDisponibilidad.getEquipos(fecha, jornada, edificioId),
            apiDisponibilidad.getMateriales(fecha, jornada),
            apiDisponibilidad.getReactivos(fecha, jornada),
          ]);
          for (const eq of eqData.equipos) {
            stockMap[String(eq.recursoId)] = eq.cantidadDisponible;
          }
          for (const mat of matData.materiales) {
            stockMap[String(mat.recursoId)] = mat.disponible;
          }
          for (const react of reactData.reactivos) {
            stockMap[String(react.recursoId)] = react.disponible;
          }
        } catch (err) {
          console.error('Error fetching disponibilidad stock:', err);
        }
      }
      return stockMap;
    }, []);

  const refetchStock = useCallback(async (pedidoId: number, edificioId?: number, fecha?: string, jornada?: string) => {
      const stockMap = await fetchCompletarStock(pedidoId, edificioId, fecha, jornada);
      setState(prev => ({ ...prev, stockPorRecurso: stockMap }));
    }, [fetchCompletarStock]);

  const fetchEquiposPorEdificio = useCallback(async (edificioId?: number): Promise<Recurso[]> => {
      if (!edificioId) return [];
      try {
        const equipos = await apiEquipos.getByEdificio(edificioId);
        const unicos = new Map<number, Recurso>();
        for (const eq of equipos) {
          if (eq.recurso && !unicos.has(eq.recurso.id)) {
            unicos.set(eq.recurso.id, eq.recurso);
          }
        }
        return Array.from(unicos.values());
      } catch (err) {
        console.error('Error fetching equipos by edificio:', err);
        return [];
      }
    }, []);

  // Fetch inicial
  useEffect(() => {
    const fetchData = async () => {
      if (!pedidoId) return;
      try {
        setState(prev => ({ ...prev, loading: true, error: null }));
        const [pedidoData, laboratoriosData, recursosAgrup, todosRecursos] = await Promise.all([
          apiPedidos.getById(pedidoId),
          apiLaboratorios.getAll(),
          apiPedidos.getRecursosAgrupadosPedido(pedidoId),
          apiRecursos.getAgrupados(),
        ]);

        const mapRecurso = (r: { recursoId: number; nombre: string; cantidad: number }): RecursoItem => ({
          id: String(r.recursoId),
          nombre: r.nombre,
          cantidad: Number(r.cantidad),
          cantidadOriginal: Number(r.cantidad),
        });

        const equipos = recursosAgrup.equipos.map(mapRecurso);
        const materiales = recursosAgrup.materiales.map(mapRecurso);
        const reactivos = recursosAgrup.reactivos.map(mapRecurso);

        let initialEdificioId: number | undefined;
        try {
          const labInfo = laboratoriosData.find((l: { id: number; nombre: string; edificio?: { id: number } }) => l.nombre === pedidoData.laboratorio.nombre);
          initialEdificioId = labInfo?.edificio?.id;
        } catch (err) {
          console.error('Error obteniendo edificio:', err);
        }
        const stockMap = await fetchCompletarStock(pedidoId, initialEdificioId, pedidoData.fecha, pedidoData.jornada);
        const equiposEdificio = await fetchEquiposPorEdificio(initialEdificioId);

        const labInfo = laboratoriosData.find((l: { id: number; nombre: string; edificio?: { id: number } }) => l.nombre === pedidoData.laboratorio.nombre);
        setState(prev => ({
          ...prev,
          loading: false,
          pedido: pedidoData,
          laboratorios: laboratoriosData,
          laboratorio: pedidoData.laboratorio.nombre,
          justificacion: pedidoData.justificacion ?? "",
          equiposEditados: equipos,
          materialesEditados: materiales,
          reactivosEditados: reactivos,
          stockPorRecurso: stockMap,
          edificioId: labInfo?.edificio?.id,
          recursosAgrupados: todosRecursos,
          equiposDisponiblesEdificio: equiposEdificio,
        }));
      } catch (err) {
        const mensajeError = err instanceof Error ? err.message : "Error al cargar el pedido";
        setState(prev => ({
          ...prev,
          loading: false,
          error: mensajeError,
        }));
      }
    };
    fetchData();
  }, [pedidoId, fetchCompletarStock, fetchEquiposPorEdificio]);

  const guardarLaboratorio = useCallback(async (laboratorio: string) => {
      const currentState = stateRef.current;
      if (!currentState.pedido) return { éxito: false, mensaje: "Pedido no encontrado" };
      try {
        setState(prev => ({ ...prev, saving: true }));
        const laboratorioObj = currentState.laboratorios.find(l => l.nombre === laboratorio);
        if (laboratorioObj) {
          await apiPedidos.updateLaboratorioEvaluacion(currentState.pedido.id, laboratorioObj.id);
          const edificioId = laboratorioObj.edificio?.id;
          setState(prev => ({
            ...prev,
            laboratorio,
            edificioId,
            hayCambiosSinGuardar: false,
          }));
          await refetchStock(currentState.pedido.id, edificioId, currentState.pedido.fecha, currentState.pedido.jornada);
          const equiposEdificio = await fetchEquiposPorEdificio(edificioId);
          setState(prev => ({ ...prev, equiposDisponiblesEdificio: equiposEdificio }));
          return { éxito: true, mensaje: "Laboratorio actualizado correctamente" };
        }
        return { éxito: false, mensaje: "Laboratorio no encontrado" };
      } catch (err) {
        const mensaje = err instanceof Error ? err.message : "Error al guardar laboratorio";
        return { éxito: false, mensaje };
      } finally {
        setState(prev => ({ ...prev, saving: false }));
      }
    }, [refetchStock, fetchEquiposPorEdificio]);

  const guardarCantidad = useCallback(async (
      section: "equipos" | "materiales" | "reactivos",
      itemId: string,
      cantidad: number
    ) => {
      const currentState = stateRef.current;
      if (!currentState.pedido) return { éxito: false, mensaje: "Pedido no encontrado" };
      try {
        setState(prev => ({ ...prev, saving: true }));
        await apiPedidos.updateCantidadRecurso(currentState.pedido.id, Number(itemId), cantidad, section);
        return { éxito: true, mensaje: "Cantidad actualizada correctamente" };
      } catch (err) {
        const mensaje = err instanceof Error ? err.message : "Error al guardar cantidad";
        return { éxito: false, mensaje };
      } finally {
        setState(prev => ({ ...prev, saving: false }));
      }
    }, []);

  const eliminarRecurso = useCallback(async (
      section: "equipos" | "materiales" | "reactivos",
      itemId: string
    ) => {
      const currentState = stateRef.current;
      if (!currentState.pedido) return { éxito: false, mensaje: "Pedido no encontrado" };

      const totalRecursos =
        currentState.equiposEditados.length +
        currentState.materialesEditados.length +
        currentState.reactivosEditados.length;

      if (totalRecursos === 1) {
        return {
          éxito: false,
          mensaje: "No se puede eliminar el único recurso del pedido. El pedido debe tener al menos un recurso.",
        };
      }

      try {
        setState(prev => ({ ...prev, saving: true }));
        await apiPedidos.eliminarRecursoEvaluacion(currentState.pedido.id, Number(itemId), section);
        return { éxito: true, mensaje: "Recurso eliminado del pedido correctamente" };
      } catch (err) {
        const mensaje = err instanceof Error ? err.message : "Error al eliminar recurso";
        return { éxito: false, mensaje };
      } finally {
        setState(prev => ({ ...prev, saving: false }));
      }
    }, []);

  const agregarRecurso = useCallback(async (
      section: "equipos" | "materiales" | "reactivos",
      recursoId: number,
      cantidad: number
    ) => {
      const currentState = stateRef.current;
      if (!currentState.pedido) return { éxito: false, mensaje: "Pedido no encontrado" };
      try {
        setState(prev => ({ ...prev, saving: true }));
        const resultado = await apiPedidos.agregarRecursoEvaluacion(
          currentState.pedido.id,
          recursoId,
          cantidad,
          section,
        );
        const nuevoItem: RecursoItem = {
          id: String(resultado.recurso.id),
          nombre: resultado.recurso.nombre,
          cantidad: resultado.recurso.cantidad,
          cantidadOriginal: resultado.recurso.cantidad,
        };
        setState(prev => {
          const update = (items: RecursoItem[]) => [...items, nuevoItem];
          const newEquipos = section === "equipos" ? update(prev.equiposEditados) : prev.equiposEditados;
          const newMateriales = section === "materiales" ? update(prev.materialesEditados) : prev.materialesEditados;
          const newReactivos = section === "reactivos" ? update(prev.reactivosEditados) : prev.reactivosEditados;
          return { ...prev, equiposEditados: newEquipos, materialesEditados: newMateriales, reactivosEditados: newReactivos };
        });
        return { éxito: true, mensaje: `"${resultado.recurso.nombre}" agregado correctamente.` };
      } catch (err) {
        const mensaje = err instanceof Error ? err.message : "Error al agregar recurso";
        return { éxito: false, mensaje };
      } finally {
        setState(prev => ({ ...prev, saving: false }));
      }
    }, []);

  const guardarJustificacion = useCallback(async (value: string) => {
      setState(prev => ({
        ...prev,
        justificacion: value,
      }));
      const currentState = stateRef.current;
      if (!currentState.pedido) return;
      try {
        setState(prev => ({ ...prev, saving: true }));
        await apiPedidos.updateJustificacionEvaluacion(currentState.pedido.id, value);
      } catch (err) {
        console.error("Error al guardar justificación:", err);
      } finally {
        setState(prev => ({ ...prev, saving: false }));
      }
    }, []);

  const actualizarRecursos = useCallback((equipos: RecursoItem[], materiales: RecursoItem[], reactivos: RecursoItem[]) => {
      const hayCambios = calcularCambiosEnRecursos(equipos, materiales, reactivos);
      setState(prev => ({
        ...prev,
        equiposEditados: equipos,
        materialesEditados: materiales,
        reactivosEditados: reactivos,
        hayCambiosSinGuardar: hayCambios,
      }));
    }, []);

  const actualizarCantidadOriginal = useCallback((
      section: "equipos" | "materiales" | "reactivos",
      itemId: string,
      cantidad: number
    ) => {
      const updateFn = (items: RecursoItem[]) =>
        items.map(item => (item.id === itemId ? { ...item, cantidadOriginal: cantidad } : item));

      setState(prev => {
        const equiposActualizados = section === "equipos" ? updateFn(prev.equiposEditados) : prev.equiposEditados;
        const materialesActualizados = section === "materiales" ? updateFn(prev.materialesEditados) : prev.materialesEditados;
        const reactivosActualizados = section === "reactivos" ? updateFn(prev.reactivosEditados) : prev.reactivosEditados;

        if (section === "equipos") {
          return {
            ...prev,
            equiposEditados: equiposActualizados,
            hayCambiosSinGuardar: calcularCambiosEnRecursos(
              equiposActualizados,
              materialesActualizados,
              reactivosActualizados
            ),
          };
        } else if (section === "materiales") {
          return {
            ...prev,
            materialesEditados: materialesActualizados,
            hayCambiosSinGuardar: calcularCambiosEnRecursos(
              equiposActualizados,
              materialesActualizados,
              reactivosActualizados
            ),
          };
        } else if (section === "reactivos") {
          return {
            ...prev,
            reactivosEditados: reactivosActualizados,
            hayCambiosSinGuardar: calcularCambiosEnRecursos(
              equiposActualizados,
              materialesActualizados,
              reactivosActualizados
            ),
          };
        }
        return prev;
      });
    }, []);

  const actualizarHayCambiosSinGuardar = useCallback((hayCambios: boolean) => {
      setState(prev => ({
        ...prev,
        hayCambiosSinGuardar: hayCambios,
      }));
    }, []);

const aceptarPedido = useCallback(async (personalMantenimientoId?: number) => {
  const currentState = stateRef.current;
  if (!currentState.pedido) return { éxito: false, mensaje: "Pedido no encontrado" };
  if (!personalMantenimientoId) {
    return { éxito: false, mensaje: "Debe seleccionar personal de mantenimiento para aprobar el pedido." };
  }

  const laboratorioObj = currentState.laboratorios.find(l => l.nombre === currentState.laboratorio);
  if (!laboratorioObj) {
    return { éxito: false, mensaje: "Laboratorio no encontrado" };
  }

  try {
    setState(prev => ({ ...prev, saving: true }));

    const validacion = await apiPedidos.validarDisponibilidad(currentState.pedido.id, {
      laboratorioId: laboratorioObj.id,
      fecha: currentState.pedido.fecha,
      jornada: currentState.pedido.jornada,
    });

    if (!validacion.valido) {
      return {
        éxito: false,
        mensaje: 'Error al aprobar el pedido.',
        conflictos: validacion.conflictos,
        recursosInsuficientes: validacion.recursosInsuficientes,
      };
    }

    const pedidoAprobado = await apiPedidos.aprobar(currentState.pedido.id, personalMantenimientoId);
    setState(prev => ({
      ...prev,
      pedido: pedidoAprobado,
      hayCambiosSinGuardar: false,
    }));
    return { éxito: true, mensaje: 'Pedido aprobado exitosamente.' };
  } catch (err) {
    console.error('Error al aprobar el pedido:', err);
    const mensajeError = err instanceof Error ? err.message : 'Error desconocido al aprobar el pedido.';
    return {
      éxito: false,
      mensaje: mensajeError,
    };
  } finally {
    setState(prev => ({ ...prev, saving: false }));
  }
}, []);

  const rechazarPedido = useCallback(async () => {
      const currentState = stateRef.current;
      if (!currentState.pedido) return { éxito: false, mensaje: "Pedido no encontrado" };

      const justificacion = currentState.justificacion || "Sin justificación";
      try {
        setState(prev => ({ ...prev, saving: true }));
        const pedidoRechazado = await apiPedidos.rechazar(currentState.pedido.id, justificacion);

        setState(prev => ({
          ...prev,
          pedido: pedidoRechazado,
        }));

        return { éxito: true, mensaje: "Pedido rechazado exitosamente." };
      } catch (err) {
        const mensaje = err instanceof Error ? err.message : "Error al rechazar el pedido";
        return { éxito: false, mensaje };
      } finally {
        setState(prev => ({ ...prev, saving: false }));
      }
    }, []);

  const actions = useMemo<EvaluacionPedidoActions>(() => ({
    guardarLaboratorio,
    guardarCantidad,
    eliminarRecurso,
    agregarRecurso,
    guardarJustificacion,
    actualizarRecursos,
    actualizarCantidadOriginal,
    actualizarHayCambiosSinGuardar,
    aceptarPedido,
    rechazarPedido,
  }), [
    guardarLaboratorio,
    guardarCantidad,
    eliminarRecurso,
    agregarRecurso,
    guardarJustificacion,
    actualizarRecursos,
    actualizarCantidadOriginal,
    actualizarHayCambiosSinGuardar,
    aceptarPedido,
    rechazarPedido,
  ]);

  return { state, actions };
}
