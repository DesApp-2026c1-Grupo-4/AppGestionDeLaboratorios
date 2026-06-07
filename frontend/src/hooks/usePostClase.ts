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
  type Recurso,
} from "../services/api";

interface EntradaDescarte {
  movimientoId: number;
  cantidad:     number;
}

interface DescartesMaterial {
  expirado?: EntradaDescarte;
  rotura?:   EntradaDescarte;
}

export interface DescarteTarget {
  recurso:        { id: number; nombre: string; unidad?: string };
  cantidadMaxima: number;
  tipo:           "expirado" | "rotura";
}

export function usePostClase(id: string | undefined) {
  const navigate = useNavigate();

  const [loading,    setLoading]    = useState(true);
  const [pedido,     setPedido]     = useState<PedidoResponse | null>(null);
  const [instancias, setInstancias] = useState<EquipoInstancia[]>([]);
  const [recursos,   setRecursos]   = useState<Recurso[]>([]);
  const [error,      setError]      = useState<string | null>(null);

  const [descartes, setDescartes]  = useState<Map<number, DescartesMaterial>>(new Map());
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
  const getExistente = (recursoId: number, tipo: "expirado" | "rotura") =>
    descartes.get(recursoId)?.[tipo] ?? null;

  const handleConfirmarDescarte = useCallback(async (cantidad: number) => {
    if (!descarteTarget) return;
    const { recurso, tipo } = descarteTarget;
    const recursoId = recurso.id;
    const existente = descartes.get(recursoId)?.[tipo] ?? null;

    let movimientoId: number;
    try {
      if (existente) {
        await apiStock.updateMovimiento(existente.movimientoId, {
          tipo: tipo as TipoMovimientoStock,
          cantidad,
          fecha: new Date().toISOString(),
        });
        movimientoId = existente.movimientoId;
      } else {
        const nuevo = await apiStock.createMovimiento({
          recursoId,
          tipo: tipo as TipoMovimientoStock,
          cantidad,
        });
        movimientoId = nuevo.id;
      }
    } catch (err) {
      console.error("Error al guardar el descarte", err);
      return;
    }

    setDescartes((prev) => {
      const next    = new Map(prev);
      const actual  = next.get(recursoId) ?? {};
      next.set(recursoId, { ...actual, [tipo]: { movimientoId, cantidad } });
      return next;
    });

    const accion = existente ? "actualizado" : "registrado";
    const label  = tipo === "expirado" ? "Expirado" : "Rotura";
    const unidad = recursos.find((r) => r.id === recursoId)?.unidad ?? "uds.";
    setMensajeOk(`Descarte ${accion}: ${label} — ${cantidad} ${unidad} de ${recurso.nombre}`);
    setTimeout(() => setMensajeOk(""), 4000);
  }, [descarteTarget, descartes, recursos]);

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

  const materialesPedido = pedido?.pedidoRecursos.filter(
    (pr) => pr.recurso.tipo.nombre === "material" && pr.recurso.esReutilizable === true
  ) ?? [];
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
    getRecursoFull,
    getUnidad,
    getNombreTipo,
  };
}
