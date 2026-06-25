import { useMemo, useEffect, useState } from "react";
import { apiDisponibilidad, type DisponibilidadLaboratorio } from "../services/api";
import type { Jornada, RecursoItem, VerificacionDisponibilidad } from "../types";

type ItemDisponibilidad = {
  recursoId?: number;
  id?: number;
  cantidadDisponible?: number;
  disponible?: number | boolean;
  stockActual?: number;
  cantidad?: number;
  recurso?: { id?: number };
};

interface UseDisponibilidadParams {
  fecha: string;
  jornada: Jornada;
  laboratorio: string;
  cantidadAlumnos: number;
  equipos: RecursoItem[];
  materiales: RecursoItem[];
  reactivos: RecursoItem[];
  laboratorios?: { id: number; nombre: string; capacidad: number }[];
  stockPorRecurso?: Record<string, number>;
  pedidoId?: number;
  edificioId?: number;
}

export function useDisponibilidad({
  fecha,
  jornada,
  laboratorio,
  cantidadAlumnos,
  equipos,
  materiales,
  reactivos,
  laboratorios,
  stockPorRecurso,
  pedidoId,
  edificioId,
}: UseDisponibilidadParams): VerificacionDisponibilidad {
  const [apiStockPorRecurso, setApiStockPorRecurso] = useState<Record<string, number> | null>(null);
  const [apiLaboratoriosDisponibles, setApiLaboratoriosDisponibles] = useState<{ id: number; nombre: string; disponible: boolean }[] | null>(null);

  useEffect(() => {
    let cancel = false;
    const fetchDisponibilidad = async () => {
      const hasAny = (equipos && equipos.length > 0) || (materiales && materiales.length > 0) || (reactivos && reactivos.length > 0);
      if (!fecha || !jornada || !hasAny) {
        setApiStockPorRecurso(null);
        return;
      }

      try {
        const equiposResp = equipos && equipos.length > 0 ? await apiDisponibilidad.getEquipos(fecha, jornada, edificioId) : null;
        const materialesResp = materiales && materiales.length > 0 ? await apiDisponibilidad.getMateriales(fecha, jornada, edificioId) : null;
        const reactivosResp = reactivos && reactivos.length > 0 ? await apiDisponibilidad.getReactivos(fecha, jornada, edificioId) : null;
        const laboratoriosResp = await apiDisponibilidad.getLaboratorios(fecha, jornada, pedidoId);

        const map: Record<string, number> = {};

        const pushItem = (item: ItemDisponibilidad) => {
          const id = item.recursoId ?? item.recurso?.id ?? item.id;
          const cantidad = item.cantidadDisponible ?? item.disponible ?? item.stockActual ?? item.cantidad ?? 0;
          if (id != null) map[String(id)] = Number(cantidad ?? 0);
        };

        if (Array.isArray(equiposResp?.equipos)) equiposResp.equipos.forEach(pushItem);
        if (Array.isArray(materialesResp?.materiales)) materialesResp.materiales.forEach(pushItem);
        if (Array.isArray(reactivosResp?.reactivos)) reactivosResp.reactivos.forEach(pushItem);

        if (!cancel) setApiStockPorRecurso(map);
        if (!cancel) {
          const labs = Array.isArray(laboratoriosResp?.laboratorios)
            ? laboratoriosResp.laboratorios.map((l: DisponibilidadLaboratorio) => ({
                id: l.id,
                nombre: l.nombre,
                disponible: Boolean(l.disponible),
              }))
            : [];
          setApiLaboratoriosDisponibles(labs.length > 0 ? labs : null);
        }
      } catch (err) {
        console.error("Error al obtener disponibilidad de recursos:", err);
        if (!cancel) setApiStockPorRecurso(null);
      }
    };

    void fetchDisponibilidad();

    return () => {
      cancel = true;
    };
  }, [fecha, jornada, equipos, materiales, reactivos, pedidoId, edificioId]);

  const verificacion = useMemo(() => {
    const erroresCriticos: string[] = [];
    const advertencias: string[] = [];

    if (!fecha || !jornada || !laboratorio || !cantidadAlumnos) {
      return {
        laboratorio: {
          disponible: false,
          nombre: laboratorio || "",
          capacidadMaxima: 0,
          capacidadSuficiente: false,
        },
        equipos: [],
        materiales: [],
        reactivos: [],
        esAprobable: false,
        erroresCriticos: ["Complete todos los campos para verificar la disponibilidad."],
        advertencias: [],
      };
    }

    // Verificar laboratorio
    const laboratorioInfo = laboratorios?.find(l => l.nombre === laboratorio);
    const laboratorioApiInfo = apiLaboratoriosDisponibles?.find(l => l.nombre === laboratorio || String(l.id) === laboratorio);

    if (laboratorioApiInfo) {
      if (!laboratorioApiInfo.disponible) {
        erroresCriticos.push(
          `El laboratorio ${laboratorioApiInfo.nombre} no esta disponible en la jornada ${jornada} el dia ${fecha}`
        );
      }
    }

    if (!laboratorioInfo && laboratorio && !laboratorioApiInfo) {
      advertencias.push(`Laboratorio "${laboratorio}" no encontrado. Verifique la selección.`);
    }

    if (laboratorioInfo) {
      if (laboratorioInfo.capacidad < cantidadAlumnos) {
        erroresCriticos.push(
          `Capacidad insuficiente: "${laboratorio}" tiene ${laboratorioInfo.capacidad} lugares, pero el pedido requiere ${cantidadAlumnos} alumnos.`
        );
      }
    }

    // Verificar equipos (usar stockPorRecurso o la consulta API si está disponible)
    const equiposVerificados = equipos.map(eq => {
      const key = String(eq.id);
      const stockFromApi = apiStockPorRecurso ? apiStockPorRecurso[key] : undefined;
      const stock = stockFromApi !== undefined ? stockFromApi : stockPorRecurso ? Number(stockPorRecurso[eq.id]) : 0;
      const suficiente = stock >= eq.cantidad;
      if (!suficiente) {
        erroresCriticos.push(
          `Equipo "${eq.nombre}": se solicitan ${eq.cantidad}, pero solo hay ${stock} disponibles.`
        );
      }
      return {
        id: eq.id,
        nombre: eq.nombre,
        solicitado: eq.cantidad,
        disponible: stock,
        suficiente,
        estado: "disponible",
        edificio: "",
        esMovible: true,
      };
    });

    // Verificar materiales (priorizar la disponibilidad calculada por la API)
    const materialesVerificados = materiales.map(mat => {
      const key = String(mat.id);
      const stockFromApi = apiStockPorRecurso ? apiStockPorRecurso[key] : undefined;
      const stock = stockFromApi !== undefined ? stockFromApi : stockPorRecurso ? Number(stockPorRecurso[mat.id]) : 0;
      const suficiente = stock >= mat.cantidad;
      if (!suficiente) {
        erroresCriticos.push(
          `Material "${mat.nombre}": se solicitan ${mat.cantidad}, pero solo hay ${stock} en stock.`
        );
      }
      return {
        id: mat.id,
        nombre: mat.nombre,
        solicitado: mat.cantidad,
        stockActual: stock,
        suficiente,
      };
    });

    // Verificar reactivos (priorizar la disponibilidad calculada por la API)
    const reactivosVerificados = reactivos.map(rea => {
      const key = String(rea.id);
      const stockFromApi = apiStockPorRecurso ? apiStockPorRecurso[key] : undefined;
      const stock = stockFromApi !== undefined ? stockFromApi : stockPorRecurso ? Number(stockPorRecurso[rea.id]) : 0;
      const suficiente = stock >= rea.cantidad;
      if (!suficiente) {
        erroresCriticos.push(
          `Reactivo "${rea.nombre}": se solicitado ${rea.cantidad}, pero solo hay ${stock} en stock.`
        );
      }
      return {
        id: rea.id,
        nombre: rea.nombre,
        solicitado: rea.cantidad,
        stockActual: stock,
        suficiente,
        requierePreparacion: false,
      };
    });

    return {
      laboratorio: {
        disponible: Boolean(laboratorioInfo),
        nombre: laboratorio,
        capacidadMaxima: laboratorioInfo?.capacidad ?? 0,
        capacidadSuficiente: laboratorioInfo ? laboratorioInfo.capacidad >= cantidadAlumnos : false,
      },
      equipos: equiposVerificados,
      materiales: materialesVerificados,
      reactivos: reactivosVerificados,
      esAprobable: erroresCriticos.length === 0,
      erroresCriticos,
      advertencias,
      laboratoriosCompatiblesIds: apiLaboratoriosDisponibles?.map(l => l.id),
    };
  }, [fecha, jornada, laboratorio, cantidadAlumnos, equipos, materiales, reactivos, laboratorios, stockPorRecurso, apiStockPorRecurso, apiLaboratoriosDisponibles]);

  return verificacion;
}
