import { useMemo } from "react";
import type { Jornada, RecursoItem, VerificacionDisponibilidad } from "../types";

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
}: UseDisponibilidadParams): VerificacionDisponibilidad {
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
    
    if (!laboratorioInfo && laboratorio) {
      advertencias.push(`Laboratorio "${laboratorio}" no encontrado. Verifique la selección.`);
    } else if (laboratorioInfo) {
      if (laboratorioInfo.capacidad < cantidadAlumnos) {
        erroresCriticos.push(
          `Capacidad insuficiente: "${laboratorio}" tiene ${laboratorioInfo.capacidad} lugares, pero el pedido requiere ${cantidadAlumnos} alumnos.`
        );
      }
    }

    // Verificar equipos (usar stockPorRecurso si está disponible)
    const equiposVerificados = equipos.map(eq => {
      const stock = stockPorRecurso ? stockPorRecurso[eq.id] : 0;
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

    // Verificar materiales (usar stockPorRecurso si está disponible)
    const materialesVerificados = materiales.map(mat => {
      const stock = stockPorRecurso ? stockPorRecurso[mat.id] : 0;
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

    // Verificar reactivos (usar stockPorRecurso si está disponible)
    const reactivosVerificados = reactivos.map(rea => {
      const stock = stockPorRecurso ? stockPorRecurso[rea.id] : 0;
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
    };
  }, [fecha, jornada, laboratorio, cantidadAlumnos, equipos, materiales, reactivos, laboratorios, stockPorRecurso]);

  return verificacion;
}
