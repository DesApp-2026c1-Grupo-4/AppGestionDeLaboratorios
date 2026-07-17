export type Estado = "Pendiente" | "Aceptado" | "Rechazado" | "En curso";
export type Jornada = "Mañana" | "Tarde" | "Noche";

// --- Entidades de la API ---

export interface Docente {
  id: number;
  nombre: string;
}

export interface Edificio {
  id: number;
  nombre: string;
  ubicacion: string;
}

export interface TipoRecurso {
  id: number;
  nombre: string;
}

export interface Recurso {
  id: number;
  nombre: string;
  tipo: TipoRecurso;
  unidad?: string;
  requierePreparacion?: boolean;
  esReutilizable?: boolean;
}

export interface Laboratorio {
  id: number;
  nombre: string;
  capacidad: number;
  edificio: Edificio;
}

// --- Interfaces para el frontend ---

export interface Pedido {
  id: number;
  fecha: string;
  jornada: string;
  laboratorio: Laboratorio;
  estado: string;
  docente: Docente;
}

export interface RecursoResponse {
  id: number;
  cantidad: number;
  recurso: Recurso;
}

export interface RegistroEvaluacion {
  evaluador: string;
  fecha: string;
  accion: "aprobado" | "rechazado" | "modificado";
  cambios: string;
  justificacion: string;
}

export interface PedidoDetalle {
  id: number;
  fecha: string;
  jornada: string;
  actividad: string;
  cantidadAlumnos: number;
  comentarios?: string;
  estado: string;
  docente: Docente;
  laboratorio: Laboratorio;
  actividadRef?: Actividad;
  pedidoRecursos: RecursoResponse[];
  evaluaciones?: RegistroEvaluacion[];
}

export interface FormularioPedido {
  fecha: string;
  actividad: string;
  laboratorioId: number | null;
  jornada: string;
  cantidadAlumnos: number | "";
  docenteId: number | null;
  comentarios?: string;
}

// Para el formulario - recursos seleccionados con ID
export interface RecursoItemForm {
  recursoId: number;
  nombre: string;
  cantidad: number;
  unidad?: string;
}

// Para mostrar en las listas (mantener compatibilidad)
export interface RecursoItem {
  id: string;
  nombre: string;
  cantidad: number;
  cantidadOriginal?: number;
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
  actividadId?: number;
  equipos: RecursoItemPayload[];
  materiales: RecursoItemPayload[];
  reactivos: RecursoItemPayload[];
}

export const jornadas: Jornada[] = ["Mañana", "Tarde", "Noche"];

export const estados: Estado[] = ["Pendiente", "En curso", "Aceptado", "Rechazado"];
const ESTADO_BACKEND_MAP: Record<string, string> = {
  "Pendiente": "Pendiente",
  "En curso": "En Curso", 
  "Aceptado": "Aceptado",
  "Rechazado": "Rechazado",
};
export function mapEstadoToBackend(estado: string): string {
  return ESTADO_BACKEND_MAP[estado] || estado;
}

// --- Interfaces para Verificación de Disponibilidad ---

export interface VerificacionEquipo {
  id: string;
  nombre: string;
  solicitado: number;
  disponible: number;
  suficiente: boolean;
  estado: string;
  edificio: string;
  esMovible: boolean;
}

export interface VerificacionMaterial {
  id: string;
  nombre: string;
  solicitado: number;
  stockActual: number;
  suficiente: boolean;
}

export interface VerificacionReactivo {
  id: string;
  nombre: string;
  solicitado: number;
  stockActual: number;
  suficiente: boolean;
  requierePreparacion: boolean;
}

export interface VerificacionLaboratorio {
  disponible: boolean;
  nombre: string;
  capacidadMaxima: number;
  capacidadSuficiente: boolean;
}

export interface VerificacionDisponibilidad {
  laboratorio: VerificacionLaboratorio;
  equipos: VerificacionEquipo[];
  materiales: VerificacionMaterial[];
  reactivos: VerificacionReactivo[];
  esAprobable: boolean;
  erroresCriticos: string[];
  advertencias: string[];
  laboratoriosCompatiblesIds?: number[];
}

// --- Interfaces para Stock ---

export interface StockRecurso {
  recursoId: number;
  cantidadActual: number;
  recurso?: {
    id: number;
    nombre: string;
    tipo?: { id: number; nombre: string };
  };
  edificio?: { id: number; nombre: string };
  esDerivado?: boolean;
  sustancias?: {
    sustanciaId: number;
    nombre: string;
    cantidadPorUnidad: number;
    unidad?: string;
    stockActual: number;
  }[];
}

export interface EstadisticasStockPorEdificio {
  edificioId: number;
  edificio: string;
  total: number;
}

export interface MovimientoStock {
  id: number;
  recursoId: number;
  edificioId?: number;
  pedidoId?: number;
  cantidad: number;
  tipo: "ingreso" | "en_uso" | "desecho" | "rotura" | "expirado";
  fecha: string;
  edificio?: { id: number; nombre: string };
  recurso?: { id: number; nombre: string };
}

export type TipoMovimientoStock = MovimientoStock["tipo"];

export type EstadisticasMovimientoStockPorTipo = Record<TipoMovimientoStock, number>;

export interface EstadisticasMovimientoStockPorRecurso {
  recursoId: number;
  nombre: string;
  tipo: string;
  total: number;
  porEdificio: EstadisticasStockPorEdificio[];
}

export interface EstadisticasMovimientoStockPorRecursoEdificio {
  recursoId: number;
  nombre: string;
  edificio: { id: number; nombre: string };
  tipo: string;
  total: number;
}

// --- Interfaces para Tareas de Pedido ---

export interface Tarea {
  id: number;
  pedidoId: number;
  descripcion: string;
  estado: "pendiente" | "completada";
  tipo: "pre-clase" | "post-clase";
  creadoEn?: string;
  actualizadoEn?: string;
  recursoId?: number;
  laboratorioId?: number;
}

export interface ProgresoTareas {
  total: number;
  completadas: number;
  pendientes: number;
  porcentaje: number;
}

export interface CreateTareaPayload {
  pedidoId: number;
  descripcion: string;
  tipo?: 'pre-clase' | 'post-clase';
}

export interface CreateTareaBatchPayload {
  pedidoId: number;
  tareas: Array<{ descripcion: string; recursoId?: number; tipo?: 'pre-clase' | 'post-clase' }>;
}

export interface ReactivoSustancia {
  id: number;
  reactivoId: number;
  sustanciaId: number;
  cantidad: number;
  sustancia?: {
    id: number;
    nombre: string;
    unidad?: string;
    tipo?: { id: number; nombre: string };
  };
}

export interface UpdateTareaPayload {
  descripcion?: string;
  estado?: "pendiente" | "completada";
  tipo?: 'pre-clase' | 'post-clase';
}

export type FiltroTarea = "todas" | "pendientes" | "completadas";

// --- Interfaces para Historial de Cambios ---

export type TipoCambio =
  | "creacion"
  | "cambio_estado"
  | "cambio_estado_pendiente"
  | "cambio_estado_en_curso"
  | "cambio_estado_aceptado"
  | "cambio_estado_rechazado"
  | "cambio_laboratorio"
  | "cambio_recursos"
  | "edicion"
  | "creacion_tarea"
  | "cambio_estado_tarea"
  | "eliminacion_tarea"
  | "reporte_problema";

export interface HistorialPedido {
  id: number;
  pedidoId: number;
  fecha: string;
  tipoCambio: TipoCambio;
  descripcion: string;
}

// --- Interfaces para Reservas ---

export interface ReservaResponse {
  id: number;
  pedidoId: number;
  fecha: string;
  jornada: string;
  actividad: string;
  cantidadAlumnos: number;
  laboratorio: {
    id: number;
    nombre: string;
    edificio: string;
  };
  docente: {
    id: number;
    nombre: string;
  };
  recursos: Array<{
    nombre: string;
    tipo: string;
    cantidad: number;
    unidad: string;
  }>;
  equipos: Array<{
    id: number;
    nombre: string;
    estado: string;
  }>;
}

export interface ReservaPorPedido {
  laboratorio: {
    id: number;
    pedidoId: number;
    laboratorioId: number;
    laboratorio: {
      id: number;
      nombre: string;
      capacidad: number;
      edificio: { id: number; nombre: string };
    };
    fecha: string;
  };
  recursos: Array<{
    id: number;
    pedidoId: number;
    recursoId: number;
    recurso: {
      id: number;
      nombre: string;
      tipo: { id: number; nombre: string };
      unidad: string;
    };
    cantidad: number;
  }>;
  equipos: Array<{
    id: number;
    pedidoId: number;
    equipoId: number;
    equipo: {
      id: number;
      recurso: { id: number; nombre: string };
      estado: string;
      laboratorio: { id: number; nombre: string };
      esMovible: boolean;
    };
  }>;
}

export interface AgendaItem {
  id: number;
  actividad: string;
  jornada: string;
  laboratorio: string;
}

export interface AgendaResponse {
  agenda: Record<string, AgendaItem[]>;
}

export interface OcupacionJornadaResponse {
  jornada: string;
  laboratoriosOcupados: number;
  ocupacion: number;
}

export interface OcupacionFechaResponse {
  fecha: string;
  totalLaboratorios: number;
  laboratoriosOcupados: number;
  laboratoriosLibres: number;
  ocupacion: number;
  detallePorJornada: OcupacionJornadaResponse[];
}

export interface CreateReservaPayload {
  pedidoId: number;
  jornada: string;
}

// --- Interfaces para Gestión de Recursos ---

export interface RecursoInput {
  nombre: string;
  tipoId: number;
  unidad?: string;
  requierePreparacion?: boolean;
  esReutilizable?: boolean;
}

export type EstadoEquipo = 'disponible' | 'mantenimiento' | 'fuera_servicio';

export interface EquipoHistorial {
  id: number;
  equipoId: number;
  pedidoId?: number;
  estadoNuevo: string;
  tipo?: 'uso' | 'desperfecto' | 'mantenimiento' | 'arreglo' | 'ingreso';
  comentario?: string | null;
  usosRestantes?: number;
  createdAt: string;
  updatedAt: string;
  equipo?: {
    id: number;
    recurso?: { id: number; nombre: string };
  };
}

export interface CreateEquipoHistorialPayload {
  equipoId: number;
  pedidoId?: number;
  estadoNuevo: string;
  tipo?: 'uso' | 'desperfecto' | 'mantenimiento' | 'arreglo' | 'ingreso';
  comentario?: string | null;
  usosRestantes?: number;
}

export interface UpdateEquipoHistorialPayload {
  estadoNuevo?: string;
  tipo?: 'uso' | 'desperfecto' | 'mantenimiento' | 'arreglo' | 'ingreso';
  comentario?: string | null;
  usosRestantes?: number;
}

export interface EquipoInstancia {
  id: number;
  recurso_id: number;
  estado: EstadoEquipo;
}

export interface Equipo {
  id: number;
  estado: EstadoEquipo;
  recurso: Recurso;
  laboratorio: Laboratorio;
  esMovible?: boolean;
  usosRestantes?: number;
}

export interface EquipoDetallado {
  id: number;
  estado: string;
  esMovible: boolean;
  usosRestantes: number;
  comentario?: string | null;
  recurso: {
    id: number;
    nombre: string;
    tipo: { id: number; nombre: string };
  };
  laboratorio: {
    id: number;
    nombre: string;
    edificio: { id: number; nombre: string };
  };
}

export interface EquipoInput {
  recursoId: number;
  estado: 'disponible' | 'mantenimiento' | 'fuera_servicio';
  laboratorioId: number;
  esMovible?: boolean;
  cantidadUsos: number;
}

export interface LaboratorioInput {
  nombre: string;
  capacidad: number;
  edificioId: number;
}

export interface EdificioInput {
  nombre: string;
  ubicacion: string;
}

export interface Stock {
  recursoId: number;
  cantidadActual: number;
}

export interface StockAgrupadoResponse {
  materiales: StockRecurso[];
  reactivos: StockRecurso[];
  sustanciasBasicas: StockRecurso[];
}

export interface DisponibilidadLaboratorio {
  id: number;
  nombre: string;
  capacidad: number;
  edificio: { id: number; nombre: string };
  disponible: boolean;
}

// --- Interfaces de Disponibilidad (desde services/api.ts) ---
export interface DisponibilidadEquipo {
  recursoId: number;
  nombre: string;
  cantidadTotal: number;
  cantidadComprometida: number;
  cantidadDisponible: number;
}

export interface DisponibilidadMaterial {
  recursoId: number;
  nombre: string;
  stockActual: number;
  comprometido: number;
  disponible: number;
}

export interface DisponibilidadReactivo {
  recursoId: number;
  nombre: string;
  stockActual: number;
  comprometido: number;
  disponible: number;
  requierePreparacion: boolean;
}

// --- Recursos agrupados del pedido ---
export interface RecursoAgrupadoItem {
  recursoId: number;
  nombre: string;
  cantidad: number;
  equipoIds?: number[];
}

export interface PedidoRecursosAgrupados {
  id: number;
  estado: string;
  equipos: RecursoAgrupadoItem[];
  materiales: RecursoAgrupadoItem[];
  reactivos: RecursoAgrupadoItem[];
}

export interface PersonalMantenimiento {
  id: number;
  nombre: string;
}

// --- Recursos agrupados por tipo ---
export interface StockRecursosPedido {
  pedidoId: number;
  stockPorRecurso: Array<{
    recursoId: number;
    cantidadActual: number;
  }>;
}

export interface RecursosAgrupados {
  equipos: Recurso[];
  materiales: Recurso[];
  reactivos: Recurso[];
  sustanciasBasicas: Recurso[];
}

// --- Tipos para respuestas de pedidos agrupados ---
export interface PedidoResponse {
  id: number;
  creadoEn?: string;
  fecha: string;
  jornada: string;
  actividad: string;
  cantidadAlumnos: number;
  comentarios?: string;
  estado: string;
  justificacion?: string;
  docente: Docente;
  laboratorio: Laboratorio;
  actividadRef?: Actividad;
  pedidoRecursos: RecursoResponse[];
  personalMantenimientoId?: number;
  personalMantenimiento?: PersonalMantenimiento;
  docenteEmail?: string | null;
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

// --- Actividades ---

export interface ActividadRecurso {
  id: number;
  actividadId: number;
  recursoId: number;
  tipoId: number;
  cantidad: number;
}

export interface Actividad {
  id: number;
  nombre: string;
  descripcion?: string;
  laboratorioId?: number;
  laboratorio?: { id: number; nombre: string };
  recursos: ActividadRecurso[];
}


export interface ActividadRecursoPayload {
  recursoId: number;
  tipoId: number;
  cantidad: number;
}

export interface RecursosPorEdificio {
  equipos: Recurso[];
  materiales: Recurso[];
  reactivos: Recurso[];
}

export interface CreateActividadPayload {
  nombre: string;
  descripcion?: string | null;
  laboratorioId: number;
  recursos: ActividadRecursoPayload[];
}

export interface UpdateActividadPayload {
  nombre?: string;
  descripcion?: string | null;
  laboratorioId: number;
  recursos?: ActividadRecursoPayload[];
}

  // --- Administrar Usuarios ---

export interface UsuarioAdmin {
  id: number;
  nombre: string;
  apellido: string;
  email: string;
  rol: string;
  activo: boolean;
  creadoEn: string;
}

export interface CreateUsuarioPayload {
  nombre: string;
  apellido: string;
  email: string;
  password: string;
  rol: string;
}

// --- Paginated Responses ---

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PaginatedRecursoResponse {
  data: Recurso[];
  meta: PaginationMeta;
}

export interface PaginatedEquipoResponse {
  data: Equipo[];
  meta: PaginationMeta;
}

export interface PaginatedLaboratorioResponse {
  data: Laboratorio[];
  meta: PaginationMeta;
}

export interface PaginatedEdificioResponse {
  data: Edificio[];
  meta: PaginationMeta;
}