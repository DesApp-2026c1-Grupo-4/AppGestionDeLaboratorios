# Pendiente Frontend - Cambios por Implementar

## Consumir estadísticas de movimientos de stock

Tres endpoints GET (agregar en `api.ts` dentro de `apiStock`):

```ts
// 1. Totales globales por tipo
const tipos = await fetchJson<any>('/stock/movimientos/estadisticas/tipos');
// → { ingreso: 1500, en_uso: 340, desecho: 120, rotura: 15, expirado: 8 }

// 2. Por recurso (?tipo opcional)
const porRecurso = await fetchJson<any[]>('/stock/movimientos/estadisticas/recursos?tipo=desecho');
// → [{ recursoId: 1, recurso: "Tubos", desecho: 30 }]


// 3. Por recurso + edificio (?tipo opcional)
const porRecursoEdificio = await fetchJson<any[]>('/stock/movimientos/estadisticas/recursos-edificio');
// → [{ recursoId: 1, recurso: "Tubos", edificioId: 1, edificio: "Ciencias", ingreso: 300, ... }]


Tipos: `ingreso`, `en_uso`, `desecho`, `rotura`, `expirado`.


## Personal de Mantenimiento - Asignación al aprobar pedido

El backend ahora:
- `POST /pedidos/:id/aprobar` recibe `{ personalMantenimientoId: number }` en el body
- `GET /personal-mantenimiento` devuelve el listado de personal disponible
- `GET /pedidos` acepta query param `personalMantenimientoId` para filtrar
- `PedidoResponse` incluye `personalMantenimiento` anidado

### Flujo esperado
1. Evaluador abre la página de evaluación de un pedido
2. En el modal de confirmación de aprobación, aparece un selector de personal de mantenimiento (obligatorio)
3. El evaluador selecciona la persona responsable y confirma
4. Se envía `POST /pedidos/:id/aprobar` con `{ personalMantenimientoId }`
5. El backend asigna el personal, cambia estado a Aceptado y responde con el pedido actualizado

---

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
