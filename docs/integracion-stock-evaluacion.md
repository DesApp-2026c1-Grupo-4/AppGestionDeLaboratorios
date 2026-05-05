# Integración de Stock y Evaluación de Pedidos

Este documento describe los cambios necesarios para integrar el módulo de stock del backend con el frontend existente, y actualizar la evaluación de pedidos para utilizar los nuevos endpoints.

---

## Tabla de Contenidos

1. [Resumen de Endpoints del Backend](#resumen-de-endpoints-del-backend)
2. [Cambios en Tipos (types.ts)](#cambios-en-tipoststs)
3. [Cambios en el Servicio API (api.ts)](#cambios-en-el-servicio-api-apits)
4. [Integración del Hook useDisponibilidad](#integración-del-hook-usedisponibilidad)
5. [Actualización de la Página de Evaluación](#actualización-de-la-página-de-evaluación)
6. [Gestión de Stock en EvaluacionPedido.tsx](#gestión-de-stock-en-evaluacionpedidotsx)
7. [Paso a Paso de Implementación](#paso-a-paso-de-implementación)

---

## Resumen de Endpoints del Backend

### Módulo Stock

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/stock` | Obtener todo el stock disponible |
| GET | `/stock/:recursoId` | **Obtener stock de un recurso específico** (usado para equipos, materiales y reactivos en evaluación) |
| GET | `/stock/tipo/:tipo` | Obtener stock por tipo (material o reactivo) |
| POST | `/stock/movimiento` | Registrar movimiento: ingreso (aumenta), descarte (descuenta), uso (solo registra) |
| GET | `/stock/:recursoId/historial` | Obtener historial de movimientos |

> **Nota**: Para obtener el stock de equipos, materiales y reactivos en la página de evaluación, se utiliza `GET /stock/:recursoId` por cada recurso.

### Módulo Pedido (Evaluación)

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| PUT | `/pedidos/:id/evaluacion/laboratorio` | Actualizar laboratorio asignado |
| PUT | `/pedidos/:id/evaluacion/equipos/:recursoId` | Actualizar cantidad de equipo |
| PUT | `/pedidos/:id/evaluacion/materiales/:recursoId` | Actualizar cantidad de material |
| PUT | `/pedidos/:id/evaluacion/reactivos/:recursoId` | Actualizar cantidad de reactivo |
| DELETE | `/pedidos/:id/evaluacion/equipos/:recursoId` | Eliminar equipo del pedido |
| DELETE | `/pedidos/:id/evaluacion/materiales/:recursoId` | Eliminar material del pedido |
| DELETE | `/pedidos/:id/evaluacion/reactivos/:recursoId` | Eliminar reactivo del pedido |
| PUT | `/pedidos/:id/evaluacion/justificacion` | Guardar justificación de evaluación |

---

## Cambios en types.ts

### Agregar nuevos tipos para Stock

```typescript
// Tipos para respuesta de stock
export interface StockItem {
  recursoId: number;
  cantidadActual: number;
  recurso?: {
    id: number;
    nombre: string;
    tipo?: { id: number; nombre: string };
    edificio?: { id: number; nombre: string };
  };
}

export interface MovimientoStock {
  id: number;
  recursoId: number;
  cantidad: number;
  tipo: 'ingreso' | 'uso' | 'descarte';
  fecha: Date;
}
```

---

## Cambios en el Servicio API (api.ts)

### Agregar funciones para Stock

```typescript
// Obtener todo el stock
export const getStock = async (): Promise<StockItem[]> => {
  const response = await axios.get(`${API_URL}/stock`);
  return response.data;
};

// Obtener stock por tipo (material o reactivo)
export const getStockByTipo = async (tipo: 'material' | 'reactivo'): Promise<StockItem[]> => {
  const response = await axios.get(`${API_URL}/stock/tipo/${tipo}`);
  return response.data;
};

// Obtener stock de un recurso específico
export const getStockByRecurso = async (recursoId: number): Promise<StockItem | null> => {
  const response = await axios.get(`${API_URL}/stock/${recursoId}`);
  return response.data;
};

// Registrar movimiento de stock
// Al registrar uso/descarte: descuenta la cantidad del recurso
// Al registrar ingreso: aumenta la cantidad del recurso
export const createMovimientoStock = async (data: {
  recursoId: number;
  cantidad: number;
  tipo: 'ingreso' | 'uso' | 'descarte';
}): Promise<MovimientoStock> => {
  const response = await axios.post(`${API_URL}/stock/movimiento`, data);
  return response.data;
};

// Obtener historial de stock
export const getHistorialStock = async (recursoId: number): Promise<MovimientoStock[]> => {
  const response = await axios.get(`${API_URL}/stock/${recursoId}/historial`);
  return response.data;
};
```

### Agregar funciones para Evaluación de Pedidos

```typescript
// Actualizar laboratorio en evaluación
export const updateLaboratorioEvaluacion = async (pedidoId: number, laboratorioId: number) => {
  const response = await axios.put(`${API_URL}/pedidos/${pedidoId}/evaluacion/laboratorio`, {
    laboratorioId,
  });
  return response.data;
};

// Actualizar cantidad de recurso en evaluación
export const updateCantidadRecurso = async (
  pedidoId: number,
  recursoId: number,
  cantidad: number,
  tipo: 'equipos' | 'materiales' | 'reactivos'
) => {
  const response = await axios.put(
    `${API_URL}/pedidos/${pedidoId}/evaluacion/${tipo}/${recursoId}`,
    { cantidad }
  );
  return response.data;
};

// Eliminar recurso del pedido en evaluación
export const eliminarRecursoEvaluacion = async (
  pedidoId: number,
  recursoId: number,
  tipo: 'equipos' | 'materiales' | 'reactivos'
) => {
  const response = await axios.delete(
    `${API_URL}/pedidos/${pedidoId}/evaluacion/${tipo}/${recursoId}`
  );
  return response.data;
};

// Guardar justificación de evaluación
export const updateJustificacionEvaluacion = async (pedidoId: number, justificacion: string) => {
  const response = await axios.put(
    `${API_URL}/pedidos/${pedidoId}/evaluacion/justificacion`,
    { justificacion }
  );
  return response.data;
};
```

---

## Integración del Hook useDisponibilidad

### Actualizar para usar el backend

El hook actual (`useDisponibilidad.ts`) usa la función `verificarDisponibilidad` de `mocks/disponibilidad.ts`. Esta debe ser modificada para:

1. Obtener stock real del backend
2. Obtener disponibilidad de equipos del backend (si existe endpoint)
3. Combinar datos reales con lógica de verificación

### Nueva estructura del hook

```typescript
import { useMemo, useState, useEffect } from "react";
import type { RecursoItem } from "../types";
import { getStock, getStockByTipo } from "../services/api";

interface UseDisponibilidadParams {
  fecha: string;
  jornada: string;
  laboratorio: string;
  cantidadAlumnos: number;
  equipos: RecursoItem[];
  materiales: RecursoItem[];
  reactivos: RecursoItem[];
  laboratorios?: { id: number; nombre: string; capacidad: number }[];
}

export function useDisponibilidad(params: UseDisponibilidadParams) {
  const [stockMateriales, setStockMateriales] = useState<any[]>([]);
  const [stockReactivos, setStockReactivos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStock = async () => {
      try {
        const [materiales, reactivos] = await Promise.all([
          getStockByTipo('material'),
          getStockByTipo('reactivo'),
        ]);
        setStockMateriales(materiales);
        setStockReactivos(reactivos);
      } catch (error) {
        console.error('Error fetching stock:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStock();
  }, []);

  const verificacion = useMemo(() => {
    if (loading) {
      return { /* estado de carga */ };
    }

    // Lógica de verificación usando stock real
    return verificarConStockReal(params, stockMateriales, stockReactivos);
  }, [params, stockMateriales, stockReactivos, loading]);

  return { ...verificacion, loading };
}

function verificarConStockReal(params: UseDisponibilidadParams, materiales: any[], reactivos: any[]) {
  // Implementar lógica de verificación usando datos reales del backend
}
```

---

## Actualización de la Página de Evaluación

### Cambios en EvaluacionPedido.tsx

1. **Cargar stock por recurso**: Para cada equipo, material y reactivo del pedido, obtener su stock individual usando `getStockByRecurso(recursoId)`

2. **Pasar stock a componentes hijos**:
```tsx
// En EvaluacionPedido.tsx
// Para cada recurso del pedido, obtenemos su stock
const [stockPorRecurso, setStockPorRecurso] = useState<Record<number, number>>({});

useEffect(() => {
  const fetchStockParaRecursos = async () => {
    const recursos = [...equipos, ...materiales, ...reactivos];
    const stockMap: Record<number, number> = {};

    for (const recurso of recursos) {
      try {
        const stock = await getStockByRecurso(Number(recurso.id));
        stockMap[Number(recurso.id)] = stock?.cantidadActual ?? 0;
      } catch {
        stockMap[Number(recurso.id)] = 0;
      }
    }
    setStockPorRecurso(stockMap);
  };

  if (equipos.length || materiales.length || reactivos.length) {
    fetchStockParaRecursos();
  }
}, [equipos, materiales, reactivos]);
```

3. **Pasar stock a RecursosEditables**:
```tsx
<RecursosEditables
  // ... props existentes
  stockPorRecurso={stockPorRecurso}
/>
```

3. **Integrar con RecursosEditables**: Pasar stock disponible para mostrar en la UI

### Cambios en RecursosEditables.tsx

El componente debe:
- Recibir stock por recurso del backend
- Mostrar la cantidad real disponible al lado de cada recurso
- Validar contra stock real al cambiar cantidades
- Mostrar advertencias cuando el stock es bajo

```tsx
// Agregar nueva prop
interface RecursosEditablesProps {
  // ... props existentes
  stockPorRecurso?: Record<number, number>; // recursoId -> cantidadActual
}

// En el render, usar stockPorRecurso[item.id]
{verifItem && (
  <Typography variant="caption">
    {recurso.label === "Equipos" ? "Disp." : "Stock"}:{" "}
    <strong style={{ color: suficiente ? 'green' : 'red' }}>
      {stockPorRecurso?.[Number(item.id)] ?? 'N/A'}
    </strong>
  </Typography>
)}
```

---

## Gestión de Stock en EvaluacionPedido.tsx

### Flujo de aprobar pedido

Cuando se aprueba un pedido, el backend debería:

1. Validar disponibilidad de recursos
2. (Opcional) Reservar los recursos o decrease stock

El frontend debe:
1. Verificar que no haya errores críticos
2. Llamar al endpoint de cambio de estado
3. Mostrar feedback al usuario

### Manejo de errores

```typescript
const handleAprobar = async () => {
  try {
    // 1. Verificar stock disponible primero
    const materialesInsuficientes = await verificarStockSuficiente(pedidoId);
    if (materialesInsuficientes.length > 0) {
      showError('No hay suficiente stock para algunos materiales');
      return;
    }

    // 2. Aprobar el pedido
    await updateEstadoPedido(pedidoId, 'Aceptado'); // Estado correcto: "Aceptado"
    navigate('/pedidos');
  } catch (error) {
    showError('Error al aprobar el pedido');
  }
};
```

---

## Paso a Paso de Implementación

### Paso 1: Actualizar types.ts

1. Abrir `frontend/src/types.ts`
2. Agregar las interfaces `StockItem` y `MovimientoStock`
3. Actualizar `VerificacionMaterial` y `VerificacionReactivo` con campos opcionales del backend

### Paso 2: Actualizar api.ts

1. Abrir `frontend/src/services/api.ts`
2. Agregar funciones para stock:
   - `getStock` - obtener todo el stock
   - `getStockByRecurso` - **obtener stock de un recurso específico** (usado en evaluación)
   - `getStockByTipo` - obtener stock por tipo
   - `createMovimientoStock` - registrar movimiento
   - `getHistorialStock` - historial de movimientos
3. Agregar funciones para evaluación:
   - `updateLaboratorioEvaluacion`
   - `updateCantidadRecurso`
   - `eliminarRecursoEvaluacion`
   - `updateJustificacionEvaluacion`

### Paso 3: Modificar useDisponibilidad

1. Abrir `frontend/src/hooks/useDisponibilidad.ts`
2. Cambiar la lógica para obtener datos reales del backend en lugar de mocks
3. Mantener la estructura de retorno existente para compatibilidad

### Paso 4: Actualizar EvaluacionPedido.tsx

1. Agregar `useEffect` para cargar stock al inicio
2. Pasar stock a los componentes hijos
3. Usar las nuevas funciones API para guardar cambios

### Paso 5: Actualizar RecursosEditables.tsx

1. Agregar props para recibir stock
2. Mostrar stock disponible en la UI
3. Validar contra stock real al cambiar cantidades

### Paso 6: Probar la integración

1. Iniciar el backend: `cd backend && npm run dev`
2. Iniciar el frontend: `cd frontend && npm run dev`
3. Navegar a evaluación de un pedido
4. Verificar que el stock se cargue correctamente
5. Probar cambiar cantidades y guardar
6. Probar aprobar/rechazar pedidos

---

## Notas Adicionales

### Endpoint de disponibilidad de equipos

El backend no tiene actualmente un endpoint específico para disponibilidad de equipos por fecha/jornada. Hasta que se implemente, se puede:

1. Usar la tabla de equipos existente
2. Crear un endpoint nuevo `/disponibilidad/equipos` (pendiente según AGENTS.md)

### Middleware de stock

El backend incluye un middleware de validación de stock que:
- Valida que haya stock suficiente antes de aprobar
- **Pendiente**: Registrar movimientos de tipo "uso" al aprobar

### Transiciones de estado

El backend valida las transiciones de estado de pedidos. Los estados definidos son:

- **Pendiente**
- **En Curso** (al entrar a evaluación)
- **Aceptado** (al aprobar en evaluación)
- **Rechazado** (al rechazar en evaluación)

Transiciones válidas:

- **Pendiente** → **En Curso**
- **En Curso** → **Aceptado**
- **En Curso** → **Rechazado**
- **Pendiente** → **Rechazado** (no permitido - debe pasar por En Curso)

> **Nota**: No existe el estado "Completado" en el backend.

---

## Actualización de Stock al Aprobar Pedido (Frontend)

Cuando se aprueba un pedido en el frontend, se deben realizar llamadas a la API de stock para registrar los movimientos correspondientes. El frontend debe llamar a los endpoints de stock para cada recurso del pedido.

### Tipos de Movimiento por Tipo de Recurso

| Tipo de Recurso | Tipo de Movimiento | Descripción |
|-----------------|-------------------|-------------|
| Equipos | `uso` | Los equipos siempre se registran como uso (no se descartan) |
| Materiales reutilizables | `uso` | Materiales que se pueden reutilizar después del uso |
| Materiales no reutilizables | `descarte` | Materiales de un solo uso que se descartan |
| Reactivos | `descarte` | Los reactivos siempre se descartan después de usar |

> **Nota**: Para determinar si un material es reutilizable o no, se debe agregar un campo `esReutilizable` o similar a la entidad Recurso.

### Paso a Paso de Implementación (Frontend)

#### Paso 1: Agregar función API para registrar movimiento de stock

En `frontend/src/services/api.ts`, verificar que exista la función:

```typescript
// Registrar movimiento de stock
export const createMovimientoStock = async (data: {
  recursoId: number;
  cantidad: number;
  tipo: 'ingreso' | 'uso' | 'descarte';
}): Promise<MovimientoStock> => {
  const response = await axios.post(`${API_URL}/stock/movimiento`, data);
  return response.data;
};
```

#### Paso 2: Modificar EvaluacionPedido.tsx para actualizar stock al aprobar

En el componente de evaluación, cuando se aprueba el pedido:

```typescript
const handleAprobar = async () => {
  try {
    // 1. Obtener todos los recursos del pedido
    const equipos = pedido.pedidoRecursos?.filter(
      pr => pr.recurso.tipo?.nombre?.toLowerCase() === 'equipo'
    ) || [];
    
    const materiales = pedido.pedidoRecursos?.filter(
      pr => pr.recurso.tipo?.nombre?.toLowerCase() === 'material'
    ) || [];
    
    const reactivos = pedido.pedidoRecursos?.filter(
      pr => pr.recurso.tipo?.nombre?.toLowerCase() === 'reactivo'
    ) || [];

    // 2. Registrar movimientos de stock para cada tipo de recurso
    const movimientos = [];

    // Equipos siempre van como uso
    for (const eq of equipos) {
      movimientos.push(
        createMovimientoStock({
          recursoId: eq.recurso.id,
          cantidad: eq.cantidad,
          tipo: 'uso',
        })
      );
    }

    // Materiales - actualmente todos como descarte (ver nota sobre esReutilizable)
    for (const mat of materiales) {
      // TODO: Cuando se agregue el campo esReutilizable en backend:
      // const esReutilizable = mat.recurso.esReutilizable ?? false;
      // tipo: esReutilizable ? 'uso' : 'descarte'
      movimientos.push(
        createMovimientoStock({
          recursoId: mat.recurso.id,
          cantidad: mat.cantidad,
          tipo: 'descarte', // Por ahora todos como descarte
        })
      );
    }

    // Reactivos siempre van como descarte
    for (const react of reactivos) {
      movimientos.push(
        createMovimientoStock({
          recursoId: react.recurso.id,
          cantidad: react.cantidad,
          tipo: 'descarte',
        })
      );
    }

    // 3. Ejecutar todos los movimientos en paralelo
    await Promise.all(movimientos);

    // 4. Luego actualizar el estado del pedido
    await updateEstadoPedido(pedido.id, 'Aceptado'); // Estado correcto: "Aceptado", no "Aprobado"
    
    navigate('/pedidos');
  } catch (error) {
    console.error('Error al aprobar pedido:', error);
    showError('Error al actualizar stock o aprobar el pedido');
  }
};
```

#### Paso 3: Consideraciones sobre materiales reutilizables

Actualmente el backend **no tiene** el campo `esReutilizable` en la entidad `Recurso`. Esto significa que:

- **Opción 1**: Todos los materiales se tratan como `descarte` (conservador)
- **Opción 2**: Agregar el campo `esReutilizable` al backend y usar la lógica condicional

Hasta que se agregue el campo en el backend, se recomienda tratar todos los materiales como descarte:

```typescript
// Materiales - todos como descarte (hasta que exista esReutilizable)
for (const mat of materiales) {
  movimientos.push(
    createMovimientoStock({
      recursoId: mat.recurso.id,
      cantidad: mat.cantidad,
      tipo: 'descarte', // Por ahora todos son descarte
    })
  );
}
```

---
