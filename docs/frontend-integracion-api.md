# Cambios Necesarios en Frontend para Integración con API

## Resumen

Este documento detalla los cambios requeridos en el frontend (React + TypeScript + MUI) para integrar la API REST del backend existente.

---

## 1. Actualización de Interfaces (`types.ts`)

### Interfaces nuevas a agregar

```typescript
// --- Entidades de la API ---

export interface Docente {
  id: number;
  nombre: string;
}

export interface Edificio {
  id: number;
  nombre: string;
  ubicacion: string;
}

export interface Laboratorio {
  id: number;
  nombre: string;
  capacidad: number;
  edificio: Edificio;
}

export interface TipoRecurso {
  id: number;
  nombre: string; // 'equipo' | 'material' | 'reactivo'
}

export interface Recurso {
  id: number;
  nombre: string;
  tipo: TipoRecurso;
  edificio: Edificio;
}

export interface Equipo {
  id: number;
  estado: 'disponible' | 'mantenimiento' | 'fuera_servicio';
  recurso: Recurso;
  laboratorio: Laboratorio;
}

// --- Respuestas de la API ---

export interface RecursoResponse {
  id: number;
  cantidad: number;
  recurso: Recurso;
}

export interface PedidoResponse {
  id: number;
  fecha: string;          // Formato: YYYY-MM-DD
  jornada: string;        // 'Mañana' | 'Tarde' | 'Noche'
  actividad: string;
  cantidadAlumnos: number;
  comentarios?: string;
  estado: string;         // 'Pendiente' | 'Aceptado' | 'Rechazado'
  docente: Docente;
  laboratorio: Laboratorio;
  pedidoRecursos: RecursoResponse[];
}
```

### Interfaces a modificar

```typescript
// === ANTIGUA (actual) ===
export interface Pedido {
  id: number;
  fecha: string;
  jornada: Jornada;
  laboratorio: string;      // string plano
  estado: Estado;
  nombreProfesor: string;  // string plano
}

// === NUEVA ===
export interface Pedido {
  id: number;
  fecha: string;           // YYYY-MM-DD (convertir para mostrar)
  jornada: string;
  laboratorio: Laboratorio; // objeto anidado
  estado: string;
  docente: Docente;        // objeto anidado
}
```

```typescript
// === ANTIGUA ===
export interface PedidoDetalle extends Pedido {
  actividad: string;
  cantidadAlumnos: number;
  comentarios?: string;
  equipos: RecursoItem[];
  materiales: RecursoItem[];
  reactivos?: RecursoItem[];
}

// === NUEVA ===
export interface PedidoDetalle {
  id: number;
  fecha: string;
  jornada: string;
  actividad: string;
  cantidadAlumnos: number;
  comentarios?: string;
  estado: string;
  docente: Docente;
  laboratorio: Laboratorio;
  pedidoRecursos: RecursoResponse[];
}
```

```typescript
// === ANTIGUA (actual) ===
export interface FormularioPedido {
  fecha: string;
  actividad: string;
  laboratorio: string;     // string (nombre del laboratorio)
  jornada: Jornada | "";
  cantidadAlumnos: number | "";
  nombreProfesor: string;  // string (nombre del docente)
  comentarios?: string;
}

// === NUEVA (para API) ===
export interface FormularioPedido {
  fecha: string;           // YYYY-MM-DD (enviar), formatear para mostrar
  actividad: string;
  laboratorioId: number;   // ID numérico (seleccionar de dropdown)
  jornada: string;
  cantidadAlumnos: number;
  docenteId: number;       // ID numérico (seleccionar de dropdown)
  comentarios?: string;
}
```

> **Nota importante**: `FormularioPedido` se utiliza internamente en el hook `useRecursosForm` y en `FormPedido.tsx` para el manejo de errores y validación. Al integrar con la API, los campos `laboratorio` y `nombreProfesor` cambiarán a `laboratorioId` y `docenteId` (IDs numéricos), pero la estructura del tipo se mantiene para compatibilidad con react-hook-form.

```typescript
// === ANTIGUA (actual) ===
// Used by form arrays (equipos, materiales, reactivos)
// ID generated locally with: `${Date.now()}-${Math.random().toString(16).slice(2)}`
export interface RecursoItem {
  id: string;              // ID temporal generado localmente
  nombre: string;          // Nombre del recurso
  cantidad: number;
}

// === NUEVA (para enviar a la API) ===
export interface RecursoItemPayload {
  recursoId: number;       // ID real del recurso en la base de datos
  cantidad: number;
}
```

> **Nota**: En el hook `useRecursosForm.ts` (línea 130-134) se genera un ID temporal para cada recurso agregado al form. Al enviar a la API, estos IDs temporales deben transformarse a los IDs reales de los recursos seleccionados.

```typescript
// === ANTIGUA (actual) ===
// No se usa actualmente, los datos se construyen directamente en manejarEnvio()

// === NUEVA (para enviar a la API) ===
export interface PedidoCreacionPayload {
  fecha: string;           // YYYY-MM-DD
  jornada: string;         // 'Mañana' | 'Tarde' | 'Noche'
  actividad: string;
  cantidadAlumnos: number;
  comentarios?: string;
  docenteId: number;
  laboratorioId: number;
  equipos: RecursoItemPayload[];      // { recursoId: number, cantidad: number }[]
  materiales: RecursoItemPayload[];
  reactivos: RecursoItemPayload[];
}
```

> **Nota**: Actualmente en `FormPedido.tsx` (línea 95-118) los datos se construyen manualmente al enviar. Al integrar con la API, se debe transformar los arrays de `RecursoItem` (que tienen `{ id: string, nombre: string, cantidad: number }`) a formato API (`{ recursoId: number, cantidad: number }`).

### Eliminación de tipos obsoletos

```typescript
// Eliminar: Estado = "Pendiente" | "Aceptado" | "Rechazado" | "En curso"
// Mantener: type Estado = "Pendiente" | "Aceptado" | "Rechazado"
```

---

## 2. Cambios en Formato de Datos

### Conversión: API → Frontend (lectura)

| Campo Actual | Campo API | Acción |
|--------------|-----------|--------|
| `laboratorio: string` | `laboratorio: { id, nombre }` | Usar `pedido.laboratorio.nombre` |
| `nombreProfesor: string` | `docente: { id, nombre }` | Usar `pedido.docente.nombre` |
| `fecha: "DD-MM-YYYY"` | `fecha: "YYYY-MM-DD"` | Formatear con `date-fns` |

### Conversión: Frontend → API (escritura)

| Campo Formulario | Campo API | Acción |
|------------------|-----------|--------|
| `laboratorio: string` | `laboratorioId: number` | Seleccionar por ID |
| `nombreProfesor: string` | `docenteId: number` | Seleccionar por ID |
| equipos[i].id | equipos[i].recursoId | Extraer ID del recurso |
| fecha: "DD-MM-YYYY" | fecha: "YYYY-MM-DD" | Formatear antes de enviar |

---

## 3. Estructura de Recursos

### Lectura de recursos (del response)

```typescript
// La API devuelve:
{
  "pedidoRecursos": [
    {
      "id": 1,
      "cantidad": 5,
      "recurso": {
        "id": 1,
        "nombre": "Microscopio",
        "tipo": { "id": 1, "nombre": "equipo" }
      }
    }
  ]
}

// Para mostrar equipos:
pedido.pedidoRecursos
  .filter(pr => pr.recurso.tipo.nombre === 'equipo')
  .map(pr => ({ id: pr.recurso.id, nombre: pr.recurso.nombre, cantidad: pr.cantidad }))
```

### Envío de recursos (al crear)

```typescript
// El form envía objetos con ID de recurso
const payload = {
  equipos: [
    { recursoId: 1, cantidad: 5 },
    { recursoId: 2, cantidad: 10 }
  ],
  materiales: [
    { recursoId: 3, cantidad: 20 }
  ],
  reactivos: [
    { recursoId: 4, cantidad: 15 }
  ]
}
```

---

## 4. Estados de Pedido

### фронтенд (actual): `"Pendiente" | "Aceptado" | "Rechazado" | "En curso"`
### API: `"Pendiente" | "Aceptado" | "Rechazado"`

**Cambios necesarios:**
- Eliminar `"En curso"` de las opciones de filtro en `ListaPedidos.tsx`
- Eliminar `"En curso"` de `estadoConfig` en `css.ts`

---

## 5. Archivos a Modificar

| Archivo | Cambios |
|---------|---------|
| `types.ts` | Actualizar/agregar todas las interfaces |
| `pages/ListaPedidos.tsx` | Acceder a datos anidados: `pedido.docente.nombre`, `pedido.laboratorio.nombre`, formatear fecha, ajustar filtros |
| `pages/DetallePedido.tsx` | Usar estructura anidada para docente, laboratorio y pedidoRecursos |
| `pages/FormPedido/FormPedido.tsx` | Cambiar inputs de strings a selects con IDs, formatear fecha |
| `pages/FormPedido/formPedidoConfig.ts` | Ajustar tipos de FormValues |
| `hooks/useRecursosForm.ts` | Ajustar tipos si es necesario |
| `mocks/laboratorios.ts` | Eliminar (reemplazar por llamada a API) |
| `mocks/pedidos.ts` | Eliminar (reemplazar por llamada a API) |
| `mocks/pedidoDetalle.ts` | Eliminar (reemplazar por llamada a API) |

---

## 6. Endpoints a Consumir

### Docentes
- `GET /api/docentes` - Listar todos los docentes (para dropdown)

### Laboratorios
- `GET /api/laboratorios` - Listar todos los laboratorios (para dropdown)
- `GET /api/laboratorios/:id` - Obtener detalle de laboratorio

### Recursos
- `GET /api/recursos` - Listar recursos para seleccionar
- `GET /api/recursos/:id` - Obtener detalle de recurso

### Equipos
- `GET /api/equipos` - Listar equipos

### Pedidos
- `GET /api/pedidos?page=1&limit=10&estado=...&fecha=...` - Listar con paginación y filtros
- `GET /api/pedidos/:id` - Obtener detalle de pedido
- `POST /api/pedidos` - Crear nuevo pedido
- `PUT /api/pedidos/:id` - Actualizar pedido
- `DELETE /api/pedidos/:id` - Eliminar pedido
- `PATCH /api/pedidos/:id/estado` - Cambiar estado

---

## 7. Ejemplo de Integración

### Obtener lista de pedidos

```typescript
interface PedidosResponse {
  data: PedidoResponse[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

const fetchPedidos = async (page = 1, limit = 10, estado?: string, fecha?: string) => {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (estado) params.append('estado', estado);
  if (fecha) params.append('fecha', fecha);
  
  const response = await fetch(`http://localhost:3000/api/pedidos?${params}`);
  return response.json() as Promise<PedidosResponse>;
};
```

### Crear pedido

```typescript
const crearPedido = async (payload: PedidoCreacionPayload) => {
  const response = await fetch('http://localhost:3000/api/pedidos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return response.json() as Promise<PedidoResponse>;
};
```

---

---

## 8. Cambios en el Formulario de Pedido

### Cambio en la selección de recursos

**Actualmente (frontend)**: El usuario escribe el nombre del recurso en un campo de texto libre.

**Con API**: El usuario debe seleccionar el recurso de una lista (dropdown, autocomplete o similar), ya que se necesita el `recursoId` numérico para enviar a la API.

### Estructura del campo de recurso en el form

```typescript
// === ACTUAL (input de texto libre) ===
interface RecursoItem {
  id: string;        // ID temporal generado localmente
  nombre: string;    // Texto escrito por el usuario
  cantidad: number;
}

// === NUEVO (selección de lista) ===
interface RecursoItemForm {
  recursoId: number;     // ID del recurso seleccionado (del dropdown)
  cantidad: number;
}
```

### Componente de selección de recurso

El componente `SeccionRecursos` (o similar) debe cambiar de:

```tsx
// --- ACTUAL (input de texto) ---
<Input
  {...register(`${nombreCampo}.nombre`)}
  placeholder="Nombre del recurso"
/>
```

A un selector:

```tsx
// --- NUEVO (dropdown/autocomplete) ---
<Autocomplete
  options={recursosFiltrados}  // Lista de recursos obtenidos de la API
  getOptionLabel={(option) => option.nombre}
  onChange={(_, value) => setValue(`${nombreCampo}.recursoId`, value?.id)}
  renderInput={(params) => <TextField {...params} label="Seleccionar recurso" />}
/>
```

### Datos a cargar en el formulario

Al cargar el formulario de creación de pedido, se deben obtener:

1. **Docentes** (`GET /api/docentes`) - Para el dropdown de selección de docente
2. **Laboratorios** (`GET /api/laboratorios`) - Para el dropdown de selección de laboratorio
3. **Recursos** (`GET /api/recursos`) - Para el dropdown de selección de recursos por sección (equipos/materiales/reactivos)

### Transformación de datos al enviar

```typescript
// En manejarEnvio() de FormPedido.tsx

// Los arrays del form tienen: { recursoId: number, cantidad: number }
// Solo transformamos la fecha y verificamos los campos obligatorios

const payload: PedidoCreacionPayload = {
  fecha: formatearFechaParaAPI(data.fecha),  // DD-MM-YYYY → YYYY-MM-DD
  jornada: data.jornada,
  actividad: data.actividad,
  cantidadAlumnos: Number(data.cantidadAlumnos),
  docenteId: Number(data.docenteId),         // Cambió de nombreProfesor
  laboratorioId: Number(data.laboratorioId), // Cambió de laboratorio
  comentarios: data.comentarios,
  
  // Los arrays ya vienen con recursoId desde el componente de selección
  equipos: data.equipos.map(r => ({ recursoId: r.recursoId, cantidad: r.cantidad })),
  materiales: data.materiales.map(r => ({ recursoId: r.recursoId, cantidad: r.cantidad })),
  reactivos: data.reactivos?.map(r => ({ recursoId: r.recursoId, cantidad: r.cantidad })) ?? [],
};

await apiPedidos.create(payload);
```

### Ejemplo de Autocomplete para recursos

```tsx
import { Autocomplete, TextField, Box, Button } from '@mui/material';
import { useState, useEffect } from 'react';
import { apiRecursos } from '../../services/api';

// Dentro del componente SeccionRecursos
const [recursos, setRecursos] = useState<Recurso[]>([]);

useEffect(() => {
  apiRecursos.getAll().then(setRecursos);
}, []);

// Filtrar por tipo según la sección (equipo/material/reactivo)
const recursosPorTipo = recursos.filter(r => r.tipo.nombre === seccionId);

<Autocomplete
  options={recursosPorTipo}
  getOptionLabel={(option) => option.nombre}
  onChange={(_, value) => {
    if (value) {
      setValue(`${campoBorrador}.recursoId`, value.id);
      setValue(`${campoBorrador}.nombre`, value.nombre); // Para mostrar
    }
  }}
  renderOption={(props, option) => (
    <Box component="li" {...props}>
      <Box>
        <Typography>{option.nombre}</Typography>
        <Typography variant="caption" color="text.secondary">
          {option.tipo.nombre} - {option.edificio.nombre}
        </Typography>
      </Box>
    </Box>
  )}
  renderInput={(params) => (
    <TextField
      {...params}
      label={`Buscar ${seccion}`}
      error={!!errorNombre}
      helperText={errorNombre}
    />
  )}
/>
```

---

## 9. Archivo de Servicios/API

Se recomienda crear un archivo centralizado para todas las llamadas a la API, por ejemplo `src/services/api.ts` o `src/api/client.ts`.

```typescript
// src/services/api.ts

const BASE_URL = 'http://localhost:3000/api';

// --- Tipos de respuesta ---

interface PedidosResponse {
  data: PedidoResponse[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

// --- Helpers ---

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE_URL}${url}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || `Error ${response.status}`);
  }
  
  if (response.status === 204) return null as T;
  return response.json();
}

// --- Docentes ---

export const apiDocentes = {
  getAll: () => fetchJson<Docente[]>('/docentes'),
  getById: (id: number) => fetchJson<Docente>(`/docentes/${id}`),
};

// --- Laboratorios ---

export const apiLaboratorios = {
  getAll: () => fetchJson<Laboratorio[]>('/laboratorios'),
  getById: (id: number) => fetchJson<Laboratorio>(`/laboratorios/${id}`),
};

// --- Recursos ---

export const apiRecursos = {
  getAll: () => fetchJson<Recurso[]>('/recursos'),
  getById: (id: number) => fetchJson<Recurso>(`/recursos/${id}`),
};

// --- Equipos ---

export const apiEquipos = {
  getAll: () => fetchJson<Equipo[]>('/equipos'),
  getById: (id: number) => fetchJson<Equipo>(`/equipos/${id}`),
};

// --- Pedidos ---

export const apiPedidos = {
  getAll: (params?: { page?: number; limit?: number; estado?: string; fecha?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set('page', String(params.page));
    if (params?.limit) searchParams.set('limit', String(params.limit));
    if (params?.estado) searchParams.set('estado', params.estado);
    if (params?.fecha) searchParams.set('fecha', params.fecha);
    const query = searchParams.toString();
    return fetchJson<PedidosResponse>(`/pedidos${query ? `?${query}` : ''}`);
  },
  
  getById: (id: number) => fetchJson<PedidoResponse>(`/pedidos/${id}`),
  
  create: (payload: PedidoCreacionPayload) => 
    fetchJson<PedidoResponse>('/pedidos', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  
  update: (id: number, payload: Partial<PedidoCreacionPayload>) =>
    fetchJson<PedidoResponse>(`/pedidos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  
  delete: (id: number) =>
    fetchJson<void>(`/pedidos/${id}`, { method: 'DELETE' }),
  
  updateEstado: (id: number, estado: string) =>
    fetchJson<PedidoResponse>(`/pedidos/${id}/estado`, {
      method: 'PATCH',
      body: JSON.stringify({ estado }),
    }),
};
```

### Uso en componentes

```typescript
// Ejemplo en ListaPedidos.tsx
import { apiPedidos } from '../services/api';

const [pedidos, setPedidos] = useState<PedidoResponse[]>([]);
const [loading, setLoading] = useState(true);

useEffect(() => {
  apiPedidos.getAll({ page: 1, limit: 10 })
    .then(response => {
      setPedidos(response.data);
      setTotal(response.meta.total);
    })
    .catch(error => console.error(error))
    .finally(() => setLoading(false));
}, []);
```

```typescript
// Ejemplo en FormPedido.tsx
import { apiPedidos, apiDocentes, apiLaboratorios, apiRecursos } from '../services/api';

const onSubmit = async (data: FormPedidoFormValues) => {
  // Transformar datos del form al formato API
  const payload: PedidoCreacionPayload = {
    fecha: data.fecha,  // Converter a YYYY-MM-DD
    jornada: data.jornada,
    actividad: data.actividad,
    cantidadAlumnos: Number(data.cantidadAlumnos),
    docenteId: Number(data.docenteId),     // Cambiar de nombreProfesor
    laboratorioId: Number(data.laboratorioId), // Cambiar de laboratorio
    comentarios: data.comentarios,
    equipos: data.equipos.map(r => ({ recursoId: Number(r.id), cantidad: r.cantidad })),
    materiales: data.materiales.map(r => ({ recursoId: Number(r.id), cantidad: r.cantidad })),
    reactivos: data.reactivos?.map(r => ({ recursoId: Number(r.id), cantidad: r.cantidad })) ?? [],
  };
  
  await apiPedidos.create(payload);
  navigate('/pedidos');
};
```

---

## 10. Notas Importantes

1. **Formato de fecha**: La API usa `YYYY-MM-DD`, el frontend usa `DD-MM-YYYY`. Necesitas formatear en ambas direcciones.

2. **Paginación**: El endpoint de pedidos devuelve paginación. Implementar controls de página en `ListaPedidos.tsx`.

3. **Recursos del pedido**: Los recursos vienen en un solo array `pedidoRecursos`. Filtrar por `recurso.tipo.nombre` para obtener equipos, materiales o reactivos.

4. **Errores de validación**: La API devuelve errores con formato class-validator. Mostrar mensajes de error en el form.

5. **Estados**: No existe "En curso" en la API. Ajustar UI accordingly.

6. **Selección de recursos**: En el formulario, el usuario debe seleccionar recursos de una lista (dropdown/autocomplete) en lugar de escribir el nombre. Los IDs de esos recursos se usan para construir el payload.

7. **Carga de datos inicial**: Al cargar el formulario de creación de pedido, se deben obtener las listas de docentes, laboratorios y recursos desde la API para poblar los dropdowns.

8. **IDs numéricos**: Todos los campos que eran strings (nombreProfesor, laboratorio) ahora son IDs numéricos (docenteId, laboratorioId). El formulario debe usar selects en lugar de inputs de texto.

9. **Componente de recursos**: El componente `SeccionRecursos` debe cambiar de un input de texto a un Autocomplete que permita buscar y seleccionar recursos de la lista obtenida de la API.