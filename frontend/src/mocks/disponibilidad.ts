import type { RecursoItem, Jornada, PedidoDetalle } from "../types";
import { pedidosDetalle } from "./pedidoDetalle";
import { getLaboratorioInfo } from "./laboratorios";

export interface DisponibilidadEquipo {
  id: string;
  nombre: string;
  total: number;
  reservados: number;
  enMantenimiento: number;
  fueraDeServicio: number;
  disponible: number;
  estado: "disponible" | "mantenimiento" | "fueraDeServicio";
  edificio: string;
  esMovible: boolean;
}

export interface StockMaterial {
  id: string;
  nombre: string;
  stockActual: number;
  stockMinimo: number;
  unidad: string;
}

export interface StockReactivo {
  id: string;
  nombre: string;
  stockActual: number;
  stockMinimo: number;
  unidad: string;
  requierePreparacion: boolean;
}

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
  motivo?: string;
}

export interface VerificacionDisponibilidad {
  laboratorio: VerificacionLaboratorio;
  equipos: VerificacionEquipo[];
  materiales: VerificacionMaterial[];
  reactivos: VerificacionReactivo[];
  esAprobable: boolean;
  erroresCriticos: string[];
  advertencias: string[];
}

// TODO: Backend - GET /api/disponibilidad/equipos?fecha=...&jornada=...
export const equiposDisponibles: DisponibilidadEquipo[] = [
  {
    id: "EQ-001",
    nombre: "Agitador magnético con calefacción",
    total: 10,
    reservados: 3,
    enMantenimiento: 1,
    fueraDeServicio: 0,
    disponible: 6,
    estado: "disponible",
    edificio: "Edificio Central",
    esMovible: true,
  },
  {
    id: "EQ-002",
    nombre: "Balanza analítica",
    total: 5,
    reservados: 1,
    enMantenimiento: 0,
    fueraDeServicio: 0,
    disponible: 4,
    estado: "disponible",
    edificio: "Edificio Central",
    esMovible: false,
  },
  {
    id: "EQ-010",
    nombre: "Plancha de calentamiento",
    total: 8,
    reservados: 2,
    enMantenimiento: 1,
    fueraDeServicio: 0,
    disponible: 5,
    estado: "disponible",
    edificio: "Edificio Central",
    esMovible: true,
  },
  {
    id: "EQ-011",
    nombre: "Balanza de precisión",
    total: 4,
    reservados: 0,
    enMantenimiento: 1,
    fueraDeServicio: 0,
    disponible: 3,
    estado: "disponible",
    edificio: "Edificio Central",
    esMovible: false,
  },
  {
    id: "EQ-020",
    nombre: "Centrífuga",
    total: 3,
    reservados: 2,
    enMantenimiento: 0,
    fueraDeServicio: 0,
    disponible: 1,
    estado: "disponible",
    edificio: "Edificio Ciencias",
    esMovible: false,
  },
  {
    id: "EQ-021",
    nombre: "Baño María",
    total: 4,
    reservados: 1,
    enMantenimiento: 1,
    fueraDeServicio: 0,
    disponible: 2,
    estado: "disponible",
    edificio: "Edificio Ciencias",
    esMovible: true,
  },
  {
    id: "EQ-030",
    nombre: "Espectrofotómetro",
    total: 3,
    reservados: 0,
    enMantenimiento: 1,
    fueraDeServicio: 0,
    disponible: 2,
    estado: "disponible",
    edificio: "Edificio Ciencias",
    esMovible: false,
  },
  {
    id: "EQ-040",
    nombre: "pH-metro",
    total: 8,
    reservados: 2,
    enMantenimiento: 0,
    fueraDeServicio: 1,
    disponible: 5,
    estado: "disponible",
    edificio: "Edificio Central",
    esMovible: true,
  },
  {
    id: "EQ-041",
    nombre: "Conductímetro",
    total: 5,
    reservados: 1,
    enMantenimiento: 0,
    fueraDeServicio: 0,
    disponible: 4,
    estado: "disponible",
    edificio: "Edificio Central",
    esMovible: true,
  },
  {
    id: "EQ-050",
    nombre: "Cromatógrafo",
    total: 2,
    reservados: 0,
    enMantenimiento: 1,
    fueraDeServicio: 0,
    disponible: 1,
    estado: "disponible",
    edificio: "Edificio Central",
    esMovible: false,
  },
  {
    id: "EQ-060",
    nombre: "Autoclave",
    total: 2,
    reservados: 0,
    enMantenimiento: 0,
    fueraDeServicio: 0,
    disponible: 2,
    estado: "disponible",
    edificio: "Edificio Ciencias",
    esMovible: false,
  },
  {
    id: "EQ-061",
    nombre: "Incubadora",
    total: 3,
    reservados: 1,
    enMantenimiento: 0,
    fueraDeServicio: 0,
    disponible: 2,
    estado: "disponible",
    edificio: "Edificio Ciencias",
    esMovible: false,
  },
  {
    id: "EQ-080",
    nombre: "Microscopio óptico",
    total: 20,
    reservados: 5,
    enMantenimiento: 2,
    fueraDeServicio: 1,
    disponible: 12,
    estado: "disponible",
    edificio: "Edificio Ciencias",
    esMovible: true,
  },
];

// TODO: Backend - GET /api/stock/materiales
export const stockMateriales: StockMaterial[] = [
  { id: "MAT-001", nombre: "Matraz Erlenmeyer 250 ml", stockActual: 40, stockMinimo: 10, unidad: "unidades" },
  { id: "MAT-002", nombre: "Vaso de precipitado 500 ml", stockActual: 25, stockMinimo: 8, unidad: "unidades" },
  { id: "MAT-010", nombre: "Matraz kheldahl", stockActual: 15, stockMinimo: 5, unidad: "unidades" },
  { id: "MAT-011", nombre: "Pipeta volumétrica", stockActual: 30, stockMinimo: 10, unidad: "unidades" },
  { id: "MAT-020", nombre: "Tubos de ensayo", stockActual: 150, stockMinimo: 50, unidad: "unidades" },
  { id: "MAT-021", nombre: "Pipetas Pasteur", stockActual: 80, stockMinimo: 20, unidad: "unidades" },
  { id: "MAT-030", nombre: "Cuvetas", stockActual: 60, stockMinimo: 15, unidad: "unidades" },
  { id: "MAT-031", nombre: "Tubos de ensayo", stockActual: 100, stockMinimo: 30, unidad: "unidades" },
  { id: "MAT-040", nombre: "Vaso de precipitado 250 ml", stockActual: 35, stockMinimo: 10, unidad: "unidades" },
  { id: "MAT-041", nombre: "Probeta 100 ml", stockActual: 20, stockMinimo: 5, unidad: "unidades" },
  { id: "MAT-050", nombre: "Celdas espectrofotómetro", stockActual: 25, stockMinimo: 8, unidad: "unidades" },
  { id: "MAT-051", nombre: "Matraz volumétrico", stockActual: 15, stockMinimo: 5, unidad: "unidades" },
  { id: "MAT-060", nombre: "Placas de Petri", stockActual: 100, stockMinimo: 30, unidad: "unidades" },
  { id: "MAT-061", nombre: "Tubos de cultivo", stockActual: 80, stockMinimo: 25, unidad: "unidades" },
  { id: "MAT-070", nombre: "Termómetro de precisión", stockActual: 10, stockMinimo: 3, unidad: "unidades" },
  { id: "MAT-071", nombre: "Vaso Dewar", stockActual: 6, stockMinimo: 2, unidad: "unidades" },
  { id: "MAT-080", nombre: "Láminas Portaobjetos", stockActual: 200, stockMinimo: 50, unidad: "unidades" },
  { id: "MAT-081", nombre: "Cubreobjetos", stockActual: 150, stockMinimo: 40, unidad: "unidades" },
  { id: "MAT-090", nombre: "Matraz de destilación", stockActual: 8, stockMinimo: 3, unidad: "unidades" },
  { id: "MAT-091", nombre: "Termómetro", stockActual: 12, stockMinimo: 4, unidad: "unidades" },
];

// TODO: Backend - GET /api/stock/reactivos
export const stockReactivos: StockReactivo[] = [
  { id: "REA-001", nombre: "Ácido clorhídrico 37%", stockActual: 5, stockMinimo: 2, unidad: "litros", requierePreparacion: false },
  { id: "REA-010", nombre: "Ácido sulfúrico", stockActual: 4, stockMinimo: 1, unidad: "litros", requierePreparacion: false },
  { id: "REA-020", nombre: "Azul de metileno", stockActual: 2, stockMinimo: 1, unidad: "litros", requierePreparacion: false },
  { id: "REA-030", nombre: "Reactivo de Bradford", stockActual: 3, stockMinimo: 1, unidad: "litros", requierePreparacion: true },
  { id: "REA-040", nombre: "Solución tampón", stockActual: 4, stockMinimo: 2, unidad: "litros", requierePreparacion: true },
  { id: "REA-050", nombre: "Solución patrón", stockActual: 3, stockMinimo: 1, unidad: "litros", requierePreparacion: true },
  { id: "REA-060", nombre: "Agar nutritivo", stockActual: 5, stockMinimo: 2, unidad: "kg", requierePreparacion: true },
  { id: "REA-080", nombre: "Tinción Wright", stockActual: 2, stockMinimo: 1, unidad: "litros", requierePreparacion: false },
  { id: "REA-090", nombre: "Etanol", stockActual: 10, stockMinimo: 3, unidad: "litros", requierePreparacion: false },
];

// TODO: Backend - GET /api/reservas?fecha=...&jornada=...
export function getReservasDelDia(fecha: string, jornada: Jornada): PedidoDetalle[] {
  return pedidosDetalle.filter(
    (p) => p.fecha === fecha && p.jornada === jornada && p.estado === "aceptado"
  );
}

// TODO: Backend - POST /api/pedidos/:id/verificar-disponibilidad
export function verificarDisponibilidad(
  fecha: string,
  jornada: Jornada,
  laboratorio: string,
  cantidadAlumnos: number,
  equipos: RecursoItem[],
  materiales: RecursoItem[],
  reactivos: RecursoItem[]
): VerificacionDisponibilidad {
  const erroresCriticos: string[] = [];
  const advertencias: string[] = [];

  const labInfo = getLaboratorioInfo(laboratorio);
  const labDisponible = Boolean(labInfo);
  const capacidadSuficiente = labInfo ? labInfo.capacidadMaxima >= cantidadAlumnos : false;

  if (!labDisponible) {
    erroresCriticos.push("El laboratorio seleccionado no existe.");
  } else if (!capacidadSuficiente && labInfo) {
    erroresCriticos.push(
      `El laboratorio "${laboratorio}" tiene capacidad para ${labInfo.capacidadMaxima} alumnos, pero se requieren ${cantidadAlumnos}.`
    );
  }

  const reservasConflictivas = getReservasDelDia(fecha, jornada);
  const mismoLabReservado = reservasConflictivas.some(
    (r) => r.laboratorio === laboratorio && r.estado === "aceptado"
  );
  if (mismoLabReservado) {
    erroresCriticos.push(
      `El laboratorio "${laboratorio}" ya está reservado para ${fecha} - ${jornada}.`
    );
  }

  const equiposVerificados: VerificacionEquipo[] = equipos.map((eq) => {
    const disp = equiposDisponibles.find((e) => e.id === eq.id);
    const disponible = disp ? disp.disponible : 0;
    const suficiente = disponible >= eq.cantidad;
    const estado = disp ? disp.estado : "no_encontrado";

    if (!suficiente) {
      erroresCriticos.push(
        `Equipo "${eq.nombre}": se solicitan ${eq.cantidad}, pero solo hay ${disponible} disponibles.`
      );
    } else if (disp && disp.enMantenimiento > 0) {
      advertencias.push(
        `Equipo "${eq.nombre}": tiene ${disp.enMantenimiento} unidad(es) en mantenimiento.`
      );
    }

    return {
      id: eq.id,
      nombre: eq.nombre,
      solicitado: eq.cantidad,
      disponible,
      suficiente,
      estado,
      edificio: disp ? disp.edificio : "",
      esMovible: disp ? disp.esMovible : true,
    };
  });

  const materialesVerificados: VerificacionMaterial[] = materiales.map((mat) => {
    const stock = stockMateriales.find((s) => s.id === mat.id || s.nombre === mat.nombre);
    const stockActual = stock ? stock.stockActual : 0;
    const suficiente = stockActual >= mat.cantidad;

    if (!suficiente) {
      erroresCriticos.push(
        `Material "${mat.nombre}": se solicitan ${mat.cantidad}, pero solo hay ${stockActual} en stock.`
      );
    } else if (stock && stockActual <= stock.stockMinimo) {
      advertencias.push(
        `Material "${mat.nombre}": stock bajo (${stockActual} unidades, mínimo: ${stock.stockMinimo}).`
      );
    }

    return {
      id: mat.id,
      nombre: mat.nombre,
      solicitado: mat.cantidad,
      stockActual,
      suficiente,
    };
  });

  const reactivosVerificados: VerificacionReactivo[] = reactivos.map((rea) => {
    const stock = stockReactivos.find((s) => s.id === rea.id || s.nombre === rea.nombre);
    const stockActual = stock ? stock.stockActual : 0;
    const suficiente = stockActual >= rea.cantidad;

    if (!suficiente) {
      erroresCriticos.push(
        `Reactivo "${rea.nombre}": se solicitan ${rea.cantidad}, pero solo hay ${stockActual} en stock.`
      );
    } else if (stock && stockActual <= stock.stockMinimo) {
      advertencias.push(
        `Reactivo "${rea.nombre}": stock bajo (${stockActual} ${stock.unidad}, mínimo: ${stock.stockMinimo}).`
      );
    }

    return {
      id: rea.id,
      nombre: rea.nombre,
      solicitado: rea.cantidad,
      stockActual,
      suficiente,
      requierePreparacion: stock ? stock.requierePreparacion : false,
    };
  });

  return {
    laboratorio: {
      disponible: labDisponible,
      nombre: laboratorio,
      capacidadMaxima: labInfo ? labInfo.capacidadMaxima : 0,
      capacidadSuficiente,
      motivo: erroresCriticos.length > 0 ? erroresCriticos.join(" ") : undefined,
    },
    equipos: equiposVerificados,
    materiales: materialesVerificados,
    reactivos: reactivosVerificados,
    esAprobable: erroresCriticos.length === 0,
    erroresCriticos,
    advertencias,
  };
}
