import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router";
import { useSnackbar } from "./useSnackbar";
import { getCurrentUser } from "../utils/auth";
import {
  apiPedidos,
  apiEquipos,
  apiStock,
  apiRecursos,
  apiReservas,
  apiTareas,
  type PedidoResponse,
  type EquipoInstancia,
  type EstadoEquipo,
  type TipoMovimientoStock,
  type MovimientoStock,
  type Recurso,
  type EquipoHistorial,
} from "../services/api";

interface EntradaDescarte {
  movimientoId: number;
  cantidad:     number;
  edificioId?:  number;
}

type EdificioEntries = Map<number, EntradaDescarte>;
interface DescartesMaterial {
  expirado: EdificioEntries;
  rotura:   EdificioEntries;
}

interface EdificioOption {
  id:       number;
  nombre:   string;
  cantidad: number;
}

export interface DescarteTarget {
  recurso:        { id: number; nombre: string; unidad?: string; tipo_nombre?: string };
  cantidadMaxima: number;
  tipo:           "expirado" | "rotura";
  edificiosDisponibles: EdificioOption[];
  edificioId?:    number;
  existingEntries?: { movimientoId: number; cantidad: number; edificioId?: number }[];
}

export function usePostClase(id: string | undefined) {
  const navigate = useNavigate();
  const { mostrarSnackbar } = useSnackbar();

  const [loading,    setLoading]    = useState(true);
  const [pedido,     setPedido]     = useState<PedidoResponse | null>(null);
  const [instancias, setInstancias] = useState<EquipoInstancia[]>([]);
  const [recursos,   setRecursos]   = useState<Recurso[]>([]);
  const [error,      setError]      = useState<string | null>(null);

  const [descartes, setDescartes]            = useState<Map<number, DescartesMaterial>>(new Map());
  const [enUsoMovs, setEnUsoMovs]            = useState<MovimientoStock[]>([]);
  const [reportesEquiposMap, setReportesEquiposMap] = useState<Map<number, EquipoHistorial>>(new Map());
  const [completadosEquiposMap, setCompletadosEquiposMap] = useState<Map<number, EquipoHistorial>>(new Map());
  const [historialEquipos, setHistorialEquipos] = useState<EquipoHistorial[]>([]);
  const [historialEditando, setHistorialEditando] = useState<EquipoHistorial | null>(null);
  const [descarteTarget,  setDescarteTarget]  = useState<DescarteTarget | null>(null);
  const [equipoTarget,    setEquipoTarget]    = useState<EquipoInstancia | null>(null);
  const [mensajeOk,       setMensajeOk]       = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [pedidoData, recursosData] = await Promise.all([
          apiPedidos.getById(Number(id)),
          apiRecursos.getAll(),
        ]);
        setPedido(pedidoData);
        setRecursos(recursosData);

        try {
          const reservaData = await apiReservas.getByPedido(pedidoData.id);
          if (reservaData?.equipos) {
            const filtrados = reservaData.equipos.map((re) => ({
              id: re.equipo.id,
              recurso_id: re.equipo.recurso.id,
              estado: re.equipo.estado as EstadoEquipo,
            }));
            setInstancias(filtrados);
          }
        } catch (e) {
          console.error("Error al cargar reserva del pedido", e);
        }

        try {
          const [enUso, descartesData] = await Promise.all([
            apiStock.getMovimientosByPedido(pedidoData.id, "en_uso"),
            apiStock.getMovimientosByPedido(pedidoData.id),
          ]);
          setEnUsoMovs(enUso);

          const map = new Map<number, DescartesMaterial>();
          for (const m of descartesData) {
            if (m.tipo === "rotura" || m.tipo === "expirado") {
              const edificioId = m.edificioId ?? undefined;
              const entrada: EntradaDescarte = { movimientoId: m.id, cantidad: m.cantidad, edificioId };
              const prev = map.get(m.recursoId) ?? { expirado: new Map(), rotura: new Map() };
              const key = edificioId ?? 0;
              prev[m.tipo].set(key, entrada);
              map.set(m.recursoId, prev);
            }
          }
          setDescartes(map);
        } catch (e) {
          console.error("Error al cargar movimientos del pedido", e);
        }

        try {
          const historialEquipos = await apiEquipos.getHistorialByPedido(pedidoData.id);
          setHistorialEquipos(historialEquipos);
          const reportes   = new Map<number, EquipoHistorial>();
          const completados = new Map<number, EquipoHistorial>();
          for (const h of historialEquipos) {
            if (h.tipo === "mantenimiento" || h.tipo === "arreglo") {
              completados.set(h.equipoId, h);
            } else if (h.tipo === "desperfecto") {
              reportes.set(h.equipoId, h);
            }
          }
          setReportesEquiposMap(reportes);
          setCompletadosEquiposMap(completados);
        } catch (e) {
          console.error("Error al cargar historial de equipos", e);
        }
      } catch (err) {
        setError("Error al cargar los datos del pedido");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchData();
  }, [id]);

  const refreshInstancias = useCallback(async () => {
    if (!pedido) return;
    try {
      const reservaData = await apiReservas.getByPedido(pedido.id);
      if (reservaData?.equipos) {
        setInstancias(reservaData.equipos.map((re) => ({
          id: re.equipo.id,
          recurso_id: re.equipo.recurso.id,
          estado: re.equipo.estado as EstadoEquipo,
        })));
      }
    } catch (e) {
      console.error("Error al refrescar instancias", e);
    }
  }, [pedido]);

  const getRecursoFull = (recursoId: number) => recursos.find((r) => r.id === recursoId);
  const getUnidad      = (recursoId: number) => getRecursoFull(recursoId)?.unidad ?? "uds.";
  const getNombreTipo  = (recursoId: number) => getRecursoFull(recursoId)?.nombre ?? `Recurso #${recursoId}`;

  const getExistente = useCallback((recursoId: number, tipo: "expirado" | "rotura", edificioId?: number): EntradaDescarte | null => {
    const porTipo = descartes.get(recursoId)?.[tipo];
    if (!porTipo) return null;
    const key = edificioId ?? 0;
    return porTipo.get(key) ?? null;
  }, [descartes]);
  const getExistentesParaTipo = useCallback((recursoId: number, tipo: "expirado" | "rotura"): EntradaDescarte[] => {
    const porTipo = descartes.get(recursoId)?.[tipo];
    return porTipo ? Array.from(porTipo.values()) : [];
  }, [descartes]);

  const handleConfirmarDescarte = useCallback(async (cantidad: number, edificioId?: number) => {
    if (!descarteTarget) return;
    const { recurso, tipo, edificioId: targetEdificioId } = descarteTarget;
    const recursoId = recurso.id;
    const edId = targetEdificioId ?? edificioId;
    const key = edId ?? 0;
    const existente = getExistente(recursoId, tipo, edId);

    let movimientoId: number;
    try {
      if (existente) {
        await apiStock.updateMovimiento(existente.movimientoId, { cantidad });
        movimientoId = existente.movimientoId;
      } else {
        const nuevo = await apiStock.createMovimiento({
          recursoId,
          tipo: tipo as TipoMovimientoStock,
          cantidad,
          pedidoId: pedido!.id,
          edificioId: edId,
        });
        movimientoId = nuevo.id;
      }
    } catch (err) {
      console.error("Error al guardar el descarte", err);
      return;
    }

    const newDescartes = new Map(descartes);
    const actualPrev = newDescartes.get(recursoId) ?? { expirado: new Map(), rotura: new Map() };
    const newExpirado = new Map(actualPrev.expirado);
    const newRotura = new Map(actualPrev.rotura);
    (tipo === "expirado" ? newExpirado : newRotura).set(key, { movimientoId, cantidad, edificioId: edId });
    newDescartes.set(recursoId, { expirado: newExpirado, rotura: newRotura });
    setDescartes(newDescartes);

    try {
      const postClaseTareas = await apiTareas.getByPedido(pedido!.id, 'post-clase');
      const totalEnUso = enUsoMovs
        .filter((m) => m.recursoId === recursoId && m.edificioId === edId)
        .reduce((sum, m) => sum + Number(m.cantidad), 0);
      const expActual = Number(newExpirado.get(key)?.cantidad ?? 0);
      const rotActual = Number(newRotura.get(key)?.cantidad ?? 0);
      const totalDescartadoDespues = expActual + rotActual;
      const restante = totalEnUso - totalDescartadoDespues;
      const edificioNombre = enUsoMovs.find((m) => m.edificioId === edId)?.edificio?.nombre;
      const tareaPostClase = postClaseTareas.find(
        (t) => t.recursoId === recursoId && t.tipo === 'post-clase'
          && (!edificioNombre || t.descripcion?.includes(`del deposito de ${edificioNombre}`)),
      );
      const unidad = recursos.find((r) => r.id === recursoId)?.unidad ?? "uds.";
      const recursoNombre = recurso.nombre;
      if (tareaPostClase) {
        if (restante <= 0) {
          await apiTareas.delete(tareaPostClase.id);
        } else if (edificioNombre) {
          const nuevaDesc = `Devolver ${recursoNombre} (${restante} ${unidad}) del deposito de ${edificioNombre}`;
          await apiTareas.update(tareaPostClase.id, { descripcion: nuevaDesc });
        }
      } else if (restante > 0 && edificioNombre) {
        await apiTareas.createBatch({
          pedidoId: pedido!.id,
          tareas: [{
            descripcion: `Devolver ${recursoNombre} (${restante} ${unidad}) del deposito de ${edificioNombre}`,
            recursoId,
            tipo: 'post-clase',
          }],
        });
      }
    } catch (err) {
      console.error("Error al actualizar tarea post-clase", err);
    }

    const accion = existente ? "actualizado" : "registrado";
    const label  = tipo === "expirado" ? "Expirado" : "Rotura";
    const unidad = recursos.find((r) => r.id === recursoId)?.unidad ?? "uds.";
    mostrarSnackbar(`Descarte ${accion}: ${label} — ${cantidad} ${unidad} de ${recurso.nombre}`, "success");
  }, [descarteTarget, recursos, getExistente, pedido, mostrarSnackbar, enUsoMovs, descartes]);

  const handleConfirmarCambioEstado = useCallback(async (estado: EstadoEquipo, comentario?: string | null) => {
    if (!equipoTarget || !pedido) return;
    try {
      let nuevo: EquipoHistorial;
      if (historialEditando) {
        nuevo = await apiEquipos.updateHistorial(historialEditando.id, {
          estadoNuevo: estado,
          comentario,
        });
      } else {
        nuevo = await apiEquipos.createHistorial({
          equipoId: equipoTarget.id,
          pedidoId: pedido.id,
          estadoNuevo: estado,
          comentario,
          tipo: "desperfecto",
        });
      }
      setReportesEquiposMap((prev) => {
        const next = new Map(prev);
        next.set(nuevo.equipoId, nuevo);
        return next;
      });
      mostrarSnackbar(`Equipo #${equipoTarget.id} actualizado a "${estado === "mantenimiento" ? "Mantenimiento" : "Fuera de servicio"}"`, "success");
      setHistorialEquipos((prev) => {
        const idx = prev.findIndex((h) => h.id === nuevo.id);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = nuevo;
          return next;
        }
        return [...prev, nuevo];
      });
      await refreshInstancias();
      setMensajeOk(`Equipo #${equipoTarget.id} actualizado a "${estado === "mantenimiento" ? "Mantenimiento" : "Fuera de servicio"}"`);
    } catch (err) {
      console.error("Error al cambiar estado del equipo", err);
    } finally {
      setEquipoTarget(null);
      setHistorialEditando(null);
    }
  }, [equipoTarget, pedido, historialEditando, mostrarSnackbar, refreshInstancias]);

  const handleEliminarHistorial = useCallback(async (historialId: number) => {
    if (!equipoTarget) return;
    try {
      await apiEquipos.deleteHistorial(historialId);
      setReportesEquiposMap((prev) => {
        const next = new Map(prev);
        next.delete(equipoTarget.id);
        return next;
      });
      mostrarSnackbar(`Reporte del equipo #${equipoTarget.id} eliminado`, "success");
      setHistorialEquipos((prev) => prev.filter((h) => h.id !== historialId));
      await refreshInstancias();
      setMensajeOk(`Reporte del equipo #${equipoTarget.id} eliminado, vuelve a disponible`);
    } catch (err) {
      console.error("Error al eliminar historial del equipo", err);
      if (err instanceof Error) {
        mostrarSnackbar(err.message, "error");
      } else {
        mostrarSnackbar("Error al eliminar el reporte", "error");
      }
    } finally {
      setEquipoTarget(null);
      setHistorialEditando(null);
    }
  }, [equipoTarget, mostrarSnackbar, refreshInstancias]);

  const completarMantenimientoEquipo = useCallback(async (equipoId: number) => {
    if (!pedido) return;
    try {
      await apiEquipos.completarMantenimiento(equipoId, pedido.id);
      await refreshInstancias();

      const historialActualizado = await apiEquipos.getHistorialByPedido(pedido.id);
      setHistorialEquipos(historialActualizado);
      const nuevosReportes   = new Map<number, EquipoHistorial>();
      const nuevosCompletados = new Map<number, EquipoHistorial>();
      for (const h of historialActualizado) {
        if (h.tipo === "mantenimiento" || h.tipo === "arreglo") {
          nuevosCompletados.set(h.equipoId, h);
        } else if (h.tipo === "desperfecto") {
          nuevosReportes.set(h.equipoId, h);
        }
      }
      setReportesEquiposMap(nuevosReportes);
      setCompletadosEquiposMap(nuevosCompletados);
      setMensajeOk(`Mantenimiento completado para el equipo #${equipoId}`);
      mostrarSnackbar(`Mantenimiento completado para el equipo #${equipoId}`, "success");
    } catch (err) {
      console.error("Error al completar mantenimiento", err);
      mostrarSnackbar("Error al completar mantenimiento", "error");
    }
  }, [pedido, refreshInstancias, mostrarSnackbar]);

  const handleEliminarCompletado = useCallback(async (historialId: number, equipoId: number) => {
    if (!pedido) return;
    try {
      await apiEquipos.deleteHistorial(historialId);

      const historialActualizado = await apiEquipos.getHistorialByPedido(pedido.id);
      setHistorialEquipos(historialActualizado);
      const nuevosReportes   = new Map<number, EquipoHistorial>();
      const nuevosCompletados = new Map<number, EquipoHistorial>();
      for (const h of historialActualizado) {
        if (h.tipo === "mantenimiento" || h.tipo === "arreglo") {
          nuevosCompletados.set(h.equipoId, h);
        } else if (h.tipo === "desperfecto") {
          nuevosReportes.set(h.equipoId, h);
        }
      }
      setReportesEquiposMap(nuevosReportes);
      setCompletadosEquiposMap(nuevosCompletados);
      await refreshInstancias();
      setMensajeOk(`Mantenimiento deshecho para el equipo #${equipoId}`);
      mostrarSnackbar(`Mantenimiento deshecho para el equipo #${equipoId}`, "success");
    } catch (err) {
      console.error("Error al eliminar completado", err);
      mostrarSnackbar("Error al eliminar completado", "error");
    }
  }, [pedido, refreshInstancias, mostrarSnackbar]);

  const handleEliminarDescarte = useCallback(async (movimientoId: number) => {
    let recursoIdCapture: number | undefined;
    let edificioIdCapture: number | undefined;
    let cantidadEliminada = 0;
    try {
      for (const [rid, porTipo] of descartes) {
        for (const tipo of ["expirado", "rotura"] as const) {
          const map = porTipo[tipo];
          for (const [, entry] of map) {
            if (entry.movimientoId === movimientoId) {
              recursoIdCapture = rid;
              edificioIdCapture = entry.edificioId;
              cantidadEliminada = entry.cantidad;
            }
          }
        }
      }
      await apiStock.deleteMovimiento(movimientoId);
      setDescartes((prev) => {
        const next = new Map(prev);
        for (const [recursoId, porTipo] of next) {
          for (const tipo of ["expirado", "rotura"] as const) {
            const map = porTipo[tipo];
          for (const [key, entry] of map) {
              if (entry.movimientoId === movimientoId) {
                const newMap = new Map(map);
                newMap.delete(key);
                const newPorTipo = {
                  expirado: tipo === "expirado" ? newMap : porTipo.expirado,
                  rotura: tipo === "rotura" ? newMap : porTipo.rotura,
                };
                if (newPorTipo.expirado.size === 0 && newPorTipo.rotura.size === 0) {
                  next.delete(recursoId);
                } else {
                  next.set(recursoId, newPorTipo);
                }
                return next;
              }
            }
          }
        }
        return next;
      });
      mostrarSnackbar("Descarte eliminado", "success");
      if (recursoIdCapture !== undefined && pedido) {
        const edId = edificioIdCapture ?? 0;
        const postClaseTareas = await apiTareas.getByPedido(pedido.id, 'post-clase');
        const totalEnUso = enUsoMovs
          .filter((m) => m.recursoId === recursoIdCapture && m.edificioId === edificioIdCapture)
          .reduce((sum, m) => sum + Number(m.cantidad), 0);
        const descarteActual = descartes.get(recursoIdCapture);
        const key = edId;
        const expActual = Number(descarteActual?.expirado.get(key)?.cantidad ?? 0);
        const rotActual = Number(descarteActual?.rotura.get(key)?.cantidad ?? 0);
        const totalDescartadoActual = expActual + rotActual;
        const totalDescartadoDespues = totalDescartadoActual - cantidadEliminada;
        const restante = totalEnUso - totalDescartadoDespues;
        const recurso = recursos.find((r) => r.id === recursoIdCapture);
        const edificioNombre = enUsoMovs.find((m) => m.edificioId === edificioIdCapture)?.edificio?.nombre;
        const tareaPostClase = postClaseTareas.find(
          (t) => t.recursoId === recursoIdCapture && t.tipo === 'post-clase'
            && (!edificioNombre || t.descripcion?.includes(`del deposito de ${edificioNombre}`)),
        );
        const unidad = recurso?.unidad ?? "uds.";
        if (restante > 0 && tareaPostClase) {
          if (edificioNombre) {
            const nuevaDesc = `Devolver ${recurso?.nombre ?? ''} (${restante} ${unidad}) del deposito de ${edificioNombre}`;
            await apiTareas.update(tareaPostClase.id, { descripcion: nuevaDesc });
          }
        } else if (restante > 0 && !tareaPostClase && recurso && edificioNombre) {
          await apiTareas.createBatch({
            pedidoId: pedido.id,
            tareas: [{
              descripcion: `Devolver ${recurso.nombre} (${restante} ${unidad}) del deposito de ${edificioNombre}`,
              recursoId: recurso.id,
              tipo: 'post-clase',
            }],
          });
        } else if (restante <= 0 && tareaPostClase) {
          await apiTareas.delete(tareaPostClase.id);
        }
      }
    } catch (err) {
      console.error("Error al eliminar descarte", err);
    }
  }, [mostrarSnackbar, descartes, pedido, enUsoMovs, recursos]);

  const handleVolver = () => {
    const currentUser = getCurrentUser();
    const url = currentUser?.role === "Mantenimiento"
      ? "/mantenimiento/pedidos"
      : "/pedidos";
    navigate(url);
  };

  const getCantidadMaximaEnUso = useCallback((recursoId: number): number => {
    return enUsoMovs
      .filter((m) => m.recursoId === recursoId)
      .reduce((sum, m) => sum + Number(m.cantidad), 0);
  }, [enUsoMovs]);

  const sumaMap = (m?: EdificioEntries) => {
    let s = 0;
    if (m) for (const e of m.values()) s += Number(e.cantidad);
    return s;
  };
  const getCantidadMaximaDescarte = useCallback((recursoId: number, tipo: "expirado" | "rotura"): number => {
    const totalEnUso = getCantidadMaximaEnUso(recursoId);
    const porRecurso = descartes.get(recursoId);
    if (!porRecurso) return totalEnUso;
    const otherTipo = tipo === "expirado" ? "rotura" : "expirado";
    const otherSum = sumaMap(porRecurso[otherTipo]);
    return Math.max(0, totalEnUso - otherSum);
  }, [getCantidadMaximaEnUso, descartes]);

  const getEdificiosParaRecurso = useCallback((recursoId: number): EdificioOption[] => {
    const agg = new Map<number, EdificioOption>();
    for (const m of enUsoMovs) {
      if (m.recursoId === recursoId && m.edificio) {
        const existing = agg.get(m.edificio.id);
        if (existing) {
          existing.cantidad += Number(m.cantidad);
        } else {
          agg.set(m.edificio.id, { id: m.edificio.id, nombre: m.edificio.nombre, cantidad: m.cantidad });
        }
      }
    }
    return Array.from(agg.values());
  }, [enUsoMovs]);



  // Materiales reutilizables que aparecen en los movimientos en_uso del pedido
  const materialesPedido = (pedido?.pedidoRecursos.filter(
    (pr) => pr.recurso.tipo.nombre === "material" && pr.recurso.esReutilizable === true
  ) ?? []).filter((pr) => getCantidadMaximaEnUso(pr.recurso.id) > 0);
  const equiposPedido = pedido?.pedidoRecursos.filter(
    (pr) => pr.recurso.tipo.nombre === "equipo"
  ) ?? [];

  return {
    loading,
    error,
    pedido,
    instancias,
    recursos,
    descartes,
    historialEquipos,
    reportesEquiposMap,
    completadosEquiposMap,
    mensajeOk,
    historialEditando,
    descarteTarget,
    equipoTarget,
    materialesPedido,
    equiposPedido,
    setDescarteTarget,
    setEquipoTarget,
    setHistorialEditando,
    handleConfirmarDescarte,
    handleConfirmarCambioEstado,
    handleEliminarHistorial,
    handleEliminarDescarte,
    completarMantenimientoEquipo,
    handleEliminarCompletado,
    handleVolver,
    getExistente,
    getExistentesParaTipo,
    getRecursoFull,
    getUnidad,
    getNombreTipo,
    getCantidadMaximaEnUso,
    getCantidadMaximaDescarte,
    getEdificiosParaRecurso,
    enUsoMovs,
  };
}
