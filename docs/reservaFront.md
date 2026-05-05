# Plan de Implementación de Reservas - Frontend

## 1. Descripción General

El sistema de reservas se usa en el **Calendario de Reservas** y la **Agenda de Uso**. Cuando un pedido cambia su estado a «Aceptado», el backend crea registros en las tablas de reserva. El frontend consume estos endpoints para mostrar las reservas.

---

## 2. Interfaces del Frontend

### 2.1 ReservaLaboratorio

```typescript
interface ReservaLaboratorio {
  id: number;
  pedidoId: number;
  laboratorioId: number;
  laboratorio?: {
    id: number;
    nombre: string;
    capacidad: number;
    edificio: { id: number; nombre: string };
  };
  fecha: string;
  horaInicio: string;
  horaFin: string;
}
```

### 2.2 ReservaRecurso

```typescript
interface ReservaRecurso {
  id: number;
  pedidoId: number;
  recursoId: number;
  recurso?: {
    id: number;
    nombre: string;
    tipo: { id: number; nombre: string };
    unidad: string;
  };
  cantidad: number;
}
```

### 2.3 ReservaEquipo

```typescript
interface ReservaEquipo {
  id: number;
  pedidoId: number;
  equipoId: number;
  equipo?: {
    id: number;
    nombre: string;
    recurso: { id: number; nombre: string };
    estado: string;
    laboratorio?: { id: number; nombre: string };
    esMovible: boolean;
  };
}
```

### 2.4 Reserva (formato unificado para calendario)

```typescript
interface Reserva {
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
```

---

## 3. Código a Implementar

### 3.1 Agregar a types.ts

```typescript
export interface ReservaLaboratorio {
  id: number;
  pedidoId: number;
  laboratorioId: number;
  laboratorio?: Laboratorio;
  fecha: string;
  horaInicio: string;
  horaFin: string;
}

export interface ReservaRecurso {
  id: number;
  pedidoId: number;
  recursoId: number;
  recurso?: Recurso;
  cantidad: number;
}

export interface ReservaEquipo {
  id: number;
  pedidoId: number;
  equipoId: number;
  equipo?: Equipo;
}

export interface Reserva {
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
```

### 3.2 Agregar métodos a api.ts

```typescript
// Obtener reservas por fecha
async getReservasPorFecha(fecha: string): Promise<Reserva[]> {
  const response = await fetch(`${API_URL}/reservas/fecha/${fecha}`);
  if (!response.ok) throw new Error('Error al obtener reservas');
  return response.json();
}

// Obtener reservas por rango
async getReservasPorRango(fechaInicio: string, fechaFin: string): Promise<Reserva[]> {
  const response = await fetch(
    `${API_URL}/reservas/rango?fechaInicio=${fechaInicio}&fechaFin=${fechaFin}`
  );
  if (!response.ok) throw new Error('Error al obtener reservas');
  return response.json();
}

// Obtener reservas por pedido
async getReservasPorPedido(pedidoId: number): Promise<{
  laboratorio?: ReservaLaboratorio;
  recursos: ReservaRecurso[];
  equipos: ReservaEquipo[];
}> {
  const response = await fetch(`${API_URL}/reservas/pedido/${pedidoId}`);
  if (!response.ok) throw new Error('Error al obtener reservas');
  return response.json();
}
```

### 3.3 Modificar EvaluacionPedido.tsx (Crear reservas al aprobar)

Al aprobar el pedido, el backend crea automáticamente las reservas:

```typescript
const handleAprobar = async () => {
  // Cambiar estado a "Aceptado" - el backend crea las reservas automáticamente
  await apiPedidos.cambiarEstado(pedidoId, 'Aceptado');
  
  // Redireccionar al detalle del pedido
  navigate(`/pedidos/${pedidoId}`);
};
```

### 3.4 Modificar CalendarioReservas.tsx

Cambiar la lógica de carga de datos:

```typescript
// Antes (usa pedidos)
const response = await apiPedidos.getAll({ 
  limit: 100,
  fecha: fechaStr
});
const aceptados = response.data.filter(p => p.estado === "Aceptado");

// Después (usa reservas)
const response = await api.getReservasPorFecha(fechaStr);
const reservas = response;
```

### 3.5 Modificar DetallePedido.tsx

Mostrar reservas cuando el pedido está aprobado:

```tsx
{pedido.estado === 'Aceptado' && (
  <Box sx={{ mt: 3 }}>
    <Typography variant="h6" gutterBottom>
      Reservas del Pedido
    </Typography>
    
    {reservas?.laboratorio && (
      <Paper sx={{ p: 2, mb: 2 }}>
        <Typography variant="subtitle1" fontWeight="bold">
          Laboratorio Reservado
        </Typography>
        <Typography>
          {reservas.laboratorio.laboratorio?.nombre}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {reservas.laboratorio.fecha} | {reservas.laboratorio.horaInicio} - {reservas.laboratorio.horaFin}
        </Typography>
      </Paper>
    )}
    
    {reservas?.recursos.length > 0 && (
      // Renderizar tabla de recursos
    )}
    
    {reservas?.equipos.length > 0 && (
      // Renderizar tabla de equipos
    )}
  </Box>
)}
```

---

## 4. Plan de Implementación

| Paso | Tarea |
|------|-------|
| 1 | Agregar tipos de reservas a `src/types.ts` |
| 2 | Agregar métodos de API para reservas |
| 3 | Modificar EvaluacionPedido.tsx para aprobar pedido |
| 4 | Modificar CalendarioReservas.tsx para usar endpoints de reservas |
| 5 | Actualizar DetallePedido.tsx para mostrar reservas |
| 6 | Probar flujo completo |

---

## 5. Notas

- El Calendario actual filtra pedidos por estado "Aceptado" como solución temporal
- Una vez implementadas las tablas de reserva, el calendario mostrará directamente las reservas
- Las reservas se crean automáticamente en el backend al aprobar el pedido (no desde el frontend)