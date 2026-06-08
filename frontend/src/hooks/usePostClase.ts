import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router";
import {
  apiPedidos,
  apiEquipos,
  apiStock,
  apiRecursos,
  apiReservas,
  type PedidoResponse,
  type EquipoInstancia,
  type EstadoEquipo,
  type TipoMovimientoStock,
  type MovimientoStock,
  type Recurso,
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
  recurso:        { id: number; nombre: string; unidad?: string };
  cantidadMaxima: number;
  tipo:           "expirado" | "rotura";
  edificiosDisponibles: EdificioOption[];
  edificioId?:    number;
  existingEntries?: { movimientoId: number; cantidad: number; edificioId?: number }[];
}

export function usePostClase(id: string | undefined) {
  const navigate = useNavigate();

  const [loading,    setLoading]    = useState(true);
  const [pedido,     setPedido]     = useState<PedidoResponse | null>(null);
  const [instancias, setInstancias] = useState<EquipoInstancia[]>([]);
  const [recursos,   setRecursos]   = useState<Recurso[]>([]);
  const [error,      setError]      = useState<string | null>(null);

  const [descartes, setDescartes]      = useState<Map<number, DescartesMaterial>>(new Map());
  const [enUsoMovs, setEnUsoMovs]      = useState<MovimientoStock[]>([]);
  const [descarteTarget,  setDescarteTarget]  = useState<DescarteTarget | null>(null);
  const [equipoTarget,    setEquipoTarget]    = useState<EquipoInstancia | null>(null);
  const [estadoPendiente, setEstadoPendiente] = useState<EstadoEquipo | null>(null);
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
      } catch (err) {
        setError("Error al cargar los datos del pedido");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchData();
  }, [id]);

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

    setDescartes((prev) => {
      const next = new Map(prev);
      const actual = next.get(recursoId) ?? { expirado: new Map(), rotura: new Map() };
      actual[tipo].set(key, { movimientoId, cantidad, edificioId: edId });
      next.set(recursoId, actual);
      return next;
    });

    const accion = existente ? "actualizado" : "registrado";
    const label  = tipo === "expirado" ? "Expirado" : "Rotura";
    const unidad = recursos.find((r) => r.id === recursoId)?.unidad ?? "uds.";
    setMensajeOk(`Descarte ${accion}: ${label} — ${cantidad} ${unidad} de ${recurso.nombre}`);
    setTimeout(() => setMensajeOk(""), 4000);
  }, [descarteTarget, recursos, getExistente, pedido]);

  const handleConfirmarCambioEstado = useCallback(async () => {
    if (!equipoTarget || !estadoPendiente) return;
    try {
      const actualizada = await apiEquipos.updateEstado(equipoTarget.id, estadoPendiente);
      setInstancias((prev) => prev.map((i) => (i.id === actualizada.id ? { id: actualizada.id, recurso_id: equipoTarget.recurso_id, estado: actualizada.estado } : i)));
      setMensajeOk(`Equipo #${actualizada.id} actualizado a "${estadoPendiente === "mantenimiento" ? "Mantenimiento" : "Fuera de servicio"}"`);
      setTimeout(() => setMensajeOk(""), 4000);
    } catch (err) {
      console.error("Error al cambiar estado del equipo", err);
    } finally {
      setEquipoTarget(null);
      setEstadoPendiente(null);
    }
  }, [equipoTarget, estadoPendiente]);

  const handleVolver = () => navigate(`/pedidos/${pedido?.id}`);

  const getCantidadMaximaEnUso = useCallback((recursoId: number): number => {
    return enUsoMovs
      .filter((m) => m.recursoId === recursoId)
      .reduce((sum, m) => sum + m.cantidad, 0);
  }, [enUsoMovs]);

  const sumaMap = (m?: EdificioEntries) => {
    let s = 0;
    if (m) for (const e of m.values()) s += e.cantidad;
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
          existing.cantidad += m.cantidad;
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
    descarteTarget,
    equipoTarget,
    estadoPendiente,
    mensajeOk,
    materialesPedido,
    equiposPedido,
    setDescarteTarget,
    setEquipoTarget,
    setEstadoPendiente,
    setMensajeOk,
    handleConfirmarDescarte,
    handleConfirmarCambioEstado,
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
