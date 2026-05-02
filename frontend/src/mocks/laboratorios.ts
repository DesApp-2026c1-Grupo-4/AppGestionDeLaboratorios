export interface LaboratorioInfo {
  nombre: string;
  edificio: string;
  capacidadMaxima: number;
  tieneExtraccion: boolean;
  tieneCampana: boolean;
}

export const laboratoriosInfo: LaboratorioInfo[] = [
  {
    nombre: "Laboratorio de Química Orgánica",
    edificio: "Edificio Central - Planta Baja",
    capacidadMaxima: 30,
    tieneExtraccion: true,
    tieneCampana: true,
  },
  {
    nombre: "Laboratorio de Química Analítica",
    edificio: "Edificio Central - Primer Piso",
    capacidadMaxima: 28,
    tieneExtraccion: true,
    tieneCampana: true,
  },
  {
    nombre: "Laboratorio de Biología Molecular",
    edificio: "Edificio Ciencias - Planta Baja",
    capacidadMaxima: 25,
    tieneExtraccion: false,
    tieneCampana: false,
  },
  {
    nombre: "Laboratorio de Biología Celular",
    edificio: "Edificio Ciencias - Primer Piso",
    capacidadMaxima: 32,
    tieneExtraccion: false,
    tieneCampana: false,
  },
  {
    nombre: "Laboratorio de Biología Celular Avanzada",
    edificio: "Edificio Ciencias - Segundo Piso",
    capacidadMaxima: 20,
    tieneExtraccion: false,
    tieneCampana: true,
  },
];

export const laboratorios = laboratoriosInfo.map((lab) => lab.nombre);

export const getLaboratorioInfo = (nombre: string): LaboratorioInfo | undefined => {
  return laboratoriosInfo.find((lab) => lab.nombre === nombre);
};

// TODO: Backend - GET /api/laboratorios/disponibles?fecha=...&jornada=...&capacidad_min=...
export const getLaboratoriosDisponibles = (
  cantidadAlumnos: number,
  fecha: string,
  jornada: string
): LaboratorioInfo[] => {
  void fecha;
  void jornada;
  return laboratoriosInfo.filter((lab) => lab.capacidadMaxima >= cantidadAlumnos);
};
// Mock file - no longer used
export const laboratorios = [];
