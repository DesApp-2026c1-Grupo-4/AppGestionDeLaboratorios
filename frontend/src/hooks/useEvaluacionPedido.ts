import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { apiPedidos, apiLaboratorios, apiStock, type PedidoResponse } from "../services/api";
import type { RecursoItem } from "../types";

export interface EvaluacionPedidoState {
  loading: boolean;
  saving: boolean;
  error: string | null;
  pedido: PedidoResponse | null;
  laboratorios: { id: number; nombre: string; capacidad: number }[];
  laboratorio: string;
  justificacion: string;
  equiposEditados: RecursoItem[];
  materialesEditados: RecursoItem[];
  reactivosEditados: RecursoItem[];
  stockPorRecurso: Record<string, number>;
  hayCambiosSinGuardar: boolean;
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
  guardarJustificacion: (value: string) => Promise<void>;
  actualizarRecursos: (equipos: RecursoItem[], materiales: RecursoItem[], reactivos: RecursoItem[]) => void;
  actualizarCantidadOriginal: (
    section: "equipos" | "materiales" | "reactivos",
    itemId: string,
    cantidad: number
  ) => void;
  actualizarHayCambiosSinGuardar: (hayCambios: boolean) => void;
  aceptarPedido: () => Promise<{ éxito: boolean; mensaje: string }>;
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
  });
  const stateRef = useRef(state);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // Fetch inicial
  useEffect(() => {
    const fetchData = async () => {
      if (!pedidoId) return;
      try {
        setState(prev => ({ ...prev, loading: true, error: null }));
        const [pedidoData, laboratoriosData] = await Promise.all([
          apiPedidos.getById(pedidoId),
          apiLaboratorios.getAll(),
        ]);

        const equipos = pedidoData.pedidoRecursos
          .filter(pr => pr.recurso.tipo.nombre === "equipo")
          .map(pr => ({
            id: String(pr.recurso.id),
            nombre: pr.recurso.nombre,
            cantidad: pr.cantidad,
            cantidadOriginal: pr.cantidad,
          }));
        const materiales = pedidoData.pedidoRecursos
          .filter(pr => pr.recurso.tipo.nombre === "material")
          .map(pr => ({
            id: String(pr.recurso.id),
            nombre: pr.recurso.nombre,
            cantidad: pr.cantidad,
            cantidadOriginal: pr.cantidad,
          }));
        const reactivos = pedidoData.pedidoRecursos
          .filter(pr => pr.recurso.tipo.nombre === "reactivo")
          .map(pr => ({
            id: String(pr.recurso.id),
            nombre: pr.recurso.nombre,
            cantidad: pr.cantidad,
            cantidadOriginal: pr.cantidad,
          }));

        // Cargar stock para cada recurso
        const stockMap: Record<string, number> = {};
        
        // Obtener todos los IDs de recursos
        const todosRecursos = [
          ...equipos.map(e => Number(e.id)),
          ...materiales.map(m => Number(m.id)),
          ...reactivos.map(r => Number(r.id)),
        ];
        
        console.log('Recursos a cargar stock:', todosRecursos);
        
        // Cargar stock para cada recurso
        for (const recursoId of todosRecursos) {
          try {
            const stock = await apiStock.getByRecursoId(recursoId);
            stockMap[String(recursoId)] = stock?.cantidadActual ?? 0;
            console.log(`Stock para recurso ${recursoId}:`, stock?.cantidadActual ?? 0);
          } catch (err) {
            console.error(`Error cargando stock para recurso ${recursoId}:`, err);
            stockMap[String(recursoId)] = 0;
          }
        }
        
        console.log('Stock Map final:', stockMap);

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
  }, [pedidoId]);

  const guardarLaboratorio = useCallback(async (laboratorio: string) => {
      const currentState = stateRef.current;
      if (!currentState.pedido) return { éxito: false, mensaje: "Pedido no encontrado" };
      try {
        setState(prev => ({ ...prev, saving: true }));
        const laboratorioObj = currentState.laboratorios.find(l => l.nombre === laboratorio);
        if (laboratorioObj) {
          await apiPedidos.updateLaboratorioEvaluacion(currentState.pedido.id, laboratorioObj.id);
          setState(prev => ({
            ...prev,
            laboratorio,
            hayCambiosSinGuardar: false,
          }));
          return { éxito: true, mensaje: "Laboratorio actualizado correctamente" };
        }
        return { éxito: false, mensaje: "Laboratorio no encontrado" };
      } catch (err) {
        const mensaje = err instanceof Error ? err.message : "Error al guardar laboratorio";
        return { éxito: false, mensaje };
      } finally {
        setState(prev => ({ ...prev, saving: false }));
      }
    }, []);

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

      const esUltimoRecursoOblicatorio =
        (section === "equipos" && currentState.equiposEditados.length === 1) ||
        (section === "materiales" && currentState.materialesEditados.length === 1);

      if (esUltimoRecursoOblicatorio) {
        return {
          éxito: false,
          mensaje: `No se puede eliminar el último ${section === "equipos" ? "equipo" : "material"}. El pedido debe tener al menos uno.`,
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

const aceptarPedido = useCallback(async () => {
  const currentState = stateRef.current;
  if (!currentState.pedido) return { éxito: false, mensaje: "Pedido no encontrado" };

  try {
    setState(prev => ({ ...prev, saving: true }));

    const pedidoAprobado = await apiPedidos.aprobar(currentState.pedido.id);
    setState(prev => ({
      ...prev,
      pedido: pedidoAprobado,
      hayCambiosSinGuardar: false,
    }));
    return { éxito: true, mensaje: 'Pedido aprobado exitosamente.' };
  } catch (err) {
    console.error('Error al aprobar el pedido:', err);
    return {
      éxito: false,
      mensaje: 'Error al aprobar pedido, ya existe una reserva asociada a ese laboratorio en la jornada y fecha correspondiente.',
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
    guardarJustificacion,
    actualizarRecursos,
    actualizarCantidadOriginal,
    actualizarHayCambiosSinGuardar,
    aceptarPedido,
    rechazarPedido,
  ]);

  return { state, actions };
}
