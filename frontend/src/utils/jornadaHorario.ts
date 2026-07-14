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

export function getJornadasDisponibles(fecha?: string): Jornada[] {
  if (!fecha) return ["Mañana", "Tarde", "Noche"];

  const hoy = new Date();
  const hoyStr = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, "0")}-${String(hoy.getDate()).padStart(2, "0")}`;

  if (fecha !== hoyStr) return ["Mañana", "Tarde", "Noche"];

  const hora = hoy.getHours();
  const disponibles: Jornada[] = [];

  if (hora < 8) disponibles.push("Mañana");
  if (hora < 13) disponibles.push("Tarde");
  if (hora < 18) disponibles.push("Noche");

  return disponibles;
}