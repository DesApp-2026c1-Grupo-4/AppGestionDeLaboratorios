import type { Pedido } from '../types';

let nextId = 11;

export const pedidos: Pedido[] = [
  { id: 1, fecha: "21-04-2025", jornada: "Mañana", laboratorio: "Laboratorio de Química Orgánica", estado: "En curso", nombreProfesor: "Juan Pérez" },
  { id: 2, fecha: "21-04-2025", jornada: "Tarde", laboratorio: "Laboratorio de Química Analítica", estado: "Aceptado", nombreProfesor: "María González" },
  { id: 3, fecha: "22-04-2025", jornada: "Noche", laboratorio: "Laboratorio de Biología Molecular", estado: "Rechazado", nombreProfesor: "Carlos López" },
  { id: 4, fecha: "22-04-2025", jornada: "Mañana", laboratorio: "Laboratorio de Biología Celular", estado: "Aceptado", nombreProfesor: "Ana Martínez" },
  { id: 5, fecha: "23-04-2025", jornada: "Tarde", laboratorio: "Laboratorio de Química Orgánica", estado: "En curso", nombreProfesor: "Luis Rodríguez" },
  { id: 6, fecha: "23-04-2025", jornada: "Mañana", laboratorio: "Laboratorio de Química Analítica", estado: "Pendiente", nombreProfesor: "Elena Fernández" },
  { id: 7, fecha: "24-04-2025", jornada: "Noche", laboratorio: "Laboratorio de Biología Molecular", estado: "Aceptado", nombreProfesor: "Miguel Sánchez" },
  { id: 8, fecha: "24-04-2025", jornada: "Tarde", laboratorio: "Laboratorio de Química Analítica", estado: "Rechazado", nombreProfesor: "Laura Gómez" },
  { id: 9, fecha: "25-04-2025", jornada: "Mañana", laboratorio: "Laboratorio de Biología Celular", estado: "En curso", nombreProfesor: "Jorge Díaz" },
  { id: 10, fecha: "25-04-2025", jornada: "Tarde", laboratorio: "Laboratorio de Química Orgánica", estado: "Aceptado", nombreProfesor: "Sofía Torres" },
];

export const addPedido = (pedido: Omit<Pedido, "id">): number => {
  const newId = nextId++;
  pedidos.push({ ...pedido, id: newId });
  return newId;
};

export const getPedidos = (): Pedido[] => pedidos;