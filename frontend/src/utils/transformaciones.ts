import type { Recurso as RecursoBackend, Equipo as EquipoBackend, Laboratorio as LaboratorioBackend, StockRecurso, Edificio } from '../types';

export type { Edificio };

interface RecursoExtendido extends RecursoBackend {
  unidad?: string;
  requiere_preparacion?: boolean;
  esReutilizable?: boolean;
}

export interface Recurso {
  id: number;
  nombre: string;
  tipo_id?: number;
  tipo_nombre?: string;
  unidad: string;
  requiere_preparacion: boolean;
  es_reutilizable: boolean;
}

export function toLocalRecurso(r: RecursoExtendido): Recurso {
  return {
    id: r.id,
    nombre: r.nombre,
    tipo_id: r.tipo?.id ?? 0,
    tipo_nombre: r.tipo?.nombre ?? '',
    unidad: r.unidad || 'unidades',
    requiere_preparacion: r.requierePreparacion ?? r.requiere_preparacion ?? false,
    es_reutilizable: r.esReutilizable ?? false,
  };
}

export interface Equipo {
  id: number;
  recurso_id: number;
  estado: 'disponible' | 'mantenimiento' | 'fuera_servicio';
  laboratorio_id: number;
  es_movible: boolean;
  cantidad_usos?: number;
}

type EquipoBackendExtendido = EquipoBackend & { cantidadUsos?: number; usosRestantes?: number };

export function toLocalEquipo(e: EquipoBackendExtendido): Equipo {
  return {
    id: e.id,
    recurso_id: e.recurso?.id ?? 0,
    estado: e.estado,
    laboratorio_id: e.laboratorio?.id ?? 0,
    es_movible: e.esMovible || false,
    cantidad_usos: e.cantidadUsos ?? e.usosRestantes ?? 10,
  };
}

export interface Laboratorio {
  id: number;
  nombre: string;
  capacidad: number;
  edificio_id: number;
}

export function toLocalLaboratorio(l: LaboratorioBackend): Laboratorio {
  return {
    id: l.id,
    nombre: l.nombre,
    capacidad: l.capacidad,
    edificio_id: l.edificio?.id ?? 0,
  };
}

export interface Stock {
  recurso_id: number;
  cantidad_actual: number;
  edificio?: { id: number; nombre: string } | null;
  esDerivado?: boolean;
  sustancias?: {
    sustanciaId: number;
    nombre: string;
    cantidadPorUnidad: number;
    unidad?: string;
    stockActual: number;
  }[];
}

export function toLocalStock(s: StockRecurso): Stock {
  return {
    recurso_id: s.recursoId,
    cantidad_actual: s.cantidadActual,
    edificio: s.edificio ? { id: s.edificio.id, nombre: s.edificio.nombre } : null,
    esDerivado: s.esDerivado ?? false,
    sustancias: s.sustancias ?? undefined,
  };
}

export type RecursoSinId = Omit<Recurso, "id">;
export type EquipoSinId = Omit<Equipo, "id">;
export type LaboratorioSinId = Omit<Laboratorio, "id">;