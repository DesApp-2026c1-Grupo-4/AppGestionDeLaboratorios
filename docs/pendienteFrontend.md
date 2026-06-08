# Pendientes Frontend — PostClase

## 1. MovimientoStock — pedidoId opcional, edificio por descarte ✅

### 1.1 api.ts — Nuevos métodos y ajustes ✅

- [x] **`apiStock.createMovimiento`**: Agregar `pedidoId?: number` al payload.
- [x] **`apiStock.updateMovimiento`**: Cambiar el payload a solo `{ cantidad: number }` (el backend ya no recibe `tipo` ni `fecha`).
- [x] **`apiStock.getMovimientosByPedido(pedidoId)`**: Nuevo método `GET /stock/movimientos?pedidoId=:id` para obtener los movimientos de descarte existentes de un pedido.

### 1.2 usePostClase.ts — Fetch y payloads de descartes ✅

#### 1.2.1 Fetch inicial: agregar movimientos ✅

- [x] Dentro del `useEffect` de fetch, llamar `apiStock.getMovimientosByPedido(pedidoData.id)`.
- [x] A partir de `movimientos`, poblar el Map `descartes` agrupando por `(recursoId, tipo, edificioId)`.

#### 1.2.2 `handleConfirmarDescarte` — payloads ✅

- [x] **Crear**: Pasar `pedidoId` y `edificioId` en el payload.
- [x] **Editar**: Usar solo `{ cantidad }`.
- [x] El `movimientoId` ya está disponible en `existente.movimientoId`.

#### 1.2.3 Helpers de disponibilidad ✅

- [x] **`getEdificiosParaRecurso(recursoId)`**: Devuelve los edificios con movimientos `en_uso` para ese recurso.
- [x] **`getCantidadMaximaDescarte(recursoId, tipo)`**: Calcula la cantidad disponible restando registros del otro tipo.
- [x] **`getCantidadMaximaEnUso(recursoId)`**: Suma de todos los movimientos `en_uso` del recurso en el pedido.
- [x] **`getExistentesParaTipo(recursoId, tipo)`**: Devuelve las entradas de descarte existentes para un tipo.

### 1.3 DescarteDialog.tsx — Correcciones de UX ✅

#### 1.3.1 Acción manual (Crear/Editar) ✅

- [x] **Toggle siempre visible**: Ambos botones "Crear" y "Editar" se muestran siempre en el `ToggleButtonGroup`.
- [x] **Estados disabled**: Cada botón se deshabilita cuando la acción no es posible:
  - "Crear" → `!puedeCrear` (todos los edificios ya tienen un registro de ese tipo).
  - "Editar" → `!puedeEditar` (no hay registros existentes).
- [x] **Siempre arranca en "elegir"**: Se eliminó el auto-avance al formulario cuando hay un solo edificio.

#### 1.3.2 Auto-switch de modo ✅

- [x] Se agregó `useEffect` que cambia automáticamente al otro modo cuando el modo actual no tiene edificios disponibles.

#### 1.3.3 Cierre en la barra de título ✅

- [x] Botón `×` (`Close` icon) agregado al borde izquierdo del `DialogTitle` en ambos pasos (elegir y form).
- [x] Eliminados los botones "Cerrar" (paso elegir) y "Cancelar" (paso form) de `DialogActions`.

#### 1.3.4 Mensaje de error único como Chip ✅

- [x] **Sin duplicados**: Se eliminó el `helperText` con error y el `Box` con `WarningAmber` + `Typography`.
- [x] **Un solo Chip**: El error se muestra como un único `Chip` con icono `WarningAmber`, color `error`, variant `outlined`.
- [x] **Soporta múltiples líneas**: El Chip tiene `height: auto` y `whiteSpace: normal`.
- [x] **Guía normal**: Cuando no hay error, se muestra un `Chip` informativo con `Máx. X uds`.

#### 1.3.5 Flash al cerrar ✅

- [x] Se agregó estado `closing` que se activa en `handleClose()` antes de notificar al padre.
- [x] El contenido de error/guía solo se renderiza cuando `!closing`.

#### 1.3.6 Selector de edificio ✅

- [x] Al crear un descarte, el usuario selecciona de qué edificio proviene.
- [x] Los edificios disponibles son los que aparecen en los movimientos `en_uso` de ese recurso.

#### 1.3.7 Total por recurso ✅

- [x] La cantidad disponible para descartar es la suma de todos los movimientos `en_uso` de ese recurso en el pedido.

### 1.4 MaterialesDescarteTable.tsx ✅

- [x] Edit icon siempre visible cuando existen registros (early return en lugar de `&&`).

---

## 2. Editar cantidad de MovimientoStock — solo `{ cantidad }` ✅

### 2.1 api.ts ✅

- [x] **`apiStock.updateMovimiento(id, payload)`**: El payload debe ser solo `{ cantidad: number }`.

### 2.2 usePostClase.ts — `handleConfirmarDescarte` editar ✅

- [x] Al editar un descarte existente, enviar solo `{ cantidad }`.
- [x] No enviar `tipo`, `recursoId`, ni `edificioId` en la edición.

---

## 3. historial_equipos — registro de cambios de estado ❌

### 3.1 types.ts — Agregar tipo `EquipoHistorial`

- [ ] `EquipoHistorial` interface con `id`, `equipoId`, `pedidoId`, `estadoNuevo`, `comentario?`, `createdAt`, `updatedAt`
- [ ] `CreateEquipoHistorialPayload` interface con `comentario?` opcional

### 3.2 api.ts — Endpoints de historial

- [ ] **`apiEquipos.createHistorial(data)`**: `POST /equipos/historial`
- [ ] **`apiEquipos.updateHistorial(id, data)`**: `PUT /equipos/historial/:id`
- [ ] **`apiEquipos.getHistorialByPedido(pedidoId)`**: `GET /equipos/historial?pedidoId=:id`
- [ ] **`apiEquipos.getHistorialByEquipo(equipoId)`**: `GET /equipos/:equipoId/historial`

### 3.3 usePostClase.ts — Historial de equipos

- [ ] Fetch inicial de `apiEquipos.getHistorialByPedido(pedidoData.id)`
- [ ] Poblar `historialEquiposMap` (Map claveado por `equipoId`)
- [ ] En `handleConfirmarCambioEstado`, usar historial en lugar de `apiEquipos.updateEstado`
- [ ] Exponer `historialEquiposMap` en el return del hook

### 3.4 EquiposEstadoTable.tsx — Usar historial en lugar de estado actual

- [ ] Recibir `historialEquiposMap` via props
- [ ] Cambiar lógica de `yaReportado`: usar `historialEquiposMap.has(inst.id)` en lugar de `inst.estado !== "disponible"`
- [ ] Mostrar "Reportado" con chip del estado al que cambió si tiene historial

### 3.5 EstadoEquipoDialog.tsx ✅

- [x] Sin cambios. El diálogo solo llama a `onConfirmar()`.

### 3.6 PostClase.tsx — Pasar nuevas props

- [ ] Pasar `historialEquiposMap` al `EquiposEstadoTable`

### 3.7 Historial de equipos en GestionRecursos ❌

#### 3.7.1 HistorialEquipoDialog — Nuevo componente

- [ ] Crear `components/GestionRecursos/HistorialEquipoDialog.tsx`
- [ ] Diálogo que fetchea historial por equipo y muestra tabla

#### 3.7.2 EquiposTabla.tsx — Botón Ver historial

- [ ] Agregar prop `onHistorial`
- [ ] Botón `History` en columna Acciones

#### 3.7.3 GestionRecursos.tsx — Wire del diálogo

- [ ] Importar y renderizar `HistorialEquipoDialog`
- [ ] Estado local para equipo seleccionado

#### 3.7.4 Barrel export

- [ ] Exportar `HistorialEquipoDialog` desde `index.ts`

---

## 4. Documentación Swagger (N/A para frontend)

Sin cambios. La documentación Swagger es responsabilidad del backend.

---

## Resumen de cambios por archivo

| Archivo | Estado | Cambio |
|---------|--------|--------|
| `types.ts` | ❌ Pendiente | Agregar `EquipoHistorial`, `CreateEquipoHistorialPayload`, `UpdateEquipoHistorialPayload` |
| `services/api.ts` | ✅ Parcial | `apiStock.getMovimientosByPedido` ✅ — `apiEquipos.*Historial*` ❌ |
| `hooks/usePostClase.ts` | ✅ Parcial | Descartes completo ✅ — Historial equipos ❌ |
| `components/PostClase/DescarteDialog.tsx` | ✅ Completo | Toggle, auto-switch, close button, error Chip, closing state, selector edificio |
| `components/PostClase/MaterialesDescarteTable.tsx` | ✅ Completo | Edit icon siempre visible |
| `components/PostClase/EquiposEstadoTable.tsx` | ❌ Pendiente | Recibir `historialEquiposMap`, cambiar lógica `yaReportado` |
| `components/PostClase/EstadoEquipoDialog.tsx` | ✅ Completo | Sin cambios |
| `pages/PostClase.tsx` | ❌ Pendiente | Pasar `historialEquiposMap` |
| `components/GestionRecursos/HistorialEquipoDialog.tsx` | ❌ Pendiente | Nuevo componente |
| `components/GestionRecursos/EquiposTabla.tsx` | ❌ Pendiente | Botón `History` |
| `components/GestionRecursos/index.ts` | ❌ Pendiente | Export |
| `pages/GestionRecursos.tsx` | ❌ Pendiente | Wire del diálogo |
