# Estado de Integración Frontend con API

## Resumen

Este documento detalla el estado actual de la integración del frontend (React + TypeScript + MUI) con la API REST del backend.

---

## 1. Interfaces (`types.ts`)

```typescript
export type Estado = "Pendiente" | "En curso" | "Aceptado" | "Rechazado";
export type Jornada = "Mañana" | "Tarde" | "Noche";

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

export interface TipoRecurso {
  id: number;
  nombre: string;
}

export interface Recurso {
  id: number;
  nombre: string;
  tipo: TipoRecurso;
  edificio: Edificio;
}

export interface Laboratorio {
  id: number;
  nombre: string;
  capacidad: number;
  edificio: Edificio;
}

// --- Interfaces para el frontend ---

export interface Pedido {
  id: number;
  fecha: string;
  jornada: string;
  laboratorio: Laboratorio;
  estado: string;
  docente: Docente;
}

export interface RecursoResponse {
  id: number;
  cantidad: number;
  recurso: Recurso;
}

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

export interface FormularioPedido {
  fecha: string;
  actividad: string;
  laboratorioId: number | null;
  jornada: string;
  cantidadAlumnos: number | "";
  docenteId: number | null;
  comentarios?: string;
}

// Para el formulario - recursos seleccionados con ID
export interface RecursoItemForm {
  recursoId: number;
  nombre: string;
  cantidad: number;
}

// Para mostrar en las listas (mantener compatibilidad)
export interface RecursoItem {
  id: string;
  nombre: string;
  cantidad: number;
}

export interface RecursoItemPayload {
  recursoId: number;
  cantidad: number;
}

export interface PedidoCreacionPayload {
  fecha: string;
  jornada: string;
  actividad: string;
  cantidadAlumnos: number;
  comentarios?: string;
  docenteId: number;
  laboratorioId: number;
  equipos: RecursoItemPayload[];
  materiales: RecursoItemPayload[];
  reactivos: RecursoItemPayload[];
}

export const jornadas: Jornada[] = ["Mañana", "Tarde", "Noche"];

export const estados: Estado[] = ["Pendiente", "En curso", "Aceptado", "Rechazado"];
```

---

## 2. Servicios API (`services/api.ts`)

```typescript
const BASE_URL = 'http://localhost:3000';

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE_URL}${url}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    let message = `Error ${response.status}`;
    try {
      const json = JSON.parse(text);
      message = json.message || message;
    } catch { /* ignore parse errors */ }
    throw new Error(message);
  }

  if (response.status === 204) return null as T;
  return response.json();
}

import { type Docente, type Laboratorio, type Recurso } from '../types';
export type { Docente, Laboratorio, Recurso };

export interface Edificio {
  id: number;
  nombre: string;
  ubicacion: string;
}

export interface TipoRecurso {
  id: number;
  nombre: string;
}

export interface RecursoResponse {
  id: number;
  cantidad: number;
  recurso: Recurso;
}

export interface Equipo {
  id: number;
  estado: 'disponible' | 'mantenimiento' | 'fuera_servicio';
  recurso: Recurso;
  laboratorio: Laboratorio;
}

export interface PedidoResponse {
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

export interface PedidosResponse {
  data: PedidoResponse[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface RecursoItemPayload {
  recursoId: number;
  cantidad: number;
}

export interface PedidoCreacionPayload {
  fecha: string;
  jornada: string;
  actividad: string;
  cantidadAlumnos: number;
  comentarios?: string;
  docenteId: number;
  laboratorioId: number;
  equipos: RecursoItemPayload[];
  materiales: RecursoItemPayload[];
  reactivos: RecursoItemPayload[];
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

---

## 3. Configuración del Formulario (`pages/FormPedido/formPedidoConfig.ts`)

```typescript
import { type FormularioPedido, type RecursoItemForm } from "../../types";

type NuevoRecurso = {
  recursoId: number | null;
  nombre: string;
  cantidad: string;
};

type SeccionRecurso = "equipo" | "material" | "reactivo";

type NombreArrayRecurso = "equipos" | "materiales" | "reactivos";

type NombreBorradorRecurso = "equipoDraft" | "materialDraft" | "reactivoDraft";

type FormPedidoFormValues = FormularioPedido & {
  equipos: RecursoItemForm[];
  materiales: RecursoItemForm[];
  reactivos: RecursoItemForm[];
  equipoDraft: NuevoRecurso;
  materialDraft: NuevoRecurso;
  reactivoDraft: NuevoRecurso;
};

const FORM_DEFAULT_VALUES: FormPedidoFormValues = {
  fecha: "",
  actividad: "",
  laboratoryId: 0,
  jornada: "",
  cantidadAlumnos: "",
  docenteId: 0,
  comentarios: "",
  equipos: [],
  materiales: [],
  reactivos: [],
  equipoDraft: { recursoId: 0, nombre: "", cantidad: "" },
  materialDraft: { recursoId: 0, nombre: "", cantidad: "" },
  reactivoDraft: { recursoId: 0, nombre: "", cantidad: "" },
};

const SECCIONES_RECURSOS: { id: SeccionRecurso; titulo: string; obligatorio: boolean }[] = [
  { id: "equipo", titulo: "Equipos Necesarios", obligatorio: true },
  { id: "material", titulo: "Materiales", obligatorio: true },
  { id: "reactivo", titulo: "Reactivos", obligatorio: false },
];

const CAMPO_ARRAY_POR_SECCION: Record<SeccionRecurso, NombreArrayRecurso> = {
  equipo: "equipos",
  material: "materiales",
  reactivo: "reactivos",
};

const CAMPO_BORRADOR_POR_SECCION: Record<SeccionRecurso, NombreBorradorRecurso> = {
  equipo: "equipoDraft",
  material: "materialDraft",
  reactivo: "reactivoDraft",
};

export {
  CAMPO_ARRAY_POR_SECCION,
  CAMPO_BORRADOR_POR_SECCION,
  FORM_DEFAULT_VALUES,
  SECCIONES_RECURSOS,
};
export type {
  FormPedidoFormValues,
  NombreArrayRecurso,
  NombreBorradorRecurso,
  NuevoRecurso,
  SeccionRecurso,
};
```

---

## 4. Hook de Recursos (`hooks/useRecursosForm.ts`)

El hook `useRecursosForm` maneja la lógica de campo array para equipos, materiales y reactivos:

- Valida que se seleccione un recurso antes de agregarlo
- Valida que la cantidad sea >= 1
- **Valida que no haya recursos duplicados** (mismo recursoId)
- Mantiene arrays de recursos por sección
- Valida recursos obligatorios antes del envío

---

## 5. Endpoints Consumidos

### Docentes
- `GET /api/docentes` - Listar todos los docentes (para dropdown)

### Laboratorios
- `GET /api/laboratorios` - Listar todos los laboratorios (para dropdown)
- `GET /api/laboratorios/:id` - Obtener detalle de laboratorio

### Recursos
- `GET /api/recursos` - Listar recursos para seleccionar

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

## 6. Formato de Datos

### Conversión: API → Frontend (lectura)

| Campo API | Campo Frontend | Acción |
|----------|--------------|--------|
| `laboratorio: { id, nombre }` | `laboratorio.nombre` | Acceder a propiedad anidada |
| `docente: { id, nombre }` | `docente.nombre` | Acceder a propiedad anidada |
| `fecha: "YYYY-MM-DD"` | `fecha: "DD-MM-YYYY"` | Formatear con date-fns |

### Conversión: Frontend → API (escritura)

| Campo Formulario | Campo API | Acción |
|---------------|----------|--------|
| `laboratoryId: number` | `laboratorioId: number` | Seleccionar por ID |
| `docenteId: number` | `docenteId: number` | Seleccionar por ID |
| equipos[i].recursoId | equipos[i].recursoId | Ya viene del Autocomplete |
| fecha: "YYYY-MM-DD" | fecha: "YYYY-MM-DD" | Se envía tal cual |

### Estructura de Recursos (lectura)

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
  .map(pr => ({ id: String(pr.recurso.id), nombre: pr.recurso.nombre, cantidad: pr.cantidad }))
```

---

## 7. Componentes que Usan la API

### ListaPedidos.tsx

- Consume `apiPedidos.getAll()` con paginación y filtros
- Muestra `pedido.docente.nombre`, `pedido.laboratorio.nombre`
- Formatea fecha de YYYY-MM-DD a DD-MM-YYYY
- Filtros por estado y fecha

### DetallePedido.tsx

- Consume `apiPedidos.getById(id)`
- Estructura anidada para docente, laboratorio
- Filtra `pedidoRecursos` por tipo (equipo/material/reactivo)

### FormPedido.tsx

- Carga docentes, laboratorios y recursos al inicio
- Usa Autocomplete para seleccionar recursos
- Envía payload a `apiPedidos.create()`

---

## 8. Estados de Pedido

### Frontend: `"Pendiente" | "En curso" | "Aceptado" | "Rechazado"`
### API: `"Pendiente" | "En curso" | "Aceptado" | "Rechazado"`

---

## 9. Notas Importantes

1. **Formato de fecha**: La API usa `YYYY-MM-DD`, el frontend formatea para mostrar en `DD-MM-YYYY`.

2. **Paginación**: El endpoint de pedidos devuelve paginación. Implementado en `ListaPedidos.tsx`.

3. **Recursos del pedido**: Los recursos vienen en un solo array `pedidoRecursos`. Se filtran por `recurso.tipo.nombre` para obtener equipos, materiales o reactivos.

4. **Selección de recursos**: El usuario selecciona recursos de un Autocomplete con datos de la API.

5. **Carga de datos inicial**: Al cargar el formulario, se obtienen listas de docentes, laboratorios y recursos desde la API.

6. **IDs numéricos**: Los campos `docenteId` y `laboratorioId` son IDs numéricos (no strings).

7. **Mocks eliminados**: Los archivos en `mocks/` ya no se usan:
   - `mocks/laboratorios.ts` - Eliminado (datos vienen del backend)
   - `mocks/disponibilidad.ts` - Funciones locales de verificación
   - Los datos de laboratorio vienen de `GET /laboratorios`

8. **Tipos compartidos**: Las interfaces están definidas en `types.ts` y re-exportadas en `services/api.ts`.

9. **Validación de duplicados**: Al agregar un recurso en el formulario, se valida que no exista otro con el mismo `recursoId`. Muestra error "El recurso ya fue agregado" si intenta duplicar.

10. **Verificación de disponibilidad**: La función `verificarDisponibilidad` en mocks/disponibilidad.ts ahora recibe los laboratorios del backend como parámetro.