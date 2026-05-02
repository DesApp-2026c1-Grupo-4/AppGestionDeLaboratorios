import type { PedidoDetalle } from "../types";

const pedidosDetalleBase: PedidoDetalle[] = [
  {
    id: 1,
    fecha: "21-04-2025",
    actividad: "Práctica de Química Orgánica II",
    laboratorio: "Laboratorio de Química Orgánica",
    jornada: "Mañana",
    cantidadAlumnos: 28,
    nombreProfesor: "Juan Pérez",
    estado: "pendiente",
    equipos: [
      { id: "EQ-001", nombre: "Agitador magnético con calefacción", cantidad: 6 },
      { id: "EQ-002", nombre: "Balanza analítica", cantidad: 2 },
    ],
    materiales: [
      { id: "MAT-001", nombre: "Matraz Erlenmeyer 250 ml", cantidad: 30 },
      { id: "MAT-002", nombre: "Vaso de precipitado 500 ml", cantidad: 20 },
    ],
    reactivos: [
      { id: "REA-001", nombre: "Ácido clorhídrico 37%", cantidad: 3 },
    ],
    comentarios: "Se requiere que los reactivos estén disponibles 30 minutos antes.",
  },
  {
    id: 2,
    fecha: "21-04-2025",
    actividad: "Química Inorgánica",
    laboratorio: "Laboratorio de Química Analítica",
    jornada: "Tarde",
    cantidadAlumnos: 25,
    nombreProfesor: "María González",
    estado: "aceptado",
    equipos: [
      { id: "EQ-010", nombre: "Plancha de calentamiento", cantidad: 4 },
      { id: "EQ-011", nombre: "Balanza de precisión", cantidad: 2 },
    ],
    materiales: [
      { id: "MAT-010",nombre: "Matraz kheldahl", cantidad: 10 },
      { id: "MAT-011",nombre: "Pipeta volumétrica", cantidad: 20 },
    ],
    reactivos: [
      { id: "REA-010",nombre: "Ácido sulfúrico", cantidad: 2 },
    ],
    comentarios: "",
  },
  {
    id: 3,
    fecha: "22-04-2025",
    actividad: "Práctica de Biología Molecular",
    laboratorio: "Laboratorio de Biología Molecular",
    jornada: "Noche",
    cantidadAlumnos: 20,
    nombreProfesor: "Carlos López",
    estado: "rechazado",
    equipos: [
      { id: "EQ-020", nombre: "Centrífuga", cantidad: 2 },
      { id: "EQ-021", nombre: "Baño María", cantidad: 1 },
    ],
    materiales: [
      { id: "MAT-020", nombre: "Tubos de ensayo", cantidad: 100 },
      { id: "MAT-021", nombre: "Pipetas Pasteur", cantidad: 50 },
    ],
    reactivos: [
      { id: "REA-020", nombre: "Azul de metileno", cantidad: 1 },
    ],
    comentarios: "Laboratorio no disponible.",
  },
  {
    id: 4,
    fecha: "22-04-2025",
    actividad: "Bioquímica",
    laboratorio: "Laboratorio de Biología Celular",
    jornada: "Mañana",
    cantidadAlumnos: 30,
    nombreProfesor: "Ana Martínez",
    estado: "aceptado",
    equipos: [
      { id: "EQ-030", nombre: "Espectrofotómetro", cantidad: 2 },
    ],
    materiales: [
      { id: "MAT-030", nombre: "Cuvetas", cantidad: 50 },
      { id: "MAT-031", nombre: "Tubos de ensayo", cantidad: 60 },
    ],
    reactivos: [
      { id: "REA-030", nombre: "Reactivo de Bradford", cantidad: 1 },
    ],
    comentarios: "",
  },
  {
    id: 5,
    fecha: "23-04-2025",
    actividad: "Química Ambiental",
    laboratorio: "Laboratorio de Química Orgánica",
    jornada: "Tarde",
    cantidadAlumnos: 22,
    nombreProfesor: "Luis Rodríguez",
    estado: "pendiente",
    equipos: [
      { id: "EQ-040", nombre: "pH-metro", cantidad: 5 },
      { id: "EQ-041", nombre: "Conductímetro", cantidad: 3 },
    ],
    materiales: [
      { id: "MAT-040", nombre: "Vaso de precipitado 250 ml", cantidad: 30 },
      { id: "MAT-041", nombre: "Probeta 100 ml", cantidad: 15 },
    ],
    reactivos: [
      { id: "REA-040", nombre: "Solución tampon", cantidad: 2 },
    ],
    comentarios: "",
  },
  {
    id: 6,
    fecha: "23-04-2025",
    actividad: "Química Analítica",
    laboratorio: "Laboratorio de Química Analítica",
    jornada: "Mañana",
    cantidadAlumnos: 18,
    nombreProfesor: "Elena Fernández",
    estado: "pendiente",
    equipos: [
      { id: "EQ-050", nombre: "Cromatógrafo", cantidad: 1 },
    ],
    materiales: [
      { id: "MAT-050", nombre: "Celdas espectrofotómetro", cantidad: 20 },
      { id: "MAT-051", nombre: "Matraz volumétrico", cantidad: 10 },
    ],
    reactivos: [
      { id: "REA-050", nombre: "Solución patrón", cantidad: 2 },
    ],
    comentarios: "",
  },
  {
    id: 7,
    fecha: "24-04-2025",
    actividad: "Microbiología",
    laboratorio: "Laboratorio de Biología Molecular",
    jornada: "Noche",
    cantidadAlumnos: 25,
    nombreProfesor: "Miguel Sánchez",
    estado: "aceptado",
    equipos: [
      { id: "EQ-060", nombre: "Autoclave", cantidad: 1 },
      { id: "EQ-061", nombre: "Incubadora", cantidad: 2 },
    ],
    materiales: [
      { id: "MAT-060", nombre: "Placas de Petri", cantidad: 50 },
      { id: "MAT-061", nombre: "Tubos de cultivo", cantidad: 40 },
    ],
    reactivos: [
      { id: "REA-060",nombre: "Agar nutritivo", cantidad: 3 },
    ],
    comentarios: "",
  },
  {
    id: 8,
    fecha: "24-04-2025",
    actividad: "Química Física",
    laboratorio: "Laboratorio de Química Analítica",
    jornada: "Tarde",
    cantidadAlumnos: 24,
    nombreProfesor: "Laura Gómez",
    estado: "rechazado",
    equipos: [
      { id: "EQ-070", nombre: "Calorímetro", cantidad: 2 },
    ],
    materiales: [
      { id: "MAT-070", nombre: "Termómetro de precisión", cantidad: 5 },
      { id: "MAT-071", nombre: "Vaso Dewar", cantidad: 4 },
    ],
    comentarios: "Capacidad maxima superada.",
  },
  {
    id: 9,
    fecha: "25-04-2025",
    actividad: "Biología Celular",
    laboratorio: "Laboratorio de Biología Celular",
    jornada: "Mañana",
    cantidadAlumnos: 20,
    nombreProfesor: "Jorge Díaz",
    estado: "pendiente",
    equipos: [
      { id: "EQ-080", nombre: "Microscopio óptico", cantidad: 15 },
    ],
    materiales: [
      { id: "MAT-080", nombre: "Láminas Portaobjetos", cantidad: 50 },
      { id: "MAT-081", nombre: "Cubreobjetos", cantidad: 100 },
    ],
    reactivos: [
      { id: "REA-080", nombre: "Tinción Wright", cantidad: 1 },
    ],
    comentarios: "",
  },
  {
    id: 10,
    fecha: "25-04-2025",
    actividad: "Síntesis Orgánica",
    laboratorio: "Laboratorio de Química Orgánica",
    jornada: "Tarde",
    cantidadAlumnos: 15,
    nombreProfesor: "Sofía Torres",
    estado: "aceptado",
    equipos: [
      { id: "EQ-090", nombre: "Destilador", cantidad: 1 },
      { id: "EQ-091", nombre: "Refrigerante de serpentín", cantidad: 2 },
    ],
    materiales: [
      { id: "MAT-090", nombre: "Matraz de destilación", cantidad: 5 },
      { id: "MAT-091", nombre: "Termómetro", cantidad: 3 },
    ],
    reactivos: [
      { id: "REA-090", nombre: "Etanol", cantidad: 5 },
    ],
    comentarios: "",
  },
];

export const pedidosDetalle = pedidosDetalleBase;

export const getPedidoDetalle = (id: number): PedidoDetalle | undefined => {
  return pedidosDetalle.find((pedido) => pedido.id === id);
};

export const updatePedidoDetalle = (id: number, updated: Partial<PedidoDetalle>): boolean => {
  const index = pedidosDetalle.findIndex((pedido) => pedido.id === id);
  if (index < 0) return false;
  pedidosDetalle[index] = { ...pedidosDetalle[index], ...updated };
  return true;
};

export const addPedidoDetalle = (pedido: PedidoDetalle): number => {
  const newId = pedidosDetalle.length > 0 
    ? Math.max(...pedidosDetalle.map((p) => p.id)) + 1 
    : 1;
  pedidosDetalle.push({ ...pedido, id: newId });
  return newId;
};

export const pedidoDetalleMock = pedidosDetalleBase[0];
// Mock file - no longer used
export const pedidosDetalle = [];
export const getPedidoDetalle = () => undefined;
export const addPedidoDetalle = () => 0;
export const pedidoDetalleMock = undefined;
