# Plan: Formulario de Evaluación de Pedido

## Resumen
Rediseñar el formulario de evaluación de pedido (`EvaluacionPedido.tsx`) siguiendo la estructura existente, con verificación de disponibilidad, validación técnica, justificación y aprobación/rechazo. Dejar interfaces preparadas para futura conexión con backend.

---

## Archivos a modificar/crear

### 1. `frontend/src/mocks/laboratorios.ts` - Extender

**Cambios:**
- Reemplazar array de strings por objetos `LaboratorioInfo` con:
  - `nombre`: string
  - `edificio`: string
  - `capacidadMaxima`: number
  - `tieneExtraccion`: boolean
  - `tieneCampana`: boolean
- Agregar funciones exportadas:
  - `getLaboratorioInfo(nombre: string): LaboratorioInfo | undefined`
  - `getLaboratoriosDisponibles(cantidadAlumnos, fecha, jornada): LaboratorioInfo[]` (con TODO para backend)

### 2. `frontend/src/mocks/disponibilidad.ts` - NUEVO

**Contenido:**

```typescript
// Interfaces
export interface DisponibilidadEquipo {
  id: string;
  nombre: string;
  total: number;
  reservados: number;
  enMantenimiento: number;
  fueraDeServicio: number;
  disponible: number;
  estado: "disponible" | "mantenimiento" | "fueraDeServicio";
  edificio: string;
  esMovible: boolean;
}

export interface StockMaterial {
  id: string;
  nombre: string;
  stockActual: number;
  stockMinimo: number;
  unidad: string;
}

export interface StockReactivo {
  id: string;
  nombre: string;
  stockActual: number;
  stockMinimo: number;
  unidad: string;
  requierePreparacion: boolean;
}

export interface VerificacionDisponibilidad {
  laboratorio: {
    disponible: boolean;
    motivo?: string;
  };
  equipos: {
    id: string;
    nombre: string;
    solicitado: number;
    disponible: number;
    suficiente: boolean;
    estado: string;
  }[];
  materiales: {
    id: string;
    nombre: string;
    solicitado: number;
    stockActual: number;
    suficiente: boolean;
  }[];
  reactivos: {
    id: string;
    nombre: string;
    solicitado: number;
    stockActual: number;
    suficiente: boolean;
  }[];
}

// Mock data
export const equiposDisponibles: DisponibilidadEquipo[]
export const stockMateriales: StockMaterial[]
export const stockReactivos: StockReactivo[]

// Funciones
export function getReservasDelDia(fecha: string, jornada: string): PedidoDetalle[]
export function verificarDisponibilidad(
  fecha: string,
  jornada: string,
  laboratorio: string,
  cantidadAlumnos: number,
  equipos: RecursoItem[],
  materiales: RecursoItem[],
  reactivos: RecursoItem[]
): VerificacionDisponibilidad

// TODO: Todas estas funciones serán reemplazadas por llamadas al backend:
// GET /api/disponibilidad/equipos?fecha=...&jornada=...
// GET /api/stock/materiales
// GET /api/stock/reactivos
// GET /api/reservas?fecha=...&jornada=...
```

### 3. `frontend/src/hooks/useDisponibilidad.ts` - NUEVO

**Funcionalidad:**
- Hook personalizado que recibe `fecha`, `jornada`, `laboratorio`, `cantidadAlumnos`, `equipos`, `materiales`, `reactivos`
- Retorna: `verificacion`, `loading`, `reCheck()`
- Usa `useMemo` para recalcular cuando cambian los deps
- Separa la lógica de verificación del componente UI
- Preparado para ser reemplazado por fetch al backend

### 4. `frontend/src/types.ts` - Extender

**Agregar:**
```typescript
export interface RegistroEvaluacion {
  evaluador: string;
  fecha: string;
  accion: "aprobado" | "rechazado" | "modificado";
  cambios: string;
  justificacion: string;
}

export interface PedidoDetalle extends Pedido {
  // existente...
  evaluaciones?: RegistroEvaluacion[];
}
```

### 5. `frontend/src/components/PanelDisponibilidad.tsx` - NUEVO

**Componente que muestra:**
- Tarjeta resumen con estado general (OK / Problemas detectados)
- Sección Laboratorio: capacidad vs alumnos, disponibilidad
- Sección Equipos: tabla con solicitado vs disponible, estado, indicador color
- Sección Materiales: tabla con solicitado vs stock, indicador
- Sección Reactivos: tabla con solicitado vs stock, indicador
- Alertas de errores críticos en rojo

**Props:**
```typescript
interface PanelDisponibilidadProps {
  verificacion: VerificacionDisponibilidad;
  laboratorio: string;
  cantidadAlumnos: number;
}
```

### 6. `frontend/src/pages/EvaluacionPedido.tsx` - REESCRIBIR COMPLETO

**Estructura del componente:**

```
Container maxWidth="lg"
├── Header (volver + título "Evaluar Pedido #N" + chip estado)
├── DetallesGenerales (resumen del pedido)
├── PanelDisponibilidad (verificación automática)
├── Sección: Selección de Laboratorio
│   └── Select con laboratorios que cumplen capacidad
├── Sección: Recursos Editables
│   ├── Equipos (tabla con cantidad editable, estado disponibilidad)
│   ├── Materiales (tabla con cantidad editable, botón quitar)
│   └── Reactivos (tabla con cantidad editable, botón quitar)
├── Sección: Justificación
│   └── TextField multiline para análisis del pedido
└── Acciones
    ├── Botón "Aprobar Pedido" (deshabilitado si hay conflictos críticos)
    ├── Botón "Rechazar Pedido" (siempre habilitado)
    └── Botón "Volver sin guardar"
```

**Lógica clave:**
- Estado local para: laboratorio, equipos[], materiales[], reactivos[], justificacion
- `useDisponibilidad` hook para verificar en tiempo real
- Al aprobar: valida que no haya conflictos críticos, cambia estado a "aceptado"
- Al rechazar: requiere justificación, cambia estado a "rechazado"
- Actualiza mocks `pedidos` y `pedidoDetalle`
- Navega a `/pedidos/:id` después de guardar

### 7. `frontend/src/pages/CalendarioReservas.tsx` - Modificar

**Cambio:**
- En la sección "Pedidos por evaluar", al hacer clic en un pendiente, navegar a `/pedidos/${res.id}/evaluacion`
- El modal de detalle también debe tener botón "Evaluar pedido" si está pendiente

---

## Flujo de uso

1. Usuario ve pedido pendiente en ListaPedidos o CalendarioReservas
2. Navega a `/pedidos/:id/evaluacion`
3. Ve resumen del pedido + verificación automática de disponibilidad
4. Puede cambiar laboratorio (solo los que cumplen capacidad)
5. Puede modificar cantidades de equipos, materiales, reactivos
6. Puede quitar materiales/reactivos no disponibles
7. El panel de disponibilidad se actualiza en tiempo real
8. Escribe justificación de la evaluación
9. Aprueba o rechaza el pedido
10. El pedido se actualiza y vuelve al detalle

---

## Preparación para Backend

Todas las funciones de mock tendrán un comentario `// TODO: Backend` indicando el endpoint correspondiente:

- `GET /api/laboratorios/disponibles`
- `GET /api/disponibilidad/equipos`
- `GET /api/stock/materiales`
- `GET /api/stock/reactivos`
- `POST /api/pedidos/:id/evaluar`
- `GET /api/reservas`

Las interfaces TypeScript ya estarán definidas para mapear directamente con las respuestas del backend.
