# Integración de Tareas - Frontend

## Overview

Este documento describe los pasos para integrar el módulo de tareas (tareas de preparación) del backend en el frontend.

## Endpoints del Backend

| Método | Endpoint | Descripción |
|--------|----------|------------|
| GET | `/tareas/pedido/:pedidoId` | Obtener todas las tareas de un pedido |
| GET | `/tareas/pedido/:pedidoId/progreso` | Obtener progreso de tareas |
| GET | `/tareas/:id` | Obtener una tarea por ID |
| POST | `/tareas` | Crear una nueva tarea |
| POST | `/tareas/batch` | Crear múltiples tareas |
| PATCH | `/tareas/:id` | Actualizar tarea (descripción o estado) |
| PATCH | `/tareas/:id/estado` | Cambiar solo el estado |
| PATCH | `/tareas/pedido/:pedidoId/batch-estado` | Cambiar estado de todas las tareas |
| DELETE | `/tareas/:id` | Eliminar una tarea |

## 1. Definir Tipos en `frontend/src/types.ts`

Agregar las siguientes interfaces:

```typescript
// --- Interfaces para Tareas de Preparación ---

export interface Tarea {
  id: number;
  descripcion: string;
  estado: 'pendiente' | 'completada';
  creadoEn?: string;
  actualizadoEn?: string;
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
}

export interface CreateTareaBatchPayload {
  pedidoId: number;
  tareas: Array<{ descripcion: string }>;
}

export interface UpdateTareaPayload {
  descripcion?: string;
  estado?: 'pendiente' | 'completada';
}

export interface UpdateTareasBatchEstadoPayload {
  estado: 'pendiente' | 'completada';
}
```

## 2. Agregar Funciones API en `frontend/src/services/api.ts`

Agregar el siguiente módulo:

```typescript
// --- Tareas ---

export const apiTareas = {
  getByPedido: (pedidoId: number) =>
    fetchJson<Tarea[]>(`/tareas/pedido/${pedidoId}`),

  getProgreso: (pedidoId: number) =>
    fetchJson<ProgresoTareas>(`/tareas/pedido/${pedidoId}/progreso`),

  getById: (id: number) =>
    fetchJson<Tarea>(`/tareas/${id}`),

  create: (payload: CreateTareaPayload) =>
    fetchJson<Tarea>('/tareas', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  createBatch: (payload: CreateTareaBatchPayload) =>
    fetchJson<Tarea[]>('/tareas/batch', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  update: (id: number, payload: UpdateTareaPayload) =>
    fetchJson<Tarea>(`/tareas/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  updateEstado: (id: number, estado: 'pendiente' | 'completada') =>
    fetchJson<Tarea>(`/tareas/${id}/estado`, {
      method: 'PATCH',
      body: JSON.stringify({ estado }),
    }),

  updateBatchEstado: (pedidoId: number, estado: 'pendiente' | 'completada') =>
    fetchJson<{ actualizadas: number }>(`/tareas/pedido/${pedidoId}/batch-estado`, {
      method: 'PATCH',
      body: JSON.stringify({ estado }),
    }),

  delete: (id: number) =>
    fetchJson<void>(`/tareas/${id}`, { method: 'DELETE' }),
};
```

## 3. Imports Necesarios

En `api.ts`, agregar:

```typescript
import {
  type Tarea,
  type ProgresoTareas,
  type CreateTareaPayload,
  type CreateTareaBatchPayload,
  type UpdateTareaPayload,
  type UpdateTareasBatchEstadoPayload,
} from '../types';
```

## 4. Componente de Tareas

Crear el componente `TareasPreparacion.tsx` en `frontend/src/components/`:

```tsx
import { useState, useEffect } from 'react';
import { apiTareas } from '../services/api';
import { type Tarea, type ProgresoTareas } from '../types';
import {
  Box,
  Typography,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Checkbox,
  IconButton,
  Paper,
  LinearProgress,
  TextField,
  Button,
  Chip,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';

interface Props {
  pedidoId: number;
  editable?: boolean;
}

export function TareasPreparacion({ pedidoId, editable = true }: Props) {
  const [tareas, setTareas] = useState<Tarea[]>([]);
  const [progreso, setProgreso] = useState<ProgresoTareas | null>(null);
  const [loading, setLoading] = useState(true);
  const [nuevaTarea, setNuevaTarea] = useState('');

  const fetchTareas = async () => {
    setLoading(true);
    try {
      const [tareasData, progresoData] = await Promise.all([
        apiTareas.getByPedido(pedidoId),
        apiTareas.getProgreso(pedidoId),
      ]);
      setTareas(tareasData);
      setProgreso(progresoData);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTareas();
  }, [pedidoId]);

  const handleToggleEstado = async (tarea: Tarea) => {
    const nuevoEstado = tarea.estado === 'completada' ? 'pendiente' : 'completada';
    await apiTareas.updateEstado(tarea.id, nuevoEstado);
    fetchTareas();
  };

  const handleAgregarTarea = async () => {
    if (!nuevaTarea.trim()) return;
    await apiTareas.create({ pedidoId, descripcion: nuevaTarea });
    setNuevaTarea('');
    fetchTareas();
  };

  const handleEliminarTarea = async (id: number) => {
    await apiTareas.delete(id);
    fetchTareas();
  };

  const handleCompletarTodas = async () => {
    await apiTareas.updateBatchEstado(pedidoId, 'completada');
    fetchTareas();
  };

  if (loading) return <Typography>Cargando tareas...</Typography>;

  return (
    <Paper sx={{ p: 2 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h6">Tareas de Preparación</Typography>
        {progreso && (
          <Chip 
            label={`${progreso.completadas}/${progreso.total}`} 
            color={progreso.porcentaje === 100 ? 'success' : 'default'}
          />
        )}
      </Box>

      {progreso && (
        <Box mb={2}>
          <LinearProgress 
            variant="determinate" 
            value={progreso.porcentaje} 
            sx={{ height: 8, borderRadius: 1 }}
          />
          <Typography variant="caption" color="text.secondary">
            {progreso.porcentaje}% completado
          </Typography>
        </Box>
      )}

      <List>
        {tareas.map((tarea) => (
          <ListItem
            key={tarea.id}
            secondaryAction={
              editable && (
                <IconButton edge="end" onClick={() => handleEliminarTarea(tarea.id)}>
                  <DeleteIcon />
                </IconButton>
              )
            }
          >
            <ListItemIcon>
              <Checkbox
                edge="start"
                checked={tarea.estado === 'completada'}
                onClick={() => handleToggleEstado(tarea)}
                disabled={!editable}
              />
            </ListItemIcon>
            <ListItemText
              primary={tarea.descripcion}
              style={{
                textDecoration: tarea.estado === 'completada' ? 'line-through' : 'none',
                opacity: tarea.estado === 'completada' ? 0.6 : 1,
              }}
            />
          </ListItem>
        ))}
      </List>

      {tareas.length === 0 && (
        <Typography variant="body2" color="text.secondary" align="center">
          No hay tareas de preparación
        </Typography>
      )}

      {editable && (
        <Box display="flex" gap={1} mt={2}>
          <TextField
            size="small"
            placeholder="Nueva tarea..."
            value={nuevaTarea}
            onChange={(e) => setNuevaTarea(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleAgregarTarea()}
            fullWidth
          />
          <IconButton color="primary" onClick={handleAgregarTarea}>
            <AddIcon />
          </IconButton>
        </Box>
      )}

      {editable && tareas.length > 0 && (
        <Box mt={2}>
          <Button 
            size="small" 
            onClick={handleCompletarTodas}
            disabled={progreso?.completadas === progreso?.total}
          >
            Completar todas
          </Button>
        </Box>
      )}
    </Paper>
  );
}
```

## 5. Uso en DetallePedido

Integrar el componente en la página de detalle del pedido:

```tsx
import { TareasPreparacion } from '../components/TareasPreparacion';

export function DetallePedido() {
  // ... existentes
  
  // Solo mostrar tareas si el pedido está aceptado
  const mostrarTareas = pedido.estado === 'Aceptado';

  return (
    <Box>
      {/* ... otros componentes */}

      {mostrarTareas && (
        <Box mt={3}>
          <TareasPreparacion pedidoId={pedido.id} editable={true} />
        </Box>
      )}
    </Box>
  );
}
```

## 6. Crear Tareas Automáticamente

Para crear tareas automáticamente cuando se acepta un pedido, se puede hacer desde el componente de evaluación:

```tsx
const handleAceptarPedido = async () => {
  await apiPedidos.updateEstado(pedidoId, 'Aceptado');
  
  // Opcional: crear tareas de preparación basadas en los recursos
  const recursos = pedido.pedidoRecursos;
  const tareasA Crear = recursos
    .filter(r => r.recurso.tipo.nombre === 'reactivo')
    .map(r => ({
      descripcion: `Preparar ${r.recurso.nombre} (${r.cantidad} ${r.recurso.unidad})`,
    }));
  
  if (tareasACrear.length > 0) {
    await apiTareas.createBatch({ pedidoId, tareas: tareasACrear });
  }
};
```

## Notas

- Las tareas tienen estados: `'pendiente'` o `'completada'`
- El progreso se calcula automáticamente: `completadas / total * 100`
- Cada cambio de estado se registra en el historial
- El componente soporta modo solo lectura (`editable={false}`)