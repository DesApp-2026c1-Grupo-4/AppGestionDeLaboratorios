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

import { type Docente, type Laboratorio, type Recurso } from '../types';
export type { Docente, Laboratorio, Recurso };

export interface Edificio {
  id: number;
  nombre: string;
  ubicacion: string;
}

export interface TipoRecurso {
  id: number;
  nombre: string;
}

export interface RecursoResponse {
  id: number;
  cantidad: number;
  recurso: Recurso;
}

export interface Equipo {
  id: number;
  estado: 'disponible' | 'mantenimiento' | 'fuera_servicio';
  recurso: Recurso;
  laboratorio: Laboratorio;
}

export interface PedidoResponse {
  id: number;
  fecha: string;
  jornada: string;
  actividad: string;
  cantidadAlumnos: number;
  comentarios?: string;
  estado: string;
  docente: Docente;
  laboratorio: Laboratorio;
  pedidoRecursos: RecursoResponse[];
}

export interface PedidosResponse {
  data: PedidoResponse[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface RecursoItemPayload {
  recursoId: number;
  cantidad: number;
}

export interface PedidoCreacionPayload {
  fecha: string;
  jornada: string;
  actividad: string;
  cantidadAlumnos: number;
  comentarios?: string;
  docenteId: number;
  laboratorioId: number;
  equipos: RecursoItemPayload[];
  materiales: RecursoItemPayload[];
  reactivos: RecursoItemPayload[];
}

// --- Docentes ---

export const apiDocentes = {
  getAll: () => fetchJson<Docente[]>('/docentes'),
  getById: (id: number) => fetchJson<Docente>(`/docentes/${id}`),
};

// --- Laboratorios ---

export const apiLaboratorios = {
  getAll: () => fetchJson<Laboratorio[]>('/laboratorios'),
  getById: (id: number) => fetchJson<Laboratorio>(`/laboratorios/${id}`),
};

// --- Recursos ---

export const apiRecursos = {
  getAll: () => fetchJson<Recurso[]>('/recursos'),
  getById: (id: number) => fetchJson<Recurso>(`/recursos/${id}`),
};

// --- Equipos ---

export const apiEquipos = {
  getAll: () => fetchJson<Equipo[]>('/equipos'),
  getById: (id: number) => fetchJson<Equipo>(`/equipos/${id}`),
};

// --- Pedidos ---

export const apiPedidos = {
  getAll: (params?: { page?: number; limit?: number; estado?: string; fecha?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set('page', String(params.page));
    if (params?.limit) searchParams.set('limit', String(params.limit));
    if (params?.estado) searchParams.set('estado', params.estado);
    if (params?.fecha) searchParams.set('fecha', params.fecha);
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
};