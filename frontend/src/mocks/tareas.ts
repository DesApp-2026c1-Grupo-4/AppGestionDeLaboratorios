import { type Tarea } from "../types";

export const mockTareas: Tarea[] = [
  { id: 1,  pedidoId: 42, descripcion: "Preparar solución de ácido salicílico (50 mL)",         estado: "pendiente"  },
  { id: 2,  pedidoId: 42, descripcion: "Verificar stock de anhídrido acético",                   estado: "completada" },
  { id: 3,  pedidoId: 42, descripcion: "Calibrar balanzas analíticas (5 unidades)",               estado: "pendiente"  },
  { id: 4,  pedidoId: 42, descripcion: "Preparar vasos de precipitado (25 unidades)",             estado: "completada" },
  { id: 5,  pedidoId: 42, descripcion: "Verificar funcionamiento de agitadores magnéticos",       estado: "pendiente"  },
  { id: 6,  pedidoId: 42, descripcion: "Preparar solución tampón pH 4",                           estado: "pendiente"  },
  { id: 7,  pedidoId: 42, descripcion: "Distribuir guías de práctica (25 copias)",                estado: "completada" },
  { id: 8,  pedidoId: 42, descripcion: "Revisar campana de extracción",                           estado: "pendiente"  },
  { id: 9,  pedidoId: 42, descripcion: "Preparar pipetas graduadas (30 unidades)",                estado: "completada" },
  { id: 10, pedidoId: 42, descripcion: "Verificar indicadores de pH y papel tornasol",            estado: "pendiente"  },
];

export function getTareasByPedidoId(pedidoId: number): Tarea[] {
  return mockTareas.filter(t => t.pedidoId === pedidoId);
}