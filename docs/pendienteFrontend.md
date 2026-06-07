# Pendientes Frontend — PostClase

## 1. api.ts — Nuevos métodos y ajustes

### 1.1 MovimientoStock — agregar `pedidoId` y nuevo GET

- **`apiStock.createMovimiento`**: Agregar `pedidoId?: number` al payload.
- **`apiStock.updateMovimiento`**: Cambiar el payload a solo `{ cantidad: number }` (el backend ya no recibe `tipo` ni `fecha`).
- **`apiStock.getMovimientosByPedido(pedidoId)`**: Nuevo método `GET /stock/movimientos?pedidoId=:id` para obtener los movimientos de descarte existentes de un pedido.
  - Si el backend aún no expone este endpoint, agregarlo como requerimiento en `pendienteBackend.md`.

### 1.2 Historial de equipos — nuevos endpoints

- **`apiEquipos.createHistorial(data)`**: `POST /equipos/historial` con body `{ equipoId, pedidoId?, estadoNuevo }`. `pedidoId` es opcional (cuando es NULL, el cambio fue automático por usosRestantes = 0).
- **`apiEquipos.updateHistorial(id, data)`**: `PUT /equipos/historial/:id` con body `{ estadoNuevo }`.
- **`apiEquipos.getHistorialByPedido(pedidoId)`**: `GET /equipos/historial?pedidoId=:id` para obtener los reportes de equipos del pedido.
- **`apiEquipos.updateEstado`**: Dejar como está (se usa en otros lados), pero **no usarlo en PostClase**; usar los endpoints de historial.

### 1.3 Tipos a exportar

- Agregar `EquipoHistorial` y opcionalmente `CreateEquipoHistorialPayload` / `UpdateEquipoHistorialPayload` a la importación y re-exportación desde `types.ts`.

---

## 2. types.ts — Agregar tipo `EquipoHistorial`

```ts
export interface EquipoHistorial {
  id: number;
  equipoId: number;
  pedidoId: number | null;  // nullable — NULL cuando es cambio automático
  estadoNuevo: EstadoEquipo;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEquipoHistorialPayload {
  equipoId: number;
  pedidoId?: number | null;  // opcional — si no se envía, se guarda como NULL
  estadoNuevo: EstadoEquipo;
}
```

---

## 3. usePostClase.ts — Cambios necesarios

### 3.1 Fetch inicial: agregar descartes e historial existentes

Dentro del `useEffect` de fetch, agregar dos llamadas paralelas (además de `pedido` y `recursos`):

```ts
const [movimientos, historialEquipos] = await Promise.all([
  apiStock.getMovimientosByPedido(pedidoData.id),
  apiEquipos.getHistorialByPedido(pedidoData.id),
]);
```

A partir de `movimientos` (array de `MovimientoStock` con `tipo: "rotura" | "expirado"`), poblar el Map `descartes`:

```ts
const map = new Map<number, DescartesMaterial>();
for (const m of movimientos) {
  const entrada = { movimientoId: m.id, cantidad: m.cantidad };
  const prev = map.get(m.recursoId) ?? {};
  map.set(m.recursoId, { ...prev, [m.tipo]: entrada });
}
setDescartes(map);
```

A partir de `historialEquipos` (array de `EquipoHistorial`), poblar un nuevo estado `Map<number, EquipoHistorial>` claveado por `equipoId` para saber qué equipos ya fueron reportados.

### 3.2 Nuevo estado: `historialEquiposMap`

```ts
const [historialEquiposMap, setHistorialEquiposMap] = useState<Map<number, EquipoHistorial>>(new Map());
```

### 3.3 `handleConfirmarDescarte` — ajustar payloads

- **Crear**: Pasar `pedidoId` en el payload:
  ```ts
  const nuevo = await apiStock.createMovimiento({
    recursoId,
    tipo: tipo as TipoMovimientoStock,
    cantidad,
    pedidoId: pedido!.id,
  });
  ```
- **Editar**: Usar solo `{ cantidad }`:
  ```ts
  await apiStock.updateMovimiento(existente.movimientoId, { cantidad });
  ```
- El `movimientoId` ya está disponible en `existente.movimientoId`; no hace falta devolverlo del backend, pero si el backend lo retorna, usarlo.

### 3.4 `handleConfirmarCambioEstado` — usar historial

En lugar de `apiEquipos.updateEstado`, usar:

```ts
const historialExistente = historialEquiposMap.get(equipoTarget.id);
if (historialExistente) {
  await apiEquipos.updateHistorial(historialExistente.id, { estadoNuevo: estadoPendiente });
} else {
  const nuevo = await apiEquipos.createHistorial({
    equipoId: equipoTarget.id,
    pedidoId: pedido!.id,
    estadoNuevo: estadoPendiente,
  });
  setHistorialEquiposMap(prev => { const m = new Map(prev); m.set(equipoTarget.id, nuevo); return m; });
}
```

Luego actualizar `instancias` según la respuesta (o directamente con el nuevo estado).

### 3.5 Exponer `historialEquiposMap` para componentes

Agregar `historialEquiposMap` al return del hook para que `EquiposEstadoTable` y `PostClase.tsx` puedan consultar si un equipo ya fue reportado.

---

## 4. EquiposEstadoTable.tsx — Usar historial en lugar de estado actual

Cambiar la lógica de `yaReportado`:

- **Antes**: `inst.estado !== "disponible"` (dependía del estado real del equipo).
- **Después**: Recibir `historialEquiposMap` via props y verificar `historialEquiposMap.has(inst.id)`.
- Si el equipo tiene un registro en el historial del pedido, mostrar "Reportado" con el chip del estado al que cambió.
- Si no tiene historial y su estado actual es `disponible`, mostrar los botones "Mantenimiento" / "Fuera de servicio".
- Si no tiene historial pero su estado actual ya no es `disponible` (vino así al pedido), igual permitir reportar (sobreescribir).

Nuevas props sugeridas:

```ts
interface EquiposEstadoTableProps {
  equiposPedido: RecursoResponse[];
  instancias: EquipoInstancia[];
  historialEquiposMap: Map<number, EquipoHistorial>;
  getNombreTipo: (recursoId: number) => string;
  onReportar: (instancia: EquipoInstancia, estado: EstadoEquipo) => void;
}
```

---

## 5. PostClase.tsx — Pasar nuevas props

- Pasar `historialEquiposMap` al `EquiposEstadoTable`.
- El resto del orquestador se mantiene igual.

---

## 6. EstadoEquipoDialog.tsx — Sin cambios

El diálogo solo llama a `onConfirmar()`; la lógica de crear/editar historial está en el hook.

---

## 7. DescarteDialog.tsx — Sin cambios

El diálogo sigue recibiendo `onConfirmar(cantidad)`; la lógica de crear/editar movimiento está en el hook.

---

## Resumen de cambios por archivo

| Archivo | Cambio |
|---------|--------|
| `types.ts` | Agregar `EquipoHistorial`, `CreateEquipoHistorialPayload`, `UpdateEquipoHistorialPayload` |
| `services/api.ts` | Agregar `apiStock.getMovimientosByPedido`, ajustar payloads de create/update movimiento, agregar `apiEquipos.createHistorial`, `apiEquipos.updateHistorial`, `apiEquipos.getHistorialByPedido` |
| `hooks/usePostClase.ts` | Fetch inicial de movimientos + historial, poblar Maps al inicio, ajustar `handleConfirmarDescarte` (pedidoId, solo cantidad), reemplazar `handleConfirmarCambioEstado` por historial, exponer `historialEquiposMap` |
| `components/PostClase/EquiposEstadoTable.tsx` | Recibir `historialEquiposMap` prop, cambiar lógica `yaReportado` |
| `pages/PostClase.tsx` | Pasar `historialEquiposMap` al `EquiposEstadoTable` |

---

## 8. Historial de equipos en GestionRecursos

### 8.1 api.ts — Nuevo método

- **`apiEquipos.getHistorialByEquipo(equipoId)`**: `GET /equipos/:equipoId/historial` para obtener todo el historial de cambios de un equipo específico (sin filtrar por pedido).

### 8.2 types.ts — Tipo `EquipoHistorial`

```ts
export interface EquipoHistorial {
  id: number;
  equipoId: number;
  pedidoId: number | null;  // nullable — NULL cuando es cambio automático
  estadoNuevo: EstadoEquipo;
  createdAt: string;
  updatedAt: string;
}
```

(ya agregado en el punto 2, pero usado también acá; el tipo debe reflejar `pedidoId: number | null`)

### 8.3 HistorialEquipoDialog — Nuevo componente

Crear `components/GestionRecursos/HistorialEquipoDialog.tsx`:
- Diálogo que recibe `open`, `equipoId`, `equipoNombre`, `onClose`.
- Al abrirse, fetchea `apiEquipos.getHistorialByEquipo(equipoId)`.
- Muestra tabla con columnas: Pedido (#id), Estado, Fecha.
- Loading state mientras se carga.
- Mensaje "Sin cambios" si no hay historial.

### 8.4 EquiposTabla.tsx — Botón Ver historial

- Agregar prop `onHistorial: (equipoId: number, nombre: string) => void`.
- En la columna Acciones, agregar un `IconButton` con `History` antes de editar/eliminar.
- Tooltip: "Ver historial".

### 8.5 GestionRecursos.tsx — Wire del diálogo

- Importar `HistorialEquipoDialog` desde `../components/GestionRecursos`.
- Agregar estado local: `historialEquipoId: number | null`, `historialEquipoNombre: string`.
- Pasar `onHistorial` al `EquiposTablaComp`:
  ```tsx
  onHistorial={(id, nombre) => { setHistorialEquipoId(id); setHistorialEquipoNombre(nombre); }}
  ```
- Renderizar `HistorialEquipoDialog` al final del JSX:
  ```tsx
  <HistorialEquipoDialog
    open={historialEquipoId !== null}
    equipoId={historialEquipoId ?? 0}
    equipoNombre={historialEquipoNombre}
    onClose={() => setHistorialEquipoId(null)}
  />
  ```

### 8.6 Barrel export

Agregar en `components/GestionRecursos/index.ts`:
```ts
export { HistorialEquipoDialog } from "./HistorialEquipoDialog";
```

### Resumen de cambios — GestionRecursos

| Archivo | Cambio |
|---------|--------|
| `types.ts` | Agregar `EquipoHistorial` (ya listado arriba) |
| `services/api.ts` | Agregar `apiEquipos.getHistorialByEquipo` |
| `components/GestionRecursos/HistorialEquipoDialog.tsx` | Nuevo componente (diálogo con tabla de historial) |
| `components/GestionRecursos/EquiposTabla.tsx` | Nueva prop `onHistorial`, botón `History` por fila |
| `components/GestionRecursos/index.ts` | Exportar `HistorialEquipoDialog` |
| `pages/GestionRecursos.tsx` | Agregar estado + handler + render del diálogo |
