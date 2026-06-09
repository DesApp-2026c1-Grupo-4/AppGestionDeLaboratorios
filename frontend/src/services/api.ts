const BASE_URL = 'http://localhost:3000';

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE_URL}${url}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    let message = `Error ${response.status}`;
    try {
      const json = JSON.parse(text);
      message = json.message || message;
    } catch { /* ignore parse errors */ }
    throw new Error(message);
  }

  if (response.status === 204) return null as T;
  return response.json();
}

import { type Docente, type Laboratorio, type Recurso, type StockRecurso, type StockAgrupadoResponse, type MovimientoStock, type HistorialPedido, type Tarea, type ProgresoTareas, type CreateTareaPayload, type CreateTareaBatchPayload, type UpdateTareaPayload, type ReservaResponse, type ReservaPorPedido, type AgendaResponse, type OcupacionFechaResponse, type CreateReservaPayload, type RecursoInput, type EquipoInput, type LaboratorioInput, type EdificioInput, type DisponibilidadLaboratorio, type DisponibilidadEquipo, type DisponibilidadMaterial, type DisponibilidadReactivo, type PedidoResponse, type PedidosResponse, type RecursoItemPayload, type PedidoCreacionPayload, type Edificio, type TipoRecurso, type RecursoResponse, type Equipo, type RecursosAgrupados, type EquipoDetallado, type PedidoRecursosAgrupados, type StockRecursosPedido, type EstadisticasMovimientoStockPorTipo, type EstadisticasMovimientoStockPorRecurso, type EstadisticasMovimientoStockPorRecursoEdificio, type PersonalMantenimiento, type EstadoEquipo, type EquipoInstancia, type EquipoHistorial, type CreateEquipoHistorialPayload, type UpdateEquipoHistorialPayload, type TipoMovimientoStock } from '../types';
export type { Docente, Laboratorio, Recurso, RecursoInput, EquipoInput, LaboratorioInput, EdificioInput, DisponibilidadLaboratorio, DisponibilidadEquipo, DisponibilidadMaterial, DisponibilidadReactivo, PedidoResponse, PedidosResponse, RecursoItemPayload, PedidoCreacionPayload, Edificio, TipoRecurso, RecursoResponse, Equipo, RecursosAgrupados, StockAgrupadoResponse, EquipoDetallado, PedidoRecursosAgrupados, StockRecursosPedido, OcupacionFechaResponse, EstadisticasMovimientoStockPorTipo, EstadisticasMovimientoStockPorRecurso, EstadisticasMovimientoStockPorRecursoEdificio, PersonalMantenimiento, MovimientoStock, EstadoEquipo, EquipoInstancia, TipoMovimientoStock, EquipoHistorial, CreateEquipoHistorialPayload, UpdateEquipoHistorialPayload };
import { type Docente, type Laboratorio, type Recurso, type StockRecurso, type StockAgrupadoResponse, type MovimientoStock, type HistorialPedido, type Tarea, type ProgresoTareas, type CreateTareaPayload, type CreateTareaBatchPayload, type UpdateTareaPayload, type ReservaResponse, type ReservaPorPedido, type AgendaResponse, type OcupacionFechaResponse, type CreateReservaPayload, type RecursoInput, type EquipoInput, type LaboratorioInput, type EdificioInput, type DisponibilidadLaboratorio, type DisponibilidadEquipo, type DisponibilidadMaterial, type DisponibilidadReactivo, type PedidoResponse, type PedidosResponse, type RecursoItemPayload, type PedidoCreacionPayload, type Edificio, type TipoRecurso, type RecursoResponse, type Equipo, type RecursosAgrupados, type EquipoDetallado, type PedidoRecursosAgrupados, type StockRecursosPedido, type EstadisticasMovimientoStockPorTipo, type EstadisticasMovimientoStockPorRecurso, type EstadisticasMovimientoStockPorRecursoEdificio, type PersonalMantenimiento, type ReactivoSustancia } from '../types';
export type { Docente, Laboratorio, Recurso, RecursoInput, EquipoInput, LaboratorioInput, EdificioInput, DisponibilidadLaboratorio, DisponibilidadEquipo, DisponibilidadMaterial, DisponibilidadReactivo, PedidoResponse, PedidosResponse, RecursoItemPayload, PedidoCreacionPayload, Edificio, TipoRecurso, RecursoResponse, Equipo, RecursosAgrupados, StockAgrupadoResponse, EquipoDetallado, PedidoRecursosAgrupados, StockRecursosPedido, OcupacionFechaResponse, EstadisticasMovimientoStockPorTipo, EstadisticasMovimientoStockPorRecurso, EstadisticasMovimientoStockPorRecursoEdificio, PersonalMantenimiento };

// --- Docentes ---

export const apiDocentes = {
  getAll: () => fetchJson<Docente[]>('/docentes'),
  getById: (id: number) => fetchJson<Docente>(`/docentes/${id}`),
};

// --- Edificios ---

export const apiEdificios = {
  getAll: () => fetchJson<Edificio[]>('/edificios'),
  getById: (id: number) => fetchJson<Edificio>(`/edificios/${id}`),
  create: (data: EdificioInput) =>
    fetchJson<Edificio>('/edificios', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  update: (id: number, data: Partial<EdificioInput>) =>
    fetchJson<Edificio>(`/edificios/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  delete: (id: number) =>
    fetchJson<void>(`/edificios/${id}`, { method: 'DELETE' }),
};

// --- Laboratorios ---

export const apiLaboratorios = {
  getAll: () => fetchJson<Laboratorio[]>('/laboratorios'),
  getById: (id: number) => fetchJson<Laboratorio>(`/laboratorios/${id}`),
  create: (data: LaboratorioInput) =>
    fetchJson<Laboratorio>('/laboratorios', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  update: (id: number, data: Partial<LaboratorioInput>) =>
    fetchJson<Laboratorio>(`/laboratorios/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  delete: (id: number) =>
    fetchJson<void>(`/laboratorios/${id}`, { method: 'DELETE' }),
};

// --- Tipos de Recurso ---

export const apiTiposRecurso = {
  getAll: () => fetchJson<TipoRecurso[]>('/tipos-recurso'),
  getById: (id: number) => fetchJson<TipoRecurso>(`/tipos-recurso/${id}`),
};

// --- Recursos ---

export const apiRecursos = {
  getAll: () => fetchJson<Recurso[]>('/recursos'),
  getById: (id: number) => fetchJson<Recurso>(`/recursos/${id}`),
  getAgrupados: () => fetchJson<RecursosAgrupados>('/recursos/agrupados'),
  create: (data: RecursoInput) =>
    fetchJson<Recurso>('/recursos', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  update: (id: number, data: Partial<RecursoInput>) =>
    fetchJson<Recurso>(`/recursos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  delete: (id: number) =>
    fetchJson<void>(`/recursos/${id}`, { method: 'DELETE' }),
};

// --- Equipos ---

export const apiEquipos = {
  getAll: () => fetchJson<Equipo[]>('/equipos'),
  getById: (id: number) => fetchJson<Equipo>(`/equipos/${id}`),
  getByEdificio: (edificioId: number) =>
    fetchJson<Equipo[]>(`/equipos/edificio/${edificioId}`),
  getDetallados: () => fetchJson<EquipoDetallado[]>('/equipos/detallado'),
  updateEstado: (id: number, estado: EstadoEquipo) =>
    fetchJson<Equipo>(`/equipos/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ estado }),
    }),
  create: (data: EquipoInput) =>
    fetchJson<Equipo>('/equipos', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  update: (id: number, data: Partial<EquipoInput>) =>
    fetchJson<Equipo>(`/equipos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  delete: (id: number) =>
    fetchJson<void>(`/equipos/${id}`, { method: 'DELETE' }),

  // --- Historial de equipos ---
  createHistorial: (data: CreateEquipoHistorialPayload) =>
    fetchJson<EquipoHistorial>('/equipos/historial', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateHistorial: (id: number, data: UpdateEquipoHistorialPayload) =>
    fetchJson<EquipoHistorial>(`/equipos/historial/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  deleteHistorial: (id: number) =>
    fetchJson<void>(`/equipos/historial/${id}`, { method: 'DELETE' }),

  getHistorialByPedido: (pedidoId: number) =>
    fetchJson<EquipoHistorial[]>(`/equipos/historial?pedidoId=${pedidoId}`),

  getHistorialByEquipo: (equipoId: number) =>
    fetchJson<EquipoHistorial[]>(`/equipos/${equipoId}/historial`),
};

// --- Pedidos ---

export const apiPedidos = {
  getAll: (params?: { page?: number; limit?: number; estado?: string; fecha?: string; docenteId?: number; personalMantenimientoId?: number }) => {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set('page', String(params.page));
    if (params?.limit) searchParams.set('limit', String(params.limit));
    if (params?.estado) searchParams.set('estado', params.estado);
    if (params?.fecha) searchParams.set('fecha', params.fecha);
    if (params?.docenteId) searchParams.set('docenteId', String(params.docenteId));
    if (params?.personalMantenimientoId) searchParams.set('personalMantenimientoId', String(params.personalMantenimientoId));
    const query = searchParams.toString();
    return fetchJson<PedidosResponse>(`/pedidos${query ? `?${query}` : ''}`);
  },

  getById: (id: number) => fetchJson<PedidoResponse>(`/pedidos/${id}`),

  create: (payload: PedidoCreacionPayload) =>
    fetchJson<PedidoResponse>('/pedidos', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  update: (id: number, payload: Partial<PedidoCreacionPayload>) =>
    fetchJson<PedidoResponse>(`/pedidos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  delete: (id: number) =>
    fetchJson<void>(`/pedidos/${id}`, { method: 'DELETE' }),

  updateEstado: (id: number, estado: string) =>
    fetchJson<PedidoResponse>(`/pedidos/${id}/estado`, {
      method: 'PATCH',
      body: JSON.stringify({ estado }),
    }),

  // --- Evaluación de Pedidos ---
  updateLaboratorioEvaluacion: (id: number, laboratorioId: number) =>
    fetchJson<{ success: boolean; laboratorio: { id: number; nombre: string; capacidad: number } }>(
      `/pedidos/${id}/evaluacion/laboratorio`,
      {
        method: 'PUT',
        body: JSON.stringify({ laboratorioId }),
      }
    ),

  updateCantidadRecurso: (
    id: number,
    recursoId: number,
    cantidad: number,
    tipo: 'equipos' | 'materiales' | 'reactivos'
  ) =>
    fetchJson<{ success: boolean; recurso: { id: number; nombre: string; cantidad: number } }>(
      `/pedidos/${id}/evaluacion/${tipo}/${recursoId}`,
      {
        method: 'PUT',
        body: JSON.stringify({ cantidad }),
      }
    ),

  eliminarRecursoEvaluacion: (
    id: number,
    recursoId: number,
    tipo: 'equipos' | 'materiales' | 'reactivos'
  ) =>
    fetchJson<{ success: boolean; message: string }>(
      `/pedidos/${id}/evaluacion/${tipo}/${recursoId}`,
      { method: 'DELETE' }
    ),

  updateJustificacionEvaluacion: (id: number, justificacion: string) =>
    fetchJson<{ success: boolean; justificacion: string }>(
      `/pedidos/${id}/evaluacion/justificacion`,
      {
        method: 'PUT',
        body: JSON.stringify({ justificacion }),
      }
    ),

  validarDisponibilidad: (
    id: number,
    payload: { laboratorioId: number; fecha: string; jornada: string }
  ) =>
    fetchJson<{
      valido: boolean;
      conflictos: string[];
      recursosInsuficientes: Array<{
        recursoId: number;
        nombre: string;
        tipo: 'equipo' | 'material' | 'reactivo';
        solicitado: number;
        disponible: number;
      }>;
    }>(`/pedidos/${id}/validar-disponibilidad`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  aprobar: (id: number, personalMantenimientoId: number) =>
    fetchJson<PedidoResponse>(`/pedidos/${id}/aprobar`, {
      method: 'POST',
      body: JSON.stringify({ personalMantenimientoId }),
    }),

  rechazar: (id: number, justificacion: string) =>
    fetchJson<PedidoResponse>(`/pedidos/${id}/rechazar`, {
      method: 'POST',
      body: JSON.stringify({ justificacion }),
    }),

  getRecursosStock: (id: number) =>
    fetchJson<{ pedidoId: number; recursos: Array<{ recursoId: number; nombre: string; tipo: string; cantidadSolicitada: number; stockActual: number; tipoMovimiento: string }> }>(`/pedidos/${id}/recursos-stock`),

  getPrevistaStock: (id: number) =>
    fetchJson<{ pedidoId: number; movimientos: Array<{ recurso: string; cantidad: number; tipo: string; accion: string }>; resumen: { totalEquipos: number; totalMateriales: number; totalReactivos: number } }>(`/pedidos/${id}/prevista-stock`),

  getRecursosAgrupadosPedido: (id: number) =>
    fetchJson<PedidoRecursosAgrupados>(`/pedidos/${id}/recursos-agrupados`),

  getStockRecursosPedido: (id: number) =>
    fetchJson<StockRecursosPedido>(`/pedidos/${id}/stock-recursos`),
};

// --- Personal de Mantenimiento ---

export const apiPersonalMantenimiento = {
  getAll: () => fetchJson<PersonalMantenimiento[]>('/personal-mantenimiento'),
  getById: (id: number) => fetchJson<PersonalMantenimiento>(`/personal-mantenimiento/${id}`),
};

// --- Stock ---

export const apiStock = {
  getAll: () => fetchJson<StockRecurso[]>('/stock'),

  getAgrupados: () => fetchJson<StockAgrupadoResponse>('/stock/agrupados'),

  getByRecursoId: (recursoId: number) =>
    // El endpoint ahora puede devolver múltiples registros (uno por edificio).
    // Retornamos el array de `StockRecurso` y los callers deben sumar `cantidadActual` cuando corresponda.
    fetchJson<StockRecurso[]>(`/stock/${recursoId}`),

  getByTipo: (tipo: 'material' | 'reactivo') =>
    fetchJson<StockRecurso[]>(`/stock/tipo/${tipo}`),

  createMovimiento: (data: { recursoId: number; edificioId?: number; pedidoId?: number; cantidad: number; tipo: 'ingreso' | 'en_uso' | 'desecho' | 'rotura' | 'expirado' }) =>
    fetchJson<MovimientoStock>('/stock/movimiento', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getMovimientosByPedido: (pedidoId: number, tipo?: string) =>
    fetchJson<MovimientoStock[]>(`/stock/movimientos?pedidoId=${pedidoId}${tipo ? `&tipo=${tipo}` : ''}`),

  getHistorial: (recursoId: number, edificioId?: number) => {
    const query = edificioId ? `?edificioId=${encodeURIComponent(String(edificioId))}` : '';
    return fetchJson<MovimientoStock[]>(`/stock/${recursoId}/historial${query}`);
  },

  getEstadisticasPorTipo: (edificioId?: number) => {
    const query = edificioId ? `?edificioId=${encodeURIComponent(String(edificioId))}` : '';
    return fetchJson<EstadisticasMovimientoStockPorTipo>(`/stock/movimientos/estadisticas/tipos${query}`);
  },

  getEstadisticasPorRecurso: (edificioId?: number) => {
    const query = edificioId ? `?edificioId=${encodeURIComponent(String(edificioId))}` : '';
    return fetchJson<EstadisticasMovimientoStockPorRecurso[]>(`/stock/movimientos/estadisticas/recursos${query}`);
  },

  getEstadisticasPorRecursoEdificio: (edificioId?: number) => {
    const query = edificioId ? `?edificioId=${encodeURIComponent(String(edificioId))}` : '';
    return fetchJson<EstadisticasMovimientoStockPorRecursoEdificio[]>(`/stock/movimientos/estadisticas/recursos-edificio${query}`);
  },

  updateMovimiento: (id: number, data: { cantidad: number }) =>
    fetchJson<MovimientoStock>(`/stock/movimiento/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  deleteMovimiento: (id: number) =>
    fetchJson<void>(`/stock/movimiento/${id}`, { method: 'DELETE' }),
};

// --- Reactivos-Sustancias ---

export const apiReactivosSustancias = {
  getByReactivo: (reactivoId: number) =>
    fetchJson<ReactivoSustancia[]>(`/reactivos-sustancias/reactivo/${reactivoId}`),
};

// --- Historial ---

export const apiHistorial = {
  getByPedido: (pedidoId: number) =>
    fetchJson<HistorialPedido[]>(`/historial/pedido/${pedidoId}`),
};

// --- Tareas ---

export const apiTareas = {
  getByPedido: (pedidoId: number) =>
    fetchJson<Tarea[]>(`/tareas/pedido/${pedidoId}`),

  getProgreso: (pedidoId: number) =>
    fetchJson<ProgresoTareas>(`/tareas/pedido/${pedidoId}/progreso`),

  getById: (id: number) =>
    fetchJson<Tarea>(`/tareas/${id}`),

  create: (payload: CreateTareaPayload) =>
    fetchJson<Tarea>('/tareas', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  createBatch: (payload: CreateTareaBatchPayload) =>
    fetchJson<Tarea[]>('/tareas/batch', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  update: (id: number, payload: UpdateTareaPayload) =>
    fetchJson<Tarea>(`/tareas/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  updateEstado: (id: number, estado: 'pendiente' | 'completada') =>
    fetchJson<Tarea>(`/tareas/${id}/estado`, {
      method: 'PATCH',
      body: JSON.stringify({ estado }),
    }),

  updateBatchEstado: (pedidoId: number, estado: 'pendiente' | 'completada') =>
    fetchJson<{ actualizadas: number }>(`/tareas/pedido/${pedidoId}/batch-estado`, {
      method: 'PATCH',
      body: JSON.stringify({ estado }),
    }),

  delete: (id: number) =>
    fetchJson<void>(`/tareas/${id}`, { method: 'DELETE' }),
};

// --- Reservas ---

export const apiReservas = {
  getByFecha: (fecha: string) =>
    fetchJson<ReservaResponse[]>(`/reservas/fecha/${fecha}`),

  getOcupacion: (fecha: string) =>
    fetchJson<OcupacionFechaResponse>(`/reservas/estadisticas/ocupacion?fecha=${fecha}`),

  getByRango: (fechaInicio: string, fechaFin: string) =>
    fetchJson<ReservaResponse[]>(`/reservas/rango?fechaInicio=${fechaInicio}&fechaFin=${fechaFin}`),

  getByPedido: (pedidoId: number) =>
    fetchJson<ReservaPorPedido | null>(`/reservas/pedido/${pedidoId}`),

  getAgenda: () =>
    fetchJson<AgendaResponse>('/reservas/agenda'),

  create: (payload: CreateReservaPayload) =>
    fetchJson<{ success: boolean; mensaje: string }>('/reservas/crear', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  deleteByPedido: (pedidoId: number) =>
    fetchJson<{ success: boolean; mensaje: string }>(`/reservas/pedido/${pedidoId}`, {
      method: 'DELETE',
    }),
};

// --- Disponibilidad ---

export const apiDisponibilidad = {
  getLaboratorios: (fecha: string, jornada: string) =>
    fetchJson<{ fecha: string; jornada: string; laboratorios: DisponibilidadLaboratorio[] }>(
      `/reservas/disponibilidad/laboratorios?fecha=${fecha}&jornada=${jornada}`
    ),
  getEquipos: (fecha: string, jornada: string) =>
    fetchJson<{ fecha: string; jornada: string; equipos: DisponibilidadEquipo[] }>(`/reservas/disponibilidad/equipos?fecha=${fecha}&jornada=${jornada}`),
  getMateriales: (fecha: string, jornada: string) =>
    fetchJson<{ fecha: string; jornada: string; materiales: DisponibilidadMaterial[] }>(`/reservas/disponibilidad/materiales?fecha=${fecha}&jornada=${jornada}`),
  getReactivos: (fecha: string, jornada: string) =>
    fetchJson<{ fecha: string; jornada: string; reactivos: DisponibilidadReactivo[] }>(`/reservas/disponibilidad/reactivos?fecha=${fecha}&jornada=${jornada}`),
};