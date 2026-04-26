export type Estado = "pendiente" | "aceptado" | "rechazado" | "En curso";
export type Jornada = "Mañana" | "Tarde" | "Noche";

export interface Pedido {
  id: number;
  fecha: string;
  jornada: Jornada;
  laboratorio: string;
  estado: Estado;
  nombreProfesor: string;
}

export interface PedidoDetalle extends Pedido {
  actividad: string;
  cantidadAlumnos: number;
  comentarios?: string;
  equipos: RecursoItem[];
  materiales: RecursoItem[];
  reactivos?: RecursoItem[];
}

export interface FormularioPedido {
  fecha: string;
  actividad: string;
  laboratorio: string;
  jornada: Jornada | "";
  cantidadAlumnos: number | "";
  nombreProfesor: string;
  comentarios?: string;
}

export interface RecursoItem {
  id: string;
  nombre: string;
  cantidad: number;
}

export interface PedidoCreacionPayload extends FormularioPedido {
  equipos: RecursoItem[];
  materiales: RecursoItem[];
  reactivos: RecursoItem[];
  creadoEn: string;
}

export const jornadas: Jornada[] = ["Mañana", "Tarde", "Noche"];