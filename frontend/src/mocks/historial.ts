import type { HistorialPedido } from "../types";

export const mockHistorial: HistorialPedido[] = [
  {
    id: 1,
    pedidoId: 4,
    fecha: "2026-05-01T09:00:00",
    tipoCambio: "creacion",
    descripcion: "Pedido creado por Dr. Carlos Ramírez.",
  },
  {
    id: 2,
    pedidoId: 4,
    fecha: "2026-05-02T11:15:00",
    tipoCambio: "cambio_recursos",
    descripcion: "Recursos actualizados: se agregaron 2 microscopios ópticos y 25 portaobjetos.",
  },
  {
    id: 3,
    pedidoId: 4,
    fecha: "2026-05-03T10:15:00",
    tipoCambio: "inicio_evaluacion",
    descripcion: "El coordinador de laboratorio ha iniciado la evaluación del pedido.",
  },
  {
    id: 4,
    pedidoId: 4,
    fecha: "2026-05-03T10:20:00",
    tipoCambio: "evaluacion",
    descripcion: "Pedido revisado por el coordinador de laboratorio.",
  },
  {
    id: 5,
    pedidoId: 4,
    fecha: "2026-05-03T10:24:00",
    tipoCambio: "cambio_laboratorio",
    descripcion: "Laboratorio asignado: Lab. Química A – Edificio Central.",
  },
  {
    id: 6,
    pedidoId: 4,
    fecha: "2026-05-03T10:26:00",
    tipoCambio: "cambio_estado",
    descripcion: "Estado cambiado de Pendiente → Aceptado.",
  },
];