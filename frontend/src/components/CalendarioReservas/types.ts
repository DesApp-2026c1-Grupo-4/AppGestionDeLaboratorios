import type { PedidoResponse } from "../../services/api";
import type { ReservaResponse } from "../../types";

export type CalendarioReservaItem = PedidoResponse | ReservaResponse;
export type EstadoColor = "success" | "info" | "warning" | "error" | "default";
