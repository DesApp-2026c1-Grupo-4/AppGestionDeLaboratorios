import api from './axios';

import type { Docente, Laboratorio, Recurso, StockRecurso, StockAgrupadoResponse, MovimientoStock, HistorialPedido, Tarea, ProgresoTareas, CreateTareaPayload, CreateTareaBatchPayload, UpdateTareaPayload, ReservaResponse, ReservaPorPedido, AgendaResponse, OcupacionFechaResponse, CreateReservaPayload, RecursoInput, EquipoInput, LaboratorioInput, EdificioInput, DisponibilidadLaboratorio, DisponibilidadEquipo, DisponibilidadMaterial, DisponibilidadReactivo, PedidoResponse, PedidosResponse, RecursoItemPayload, PedidoCreacionPayload, Edificio, TipoRecurso, RecursoResponse, Equipo, RecursosAgrupados, EquipoDetallado, PedidoRecursosAgrupados, StockRecursosPedido, EstadisticasMovimientoStockPorTipo, EstadisticasMovimientoStockPorRecurso, EstadisticasMovimientoStockPorRecursoEdificio, PersonalMantenimiento, EstadoEquipo, EquipoInstancia, TipoMovimientoStock, EquipoHistorial, CreateEquipoHistorialPayload, UpdateEquipoHistorialPayload, ReactivoSustancia, Actividad, UsuarioAdmin, CreateUsuarioPayload, PaginatedRecursoResponse, PaginatedEquipoResponse, PaginatedLaboratorioResponse, PaginatedEdificioResponse, CreateActividadPayload, RecursosPorEdificio, UpdateActividadPayload } from '../types';
export type { Docente, Laboratorio, Recurso, RecursoInput, EquipoInput, LaboratorioInput, EdificioInput, DisponibilidadLaboratorio, DisponibilidadEquipo, DisponibilidadMaterial, DisponibilidadReactivo, PedidoResponse, PedidosResponse, RecursoItemPayload, PedidoCreacionPayload, Edificio, TipoRecurso, RecursoResponse, Equipo, RecursosAgrupados, StockAgrupadoResponse, EquipoDetallado, PedidoRecursosAgrupados, StockRecursosPedido, OcupacionFechaResponse, EstadisticasMovimientoStockPorTipo, EstadisticasMovimientoStockPorRecurso, EstadisticasMovimientoStockPorRecursoEdificio, PersonalMantenimiento, MovimientoStock, EstadoEquipo, EquipoInstancia, TipoMovimientoStock, EquipoHistorial, CreateEquipoHistorialPayload, UpdateEquipoHistorialPayload, ReactivoSustancia, Actividad, UsuarioAdmin, CreateUsuarioPayload, ReservaPorPedido };

type PaginatedResponse<T> = {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
};

const buildPaginationQuery = (params?: { page?: number; limit?: number }) => {
  const searchParams = new URLSearchParams();
  if (params?.page) searchParams.set('page', String(params.page));
  if (params?.limit) searchParams.set('limit', String(params.limit));
  const query = searchParams.toString();
  return query ? `?${query}` : '';
};

const fetchAllPaginated = async <T>(endpoint: string): Promise<T[]> => {
  const firstPageLimit = 1000;
  const firstPage = await api
    .get<PaginatedResponse<T>>(
      `${endpoint}${buildPaginationQuery({ page: 1, limit: firstPageLimit })}`,
    )
    .then((response) => response.data);

  if (firstPage.meta.totalPages <= 1) {
    return firstPage.data;
  }

  const remainingPages = await Promise.all(
    Array.from({ length: firstPage.meta.totalPages - 1 }, (_, index) => index + 2).map(
      (page) =>
        api
          .get<PaginatedResponse<T>>(
            `${endpoint}${buildPaginationQuery({ page, limit: firstPage.meta.limit })}`,
          )
          .then((response) => response.data),
    ),
  );

  return [firstPage.data, ...remainingPages.map((page) => page.data)].flat();
};

// --- Docentes ---

export const apiDocentes = {
  getAll: () => api.get<Docente[]>('/docentes').then(r => r.data),
};

// --- Edificios ---

export const apiEdificios = {
  getAll: () => fetchAllPaginated<Edificio>('/edificios'),
  getAllPaginated: (params?: { page?: number; limit?: number }) => {
    return api.get<PaginatedEdificioResponse>(`/edificios${buildPaginationQuery(params)}`).then(r => r.data);
  },
  getById: (id: number) => api.get<Edificio>(`/edificios/${id}`).then(r => r.data),
  create: (data: EdificioInput) =>
    api.post<Edificio>('/edificios', data).then(r => r.data),
  update: (id: number, data: Partial<EdificioInput>) =>
    api.put<Edificio>(`/edificios/${id}`, data).then(r => r.data),
  delete: (id: number) =>
    api.delete<void>(`/edificios/${id}`).then(r => r.data),
};

// --- Laboratorios ---

export const apiLaboratorios = {
  getAll: () => fetchAllPaginated<Laboratorio>('/laboratorios'),
  getAllPaginated: (params?: { page?: number; limit?: number }) => {
    return api.get<PaginatedLaboratorioResponse>(`/laboratorios${buildPaginationQuery(params)}`).then(r => r.data);
  },
  getById: (id: number) => api.get<Laboratorio>(`/laboratorios/${id}`).then(r => r.data),
  create: (data: LaboratorioInput) =>
    api.post<Laboratorio>('/laboratorios', data).then(r => r.data),
  update: (id: number, data: Partial<LaboratorioInput>) =>
    api.put<Laboratorio>(`/laboratorios/${id}`, data).then(r => r.data),
  delete: (id: number) =>
    api.delete<void>(`/laboratorios/${id}`).then(r => r.data),
};

// --- Tipos de Recurso ---

export const apiTiposRecurso = {
  getAll: () => api.get<TipoRecurso[]>('/tipos-recurso').then(r => r.data),
};

// --- Recursos ---

export const apiRecursos = {
  getAll: () => fetchAllPaginated<Recurso>('/recursos'),
  getAllPaginated: (params?: { page?: number; limit?: number }) => {
    return api.get<PaginatedRecursoResponse>(`/recursos${buildPaginationQuery(params)}`).then(r => r.data);
  },
  getById: (id: number) => api.get<Recurso>(`/recursos/${id}`).then(r => r.data),
  getAgrupados: () => api.get<RecursosAgrupados>('/recursos/agrupados').then(r => r.data),
  create: (data: RecursoInput) =>
    api.post<Recurso>('/recursos', data).then(r => r.data),
  update: (id: number, data: Partial<RecursoInput>) =>
    api.put<Recurso>(`/recursos/${id}`, data).then(r => r.data),
  delete: (id: number) =>
    api.delete<void>(`/recursos/${id}`).then(r => r.data),
};

// --- Equipos ---

export const apiEquipos = {
  getAll: () => fetchAllPaginated<Equipo>('/equipos'),
  getAllPaginated: (params?: { page?: number; limit?: number }) => {
    return api.get<PaginatedEquipoResponse>(`/equipos${buildPaginationQuery(params)}`).then(r => r.data);
  },
  getById: (id: number) => api.get<Equipo>(`/equipos/${id}`).then(r => r.data),
  getByEdificio: (edificioId: number) =>
    api.get<Equipo[]>(`/equipos/edificio/${edificioId}`).then(r => r.data),
  getDetallados: () => api.get<EquipoDetallado[]>('/equipos/detallado').then(r => r.data),
  updateEstado: (id: number, estado: EstadoEquipo) =>
    api.put<Equipo>(`/equipos/${id}`, { estado }).then(r => r.data),
  create: (data: EquipoInput) =>
    api.post<Equipo>('/equipos', data).then(r => r.data),
  update: (id: number, data: Partial<EquipoInput>) =>
    api.put<Equipo>(`/equipos/${id}`, data).then(r => r.data),
  delete: (id: number) =>
    api.delete<void>(`/equipos/${id}`).then(r => r.data),

  // --- Historial de equipos ---
  createHistorial: (data: CreateEquipoHistorialPayload) =>
    api.post<EquipoHistorial>('/equipos/historial', data).then(r => r.data),

  updateHistorial: (id: number, data: UpdateEquipoHistorialPayload) =>
    api.put<EquipoHistorial>(`/equipos/historial/${id}`, data).then(r => r.data),

  deleteHistorial: (id: number) =>
    api.delete<void>(`/equipos/historial/${id}`).then(r => r.data),

  getHistorialByPedido: (pedidoId: number) =>
    api.get<EquipoHistorial[]>(`/equipos/historial?pedidoId=${pedidoId}`).then(r => r.data),

  getHistorialByEquipo: (equipoId: number) =>
    api.get<EquipoHistorial[]>(`/equipos/${equipoId}/historial`).then(r => r.data),

  getHistorialEstadisticasPorTipo: (equipoId: number) =>
    api.get<Record<string, number>>(`/equipos/historial/estadisticas/tipos?equipoId=${equipoId}`).then(r => r.data),

  completarMantenimiento: (id: number, pedidoId?: number) =>
    api.patch<Equipo>(`/equipos/${id}/completar-mantenimiento${pedidoId ? `?pedidoId=${pedidoId}` : ''}`).then(r => r.data),

  arreglarEquipo: (id: number) =>
    api.patch<Equipo>(`/equipos/${id}/arreglar`).then(r => r.data),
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
    return api.get<PedidosResponse>(`/pedidos${query ? `?${query}` : ''}`).then(r => r.data);
  },

  getById: (id: number) => api.get<PedidoResponse>(`/pedidos/${id}`).then(r => r.data),

  create: (payload: PedidoCreacionPayload) =>
    api.post<PedidoResponse>('/pedidos', payload).then(r => r.data),

  update: (id: number, payload: Partial<PedidoCreacionPayload>) =>
    api.put<PedidoResponse>(`/pedidos/${id}`, payload).then(r => r.data),

  updateEstado: (id: number, estado: string) =>
    api.patch<PedidoResponse>(`/pedidos/${id}/estado`, { estado }).then(r => r.data),

  // --- Evaluación de Pedidos ---
  updateLaboratorioEvaluacion: (id: number, laboratorioId: number) =>
    api.put<{ success: boolean; laboratorio: { id: number; nombre: string; capacidad: number } }>(
      `/pedidos/${id}/evaluacion/laboratorio`, { laboratorioId }
    ).then(r => r.data),

  updateCantidadRecurso: (
    id: number,
    recursoId: number,
    cantidad: number,
    tipo: 'equipos' | 'materiales' | 'reactivos'
  ) =>
    api.put<{ success: boolean; recurso: { id: number; nombre: string; cantidad: number } }>(
      `/pedidos/${id}/evaluacion/${tipo}/${recursoId}`, { cantidad }
    ).then(r => r.data),

  eliminarRecursoEvaluacion: (
    id: number,
    recursoId: number,
    tipo: 'equipos' | 'materiales' | 'reactivos'
  ) =>
    api.delete<{ success: boolean; message: string }>(
      `/pedidos/${id}/evaluacion/${tipo}/${recursoId}`
    ).then(r => r.data),

  agregarRecursoEvaluacion: (
    id: number,
    recursoId: number,
    cantidad: number,
    tipo: 'equipos' | 'materiales' | 'reactivos'
  ) =>
    api.post<{ success: boolean; recurso: { id: number; nombre: string; cantidad: number } }>(
      `/pedidos/${id}/evaluacion/${tipo}`, { recursoId, cantidad }
    ).then(r => r.data),

  updateJustificacionEvaluacion: (id: number, justificacion: string) =>
    api.put<{ success: boolean; justificacion: string }>(
      `/pedidos/${id}/evaluacion/justificacion`, { justificacion }
    ).then(r => r.data),

  validarDisponibilidad: (
    id: number,
    payload: { laboratorioId: number; fecha: string; jornada: string }
  ) =>
    api.post<{
      valido: boolean;
      conflictos: string[];
      recursosInsuficientes: Array<{
        recursoId: number;
        nombre: string;
        tipo: 'equipo' | 'material' | 'reactivo';
        solicitado: number;
        disponible: number;
      }>;
    }>(`/pedidos/${id}/validar-disponibilidad`, payload).then(r => r.data),

  aprobar: (id: number, personalMantenimientoId: number) =>
    api.post<PedidoResponse>(`/pedidos/${id}/aprobar`, { personalMantenimientoId }).then(r => r.data),

  rechazar: (id: number, justificacion: string) =>
    api.post<PedidoResponse>(`/pedidos/${id}/rechazar`, { justificacion }).then(r => r.data),

  reportarProblema: (id: number, descripcion: string) =>
    api.post<PedidoResponse>(`/pedidos/${id}/reportar-problema`, { descripcion }).then(r => r.data),

  getRecursosStock: (id: number) =>
    api.get<{ pedidoId: number; recursos: Array<{ recursoId: number; nombre: string; tipo: string; cantidadSolicitada: number; stockActual: number; tipoMovimiento: string }> }>(`/pedidos/${id}/recursos-stock`).then(r => r.data),

  getPrevistaStock: (id: number) =>
    api.get<{ pedidoId: number; movimientos: Array<{ recurso: string; cantidad: number; tipo: string; accion: string }>; resumen: { totalEquipos: number; totalMateriales: number; totalReactivos: number } }>(`/pedidos/${id}/prevista-stock`).then(r => r.data),

  getRecursosAgrupadosPedido: (id: number) =>
    api.get<PedidoRecursosAgrupados>(`/pedidos/${id}/recursos-agrupados`).then(r => r.data),

  getStockRecursosPedido: (id: number, edificioId?: number) =>
    api.get<StockRecursosPedido>(`/pedidos/${id}/stock-recursos${edificioId ? `?edificioId=${edificioId}` : ''}`).then(r => r.data),
};

// --- Personal de Mantenimiento ---

export const apiPersonalMantenimiento = {
  getAll: () => api.get<PersonalMantenimiento[]>('/personal-mantenimiento').then(r => r.data),
};

// --- Stock ---

export const apiStock = {
  getAgrupados: () => api.get<StockAgrupadoResponse>('/stock/agrupados').then(r => r.data),

  getByRecursoId: (recursoId: number) =>
    api.get<StockRecurso[]>(`/stock/${recursoId}`).then(r => r.data),

  getByTipo: (tipo: 'material' | 'reactivo') =>
    api.get<StockRecurso[]>(`/stock/tipo/${tipo}`).then(r => r.data),

  createMovimiento: (data: { recursoId: number; edificioId?: number; pedidoId?: number; cantidad: number; tipo: 'ingreso' | 'en_uso' | 'desecho' | 'rotura' | 'expirado' }) =>
    api.post<MovimientoStock>('/stock/movimiento', data).then(r => r.data),

  getMovimientosByPedido: (pedidoId: number, tipo?: string) =>
    api.get<MovimientoStock[]>(`/stock/movimientos?pedidoId=${pedidoId}${tipo ? `&tipo=${tipo}` : ''}`).then(r => r.data),

  getHistorial: (recursoId: number, edificioId?: number) => {
    const query = edificioId ? `?edificioId=${encodeURIComponent(String(edificioId))}` : '';
    return api.get<MovimientoStock[]>(`/stock/${recursoId}/historial${query}`).then(r => r.data);
  },

  getEstadisticasPorTipo: (edificioId?: number) => {
    const query = edificioId ? `?edificioId=${encodeURIComponent(String(edificioId))}` : '';
    return api.get<EstadisticasMovimientoStockPorTipo>(`/stock/movimientos/estadisticas/tipos${query}`).then(r => r.data);
  },

  getEstadisticasPorRecurso: (edificioId?: number) => {
    const query = edificioId ? `?edificioId=${encodeURIComponent(String(edificioId))}` : '';
    return api.get<EstadisticasMovimientoStockPorRecurso[]>(`/stock/movimientos/estadisticas/recursos${query}`).then(r => r.data);
  },

  getEstadisticasPorRecursoEdificio: (edificioId?: number) => {
    const query = edificioId ? `?edificioId=${encodeURIComponent(String(edificioId))}` : '';
    return api.get<EstadisticasMovimientoStockPorRecursoEdificio[]>(`/stock/movimientos/estadisticas/recursos-edificio${query}`).then(r => r.data);
  },

  updateMovimiento: (id: number, data: { cantidad: number }) =>
    api.put<MovimientoStock>(`/stock/movimiento/${id}`, data).then(r => r.data),

  deleteMovimiento: (id: number) =>
    api.delete<void>(`/stock/movimiento/${id}`).then(r => r.data),
};

// --- Reactivos-Sustancias ---

export const apiReactivosSustancias = {
  getByReactivo: (reactivoId: number) =>
    api.get<ReactivoSustancia[]>(`/reactivos-sustancias/reactivo/${reactivoId}`).then(r => r.data),

  create: (data: { reactivoId: number; sustanciaId: number; cantidad: number }) =>
    api.post<ReactivoSustancia>('/reactivos-sustancias', data).then(r => r.data),

  update: (id: number, data: { cantidad: number }) =>
    api.put<ReactivoSustancia>(`/reactivos-sustancias/${id}`, data).then(r => r.data),

  delete: (id: number) =>
    api.delete<void>(`/reactivos-sustancias/${id}`).then(r => r.data),
};

// --- Historial ---

export const apiHistorial = {
  getByPedido: (pedidoId: number) =>
    api.get<HistorialPedido[]>(`/historial/pedido/${pedidoId}`).then(r => r.data),
};

// --- Tareas ---

export const apiTareas = {
  getByPedido: (pedidoId: number, tipo?: 'pre-clase' | 'post-clase') => {
    const query = tipo ? `?tipo=${tipo}` : '';
    return api.get<Tarea[]>(`/tareas/pedido/${pedidoId}${query}`).then(r => r.data);
  },

  getProgreso: (pedidoId: number, tipo?: 'pre-clase' | 'post-clase') => {
    const query = tipo ? `?tipo=${tipo}` : '';
    return api.get<ProgresoTareas>(`/tareas/pedido/${pedidoId}/progreso${query}`).then(r => r.data);
  },

  getById: (id: number) =>
    api.get<Tarea>(`/tareas/${id}`).then(r => r.data),

  create: (payload: CreateTareaPayload) =>
    api.post<Tarea>('/tareas', payload).then(r => r.data),

  createBatch: (payload: CreateTareaBatchPayload) =>
    api.post<Tarea[]>('/tareas/batch', payload).then(r => r.data),

  update: (id: number, payload: UpdateTareaPayload) =>
    api.patch<Tarea>(`/tareas/${id}`, payload).then(r => r.data),

  updateEstado: (id: number, estado: 'pendiente' | 'completada') =>
    api.patch<Tarea>(`/tareas/${id}/estado`, { estado }).then(r => r.data),

  updateBatchEstado: (pedidoId: number, estado: 'pendiente' | 'completada', tipo?: 'pre-clase' | 'post-clase') => {
    const query = tipo ? `?tipo=${tipo}` : '';
    return api.patch<{ actualizadas: number }>(`/tareas/pedido/${pedidoId}/batch-estado${query}`, { estado }).then(r => r.data);
  },

  delete: (id: number) =>
    api.delete<void>(`/tareas/${id}`).then(r => r.data),
};

// --- Reservas ---

export const apiReservas = {
  getByFecha: (fecha: string) =>
    api.get<ReservaResponse[]>(`/reservas/fecha/${fecha}`).then(r => r.data),

  getOcupacion: (fecha: string) =>
    api.get<OcupacionFechaResponse>(`/reservas/estadisticas/ocupacion?fecha=${fecha}`).then(r => r.data),

  getByRango: (fechaInicio: string, fechaFin: string) =>
    api.get<ReservaResponse[]>(`/reservas/rango?fechaInicio=${fechaInicio}&fechaFin=${fechaFin}`).then(r => r.data),

  getByPedido: (pedidoId: number) =>
    api.get<ReservaPorPedido | null>(`/reservas/pedido/${pedidoId}`).then(r => r.data),

  getAgenda: () =>
    api.get<AgendaResponse>('/reservas/agenda').then(r => r.data),

  create: (payload: CreateReservaPayload) =>
    api.post<{ success: boolean; mensaje: string }>('/reservas/crear', payload).then(r => r.data),

  deleteByPedido: (pedidoId: number) =>
    api.delete<{ success: boolean; mensaje: string }>(`/reservas/pedido/${pedidoId}`).then(r => r.data),
};

// --- Disponibilidad ---

export const apiDisponibilidad = {
  getLaboratorios: (fecha: string, jornada: string, pedidoId?: number) =>
    api.get<{ fecha: string; jornada: string; laboratorios: DisponibilidadLaboratorio[] }>(
      `/reservas/disponibilidad/laboratorios?fecha=${fecha}&jornada=${jornada}${pedidoId ? `&pedidoId=${pedidoId}` : ''}`
    ).then(r => r.data),
  getEquipos: (fecha: string, jornada: string, edificioId?: number) =>
    api.get<{ fecha: string; jornada: string; equipos: DisponibilidadEquipo[] }>(
      `/reservas/disponibilidad/equipos?fecha=${fecha}&jornada=${jornada}${edificioId ? `&edificioId=${edificioId}` : ''}`
    ).then(r => r.data),
  getMateriales: (fecha: string, jornada: string, edificioId?: number) =>
    api.get<{ fecha: string; jornada: string; materiales: DisponibilidadMaterial[] }>(`/reservas/disponibilidad/materiales?fecha=${fecha}&jornada=${jornada}${edificioId ? `&edificioId=${edificioId}` : ''}`).then(r => r.data),
  getReactivos: (fecha: string, jornada: string, edificioId?: number) =>
    api.get<{ fecha: string; jornada: string; reactivos: DisponibilidadReactivo[] }>(`/reservas/disponibilidad/reactivos?fecha=${fecha}&jornada=${jornada}${edificioId ? `&edificioId=${edificioId}` : ''}`).then(r => r.data),
};

// --- Actividades ---

export const apiActividades = {
  getAll: () => api.get<Actividad[]>('/actividades').then(r => r.data),
  getById: (id: number) => api.get<Actividad>(`/actividades/${id}`).then(r => r.data),
  create: (data: CreateActividadPayload) =>
    api.post<Actividad>('/actividades', data).then(r => r.data),
  update: (id: number, data: UpdateActividadPayload) =>
    api.put<Actividad>(`/actividades/${id}`, data).then(r => r.data),
  delete: (id: number) =>
    api.delete<void>(`/actividades/${id}`).then(r => r.data),
  getRecursosPorEdificio: (edificioId: number) =>
    api.get<RecursosPorEdificio>(`/actividades/recursos-por-edificio/${edificioId}`).then(r => r.data),
};

  // --- Administrar Usuarios ---

export const apiUsuarios = {
  getAll: () => api.get<UsuarioAdmin[]>('/usuarios').then(r => r.data),
  create: (data: CreateUsuarioPayload) =>
    api.post<UsuarioAdmin>('/usuarios', data).then(r => r.data),
  update: (id: number, data: Partial<CreateUsuarioPayload & { activo: boolean }>) =>
    api.put<UsuarioAdmin>(`/usuarios/${id}`, data).then(r => r.data),
  updateStatus: (id: number, activo: boolean) =>
    api.patch<UsuarioAdmin>(`/usuarios/${id}/status`, { activo }).then(r => r.data),
};
