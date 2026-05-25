import type { Jornada } from "../types";

export const jornadaHorarios: Record<Jornada, { inicio: string; fin: string }> = {
  Mañana: { inicio: "08:00AM", fin: "12:00PM" },
  Tarde: { inicio: "13:00PM", fin: "17:00PM" },
  Noche: { inicio: "18:00PM", fin: "22:00PM" },
};

export function getJornadaHorarioLabel(jornada: string): string {
  const horario = jornadaHorarios[jornada as Jornada];
  if (!horario) {
    return jornada;
  }

  return `${jornada} - ${horario.inicio} a ${horario.fin}`;
}