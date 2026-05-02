import { useMemo } from "react";
import type { Jornada, RecursoItem } from "../types";
import { verificarDisponibilidad, type VerificacionDisponibilidad } from "../mocks/disponibilidad";

interface UseDisponibilidadParams {
  fecha: string;
  jornada: Jornada;
  laboratorio: string;
  cantidadAlumnos: number;
  equipos: RecursoItem[];
  materiales: RecursoItem[];
  reactivos: RecursoItem[];
}

export function useDisponibilidad({
  fecha,
  jornada,
  laboratorio,
  cantidadAlumnos,
  equipos,
  materiales,
  reactivos,
}: UseDisponibilidadParams): VerificacionDisponibilidad {
  const verificacion = useMemo(() => {
    if (!fecha || !jornada || !laboratorio || !cantidadAlumnos) {
      return {
        laboratorio: {
          disponible: false,
          nombre: laboratorio || "",
          capacidadMaxima: 0,
          capacidadSuficiente: false,
          motivo: "Complete los datos del pedido para verificar disponibilidad.",
        },
        equipos: [],
        materiales: [],
        reactivos: [],
        esAprobable: false,
        erroresCriticos: ["Complete todos los campos para verificar la disponibilidad."],
        advertencias: [],
      };
    }

    return verificarDisponibilidad(
      fecha,
      jornada,
      laboratorio,
      cantidadAlumnos,
      equipos,
      materiales,
      reactivos
    );
  }, [fecha, jornada, laboratorio, cantidadAlumnos, equipos, materiales, reactivos]);

  return verificacion;
}
