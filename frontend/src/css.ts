import type { Estado, Jornada } from "./types";

export const estadoConfig: Record<
  Estado,
  { label: string; color: "warning" | "success" | "error" | "info" }
> = {
  pendiente: { label: "Pendiente", color: "warning" },
  aceptado: { label: "Aceptado", color: "success" },
  rechazado: { label: "Rechazado", color: "error" },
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
