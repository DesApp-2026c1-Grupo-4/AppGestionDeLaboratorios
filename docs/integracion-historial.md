# Integración de Historial - Frontend

## Overview

Este documento describe los pasos para integrar el módulo de historial del backend en el frontend.

## Endpoints del Backend

| Método | Endpoint | Descripción |
|--------|----------|------------|
| GET | `/historial/pedido/:pedidoId` | Obtener historial completo de un pedido |

## 1. Definir Tipos en `frontend/src/types.ts`

Las interfaces ya están definidas en `types.ts` (líneas 202-218):

```typescript
export type TipoCambio =
  | "creacion"
  | "inicio_evaluacion"
  | "cambio_estado"
  | "cambio_laboratorio"
  | "cambio_recursos"
  | "evaluacion"
  | "rechazo"
  | "comentario"
  | "creacion_tarea"
  | "cambio_estado_tarea"
  | "eliminacion_tarea";

export interface HistorialPedido {
  id: number;
  pedidoId: number;
  fecha: string;
  tipoCambio: TipoCambio;
  descripcion: string;
}
```

## 2. Agregar Funciones API en `frontend/src/services/api.ts`

Agregar el siguiente módulo:

```typescript
// --- Historial ---

export const apiHistorial = {
  getByPedido: (pedidoId: number) =>
    fetchJson<HistorialPedido[]>(`/historial/pedido/${pedidoId}`),
};
```

## 3. Uso en Componentes

### Ejemplo: Obtener historial de un pedido

```typescript
import { apiHistorial } from '../services/api';

const historial = await apiHistorial.getByPedido(42);
// HistorialPedido[]
// Ejemplo de respuesta:
// [
//   {
//     id: 1,
//     pedidoId: 42,
//     fecha: '2026-05-01T09:00:00.000Z',
//     tipoCambio: 'creacion',
//     descripcion: 'Pedido creado por Dr. Carlos Ramírez.'
//   },
//   {
//     id: 2,
//     pedidoId: 42,
//     fecha: '2026-05-02T11:15:00.000Z',
//     tipoCambio: 'cambio_estado',
//     descripcion: 'Estado cambiado de Pendiente a En curso.'
//   }
// ]
```

## 4. Mostrar Historial en UI

Para mostrar el historial en la interfaz, se puede crear un componente `HistorialPedido.tsx` en `components/`:

```tsx
import { useState, useEffect } from 'react';
import { apiHistorial } from '../services/api';
import { type HistorialPedido, type TipoCambio } from '../types';
import {
  Box,
  Typography,
  List,
  ListItem,
  ListItemText,
  Paper,
} from '@mui/material';

interface Props {
  pedidoId: number;
}

export function HistorialPedido({ pedidoId }: Props) {
  const [historial, setHistorial] = useState<HistorialPedido[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiHistorial.getByPedido(pedidoId)
      .then(setHistorial)
      .finally(() => setLoading(false));
  }, [pedidoId]);

  if (loading) return <Typography>Cargando historial...</Typography>;

  const getTipoLabel = (tipo: TipoCambio): string => {
    const labels: Record<TipoCambio, string> = {
      creacion: 'Creación',
      inicio_evaluacion: 'Inicio de Evaluación',
      cambio_estado: 'Cambio de Estado',
      cambio_laboratorio: 'Cambio de Laboratorio',
      cambio_recursos: 'Cambio de Recursos',
      evaluacion: 'Evaluación',
      rechazo: 'Rechazo',
      comentario: 'Comentario',
      creacion_tarea: 'Tarea Creada',
      cambio_estado_tarea: 'Estado de Tarea',
      eliminacion_tarea: 'Tarea Eliminada',
    };
    return labels[tipo] || tipo;
  };

  return (
    <Paper sx={{ p: 2 }}>
      <Typography variant="h6" gutterBottom>
        Historial del Pedido
      </Typography>
      <List>
        {historial.map((item) => (
          <ListItem key={item.id} divider>
            <ListItemText
              primary={getTipoLabel(item.tipoCambio as TipoCambio)}
              secondary={
                <>
                  <Typography component="span" variant="body2" color="text.primary">
                    {item.descripcion}
                  </Typography>
                  <br />
                  <Typography component="span" variant="caption" color="text.secondary">
                    {new Date(item.fecha).toLocaleString()}
                  </Typography>
                </>
              }
            />
          </ListItem>
        ))}
      </List>
    </Paper>
  );
}
```

## 5. Integración con DetallePedido

Agregar el componente de historial en la página de detalle del pedido:

```tsx
import { HistorialPedido } from '../components/HistorialPedido';

export function DetallePedido() {
  // ... existentes
  
  return (
    <Box>
      {/* ... otros componentes */}
      
      <HistorialPedido pedidoId={pedido.id} />
    </Box>
  );
}
```

## Notas

- El historial se genera automáticamente cuando:
  - Se crea un pedido
  - Se inicia la evaluación
  - Se cambia el estado del pedido
  - Se asigna un laboratorio
  - Se actualizan recursos
  - Se crea/actualiza/elimina una tarea
- La fecha se devuelve en formato ISO string
- Los tipos de cambio incluyen eventos de tareas