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

## 3. historial_equipos — registro de cambios de estado ✅

### 3.1 types.ts — Interfaces de historial de equipos ✅

- [x] `EquipoHistorial` interface con `id`, `equipoId`, `pedidoId`, `estadoNuevo`, `comentario?`, `usosRestantes?`, `createdAt`, `updatedAt`
- [x] `CreateEquipoHistorialPayload` interface con `comentario?` y `usosRestantes?` opcionales
- [x] `UpdateEquipoHistorialPayload` interface con `comentario?` y `usosRestantes?` opcionales

### 3.2 api.ts — Endpoints de historial

- [x] **`apiEquipos.createHistorial(data)`**: `POST /equipos/historial`
- [x] **`apiEquipos.updateHistorial(id, data)`**: `PUT /equipos/historial/:id`
- [x] **`apiEquipos.getHistorialByPedido(pedidoId)`**: `GET /equipos/historial?pedidoId=:id`
- [x] **`apiEquipos.getHistorialByEquipo(equipoId)`**: `GET /equipos/:equipoId/historial`

### 3.3 usePostClase.ts — Historial de equipos

- [x] Fetch inicial de `apiEquipos.getHistorialByPedido(pedidoData.id)`
- [x] Poblar `historialEquiposMap` (Map claveado por `equipoId`)
- [x] En `handleConfirmarCambioEstado`, usar historial en lugar de `apiEquipos.updateEstado`
- [x] Exponer `historialEquiposMap` en el return del hook

### 3.4 EquiposEstadoTable.tsx — Usar historial en lugar de estado actual

- [x] Recibir `historialEquiposMap` via props
- [x] Cambiar lógica de `yaReportado`: usar `historialEquiposMap.has(inst.id)` en lugar de `inst.estado !== "disponible"`
- [x] Mostrar "Reportado" con chip del estado al que cambió si tiene historial

### 3.5 EstadoEquipoDialog.tsx ✅

- [x] Sin cambios. El diálogo solo llama a `onConfirmar()`.

### 3.6 PostClase.tsx — Pasar nuevas props

- [x] Pasar `historialEquiposMap` al `EquiposEstadoTable`

### 3.7 Historial de equipos en GestionRecursos ✅

#### 3.7.1 HistorialEquipoDialog — Nuevo componente

- [x] Crear `components/GestionRecursos/HistorialEquipoDialog.tsx`
- [x] Diálogo que fetchea historial por equipo y muestra tabla
- [x] Columna "Usos restantes" agregada entre "Estado nuevo" y "Pedido"

#### 3.7.2 EquiposTabla.tsx — Botón Ver historial

- [x] Agregar prop `onHistorial`
- [x] Botón `History` en columna Acciones

#### 3.7.3 GestionRecursos.tsx — Wire del diálogo

- [x] Importar y renderizar `HistorialEquipoDialog`
- [x] Estado local para equipo seleccionado

#### 3.7.4 Barrel export

- [x] Exportar `HistorialEquipoDialog` desde `index.ts`

---

## 4. Documentación Swagger (N/A para frontend)

Sin cambios. La documentación Swagger es responsabilidad del backend.

---

## Resumen de cambios por archivo

| Archivo | Estado | Cambio |
|---------|--------|--------|
| `types.ts` | ✅ Completo | Agregar `EquipoHistorial`, `CreateEquipoHistorialPayload`, `UpdateEquipoHistorialPayload` |
| `services/api.ts` | ✅ Completo | `apiStock.getMovimientosByPedido` ✅ — `apiEquipos.*Historial*` ✅ |
| `hooks/usePostClase.ts` | ✅ Completo | Descartes completo ✅ — Historial equipos ✅ |
| `components/PostClase/DescarteDialog.tsx` | ✅ Completo | Toggle, auto-switch, close button, error Chip, closing state, selector edificio |
| `components/PostClase/MaterialesDescarteTable.tsx` | ✅ Completo | Edit icon siempre visible |
| `components/PostClase/EquiposEstadoTable.tsx` | ✅ Completo | Recibir `historialEquiposMap`, cambiar lógica `yaReportado` |
| `components/PostClase/EstadoEquipoDialog.tsx` | ✅ Completo | Sin cambios |
| `pages/PostClase.tsx` | ✅ Completo | Pasar `historialEquiposMap`, Snackbar bottom-left |
| `components/GestionRecursos/HistorialEquipoDialog.tsx` | ✅ Completo | Nuevo componente + columna Usos restantes |
| `components/GestionRecursos/EquiposTabla.tsx` | ✅ Completo | Botón `History` color secondary, Editar color primary |
| `components/GestionRecursos/LaboratoriosTabla.tsx` | ✅ Completo | Editar color primary |
| `components/GestionRecursos/EdificiosTabla.tsx` | ✅ Completo | Editar color primary |
| `components/GestionRecursos/index.ts` | ✅ Completo | Export |
| `pages/GestionRecursos.tsx` | ✅ Completo | Wire del diálogo, persistencia de pestaña en localStorage |

---

## 5. UX — Snackbar y uniformidad visual ✅

### 5.1 Snackbar en PostClase
- [x] Posición del Snackbar cambiada a `bottom-left` (era `bottom-center`).

### 5.2 Colores de botones uniformes en Gestion Recursos
- [x] **Editar**: `color="primary"` en EquiposTabla, LaboratoriosTabla, EdificiosTabla (RecursosTabla ya lo tenía).
- [x] **Historial**: `color="secondary"` en EquiposTabla (RecursosTabla ya lo tenía).

### 5.3 Persistencia de pestaña activa
- [x] Se guarda el índice de la pestaña en `localStorage` con clave `gestionRecursos_tab`.
- [x] Al cargar la página se restaura la última pestaña seleccionada.

---

## 6. Tests — Página PostClase ✅

### 6.1 Tests de componentes PostClase

- [x] `EstadoEquipoDialog.test.tsx` — Verificar que el diálogo se abre con el estado actual, permite seleccionar nuevo estado y comentario, y llama a `onConfirmar` con los datos correctos.
- [x] `EquiposEstadoTable.test.tsx` — Verificar que muestra "Reportar" cuando no hay historial, "Reportado" con chip de color cuando hay historial, y que el botón "Reportado" abre el diálogo.
- [x] `DescarteDialog.test.tsx` — Verificar ToggleButtonGroup para Crear/Editar/Eliminar, selección de edificio, validación de cantidad, y llamadas a `onCrear`/`onEditar`/`onEliminar`.
- [x] `MaterialesDescarteTable.test.tsx` — Verificar que muestra "Sin registro" Chip cuando no hay entradas y botón de editar cuando existen.
- [x] `SeccionRecursos.test.tsx` — Verificar que muestra recursos agrupados por tipo con sus cantidades.

### 6.2 Tests del hook usePostClase ✅

- [x] `usePostClase.test.ts` — Mockear llamadas API y verificar que `handleConfirmarCambioEstado` crea/edita historial correctamente, `handleConfirmarDescarte` crea/edita/elimina movimientos, y `handleEliminarHistorial` elimina historial y revierte estado del equipo.
# Frontend - Reactivos preparados a partir de Sustancias Básicas

## Resumen
Al crear/editar un recurso de tipo `reactivo`, el usuario puede indicar si requiere preparación (checkbox) y, de ser así, seleccionar una o más `sustancias_basicas` con sus cantidades.

---

## Cambios necesarios

### 1. ✅ Tareas de preparación — sub-items de sustancias básicas

**Implementado en sesión actual.**

Cuando una tarea de preparación involucra un reactivo con `requierePreparacion`, ahora se muestran sub-items debajo con el desglose de sustancias básicas y sus cantidades.

**Archivos modificados:**
- `types.ts` — `recursoId` en `Tarea`, `CreateTareaBatchPayload`, interfaz `ReactivoSustancia`
- `services/api.ts` — `apiReactivosSustancias.getByReactivo()`
- `components/TareaItem.tsx` — Sub-items indentados con estilo
- `pages/TareasPedido.tsx` — Fetch de sustancias por tarea, cálculo de cantidades derivadas, pass a TareaItem

### 2. ⏳ Gestión de Recursos — Pestaña "Sustancias Básicas" para CRUD

**Pendiente.**

Agregar en la página `GestionRecursos.tsx` una nueva pestaña "Sustancias Básicas" (junto a Materiales, Reactivos, Equipos) que permita crear, editar y eliminar recursos de tipo `sustancia_basica`. Reutilizar el componente `RecursosTabla` existente con `tipoId="sustancia_basica"`. El backend ya soporta esto: `/recursos/agrupados` devuelve `sustanciasBasicas`.

### 3. ⏳ Gestión de Recursos — Vincular sustancias a un reactivo con preparación

**Pendiente.**

En el diálogo de crear/editar un recurso de tipo `reactivo`, cuando el usuario marque `requierePreparacion = true`, mostrar una sección adicional "Sustancias básicas requeridas" con:

- Dropdown para seleccionar una sustancia básica (cargado desde `/recursos/agrupados` → `sustanciasBasicas`)
- Input numérico para la cantidad necesaria por unidad (min 0.01, step 0.01)
- Botón "Agregar" para añadir a la lista
- Lista de sustancias vinculadas con opción a eliminar
- Validar que no se duplique la misma sustancia

**Guardado:** Al crear el recurso:
1. `POST /recursos` con `requierePreparacion = true`
2. Por cada sustancia vinculada, `POST /reactivos-sustancias` con `{ reactivoId, sustanciaId, cantidad }`

Al editar: eliminar vínculos viejos vía `DELETE /reactivos-sustancias/:id` y crear los nuevos.

### 4. ⏳ Detalle de recurso (`DetalleRecurso` o página similar)

Cuando se visualiza un recurso de tipo `reactivo` con `requierePreparacion = true`, mostrar la lista de sustancias básicas que lo componen.

- GET `/reactivos-sustancias/reactivo/:reactivoId` para obtener los ingredientes
- Renderizar tabla: Sustancia, Cantidad

Para sustancias básicas, mostrar en qué reactivos se utilizan (opcional).

### 5. ✅ Tipos (types.ts)

```typescript
export interface ReactivoSustancia {
  id: number;
  reactivoId: number;
  sustanciaId: number;
  cantidad: number;
  reactivo?: Recurso;
  sustancia?: Recurso;
}
```

---

## Resumen de archivos a modificar

| Archivo | Cambio | Estado |
|---------|--------|--------|
| `src/types.ts` | Agregar `ReactivoSustancia` interface + `recursoId` en `Tarea` | ✅ |
| `src/services/api.ts` | Agregar `apiReactivosSustancias.getByReactivo()` | ✅ |
| `src/components/TareaItem.tsx` | Sub-items de sustancias básicas | ✅ |
| `src/pages/TareasPedido.tsx` | Fetch y display de sustancias en tareas | ✅ |
| `src/pages/GestionRecursos.tsx` | Agregar pestaña "Sustancias Básicas" con `RecursosTabla` | ⏳ |
| `src/components/GestionRecursos/RecursosTabla.tsx` | Vincular sustancias a reactivo con `requierePreparacion` | ⏳ |
| `src/components/GestionRecursos/RecursosTabla.tsx` | Sección dinámica "Sustancias básicas requeridas" en diálogo crear/editar reactivo | ⏳ |
| `src/pages/DetalleRecurso.tsx` | Mostrar ingredientes si es reactivo con preparación | ⏳ |

---

## Endpoints del backend a usar

| Método | Endpoint | Uso |
|--------|----------|-----|
| `GET` | `/reactivos-sustancias/reactivo/:reactivoId` | Obtener ingredientes de un reactivo ✅ |
| `POST` | `/reactivos-sustancias` | Crear vínculo reactivo ↔ sustancia |
| `DELETE` | `/reactivos-sustancias/:id` | Eliminar vínculo |
| `GET` | `/recursos/agrupados` | Obtener sustancias básicas disponibles para el dropdown |

---

# Frontend — Botón "Realizar mantenimiento" en Gestión de Equipos

> ⏳ **PENDIENTE**

## Resumen
Agregar un botón "Realizar mantenimiento" en la tabla de equipos (`EquiposTabla`) que solo aparezca cuando el equipo esté en estado `"mantenimiento"`. Al presionarlo, llama al endpoint `PATCH /equipos/:id/completar-mantenimiento`, el equipo vuelve a `"disponible"` y se resetear los usos restantes.

## Cambios necesarios

### 1. `services/api.ts` — Nuevo método

```typescript
completarMantenimiento: (id: number) =>
  fetchJson<Equipo>(`/equipos/${id}/completar-mantenimiento`, {
    method: 'PATCH',
  }),
```

Agregar dentro del objeto `apiEquipos`, después de `deleteHistorial` o al final.

### 2. `hooks/useGestionRecursos.ts` — Nuevo método `completarMantenimientoEquipo`

```typescript
const completarMantenimientoEquipo = async (id: number) => {
  try {
    await apiEquipos.completarMantenimiento(id);
    await inicializar(); // refrescar datos
  } catch (error) {
    console.error("Error al completar mantenimiento:", error);
  }
};
```

Agregar en el return del hook.

### 3. `components/GestionRecursos/EquiposTabla.tsx` — Botón en columna Acciones

- Agregar prop `onCompletarMantenimiento?: (id: number) => void`
- En cada fila, cuando `eq.estado === "mantenimiento"`, mostrar un botón con icono `BuildCheck` (o `CheckCircle`) y tooltip "Realizar mantenimiento"
- Al hacer click, llamar `onCompletarMantenimiento(eq.id)`

### 4. `pages/GestionRecursos.tsx` — Wired del botón

- Extraer `completarMantenimientoEquipo` del hook
- Pasarlo como prop `onCompletarMantenimiento` a `EquiposTablaComp`

## Resumen de archivos a modificar

| Archivo | Cambio | Estado |
|---------|--------|--------|
| `services/api.ts` | Agregar `apiEquipos.completarMantenimiento()` | ⏳ |
| `hooks/useGestionRecursos.ts` | Agregar `completarMantenimientoEquipo()` | ⏳ |
| `components/GestionRecursos/EquiposTabla.tsx` | Botón "Realizar mantenimiento" en filas con estado mantenimiento | ⏳ |
| `pages/GestionRecursos.tsx` | Wire del nuevo método al componente | ⏳ |
