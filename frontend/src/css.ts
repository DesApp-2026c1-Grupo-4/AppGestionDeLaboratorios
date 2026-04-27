import type { Estado, Jornada } from "./types";

export const estadoConfig: Record<
  Estado,
  { label: string; color: "warning" | "success" | "error" | "info" }
> = {
  Pendiente: { label: "Pendiente", color: "warning" },
  Aceptado: { label: "Aceptado", color: "success" },
  Rechazado: { label: "Rechazado", color: "error" },
  "En curso": { label: "En curso", color: "info" },
};

export const jornadaConfig: Record<
  Jornada,
  { color: "primary" | "secondary" | "default" }
> = {
  Mañana: { color: "primary" },
  Tarde: { color: "secondary" },
  Noche: { color: "default" },
};
