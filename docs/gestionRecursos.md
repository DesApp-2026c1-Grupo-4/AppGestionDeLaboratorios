# Gestión de Recursos - Integración con API y Refactorización (Frontend)

## 1. Integración con API (Eliminar Mocks)

### 1.1 Datos Mock a Eliminar

Ubicación: `frontend/src/pages/GestionRecursos.tsx` líneas 86-116

```typescript
// ELIMINAR estos datos mock:
const initialRecursos: Recurso[] = [...]
const initialStock: Stock[] = [...]
const initialEquipos: Equipo[] = [...]
const initialLaboratorios: Laboratorio[] = [...]
const initialEdificios: Edificio[] = [...]
const genId = () => Math.floor(Math.random() * 10000) + 1000;
```

### 1.2 Estados a Modificar

Ubicación: líneas 1253-1260

**Cambiar de:**
```typescript
const [tab, setTab] = useState(0);
const [recursos, setRecursos] = useState<Recurso[]>(initialRecursos);
const [stock, setStock] = useState<Stock[]>(initialStock);
const [equipos, setEquipos] = useState<Equipo[]>(initialEquipos);
const [laboratorios, setLaboratorios] = useState<Laboratorio[]>(initialLaboratorios);
const [edificios, setEdificios] = useState<Edificio[]>(initialEdificios);
```

**Cambiar a:**
```typescript
const [tab, setTab] = useState(0);
const [recursos, setRecursos] = useState<Recurso[]>([]);
const [stock, setStock] = useState<Stock[]>([]);
const [equipos, setEquipos] = useState<Equipo[]>([]);
const [laboratorios, setLaboratorios] = useState<Laboratorio[]>([]);
const [edificios, setEdificios] = useState<Edificio[]>([]);
const [loading, setLoading] = useState(true);
```

### 1.3 useEffect para Cargar Datos (+ Transformación)

Agregar después de los estados e importar las funciones de transformación:

```typescript
import { toLocalRecurso, toLocalStock, toLocalEquipo, toLocalLaboratorio } from "../utils/transformaciones";

useEffect(() => {
  const cargarDatos = async () => {
    try {
      setLoading(true);
      const [recursosRes, stockRes, equiposRes, labsRes, edificRes] = await Promise.all([
        apiRecursos.getAll(),
        apiStock.getAll(),
        apiEquipos.getAll(),
        apiLaboratorios.getAll(),
        apiEdificios.getAll(),
      ]);
      // Transformar datos del backend al formato local (_ids)
      setRecursos(recursosRes.data.map(toLocalRecurso));
      setStock(stockRes.data.map(toLocalStock));
      setEquipos(equiposRes.data.map(toLocalEquipo));
      setLaboratorios(labsRes.data.map(toLocalLaboratorio));
      setEdificios(edificRes.data); // Edificio ya tiene formato compatible
    } catch (error) {
      console.error("Error al cargar datos:", error);
    } finally {
      setLoading(false);
    }
  };
  cargarDatos();
}, []);
```

### 1.4 Handlers CRUD a Modificar

**Recursos (líneas 1264-1276):**

```typescript
const crearRecurso = async (data: Omit<Recurso, "id">) => {
  try {
    const res = await apiRecursos.create(data);
    setRecursos(prev => [...prev, res.data]);
    setStock(prev => [...prev, { recurso_id: res.data.id, cantidad_actual: 0 }]);
  } catch (error) {
    console.error("Error al crear recurso:", error);
  }
};

const editarRecurso = async (id: number, data: Omit<Recurso, "id">) => {
  try {
    await apiRecursos.update(id, data);
    setRecursos(prev => prev.map(r => r.id === id ? { ...r, ...data } : r));
  } catch (error) {
    console.error("Error al editar recurso:", error);
  }
};

const eliminarRecurso = async (id: number) => {
  try {
    await apiRecursos.delete(id);
    setRecursos(prev => prev.filter(r => r.id !== id));
    setStock(prev => prev.filter(s => s.recurso_id !== id));
  } catch (error) {
    console.error("Error al eliminar recurso:", error);
  }
};

const actualizarStock = async (recursoId: number, op: "sumar" | "restar", cantidad: number) => {
  try {
    const tipoMovimiento = op === "sumar" ? "entrada" : "salida";
    await apiStock.createMovimiento({ recursoId, tipo: tipoMovimiento, cantidad });
    setStock(prev => prev.map(s =>
      s.recurso_id === recursoId
        ? { ...s, cantidad_actual: op === "sumar" ? s.cantidad_actual + cantidad : s.cantidad_actual - cantidad }
        : s
    ));
  } catch (error) {
    console.error("Error al actualizar stock:", error);
  }
};
```

**Equipos (líneas 1285-1303):**

```typescript
const crearEquipo = async (data: Omit<Equipo, "id">) => {
  try {
    const res = await apiEquipos.create(data);
    setEquipos(prev => [...prev, res.data]);
  } catch (error) {
    console.error("Error al crear equipo:", error);
  }
};

const editarEquipo = async (id: number, data: Omit<Equipo, "id">) => {
  try {
    await apiEquipos.update(id, data);
    setEquipos(prev => prev.map(e => e.id === id ? { ...e, ...data } : e));
  } catch (error) {
    console.error("Error al editar equipo:", error);
  }
};

const eliminarEquipo = async (id: number) => {
  try {
    await apiEquipos.delete(id);
    setEquipos(prev => prev.filter(e => e.id !== id));
  } catch (error) {
    console.error("Error al eliminar equipo:", error);
  }
};
```

**Laboratorios (líneas 1305-1314):**

```typescript
const crearLaboratorio = async (data: Omit<Laboratorio, "id">) => {
  try {
    const res = await apiLaboratorios.create(data);
    setLaboratorios(prev => [...prev, res.data]);
  } catch (error) {
    console.error("Error al crear laboratorio:", error);
  }
};

const editarLaboratorio = async (id: number, data: Omit<Laboratorio, "id">) => {
  try {
    await apiLaboratorios.update(id, data);
    setLaboratorios(prev => prev.map(l => l.id === id ? { ...l, ...data } : l));
  } catch (error) {
    console.error("Error al editar laboratorio:", error);
  }
};

const eliminarLaboratorio = async (id: number) => {
  try {
    await apiLaboratorios.delete(id);
    setLaboratorios(prev => prev.filter(l => l.id !== id));
  } catch (error) {
    console.error("Error al eliminar laboratorio:", error);
  }
};
```

**Edificios (líneas 1316-1325):**

```typescript
const crearEdificio = async (data: Omit<Edificio, "id">) => {
  try {
    const res = await apiEdificios.create(data);
    setEdificios(prev => [...prev, res.data]);
  } catch (error) {
    console.error("Error al crear edificio:", error);
  }
};

const editarEdificio = async (id: number, data: Omit<Edificio, "id">) => {
  try {
    await apiEdificios.update(id, data);
    setEdificios(prev => prev.map(e => e.id === id ? { ...e, ...data } : e));
  } catch (error) {
    console.error("Error al editar edificio:", error);
  }
};

const eliminarEdificio = async (id: number) => {
  try {
    await apiEdificios.delete(id);
    setEdificios(prev => prev.filter(e => e.id !== id));
  } catch (error) {
    console.error("Error al eliminar edificio:", error);
  }
};
```

---

## 2. Estrategia de Tipos (Sin Romper Otros Componentes)

### 2.1 Situación Actual

| Archivo | Formato de datos |
|---------|------------------|
| `types.ts` | Objetos anidados (`tipo: {id, nombre}`, `edificio: Edificio`) |
| `GestionRecursos.tsx` | IDs simples (`tipo_id: number`, `edificio_id: number`) |
| Otros componentes | Usan `types.ts` con objetos anidados |

### 2.2 Solución Propuesta

**NO modificar las interfaces existentes en `types.ts`** porque ya se usan en:
- `EvaluacionPedido.tsx` (líneas 69-71)
- `DetallePedido.tsx` (líneas 111, 119, 127)
- `SeccionRecursosForm.tsx` (líneas 66, 118)

**Estrategia para GestionRecursos.tsx:**
1. Mantener interfaces locales con sufijos `_id` (para formularios y manejo interno)
2. Al cargar datos desde API, transformar objetos a IDs
3. Al guardar, transformar IDs a formato del backend

```typescript
// Función para transformar recurso del backend a formato local
function toLocalRecurso(r: Recurso): RecursoLocal {
  return {
    id: r.id,
    nombre: r.nombre,
    tipo_id: r.tipo.id,
    edificio_id: r.edificio.id,
    unidad: r.unidad || "",
    requiere_preparacion: r.requiere_preparacion || false,
  };
}

// Función para transformar a formato del backend
function toBackendRecurso(data: RecursoLocal): RecursoInput {
  return {
    nombre: data.nombre,
    tipoId: data.tipo_id,
    edificioId: data.edificio_id,
    unidad: data.unidad,
    requierePreparacion: data.requiere_preparacion,
  };
}
```

### 2.3 Interfaces Locales a Mantener

En `GestionRecursos.tsx`, cambiar las interfaces locales para aceptar ambos formatos usando campos opcionales:

```typescript
// Interfaz compatible con formato local (IDs) y formato API (objetos)
interface RecursoCompatible {
  id: number;
  nombre: string;
  // Formato local
  tipo_id?: number;
  edificio_id?: number;
  unidad?: string;
  requiere_preparacion?: boolean;
  // Formato API (objetos)
  tipo?: { id: number; nombre: string };
  edificio?: { id: number; nombre: string };
}
```

---

## 3. Refactorización - Separar en Componentes

### 2.1 Estructura de Archivos a Crear

```
frontend/src/
├── pages/
│   └── GestionRecursos.tsx        (main, ~300 líneas)
├── components/
│   └── GestionRecursos/
│       ├── DeleteDialog.tsx       (ya existe, ~30 líneas)
│       ├── StockDialog.tsx       (ya existe, ~120 líneas)
│       ├── RecursoDialog.tsx     (ya existe, ~150 líneas)
│       ├── EquipoDialog.tsx      (ya existe, ~180 líneas)
│       ├── LaboratorioDialog.tsx (ya existe, ~130 líneas)
│       ├── EdificioDialog.tsx    (ya existe, ~100 líneas)
│       ├── RecursosTabla.tsx     (CREAR, ~200 líneas)
│       ├── EquiposTabla.tsx      (CREAR, ~200 líneas)
│       ├── LaboratoriosTabla.tsx (CREAR, ~150 líneas)
│       ├── EdificiosTabla.tsx    (CREAR, ~120 líneas)
│       └── index.ts              (export barrel)
├── hooks/
│   └── useGestionRecursos.ts     (CREAR, ~200 líneas)
└── types.ts                      (actualizar interfaces)
```

### 2.2 Custom Hook: useGestionRecursos

Crear `frontend/src/hooks/useGestionRecursos.ts`:

```typescript
import { useState, useEffect, useCallback } from "react";
import { Recurso, Equipo, Laboratorio, Edificio, Stock } from "../types";
import { apiRecursos, apiEquipos, apiLaboratorios, apiEdificios, apiStock } from "../services/api";

export function useGestionRecursos() {
  const [recursos, setRecursos] = useState<Recurso[]>([]);
  const [stock, setStock] = useState<Stock[]>([]);
  const [equipos, setEquipos] = useState<Equipo[]>([]);
  const [laboratorios, setLaboratorios] = useState<Laboratorio[]>([]);
  const [edificios, setEdificios] = useState<Edificio[]>([]);
  const [loading, setLoading] = useState(true);

  const cargarDatos = useCallback(async () => {
    try {
      setLoading(true);
      const [recursosRes, stockRes, equiposRes, labsRes, edificRes] = await Promise.all([
        apiRecursos.getAll(),
        apiStock.getAll(),
        apiEquipos.getAll(),
        apiLaboratorios.getAll(),
        apiEdificios.getAll(),
      ]);
      setRecursos(recursosRes.data);
      setStock(stockRes.data);
      setEquipos(equiposRes.data);
      setLaboratorios(labsRes.data);
      setEdificios(edificRes.data);
    } catch (error) {
      console.error("Error al cargar datos:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { cargarDatos(); }, [cargarDatos]);

  // Handlers recursos
  const crearRecurso = async (data: Omit<Recurso, "id">) => {
    const res = await apiRecursos.create(data);
    setRecursos(prev => [...prev, res.data]);
    setStock(prev => [...prev, { recurso_id: res.data.id, cantidad_actual: 0 }]);
  };

  const editarRecurso = async (id: number, data: Omit<Recurso, "id">) => {
    await apiRecursos.update(id, data);
    setRecursos(prev => prev.map(r => r.id === id ? { ...r, ...data } : r));
  };

  const eliminarRecurso = async (id: number) => {
    await apiRecursos.delete(id);
    setRecursos(prev => prev.filter(r => r.id !== id));
    setStock(prev => prev.filter(s => s.recurso_id !== id));
  };

  const actualizarStock = async (recursoId: number, op: "sumar" | "restar", cantidad: number) => {
    const tipoMovimiento = op === "sumar" ? "entrada" : "salida";
    await apiStock.createMovimiento({ recursoId, tipo: tipoMovimiento, cantidad });
    setStock(prev => prev.map(s =>
      s.recurso_id === recursoId
        ? { ...s, cantidad_actual: op === "sumar" ? s.cantidad_actual + cantidad : s.cantidad_actual - cantidad }
        : s
    ));
  };

  // Handlers equipos
  const crearEquipo = async (data: Omit<Equipo, "id">) => {
    const res = await apiEquipos.create(data);
    setEquipos(prev => [...prev, res.data]);
  };

  const editarEquipo = async (id: number, data: Omit<Equipo, "id">) => {
    await apiEquipos.update(id, data);
    setEquipos(prev => prev.map(e => e.id === id ? { ...e, ...data } : e));
  };

  const eliminarEquipo = async (id: number) => {
    await apiEquipos.delete(id);
    setEquipos(prev => prev.filter(e => e.id !== id));
  };

  // Handlers laboratorios
  const crearLaboratorio = async (data: Omit<Laboratorio, "id">) => {
    const res = await apiLaboratorios.create(data);
    setLaboratorios(prev => [...prev, res.data]);
  };

  const editarLaboratorio = async (id: number, data: Omit<Laboratorio, "id">) => {
    await apiLaboratorios.update(id, data);
    setLaboratorios(prev => prev.map(l => l.id === id ? { ...l, ...data } : l));
  };

  const eliminarLaboratorio = async (id: number) => {
    await apiLaboratorios.delete(id);
    setLaboratorios(prev => prev.filter(l => l.id !== id));
  };

  // Handlers edificios
  const crearEdificio = async (data: Omit<Edificio, "id">) => {
    const res = await apiEdificios.create(data);
    setEdificios(prev => [...prev, res.data]);
  };

  const editarEdificio = async (id: number, data: Omit<Edificio, "id">) => {
    await apiEdificios.update(id, data);
    setEdificios(prev => prev.map(e => e.id === id ? { ...e, ...data } : e));
  };

  const eliminarEdificio = async (id: number) => {
    await apiEdificios.delete(id);
    setEdificios(prev => prev.filter(e => e.id !== id));
  };

  return {
    loading,
    recursos, setRecursos,
    stock, setStock,
    equipos, setEquipos,
    laboratorios, setLaboratorios,
    edificios, setEdificios,
    crearRecurso, editarRecurso, eliminarRecurso, actualizarStock,
    crearEquipo, editarEquipo, eliminarEquipo,
    crearLaboratorio, editarLaboratorio, eliminarLaboratorio,
    crearEdificio, editarEdificio, eliminarEdificio,
  };
}
```

### 2.3 Componentes de Tabla a Crear

**RecursosTabla.tsx** - Extraer lógica de líneas 770-910:

```typescript
interface RecursosTablaProps {
  recursos: Recurso[];
  stock: Stock[];
  edificios: Edificio[];
  onEdit: (recurso: Recurso) => void;
  onDelete: (recurso: Recurso) => void;
  onStock: (recurso: Recurso) => void;
}

export function RecursosTabla({ recursos, stock, edificios, onEdit, onDelete, onStock }: RecursosTablaProps) {
  // ... lógica existente de la tabla de recursos (líneas 770-910)
  // renderiza Table con recursos filtrados por tipo (materiales o reactivos)
}
```

**EquiposTabla.tsx** - Extraer lógica de líneas 922-1040:

```typescript
interface EquiposTablaProps {
  equipos: Equipo[];
  recursos: Recurso[];
  laboratorios: Laboratorio[];
  onEdit: (equipo: Equipo) => void;
  onDelete: (equipo: Equipo) => void;
  onNewWithRecurso: () => void;
}

export function EquiposTabla({ equipos, recursos, laboratorios, onEdit, onDelete, onNewWithRecurso }: EquiposTablaProps) {
  // ... lógica existente de la tabla de equipos
}
```

**LaboratoriosTabla.tsx** - Extraer lógica de líneas 1052-1150:

```typescript
interface LaboratoriosTablaProps {
  laboratorios: Laboratorio[];
  edificios: Edificio[];
  onEdit: (laboratorio: Laboratorio) => void;
  onDelete: (laboratorio: Laboratorio) => void;
}

export function LaboratoriosTabla({ laboratorios, edificios, onEdit, onDelete }: LaboratoriosTablaProps) {
  // ... lógica existente de la tabla de laboratorios
}
```

**EdificiosTabla.tsx** - Extraer lógica de líneas 1162-1245:

```typescript
interface EdificiosTablaProps {
  edificios: Edificio[];
  onEdit: (edificio: Edificio) => void;
  onDelete: (edificio: Edificio) => void;
}

export function EdificiosTabla({ edificios, onEdit, onDelete }: EdificiosTablaProps) {
  // ... lógica existente de la tabla de edificios
}
```

### 2.4 Componente Principal Simplificado

Después de refactorizar, `GestionRecursos.tsx` debería verse así:

```typescript
import { Box, Breadcrumbs, Typography, Tabs, Tab, CircularProgress } from "@mui/material";
import { useState } from "react";
import { useNavigate } from "react-router";
import { useGestionRecursos } from "../hooks/useGestionRecursos";
import { RecursosTabla } from "../components/GestionRecursos/RecursosTabla";
import { EquiposTabla } from "../components/GestionRecursos/EquiposTabla";
import { LaboratoriosTabla } from "../components/GestionRecursos/LaboratoriosTabla";
import { EdificiosTabla } from "../components/GestionRecursos/EdificiosTabla";
import { RecursoDialog } from "../components/GestionRecursos/RecursoDialog";
import { EquipoDialog } from "../components/GestionRecursos/EquipoDialog";
import { LaboratorioDialog } from "../components/GestionRecursos/LaboratorioDialog";
import { EdificioDialog } from "../components/GestionRecursos/EdificioDialog";
import { DeleteDialog } from "../components/GestionRecursos/DeleteDialog";
import { StockDialog } from "../components/GestionRecursos/StockDialog";

export default function GestionRecursos() {
  const navigate = useNavigate();
  const {
    loading,
    recursos, stock, equipos, laboratorios, edificios,
    crearRecurso, editarRecurso, eliminarRecurso, actualizarStock,
    crearEquipo, editarEquipo, eliminarEquipo,
    crearLaboratorio, editarLaboratorio, eliminarLaboratorio,
    crearEdificio, editarEdificio, eliminarEdificio,
  } = useGestionRecursos();

  const [tab, setTab] = useState(0);
  // estados de diálogos...
  // handlers de diálogos...

  const counts = [
    recursos.filter(r => r.tipo_id === 1).length,
    recursos.filter(r => r.tipo_id === 2).length,
    equipos.length,
    laboratorios.length,
    edificios.length,
  ];

  if (loading) return <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}><CircularProgress /></Box>;

  return (
    <Box sx={{ maxWidth: 1100, mx: "auto", px: { xs: 2, sm: 3 }, py: 4 }}>
      {/* Breadcrumbs */}
      <Breadcrumbs sx={{ mb: 2 }}>
        <Typography color="inherit" sx={{ cursor: "pointer" }} onClick={() => navigate("/")}>
          Inicio
        </Typography>
        <Typography color="text.primary">Gestión de recursos</Typography>
      </Breadcrumbs>

      {/* Encabezado */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 700 }}>
          Gestión de recursos
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          Administrá materiales, reactivos, equipos y laboratorios del sistema.
        </Typography>
      </Box>

      {/* Tabs */}
      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 3 }}>
        <Tab label={`Materiales (${counts[0]})`} />
        <Tab label={`Reactivos (${counts[1]})`} />
        <Tab label={`Equipos (${counts[2]})`} />
        <Tab label={`Laboratorios (${counts[3]})`} />
        <Tab label={`Edificios (${counts[4]})`} />
      </Tabs>

      {/* Contenido según tab */}
      {tab === 0 && (
        <RecursosTabla
          recursos={recursos.filter(r => r.tipo_id === 1)}
          stock={stock}
          edificios={edificios}
          onEdit={(r) => { setRecursoEdit(r); setRecursoDialog(true); }}
          onDelete={setRecursoDelete}
          onStock={setStockTarget}
        />
      )}
      {tab === 1 && (
        <RecursosTabla
          recursos={recursos.filter(r => r.tipo_id === 2)}
          stock={stock}
          edificios={edificios}
          onEdit={(r) => { setRecursoEdit(r); setRecursoDialog(true); }}
          onDelete={setRecursoDelete}
          onStock={setStockTarget}
        />
      )}
      {tab === 2 && (
        <EquiposTabla
          equipos={equipos}
          recursos={recursos}
          laboratorios={laboratorios}
          onEdit={setEquipoEdit}
          onDelete={setEquipoDelete}
          onNewWithRecurso={() => setEquipoDialog(true)}
        />
      )}
      {tab === 3 && (
        <LaboratoriosTabla
          laboratorios={laboratorios}
          edificios={edificios}
          onEdit={setLabEdit}
          onDelete={setLabDelete}
        />
      )}
      {tab === 4 && (
        <EdificiosTabla
          edificios={edificios}
          onEdit={setEdifEdit}
          onDelete={setEdifDelete}
        />
      )}

      {/* Diálogos */}
      <RecursoDialog open={recursoDialog} recurso={recursoEdit} tipoId={tab === 0 ? 1 : 2} edificios={edificios} onClose={() => setRecursoDialog(false)} onGuardar={...} />
      {/* ... otros diálogos */}
    </Box>
  );
}
```

---

## 4. Tipos - NO MODIFICAR types.ts

Las interfaces ya existentes en `types.ts` funcionan correctamente:
- `Recurso` (línea 22) - ya tiene `tipo: TipoRecurso` y `edificio: Edificio`
- `Laboratorio` (línea 29) - ya tiene `edificio: Edificio`
- `Edificio` (línea 11) - ya tiene id, nombre, ubicacion
- `Stock` (línea 381) - ya tiene `recursoId`, `cantidadActual`
- `Equipo` (línea 355) - ya tiene `recurso: Recurso`, `laboratorio: Laboratorio`

**Agregar helpers de transformación** en `frontend/src/utils/transformaciones.ts`:

```typescript
import { Recurso, Equipo, Laboratorio, Edificio, Stock } from "../types";

// Recurso: API (objetos) -> Local (IDs)
export interface RecursoLocal {
  id: number;
  nombre: string;
  tipo_id: number;
  edificio_id: number;
  unidad: string;
  requiere_preparacion: boolean;
}

export function toLocalRecurso(r: Recurso): RecursoLocal {
  return {
    id: r.id,
    nombre: r.nombre,
    tipo_id: r.tipo.id,
    edificio_id: r.edificio.id,
    unidad: r.unidad || "",
    requiere_preparacion: r.requiere_preparacion || false,
  };
}

export function toBackendRecurso(data: RecursoLocal) {
  return {
    nombre: data.nombre,
    tipoId: data.tipo_id,
    edificioId: data.edificio_id,
    unidad: data.unidad,
    requierePreparacion: data.requiere_preparacion,
  };
}

// Equipo: API (objetos) -> Local (IDs)
export interface EquipoLocal {
  id: number;
  recurso_id: number;
  estado: string;
  laboratorio_id: number;
  es_movible: boolean;
}

export function toLocalEquipo(e: Equipo): EquipoLocal {
  return {
    id: e.id,
    recurso_id: e.recurso.id,
    estado: e.estado,
    laboratorio_id: e.laboratorio.id,
    es_movible: e.esMovible || false,
  };
}

export function toBackendEquipo(data: EquipoLocal) {
  return {
    recursoId: data.recurso_id,
    estado: data.estado,
    laboratorioId: data.laboratorio_id,
    esMovible: data.es_movible,
  };
}

// Laboratorio: API (objetos) -> Local (IDs)
export interface LaboratorioLocal {
  id: number;
  nombre: string;
  capacidad: number;
  edificio_id: number;
}

export function toLocalLaboratorio(l: Laboratorio): LaboratorioLocal {
  return {
    id: l.id,
    nombre: l.nombre,
    capacidad: l.capacidad,
    edificio_id: l.edificio.id,
  };
}

export function toBackendLaboratorio(data: LaboratorioLocal) {
  return {
    nombre: data.nombre,
    capacidad: data.capacidad,
    edificioId: data.edificio_id,
  };
}

// Stock: API -> Local
export interface StockLocal {
  recurso_id: number;
  cantidad_actual: number;
}

export function toLocalStock(s: Stock): StockLocal {
  return {
    recurso_id: s.recursoId,
    cantidad_actual: s.cantidadActual,
  };
}
```

---

## 5. Servicios API - Verificar qué Ya Existe

Verificar `frontend/src/services/api.ts` para ver qué métodos ya existen:

```typescript
// Revisar si ya existen estos métodos:
export const apiRecursos = {
  getAll: () => axios.get<Recurso[]>("/recursos"),
  // AGREGAR si no existen:
  // getById, create, update, delete
};

export const apiEquipos = {
  getAll: () => axios.get<Equipo[]>("/equipos"),
  // AGREGAR si no existen:
  // getById, create, update, delete
};

export const apiLaboratorios = {
  getAll: () => axios.get<Laboratorio[]>("/laboratorios"),
  // AGREGAR si no existen:
  // getById, create, update, delete
};

export const apiEdificios = {
  getAll: () => axios.get<Edificio[]>("/edificios"),
  // AGREGAR si no existen:
  // getById, create, update, delete
};

export const apiStock = {
  // AGREGAR si no existen:
  // getAll, getById, createMovimiento, getHistorial
};
```

---

## 6. Resumen de Pasos

| # | Tarea | Prioridad |
|---|-------|-----------|
| 1 | **Verificar** services/api.ts - agregar métodos CRUD faltantes | Alta |
| 2 | **Crear** utils/transformaciones.ts con funciones toLocal/toBackend | Alta |
| 3 | Eliminar datos mock de GestionRecursos.tsx | Alta |
| 4 | Agregar useEffect para cargar datos + transformación | Alta |
| 5 | Convertir handlers a funciones async con llamadas API | Alta |
| 6 | Crear hook useGestionRecursos.ts | Media |
| 7 | Crear componentes de tabla separados | Media |
| 8 | Refactorizar GestionRecursos.tsx para usar hook y componentes | Baja |

**NO modificar types.ts** - las interfaces existentes ya tienen el formato correcto del backend.