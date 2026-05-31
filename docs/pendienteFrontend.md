# Pendiente Frontend - Cambios por Implementar
## Refactor: Mover `edificioId` de Recurso a Stock

### 🔷 Resumen

El backend ahora asocia el edificio al `Stock` en vez de al `Recurso`. Esto permite tener stock de un mismo recurso en múltiples edificios.

**Cambios en la API (`GET /stock`):**

```diff
// ANTES
{
  recursoId: 1,
  cantidadActual: 50,
  recurso: {
    id: 1,
    nombre: 'Tubos de ensayo',
    tipo: { id: 2, nombre: 'material' },
-   edificio: { id: 1, nombre: 'Edificio de Ciencias' }  // ← anidado en recurso
  }
}

// DESPUÉS
{
  recursoId: 1,
  cantidadActual: 50,
+ edificio: { id: 1, nombre: 'Edificio de Ciencias' },   // ← a nivel stock
  recurso: {
    id: 1,
    nombre: 'Tubos de ensayo',
    tipo: { id: 2, nombre: 'material' }
    // ❌ ya no tiene edificio
  }
}
```

**Cambios en la API (`GET /recursos`):**

```diff
// ANTES
{
  id: 1,
  nombre: 'Microscopio',
  tipo: { id: 1, nombre: 'equipo' },
- edificio: { id: 1, nombre: 'Edificio A', ubicacion: 'Campus Central' }
}

// DESPUÉS
{
  id: 1,
  nombre: 'Microscopio',
  tipo: { id: 1, nombre: 'equipo' }
  // ❌ ya no tiene edificio
}
```

### Archivos a modificar

---

#### 1. `frontend/src/types.ts`

**`Recurso` — eliminar `edificio`:**
```diff
  export interface Recurso {
    id: number;
    nombre: string;
    tipo: TipoRecurso;
-   edificio: Edificio;
    unidad?: string;
    requierePreparacion?: boolean;
    esReutilizable?: boolean;
  }
```

**`StockRecurso` — mover `edificio` al nivel raíz:**
```diff
  export interface StockRecurso {
    recursoId: number;
    cantidadActual: number;
+   edificio?: { id: number; nombre: string };
    recurso?: {
      id: number;
      nombre: string;
      tipo?: { id: number; nombre: string };
-     edificio?: { id: number; nombre: string };
    };
  }
```

**`RecursoInput` — eliminar `edificioId`:**
```diff
  export interface RecursoInput {
    nombre: string;
    tipoId: number;
-   edificioId: number;
    unidad?: string;
    requierePreparacion?: boolean;
    esReutilizable?: boolean;
  }
```

---

#### 2. `frontend/src/utils/transformaciones.ts`

```diff
  export interface Recurso {
    id: number;
    nombre: string;
    tipo_id?: number;
    tipo_nombre?: string;
-   edificio_id: number;
    unidad: string;
    requiere_preparacion: boolean;
    es_reutilizable: boolean;
  }
```
```diff
  export function toLocalRecurso(r: RecursoExtendido): Recurso {
    return {
      id: r.id,
      nombre: r.nombre,
      tipo_id: r.tipo?.id ?? 0,
      tipo_nombre: r.tipo?.nombre ?? '',
-     edificio_id: r.edificio?.id ?? 0,
      unidad: r.unidad || 'unidades',
      requiere_preparacion: r.requierePreparacion ?? r.requiere_preparacion ?? false,
      es_reutilizable: r.esReutilizable ?? false,
    };
  }
```

---

#### 3. `frontend/src/components/GestionRecursos/RecursoDialog.tsx`

- Eliminar el estado `edificio_id` del formulario
- Eliminar el campo `<TextField select>` de edificio
- Opcional: eliminar la prop `edificios` si ya no se usa (verificar que no se necesite para otra cosa)

---

#### 4. `frontend/src/components/GestionRecursos/RecursosTabla.tsx`

- Eliminar columna "Edificio" del `<TableHead>`
- Eliminar celda `<TableCell>{getEdificio(r.edificio_id)}</TableCell>` de cada fila
- Eliminar filtro por edificio (variable `filtrosEdificio` e input select de filtro)
- Opcional: eliminar prop `edificios` y helper `getEdificio(id)` si ya no se usan

---

#### 5. `frontend/src/hooks/useGestionRecursos.ts`

- Eliminar `edificioId: recurso.edificio_id` de los payloads en `apiRecursos.create()` y `apiRecursos.update()`
- Verificar que no haya otras referencias a `edificio_id` en el hook

---

#### 6. `frontend/src/utils/historialStock.ts` (PDF)

- En `buildHistorialStockPdf()`, cambiar:
```diff
- doc.text(`${recurso.tipo?.nombre ?? "Sin tipo"} · ${recurso.edificio?.nombre ?? "Sin edificio"}`, ...);
+ doc.text(`${recurso.tipo?.nombre ?? "Sin tipo"}`, ...);
```
  El edificio ahora se obtiene del `StockRecurso.edificio` (nivel raíz). Evaluar si se pasa por separado o se omite del header del PDF.

---

#### 7. `frontend/src/components/HistorialStock/HistorialStockView.tsx`

- En el componente `HistorialStockHeader`, cambiar:
```diff
- {recurso?.edificio?.nombre ?? "Sin edificio"}
+ {/* El edificio ahora está en stock.edificio, no en recurso.edificio */}
+ {/* Obtenerlo del stockRecurso si está disponible en el contexto */}
```
  Si el componente recibe o puede acceder al `StockRecurso` completo, mostrar `stockRecurso.edificio?.nombre`. Caso contrario, omitir la línea.

---

#### 8. `frontend/src/hooks/useDisponibilidad.ts`

- Verificar el estado `apiStockPorRecurso` — si se construye a partir de `apiStock.getByRecursoId()`, actualizar la lógica porque ahora puede devolver múltiples registros (uno por edificio). Sumar `cantidadActual` entre edificios.

---

#### 9. `frontend/src/services/api.ts`

- La estructura de las respuestas de stock (`StockRecurso`) cambió: no requiere cambios en los endpoints, solo en los tipos (ya cubierto en punto 1).
- Verificar que `apiStock.getByRecursoId()` siga siendo útil — si ahora devuelve array en vez de objeto único, actualizar los callers.

---

### Efecto dominó: componentes que referencian `Recurso.edificio`

Buscar en todo `frontend/src/` cualquier otra referencia a `recurso.edificio`, `r.edificio`, `recurso.edificio_id`, `r.edificio_id` que no esté cubierta arriba. Posibles candidatos:

- `frontend/src/components/EvaluacionPedido/PanelDisponibilidad.tsx` — verificar que no acceda a `recurso.edificio`
- `frontend/src/pages/FormPedido/FormPedido.tsx` — verificar que no acceda a `recurso.edificio`
- `frontend/src/pages/EdicionPedido/EdicionPedido.tsx` — verificar que no acceda a `recurso.edificio`
- Tests (`*.test.tsx`) que mockeen `Recurso` con `edificio`

---

### Resumen

| Archivo | Cambio |
|---------|--------|
| `types.ts` | Eliminar `edificio` de `Recurso`. Mover `edificio` a raíz en `StockRecurso`. Eliminar `edificioId` de `RecursoInput` |
| `transformaciones.ts` | Eliminar `edificio_id` de `Recurso` local y `toLocalRecurso()` |
| `RecursoDialog.tsx` | Eliminar campo edificio del formulario |
| `RecursosTabla.tsx` | Eliminar columna y filtro de edificio |
| `useGestionRecursos.ts` | Eliminar `edificioId` de payloads create/update |
| `historialStock.ts` | Actualizar referencia a edificio en PDF |
| `HistorialStockView.tsx` | Obtener edificio desde `stock.edificio` |
| `useDisponibilidad.ts` | Verificar lógica con múltiples stock por recurso |
| `api.ts` | Verificar tipos de respuesta |

**Total: 9 archivos frontend (~40 líneas modificadas)**

---

### Orden sugerido de implementación

1. `types.ts` — actualizar interfaces primero
2. `transformaciones.ts` — actualizar mappers
3. Componente por componente, verificando que no queden referencias rotas
4. Tests — actualizar mocks al final

---

## Hallazgos adicionales (revisión frontend)

Durante la revisión del código frontend detecté referencias adicionales que no estaban listadas explícitamente en este documento y que deberían incluirse en el alcance del refactor:

- Mappers y tipos: `frontend/src/types.ts` y `frontend/src/utils/transformaciones.ts` siguen referenciando `edificioId` / `edificio_id` en varios mappers y shapes.
- Hooks y lógica: `frontend/src/hooks/useGestionRecursos.ts` contiene payloads que aún envían `edificioId`/`edificio_id` en `create`/`update` y varios helpers usan `edificio_id` como propiedad en objetos locales.
- Servicios/API: `frontend/src/services/api.ts` y callers que llaman a `create`/`update` de recursos o a `createMovimiento` pueden estar enviando `edificioId` — revisar todas las invocaciones.
- Componentes de gestión: además de `RecursoDialog.tsx` y `RecursosTabla.tsx` se detectaron usos relacionados en `GestionRecursos/LaboratorioDialog.tsx`, `GestionRecursos/LaboratoriosTabla.tsx`, `EquiposTabla.tsx` y flujos que crean recurso+equipo en cadena (estos últimos pasan `edificioId` al crear recursos).
- Tests y mocks: varios tests (`frontend/src/test/**`) y fixtures mockean recursos y laboratorios con `edificio_id`; estos deben actualizarse para la nueva API de stock.
- Historial y vistas: confirmar que `HistorialStockView` y la generación de PDF obtengan el `edificio` desde el objeto `StockRecurso` (nivel raíz) cuando corresponda.

Estos hallazgos implican que la lista original de archivos a modificar debía ampliarse para cubrir mappers, hooks, servicios y tests.

## Checklist ampliado (archivos críticos a revisar/actualizar)

- `frontend/src/types.ts`
- `frontend/src/utils/transformaciones.ts`
- `frontend/src/services/api.ts`
- `frontend/src/hooks/useGestionRecursos.ts`
- `frontend/src/hooks/useDisponibilidad.ts`
- `frontend/src/components/GestionRecursos/RecursoDialog.tsx`
- `frontend/src/components/GestionRecursos/RecursosTabla.tsx`
- `frontend/src/components/GestionRecursos/LaboratorioDialog.tsx`
- `frontend/src/components/GestionRecursos/LaboratoriosTabla.tsx`
- `frontend/src/components/GestionRecursos/EquiposTabla.tsx`
- `frontend/src/components/HistorialStock/HistorialStockView.tsx`
- `frontend/src/utils/historialStock.ts`
- `frontend/src/test/**` (mocks y fixtures que incluyan `edificio`/`edificio_id`)

## Etapas de implementación (secuenciales, para evitar cambios grandes en un solo paso)

Etapa 1 — Tipos y mappers (baja a media complejidad)
- Actualizar `frontend/src/types.ts`: eliminar `edificio` de `Recurso`, mover `edificio` a raíz en `StockRecurso`, eliminar `edificioId` de `RecursoInput`.
- Actualizar `frontend/src/utils/transformaciones.ts`: eliminar `edificio_id` en los tipos locales y en `toLocalRecurso()`.

Etapa 2 — Servicios y hooks (media complejidad)
- Revisar `frontend/src/services/api.ts`: confirmar firmas y documentar que `apiStock.getByRecursoId()` ahora puede devolver un array.
- Actualizar `frontend/src/hooks/useDisponibilidad.ts` para sumar `cantidadActual` entre todos los `StockRecurso` devueltos por recurso.
- Actualizar `frontend/src/hooks/useGestionRecursos.ts` para dejar de enviar `edificioId` en payloads de `create`/`update` y ajustar mappers internos.

Etapa 3 — Componentes y formularios (media a alta complejidad)
- `RecursoDialog.tsx`: eliminar estado y campo de `edificio_id`.
- `RecursosTabla.tsx`: eliminar columna y filtro por edificio; si es necesario mostrar edificio, derivarlo del `StockRecurso` cuando la view tenga acceso al stock por edificio.
- Revisar y adaptar flujos que crean `Recurso` y luego `Equipo` (asegurar que `edificioId` no se pase al crear `Recurso`; en su lugar, crear `Stock` o `MovimientoStock` con `edificioId` si procede).

Etapa 4 — Historial, PDF y tests (media complejidad)
- `frontend/src/utils/historialStock.ts`: actualizar header del PDF para usar `stock.edificio` o eliminar la referencia si no hay contexto.
- `HistorialStockView.tsx`: mostrar `stockRecurso.edificio?.nombre` si se dispone del objeto `StockRecurso` completo.
- Actualizar todos los tests y mocks que dependan de `recurso.edificio` o `recurso.edificio_id`.

Etapa 5 — Integración y QA (alta complejidad)
- Ejecutar la aplicación y correr la suite de tests frontend.
- Buscar referencias residuales a `edificio`, `edificio_id`, `recurso.edificio` en todo `frontend/src/` y corregir los casos restantes.
- Revisar UX/flujo para asignación de stock por edificio: decidir si se crea automáticamente un registro de `Stock` cuando se necesita, o si se añade una UI para gestionar stock por edificio.

**Estado de implementación (resumen actual)**

- **Etapa 1 — Tipos y mappers:** COMPLETADA.
  - `frontend/src/types.ts` actualizado (se eliminó `edificio` de `Recurso`, `StockRecurso` movió `edificio` a nivel raíz, y `RecursoInput` ya no contiene `edificioId`).
  - `frontend/src/utils/transformaciones.ts` actualizado (se eliminó `edificio_id` y `toLocalRecurso()` ya no mapea `edificio_id`).

- **Etapa 2 — Servicios y hooks:** COMPLETADA.
  - Implementaciones realizadas:
    - `frontend/src/services/api.ts`: `apiStock.getByRecursoId` ahora retorna `StockRecurso[]` (uno por edificio).
    - `frontend/src/hooks/useHistorialStock.ts`: adaptado para sumar `cantidadActual` entre registros por edificio y corregidos tipos TS.
    - `frontend/src/pages/FormPedido/FormPedido.tsx` y `frontend/src/pages/EdicionPedido/EdicionPedido.tsx`: adaptados para manejar arrays devueltos por `apiStock.getByRecursoId` y sumar stock por recurso.
    - `frontend/src/hooks/useInformacionPedido.ts` y `frontend/src/hooks/useRecursosForm.ts`: corregidos filtros y lógica para eliminar equipos no disponibles (normalización de ids y tipos).
    - `frontend/src/components/GestionRecursos/EquiposTabla.tsx`: corregida la visualización de `edificio` (usa fallback a `laboratorios` + `edificios`).
  - Verificado / realizado adicionalmente:
    - `frontend/src/hooks/useDisponibilidad.ts`: revisado — el hook consume los endpoints de `apiDisponibilidad` y no requiere cambios inmediatos; agregada nota defensiva si algún caller usa `apiStock.getByRecursoId()` directamente.
    - Tests/mocks: actualicé los mocks principales afectados por la Etapa 2 (`FormPedido.test.tsx`, `HistorialStock.test.tsx`) para devolver `StockRecurso[]`. Pueden quedar otros tests por ajustar si referencian `recurso.edificio` o `edificio_id` — ver checklist ampliado.

  - Estado actual y próximos pasos recomendados:
    - Etapa 2 está completa y verificada localmente en los flujos principales (formularios, historial, gestión de equipos).
    - Revisar/actualizar tests restantes en `frontend/src/test/**` que aún dependan del formato antiguo o de `recurso.edificio`.
    - Ejecutar la suite completa de tests y corregir fallos menores que salgan en CI/local.

Nota: además de cambios frontend, se corrigió el backend (`/equipos/edificio/:edificioId`) para devolver los equipos siguiendo la regla acordada: todos los equipos cuyo laboratorio pertenece al edificio (movibles y no movibles), y además equipos movibles de otros edificios cuando `incluirMovibles=true`.
