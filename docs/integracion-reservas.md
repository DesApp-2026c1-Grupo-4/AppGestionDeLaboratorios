# Integración de Reservas - Frontend

## Overview

Este documento describe los pasos para integrar el módulo de reservas del backend en el frontend.

**Nota importante**: Las reservas se crean automáticamente al aprobar el pedido (no manualmente).

## Endpoints del Backend

| Método | Endpoint | Descripción |
|--------|----------|------------|
| GET | `/reservas/fecha/:fecha` | Obtener reservas por fecha para el calendario (YYYY-MM-DD) |
| GET | `/reservas/rango?fechaInicio=...&fechaFin=...` | Obtener reservas por rango de fechas |
| GET | `/reservas/pedido/:pedidoId` | Obtener reservas de un pedido |
| GET | `/reservas/agenda` | Obtener agenda agrupada por fecha |
| POST | `/reservas/crear` | ~~Crear reservas manualmente~~ **(NO USAR - se crean automáticamente al aprobar)** |
| DELETE | `/reservas/pedido/:pedidoId` | ~~Eliminar reservas de un pedido~~ |

## 1. Definir Tipos en `frontend/src/types.ts`

Agregar las siguientes interfaces:

```typescript
// --- Interfaces para Reservas ---

export interface ReservaResponse {
  id: number;
  pedidoId: number;
  fecha: string;
  jornada: string;
  horaInicio: string;
  horaFin: string;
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
    horaInicio: string;
    horaFin: string;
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

export interface AgendaResponse {
  [fecha: string]: Array<{
    id: number;
    actividad: string;
    jornada: string;
    laboratorio: string;
  }>;
}

export interface CreateReservaPayload {
  pedidoId: number;
  jornada: string;
}
```

## 2. Agregar Funciones API en `frontend/src/services/api.ts`

Agregar el siguiente módulo:

```typescript
// --- Reservas ---

export const apiReservas = {
  getByFecha: (fecha: string) =>
    fetchJson<ReservaResponse[]>(`/reservas/fecha/${fecha}`),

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
```

## 3. Imports Necesarios

En `api.ts`, agregar:

```typescript
import { 
  type ReservaResponse, 
  type ReservaPorPedido, 
  type AgendaResponse,
  type CreateReservaPayload 
} from '../types';
```

## 4. Uso en Componentes

### Ejemplo: Obtener reservas por fecha

```typescript
import { apiReservas } from '../services/api';

const reservas = await apiReservas.getByFecha('2026-05-15');
// ReservaResponse[]
```

### Ejemplo: Obtener agenda

```typescript
const agenda = await apiReservas.getAgenda();
// AgendaResponse: { '2026-05-15': [{ id, actividad, jornada, laboratorio }] }
```

## 5. Página de Calendario

Para la página de calendario existente (`CalendarioReservas.tsx`), modificar para usar los endpoints de reserva:

```typescript
// GET /reservas/fecha/:fecha para obtener reservas en una fecha específica
// Este endpoint se usa para mostrar el listado en la agenda de uso
```

## Notas

- Las jornadas válidas son: `'Mañana'`, `'Tarde'`, `'Noche'`
- Las reservas se crean **automáticamente** al aprobar el pedido desde `EvaluacionPedido.tsx` (no manualmente)
- El GET `/reservas/fecha/:fecha` se utiliza en la página de calendario para mostrar el listado en la agenda de uso