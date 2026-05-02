import type { Pedido } from '../types';

let nextId = 11;

export const pedidos: Pedido[] = [
  { id: 1, fecha: "21-04-2025", jornada: "Mañana", laboratorio: "Laboratorio de Química Orgánica", estado: "pendiente", nombreProfesor: "Juan Pérez" },
  { id: 2, fecha: "21-04-2025", jornada: "Tarde", laboratorio: "Laboratorio de Química Analítica", estado: "aceptado", nombreProfesor: "María González" },
  { id: 3, fecha: "22-04-2025", jornada: "Noche", laboratorio: "Laboratorio de Biología Molecular", estado: "rechazado", nombreProfesor: "Carlos López" },
  { id: 4, fecha: "22-04-2025", jornada: "Mañana", laboratorio: "Laboratorio de Biología Celular", estado: "aceptado", nombreProfesor: "Ana Martínez" },
  { id: 5, fecha: "23-04-2025", jornada: "Tarde", laboratorio: "Laboratorio de Química Orgánica", estado: "pendiente", nombreProfesor: "Luis Rodríguez" },
  { id: 6, fecha: "23-04-2025", jornada: "Mañana", laboratorio: "Laboratorio de Química Analítica", estado: "pendiente", nombreProfesor: "Elena Fernández" },
  { id: 7, fecha: "24-04-2025", jornada: "Noche", laboratorio: "Laboratorio de Biología Molecular", estado: "aceptado", nombreProfesor: "Miguel Sánchez" },
  { id: 8, fecha: "24-04-2025", jornada: "Tarde", laboratorio: "Laboratorio de Química Analítica", estado: "rechazado", nombreProfesor: "Laura Gómez" },
  { id: 9, fecha: "25-04-2025", jornada: "Mañana", laboratorio: "Laboratorio de Biología Celular", estado: "pendiente", nombreProfesor: "Jorge Díaz" },
  { id: 10, fecha: "25-04-2025", jornada: "Tarde", laboratorio: "Laboratorio de Química Orgánica", estado: "aceptado", nombreProfesor: "Sofía Torres" },
];

export const addPedido = (pedido: Omit<Pedido, "id">): number => {
  const newId = nextId++;
  pedidos.push({ ...pedido, id: newId });
  return newId;
};

export const updatePedido = (id: number, updated: Partial<Omit<Pedido, "id">>): boolean => {
  const index = pedidos.findIndex((pedido) => pedido.id === id);
  if (index < 0) return false;
  pedidos[index] = { ...pedidos[index], ...updated };
  return true;
};

export const getPedidos = (): Pedido[] => pedidos;
// Mock file - no longer used
export const pedidos = [];
export const addPedido = () => 0;
export const getPedidos = () => [];
