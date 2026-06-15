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

### 3.3 usePostClase.ts — Historial de equipos ✅

- [x] Fetch inicial de `apiEquipos.getHistorialByPedido(pedidoData.id)`
- [x] En `handleConfirmarCambioEstado`, usar historial en lugar de `apiEquipos.updateEstado`
- [x] **CORRECCIÓN**: `GET /equipos/historial?pedidoId=:id` ahora puede devolver hasta 2 registros por equipo (1 reporte + 1 mantenimiento completado). Almacenar TODOS los registros separados en:
  - `reportesEquiposMap`: registros con `estadoNuevo !== "disponible"`.
  - `completadosEquiposMap`: registros con `estadoNuevo === "disponible"`.
- [x] **NUEVO**: Agregar `completarMantenimientoEquipo(id)` que llama al PATCH y **refetchea** `getHistorialByPedido` para reconstruir ambos maps con los IDs reales del backend (ya no crea un completado local con `id: 0`).
- [x] **NUEVO**: Agregar `handleEliminarCompletado(historialId, equipoId)` que elimina historial y **refetchea** `getHistorialByPedido` para que el reporte vuelva a `reportesEquiposMap` (ya no setea `inst.estado` manualmente).
- [x] **CORRECCIÓN**: `handleEliminarHistorial` ahora usa `reportesEquiposMap` y refresca `inst.estado` a `"disponible"`.
- [x] Exponer `reportesEquiposMap`, `completadosEquiposMap`, `completarMantenimientoEquipo`, `handleEliminarCompletado` en el return del hook.

### 3.4 EquiposEstadoTable.tsx — Botones de acción ✅

- [x] Prop `historialEquiposMap` reemplazada por `reportesEquiposMap` y `completadosEquiposMap`.
- [x] **2 botones** siempre visibles: "Reportar"/"Reportado" y "Mantenimiento" (se eliminó "Deshacer").
- [x] **"Reportar"/"Reportado"**: `disabled={!!completado}`. Si hay reporte, cambia a "Reportado" con color según `estadoNuevo`, habilitado para editar.
- [x] **"Mantenimiento"** (icono `CheckCircle`): siempre habilitado. Abre `ConfirmarMantenimientoDialog` con modo "completar" o "deshacer" según exista completado.
- [x] Chip: muestra `reporte.estadoNuevo` si hay reporte ("Mantenimiento" / "Fuera de servicio"), o `inst.estado` si no hay reporte ("Disponible" / etc.).

### 3.5 EstadoEquipoDialog.tsx — Corrección de key ✅

- [x] Se eliminó el `key` interno del `<Dialog>` y se movió al componente padre (`PostClase.tsx`), para que `useState(comentarioInicial)` se reinicie al editar un reporte y el comentario se precargue correctamente.

### 3.6 ConfirmarMantenimientoDialog.tsx — Nuevo componente ✅

- [x] Diálogo de confirmación con dos modos:
  - `"completar"`: "¿Confirmás que el mantenimiento fue realizado?" → botón "Confirmar mantenimiento"
  - `"deshacer"`: "¿Eliminar el registro de mantenimiento completado?" → botón "Eliminar registro"

### 3.7 PostClase.tsx — Wire de props y diálogos ✅

- [x] Pasar `reportesEquiposMap`, `completadosEquiposMap`, `completarMantenimientoEquipo` al `EquiposEstadoTable`.
- [x] El callback `onCompletarMantenimiento` determina el modo dinámicamente según `completadosEquiposMap.has(inst.id)`.
- [x] Estado `mantenimientoConfirm` que controla `ConfirmarMantenimientoDialog`.
- [x] En `handleReportarEquipo`, usa `reportesEquiposMap.get(inst.id)`.

### 3.9 usePostClase.ts — refreshInstancias para estado consistente ✅

- [x] Se extrajo el helper `refreshInstancias` que refetchea `apiReservas.getByPedido(pedido.id)` para obtener el estado real de los equipos desde el backend.
- [x] Se usa en `handleConfirmarCambioEstado`, `handleEliminarHistorial`, `completarMantenimientoEquipo` y `handleEliminarCompletado`, reemplazando actualizaciones locales hardcodeadas de `inst.estado`.

### 3.10 Historial de equipos en GestionRecursos ✅

#### 3.10.1 HistorialEquipoDialog — Nuevo componente

- [x] Crear `components/GestionRecursos/HistorialEquipoDialog.tsx`
- [x] Diálogo que fetchea historial por equipo y muestra tabla
- [x] Columna "Usos restantes" agregada entre "Estado nuevo" y "Pedido"

#### 3.10.2 EquiposTabla.tsx — Botón Ver historial

- [x] Agregar prop `onHistorial`
- [x] Botón `History` en columna Acciones

#### 3.10.3 GestionRecursos.tsx — Wire del diálogo

- [x] Importar y renderizar `HistorialEquipoDialog`
- [x] Estado local para equipo seleccionado

#### 3.10.4 Barrel export

- [x] Exportar `HistorialEquipoDialog` desde `index.ts`

---

## 4. Documentación Swagger (N/A para frontend)

Sin cambios. La documentación Swagger es responsabilidad del backend.

---

## Resumen de cambios por archivo

| Archivo | Estado | Cambio |
|---------|--------|--------|
| `types.ts` | ✅ Completo | Agregar `EquipoHistorial`, `CreateEquipoHistorialPayload`, `UpdateEquipoHistorialPayload`; `StockRecurso` con `esDerivado` y `sustancias` |
| `services/api.ts` | ✅ Completo | `apiStock.getMovimientosByPedido` ✅ — `apiEquipos.*Historial*` ✅ |
| `hooks/usePostClase.ts` | ✅ Completo | Descartes completo ✅ — Historial equipos ✅ |
| `components/PostClase/DescarteDialog.tsx` | ✅ Completo | Toggle, auto-switch, close button, error Chip, closing state, selector edificio |
| `components/PostClase/MaterialesDescarteTable.tsx` | ✅ Completo | Edit icon siempre visible |
| `components/PostClase/EquiposEstadoTable.tsx` | ✅ Completo | Recibir `historialEquiposMap`, cambiar lógica `yaReportado` |
| `components/PostClase/EstadoEquipoDialog.tsx` | ✅ Completo | Sin cambios |
| `pages/PostClase.tsx` | ✅ Completo | Pasar `historialEquiposMap`, Snackbar bottom-left |
| `components/GestionRecursos/HistorialEquipoDialog.tsx` | ✅ Completo | Nuevo componente + columna Usos restantes |
| `components/GestionRecursos/EquiposTabla.tsx` | ✅ Completo | Botón `History` color secondary, Editar color primary, Snackbar global |
| `components/GestionRecursos/LaboratoriosTabla.tsx` | ✅ Completo | Editar color primary, Snackbar global |
| `components/GestionRecursos/EdificiosTabla.tsx` | ✅ Completo | Editar color primary, Snackbar global |
| `types.ts` | ✅ Completo | Agregar `EquipoHistorial`, `CreateEquipoHistorialPayload`, `UpdateEquipoHistorialPayload` |
| `services/api.ts` | ✅ Completo | `apiStock.getMovimientosByPedido` ✅ — `apiEquipos.*Historial*` ✅ — `apiEquipos.completarMantenimiento` (con `pedidoId` opcional) ✅ |
| `hooks/usePostClase.ts` | ✅ Completo | Descartes ✅ — Separar historial en 2 Maps ✅ — `completarMantenimientoEquipo` ✅ — `handleEliminarCompletado` ✅ — `refreshInstancias()` para estado consistente desde backend ✅ |
| `hooks/useGestionRecursos.ts` | ✅ Completo | `refreshEquiposDetallados()` ✅ — historial con `tipo: "ingreso"` en creación ✅ — `tipo: "arreglo"` en edición ✅ |
| `components/PostClase/DescarteDialog.tsx` | ✅ Completo | Toggle, auto-switch, close button, error Chip, closing state, selector edificio |
| `components/PostClase/MaterialesDescarteTable.tsx` | ✅ Completo | Edit icon siempre visible |
| `components/PostClase/EquiposEstadoTable.tsx` | ✅ Completo | Ambos Maps + 2 botones siempre visibles (Reportar y Mantenimiento) + chip con estado real |
| `components/PostClase/ConfirmarMantenimientoDialog.tsx` | ✅ Completo | Nuevo componente — modal de confirmación con modos completar/deshacer |
| `components/PostClase/EstadoEquipoDialog.tsx` | ✅ Completo | Corrección de key para precargar comentario al editar |
| `pages/PostClase.tsx` | ✅ Completo | Wire de Maps, diálogos, manejo dinámico de modo mantenimiento |
| `components/GestionRecursos/HistorialEquipoDialog.tsx` | ✅ Completo | Nuevo componente + columna Usos restantes + chip tipo con `variant="outlined"` + valores `arreglo`/`ingreso` ✅ |
| `components/GestionRecursos/EquiposTabla.tsx` | ✅ Completo | Botón `History` color secondary, Editar color primary |
| `components/GestionRecursos/LaboratoriosTabla.tsx` | ✅ Completo | Editar color primary |
| `components/GestionRecursos/EdificiosTabla.tsx` | ✅ Completo | Editar color primary |
| `components/GestionRecursos/index.ts` | ✅ Completo | Export |
| `pages/GestionRecursos.tsx` | ✅ Completo | Wire del diálogo, persistencia de pestaña en localStorage |
| `hooks/useGestionRecursos.ts` | ✅ Completo | `actualizarStock` re-fetchea todo el stock desde API; `actualizarStockRecurso` reemplaza entradas |
| `components/GestionRecursos/RecursosTabla.tsx` | ✅ Completo | `getStock` con `Number()`; dialog espera API antes de abrir |
| `components/GestionRecursos/StockByEdificioDialog.tsx` | ✅ Completo | `handleApply` async con loading; `onGuardar` devuelve `Promise<void>`; composición busca `esDerivado` |
| `utils/transformaciones.ts` | ✅ Completo | `Stock` y `toLocalStock` preservan `esDerivado` y `sustancias` |
| `hooks/useHistorialStock.ts` | ✅ Completo | Quitado `stockReservado`; permitido `sustancia_basica`; `Number()` en acumuladores |
| `components/HistorialStock/HistorialStockView.tsx` | ✅ Completo | Quitada card "Stock reservado"; header soporta `sustancia_basica` y subtitle multi-edificio/reactivo con prep; `HistorialStockTabla` oculta columna Edificio via `ocultarEdificio`; sin tooltips |
| `pages/HistorialStock.tsx` | ✅ Completo | Quitado `stockReservado`; edificios como array; secciones por edificio condicionales para reactivos con prep |
| `utils/historialStock.ts` | ✅ Completo | Quitado `stockReservado` de PDF; `Number()` en acumuladores; resumen general 2×2 |
| `backend src/modules/stock/stock.service.ts` | ✅ Completo | `getStockConDetalles` siempre devuelve ruta derivada para reactivos con preparación |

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
---

## 6. Columna `tipo` en historial_equipos — visualización en frontend

### Resumen
Agregar la columna `tipo` (`"uso"`, `"desperfecto"`, `"mantenimiento"`) en todos los componentes que muestran el historial de equipos. Además, enviar `tipo` al crear registros de historial desde PostClase.

### 6.1 types.ts — Interfaces ✅

- [x] `EquipoHistorial`: Agregar `tipo?: 'uso' | 'desperfecto' | 'mantenimiento' | 'arreglo' | 'ingreso'`
- [x] `CreateEquipoHistorialPayload`: Agregar `tipo?: 'uso' | 'desperfecto' | 'mantenimiento' | 'arreglo' | 'ingreso'`
- [x] `UpdateEquipoHistorialPayload`: Agregar `tipo?: 'uso' | 'desperfecto' | 'mantenimiento' | 'arreglo' | 'ingreso'`

### 6.2 services/api.ts ✅

- [x] Sin cambios. El `tipo` viaja dentro del body de `createHistorial` / `updateHistorial`. Ya está tipado por `CreateEquipoHistorialPayload`.

### 6.3 hooks/usePostClase.ts ✅

#### `handleConfirmarCambioEstado(estado, comentario)`:
- [x] Al **crear** historial (`apiEquipos.createHistorial`), pasar `tipo: "desperfecto"`:
  ```typescript
  nuevo = await apiEquipos.createHistorial({
    equipoId: equipoTarget.id,
    pedidoId: pedido.id,
    estadoNuevo: estado,
    comentario,
    tipo: "desperfecto",
  });
  ```
- [x] Al **editar** historial (`apiEquipos.updateHistorial`), no es necesario pasar `tipo` (el backend lo mantiene del registro original).

#### `completarMantenimientoEquipo(equipoId)`:
- [x] Sin cambios. La creación del historial con `tipo: "mantenimiento"` la maneja el backend en `completarMantenimiento`.

### 6.4 Components — Visualización de `tipo` ✅

#### 6.4.1 HistorialEquipoDialog.tsx (Gestión de Recursos) ✅

- [x] Agregar columna "Tipo" entre "Estado nuevo" y "Usos restantes".
- [x] Mapear valor a etiqueta human-readable + Chip coloreado:
  - `"uso"` → `Chip "Uso"` color `info`
  - `"desperfecto"` → `Chip "Desperfecto"` color `error`
  - `"mantenimiento"` → `Chip "Mantenimiento"` color `warning`
  - `"arreglo"` → `Chip "Arreglo"` color `success`
  - `"ingreso"` → `Chip "Ingreso"` color `primary`
- [x] Chip de tipo usa `variant="outlined"` con `fontWeight: 500` para distinguirlo visualmente del chip de estado (que es filled).
- [x] Si `tipo` no está presente (registros legacy), mostrar `"—"`.

#### 6.4.2 EquiposEstadoTable.tsx (PostClase) — Eliminar verificación de último registro ✅

Con la nueva lógica del backend (`remove()` revierte al registro más reciente), ya no es necesario validar que el registro sea el último para habilitar/deshabilitar botones.

- [x] Eliminar `ultimoIdPorEquipo` (useMemo), variable `esUltimoReporte` y `esUltimoCompletado`.
- [x] Eliminar prop `historialEquipos` (ya no se usa).
- [x] Simplificar `disabled` en botón "Reportar"/"Reportado":
  ```typescript
  disabled={!!completado}
  ```
- [x] Simplificar `disabled` en botón "Mantenimiento"/"Completado":
  ```typescript
  disabled={!reportado || reporte?.estadoNuevo === "fuera_servicio" || (!completado && inst.estado !== "mantenimiento")}
  ```
- [x] Simplificar `Tooltip` de "Mantenimiento" eliminando referencias a "último registro".

#### 6.4.3 EstadoEquipoDialog.tsx (PostClase) ✅

- [x] Sin cambios UI. El `tipo: "desperfecto"` se envía al crear/editar el reporte en el hook.

### 6.5 Páginas adicionales que usen `HistorialEquipoDialog` ✅

- [x] Verificar que todas las páginas que importan y usan `HistorialEquipoDialog` muestren correctamente la nueva columna "Tipo".

### Resumen de cambios — Item 6 (Frontend)

| Archivo | Cambio | Estado |
|---------|--------|--------|
| `src/types.ts` | Agregar `tipo` en `EquipoHistorial`, `CreateEquipoHistorialPayload`, `UpdateEquipoHistorialPayload` (extendido a 5 valores: `uso, desperfecto, mantenimiento, arreglo, ingreso`) | ✅ |
| `src/hooks/usePostClase.ts` | `handleConfirmarCambioEstado` — pasar `tipo: "desperfecto"` al crear historial | ✅ |
| `src/components/GestionRecursos/HistorialEquipoDialog.tsx` | Agregar columna "Tipo" con Chip coloreado (`variant="outlined"` para distinguir de estado) + valores `arreglo`/`ingreso` | ✅ |

---

## 7. Gestión de Recursos — Estado de equipo simplificado ✅

### Resumen
Simplificar el manejo del estado (`estado`) de los equipos en la Gestión de Recursos:
- Al **crear** un equipo o tipo de equipo, el estado siempre es `"disponible"` (sin selector).
- Al **editar** un equipo, no se permite cambiar el estado libremente.
- Solo se permite marcar como `"disponible"` si el estado actual es `"fuera_servicio"`, mediante un checkbox.

### 7.1 EquipoDialog.tsx — Eliminar selector de estado en creación, checkbox condicional en edición ✅

- [x] **Importar `Checkbox`** desde `@mui/material`.
- [x] **Modo creación (`isEdit = false`)**: Eliminar el `<TextField select>` de estado. El campo `inst.estado` siempre es `"disponible"` (definido en `emptyInst`). No hay forma de cambiarlo.
- [x] **Modo edición (`isEdit = true`)**: Reemplazar el `<TextField select>` de estado por un `FormControlLabel` con `Checkbox` que solo se muestra cuando el estado inicial es `"fuera_servicio"`:
  ```tsx
  {isEdit && estadoInicial === "fuera_servicio" && (
    <FormControlLabel
      control={
        <Checkbox
          checked={inst.estado === "disponible"}
          onChange={e => setInst(f => ({ ...f, estado: e.target.checked ? "disponible" as Equipo["estado"] : "fuera_servicio" as Equipo["estado"] }))}
        />
      }
      label="Disponible"
    />
  )}
  ```
- [x] El campo "Comentario sobre el cambio de estado" se mantiene y se muestra cuando `inst.estado !== estadoInicial` (útil al marcar como disponible).

### 7.2 useGestionRecursos.ts — Historial con tipo y refresh liviano ✅

- `crearEquipo` y `crearEquipoConNuevoRecurso`: Crean historial con `tipo: "ingreso"` (registra el ingreso del nuevo equipo al sistema).
- `editarEquipo`: Cuando cambia estado de `"fuera_servicio"` a `"disponible"`, crea historial con `tipo: "arreglo"`.
- **`refreshEquiposDetallados()`**: Nuevo helper que refetchea `apiEquipos.getDetallados()` y solo actualiza `equiposDetallados` (sin tocar `loading` ni otros estados). Reemplaza a `inicializar()` en todos los handlers de equipos (crear, editar, eliminar) para evitar el `CircularProgress` que cubría toda la página.

### 7.3 Sin cambios en tests ✅

- Los tests existentes (`GestionRecursos.test.tsx`) usan mocks del componente `EquiposTabla` y no prueban el `EquipoDialog` directamente, por lo que no requieren cambios.
- Todos los tests (129/129) pasan correctamente.

### Resumen de archivos modificados

| Archivo | Cambio | Estado |
|---------|--------|--------|
| `src/components/GestionRecursos/EquipoDialog.tsx` | Eliminar selector de estado en creación; agregar checkbox condicional en edición (solo cuando `fuera_servicio`) | ✅ |
| `src/hooks/useGestionRecursos.ts` | `crearEquipo`/`crearEquipoConNuevoRecurso` → historial con `tipo: "ingreso"`; `editarEquipo` → `tipo: "arreglo"` al cambiar estado; nuevo helper `refreshEquiposDetallados()` que actualiza solo `equiposDetallados` sin tocar loading | ✅ |
| `src/components/GestionRecursos/HistorialEquipoDialog.tsx` | Agregar `arreglo` (success) e `ingreso` (primary) al map de labels/colores; Chip de tipo con `variant="outlined"` para distinguir visualmente del estado | ✅ |

---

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

### 2. ✅ Gestión de Recursos — Pestaña "Sustancias Básicas" para CRUD

**Implementado en sesión actual.**

- Nueva pestaña "Sust. básicas" (index 2) en `GestionRecursos.tsx` con icono `BiotechOutlined`
- `RecursosTabla.tsx` soporta `tipoId="sustancia_basica"`: oculta columnas Prep. previa y Reutilizable, muestra Stock siempre
- `useGestionRecursos.ts`: `crearRecurso` retorna el ID del recurso creado
- Backend `stock.service.ts`: `getAgrupadosPorTipo()` retorna `sustanciasBasicas`

### 3. ✅ Gestión de Recursos — Vincular sustancias a un reactivo con preparación

**Implementado en sesión actual.**

En `RecursoDialog.tsx`, cuando `requierePreparacion = true` y tipo es `reactivo`:
- Autocomplete de sustancias básicas cargado desde la API
- Input numérico para cantidad (min 0.01, step 0.01)
- Botón "Agregar" con validación de no duplicados
- Lista con eliminación por fila

**Guardado:** Crear/Editar → `crearRecurso`/`editarRecurso` en `useGestionRecursos` recibe las sustancias, vincula via API y luego fetchea el stock real desde el backend (ya no hardcodea 0).

### 4. ✅ RecursoDialog — Tabs en edición de reactivos con preparación

**Implementado en sesión actual.**

- Al editar un reactivo con `requierePreparacion = true`, el modal se divide en pestañas: "Editar" (campos básicos) y "Sustancias básicas" (vinculación)
- Validación obligatoria: no se puede guardar sin al menos una sustancia vinculada
- Al desactivar `requierePreparacion` se limpia la lista de sustancias

### 5. ✅ Stock por edificio — Vista readOnly para reactivos con preparación

**Implementado en sesión actual.**

- `StockByEdificioDialog` acepta prop `readOnly`
- Cuando es readOnly: muestra solo el stock total (sin desglose por edificio), con aviso "El stock es global (no se almacena por edificio), ya que se calcula a partir de las sustancias básicas disponibles"
- `RecursosTabla`: chip de stock clickeable para reactivos con preparación, abre el diálogo en modo vista

### 6. ✅ Snackbar global — EquiposTabla, LaboratoriosTabla, EdificiosTabla

**Implementado en sesión actual.**

- `useGestionRecursos.ts`: se agregó `useSnackbar()` y `mostrarSnackbar` en todos los métodos CRUD de equipos, laboratorios y edificios (crear, editar, eliminar)
- Ahora muestra feedback visual al crear/editar/eliminar equipos, laboratorios y edificios

### 7. ✅ useSnackbar — Movido a hooks/ para cumplir react-refresh

**Implementado en sesión actual.**

- `useSnackbar` extraído a `src/hooks/useSnackbar.ts`
- `SnackbarProvider` permanece en `src/components/SnackbarGlobal.tsx`
- Todas las importaciones actualizadas

### 8. ✅ Detalle de recurso

**Implementado.**

Cuando se visualiza un recurso de tipo `reactivo` con `requierePreparacion = true`, mostrar la lista de sustancias básicas que lo componen.

- Ruta `/recurso/:id` con protección `Gestor`
- Botón "Detalle" (icono `InfoOutlined`) en columna Acciones de `RecursosTabla`
- `DetalleRecurso.tsx` fetchea `apiRecursos.getById(id)` e ingredientes via `apiReactivosSustancias.getByReactivo(id)`
- Muestra info general del recurso + tabla de ingredientes si aplica

**Archivos:**
- `frontend/src/pages/DetalleRecurso.tsx` — Nueva página
- `frontend/src/App.tsx` — Ruta `/recurso/:id`
- `frontend/src/components/GestionRecursos/RecursosTabla.tsx` — Botón Detalle

### 9. ✅ Decimales → Enteros en stock

**Implementado.**

Los valores de stock provienen del backend como `decimal(10,3)` pero se muestran siempre como enteros usando `Math.trunc()`.

**Archivos modificados:**
- `frontend/src/components/HistorialStock/HistorialStockView.tsx` — Sumario, chips por tipo y edificio, filas de movimientos
- `frontend/src/utils/historialStock.ts` — Generación de PDF
- `frontend/src/components/GestionRecursos/RecursosTabla.tsx` — `getStock()` usa `Math.trunc()`

### 10. ✅ UX de campos numéricos (permitir vacío)

**Implementado.**

Todos los campos numéricos ahora permiten estar vacíos mientras el usuario escribe, validando solo al blur/submit.

**Archivos modificados:**
- `StockByEdificioDialog.tsx` — `localAmount` pasó de `number` a `string`
- `EquipoDialog.tsx` — onChange ignora `""`
- `RecursoDialog.tsx` — inline edit ignora `""`; sustancias básicas usan `sustanciaDrafts`
- `DescarteDialog.tsx` — error "Debe ser al menos 1" visible incluso vacío
- `StockDialog.tsx` — error + helperText
- `SeccionRecursosForm.tsx` — helperText "Debe ser al menos 1"
- `EvaluacionPedido/RecursosEditables.tsx` — `draftValues` local state para permitir vacío

### 11. ✅ Requiere preparación no editable si tiene stock

**Implementado.**

Al editar un reactivo que ya tiene stock asociado (`cantidad_actual > 0`), el Switch "Requiere preparación previa" se deshabilita.

**Archivos:**
- `RecursoDialog.tsx` — prop `hasStock`, Switch `disabled={hasStock}`
- `RecursosTabla.tsx` — pasa `hasStock={getStock(editTarget.id) > 0}`

### 9. ✅ Vincular sustancias — PUT para actualizar cantidad (sin DELETE+POST)

**Implementado en sesión actual.**

- `apiReactivosSustancias.update(id, { cantidad })` agregado en `api.ts`
- `vincularSustancias` en `useGestionRecursos.ts` ahora hace PUT si el vínculo tiene `id`, POST si no, y DELETE solo para los removidos
- `Number(s.cantidad)` en el TextField para evitar mostrar `0.500` → `0.5`

### 9. ✅ Tipos (types.ts)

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
| `src/types.ts` | Interfaces `ReactivoSustancia`, `sustanciasBasicas` en `RecursosAgrupados`/`StockAgrupadoResponse` | ✅ |
| `src/services/api.ts` | `apiReactivosSustancias.getByReactivo()`, `.create()`, `.update()`, `.delete()` | ✅ |
| `src/components/TareaItem.tsx` | Sub-items de sustancias básicas | ✅ |
| `src/pages/TareasPedido.tsx` | Fetch y display de sustancias en tareas, Snackbar global | ✅ |
| `src/pages/GestionRecursos.tsx` | Pestaña "Sust. Básicas", wire HistorialEquipoDialog, persistencia pestaña | ✅ |
| `src/components/GestionRecursos/RecursosTabla.tsx` | `sustancia_basica`, ocultar columnas, snackbar global, stock clickeable para reactivos con prep. | ✅ |
| `src/components/GestionRecursos/RecursoDialog.tsx` | Tabs editar/sustancias, validación obligatoria, pasa sustancias a `onGuardar` (sin llamar API directamente), snackbar global | ✅ |
| `src/components/GestionRecursos/StockByEdificioDialog.tsx` | Prop `readOnly` con aviso de preparación, snackbar global | ✅ |
| `src/components/GestionRecursos/DeleteDialog.tsx` | Snackbar migrado a global | ✅ |
| `src/components/GestionRecursos/EquiposTabla.tsx` | Snackbar global, `History` color secondary, Editar color primary | ✅ |
| `src/components/GestionRecursos/LaboratoriosTabla.tsx` | Snackbar global, Editar color primary | ✅ |
| `src/components/GestionRecursos/EdificiosTabla.tsx` | Snackbar global, Editar color primary | ✅ |
| `src/components/GestionRecursos/HistorialEquipoDialog.tsx` | Nuevo componente | ✅ |
| `src/components/GestionRecursos/index.ts` | Export HistorialEquipoDialog | ✅ |
| `src/hooks/useGestionRecursos.ts` | `crearRecurso`/`editarRecurso` aceptan sustancias, las vinculan via API y fetchean stock real; `useSnackbar()` en CRUD de equipos/labs/edificios | ✅ |
| `src/hooks/useSnackbar.ts` | Nuevo: hook `useSnackbar` + `SnackbarContext` | ✅ |
| `src/components/SnackbarGlobal.tsx` | Solo `SnackbarProvider` (useSnackbar movido a hooks/) | ✅ |
| `src/App.tsx` | Envuelto con `<SnackbarProvider>` | ✅ |
| `src/hooks/usePostClase.ts` | Descartes + Historial equipos + Snackbar global | ✅ |
| `src/pages/PostClase.tsx` | Pasar `historialEquiposMap`, Snackbar bottom-left | ✅ |
| `src/pages/FormPedido/FormPedido.tsx` | Snackbar global | ✅ |
| `src/pages/EdicionPedido/EdicionPedido.tsx` | Snackbar global | ✅ |
| `src/pages/EvaluacionPedido.tsx` | Snackbar global | ✅ |
| `src/pages/DetalleRecurso.tsx` | Mostrar ingredientes si es reactivo con preparación | ✅ |
| `src/App.tsx` | Ruta `/recurso/:id` | ✅ |
| `src/components/HistorialStock/HistorialStockView.tsx` | Decimales→enteros con `Math.trunc()` | ✅ |
| `src/utils/historialStock.ts` | Decimales→enteros en PDF | ✅ |
| `src/components/FormPedidoYEditarPedido/SeccionRecursosForm.tsx` | helperText "Debe ser al menos 1" en edición inline | ✅ |
| `src/components/EvaluacionPedido/RecursosEditables.tsx` | `draftValues` para permitir campo vacío | ✅ |
| `src/components/GestionRecursos/RecursoDialog.tsx` | `hasStock` prop, Switch disabled; sustancias drafts | ✅ |
| `src/components/GestionRecursos/StockByEdificioDialog.tsx` | `localAmount: string` + validación | ✅ |
| `src/components/GestionRecursos/EquipoDialog.tsx` | onChange ignora `""` | ✅ |
| `src/components/GestionRecursos/DescarteDialog.tsx` | error visible al estar vacío | ✅ |
| `src/components/GestionRecursos/StockDialog.tsx` | error + helperText en cantidad | ✅ |

---

## 12. ✅ Quitar estadística de stock reservado

**Implementado.**

Se eliminó la card "Stock reservado" del resumen en la página de historial de stock y del PDF generado.

**Archivos modificados:**
- `components/HistorialStock/HistorialStockView.tsx` — Quitada card del resumen, grid de 5→4 columnas
- `pages/HistorialStock.tsx` — Quitado `stockReservado` de props
- `hooks/useHistorialStock.ts` — Quitado `stockReservado` del tipo de retorno y cálculo
- `utils/historialStock.ts` — Quitado `stockReservado` de parámetros y renderizado en PDF

## 13. ✅ Historial de stock para sustancias básicas

**Implementado.**

Ahora las sustancias básicas también pueden acceder a su página de historial de stock (antes solo materiales y reactivos).

**Archivos modificados:**
- `hooks/useHistorialStock.ts` — Se agregó `sustancia_basica` a los tipos permitidos (`esTipoPermitido`)
- `components/HistorialStock/HistorialStockView.tsx` — `HistorialStockHeader` maneja `sustancia_basica` con icono `ScienceOutlined` y color `info`; `HistorialStockRestricted` actualiza mensaje
- `components/GestionRecursos/RecursosTabla.tsx` — El botón de historial ya existía y navegaba a `/historial/:id` para todos los tipos, ahora funciona sin restricción

---

## 14. ✅ Historial de stock — reactivos con preparación sin edificio

**Implementado.**

Para reactivos con preparación (stock derivado de sustancias básicas), se ocultan todas las secciones y columnas relacionadas con edificios en el historial de stock, ya que no tienen stock físico asociado a un edificio.

**Cambios en la página (`pages/HistorialStock.tsx`):**
- Se oculta `HistorialStockPorEdificio` (desglose por edificio)
- Se oculta el loop de `HistorialStockResumenTipos` por edificio ("Resumen por tipo — Edificio X")
- Se oculta `HistorialStockFilterEdificio` (filtro por edificio)
- Se pasa `ocultarEdificio={true}` a `HistorialStockTabla`

**Cambios en la tabla (`HistorialStockView.tsx`):**
- `HistorialStockTabla` acepta prop `ocultarEdificio?: boolean`
- Cuando es `true`: se oculta la columna "Edificio" del header y de todas las filas, colSpan ajustado a 4
- `HistorialStockHeader` usa subtitle "Reactivo" (sin edificio) cuando `recurso.requierePreparacion`
- Eliminados tooltips (`InfoOutlined`) de las cards de resumen

**Cambios en el PDF (`historialStock.ts`):**
- Resumen general pasa de 3+1 a grilla 2×2 (4 cards)

**Archivos modificados:**
| Archivo | Cambio |
|---------|--------|
| `components/HistorialStock/HistorialStockView.tsx` | `ocultarEdificio` prop, ocultar columna Edificio, header subtitle |
| `pages/HistorialStock.tsx` | Condicionales de edificio con `esReactivoConPrep` |
| `utils/historialStock.ts` | PDF 2×2 grid, sin tooltips |

---

## Endpoints del backend a usar

| Método | Endpoint | Uso |
|--------|----------|-----|
| `GET` | `/reactivos-sustancias/reactivo/:reactivoId` | Obtener ingredientes de un reactivo ✅ |
| `POST` | `/reactivos-sustancias` | Crear vínculo reactivo ↔ sustancia |
| `DELETE` | `/reactivos-sustancias/:id` | Eliminar vínculo |
| `GET` | `/recursos/agrupados` | Obtener sustancias básicas disponibles para el dropdown |

---

# Frontend — Botón "Realizar mantenimiento" en PostClase

> ✅ **COMPLETADO**

## Resumen
Agregar un botón "Realizar mantenimiento" en el componente `EquiposEstadoTable.tsx` (página `PostClase.tsx`) que aparezca cuando el equipo esté en estado `"mantenimiento"` (según `inst.estado` o según el `reportesEquiposMap` con `estadoNuevo === "mantenimiento"`). Al presionarlo, llama al endpoint `PATCH /equipos/:id/completar-mantenimiento`, el equipo vuelve a `"disponible"`.

Además, ahora se almacenan **2 tipos de registros** por equipo+pedido:
- **Reporte** (`estadoNuevo = "mantenimiento"` o `"fuera_servicio"`)
- **Mantenimiento completado** (`estadoNuevo = "disponible"`)

Cada uno se almacena en su propio Map y se pueden eliminar individualmente.

**UX — 2 botones siempre visibles + modal de confirmación:**
- **"Reportar" / "Reportado"** (icono `ReportProblemOutlined`): Siempre visible. `disabled={!!completado}`. Si hay reporte, cambia a "Reportado" con color según `estadoNuevo`, habilitado para editar.
- **"Mantenimiento"** (icono `CheckCircle`): Siempre visible y habilitado. Al hacer clic, abre `ConfirmarMantenimientoDialog`:
  - Si no hay completado → modal en modo "completar" para confirmar que el mantenimiento fue realizado.
  - Si hay completado → modal en modo "deshacer" con botón "Eliminar registro".
- **Chip "Estado actual"** muestra `inst.estado` real del equipo (desde backend), no el reporte ni "Mantenimiento completado".

## Cambios necesarios

### 1. `services/api.ts` — Nuevo método (con `pedidoId` opcional)

```typescript
completarMantenimiento: (id: number, pedidoId?: number) =>
  fetchJson<Equipo>(`/equipos/${id}/completar-mantenimiento${pedidoId ? `?pedidoId=${pedidoId}` : ''}`, {
    method: 'PATCH',
  }),
```

Agregar dentro del objeto `apiEquipos`.

### 2. `hooks/usePostClase.ts` — Correcciones y nuevos métodos

#### 2.1 Poblar `reportesEquiposMap` y `completadosEquiposMap`

- [x] Al recibir historial del pedido (fetch inicial), separar en dos Maps:
  - `reportesEquiposMap`: registros con `estadoNuevo !== "disponible"`.
  - `completadosEquiposMap`: registros con `estadoNuevo === "disponible"`.
- [x] Eliminar `historialEquiposMap`, reemplazar por `reportesEquiposMap` y `completadosEquiposMap`.

#### 2.2 Nuevo método `completarMantenimientoEquipo`

- [x] Llama a `apiEquipos.completarMantenimiento(id, pedido!.id)`.
- [x] Refrescar `instancias` localmente cambiando `inst.estado` a `"disponible"`.
- [x] Remover la entrada del `reportesEquiposMap` para ese equipo.
- [x] Agregar la entrada al `completadosEquiposMap` (creado localmente con datos mínimos).
- [x] Exponer en el return del hook.

#### 2.3 Nuevo método `handleEliminarCompletado`

- [x] Llama a `apiEquipos.deleteHistorial(historialId)` (reusa el endpoint existente).
- [x] Remover la entrada del `completadosEquiposMap`.
- [x] Refrescar `inst.estado` a `"mantenimiento"` (revierte al estado del reporte).
- [x] Si no hay reporte asociado, el backend deja el equipo en `"disponible"` (comportamiento actual).
- [x] Exponer en el return del hook.

#### 2.4 `handleEliminarHistorial` — adaptar

- [x] Ahora usa `reportesEquiposMap` en lugar de `historialEquiposMap`.
- [x] Al eliminar un reporte: remover del `reportesEquiposMap` y refrescar `inst.estado` a `"disponible"`.

### 3. `components/PostClase/EquiposEstadoTable.tsx` — Botones en columna Acciones ✅

- [x] Prop `historialEquiposMap` reemplazada por `reportesEquiposMap` y `completadosEquiposMap`.
- [x] **2 botones** siempre visibles (se eliminó "Deshacer").
- [x] **"Reportar"/"Reportado"**: `disabled={!!completado}`. Color e ícono según `estadoNuevo` del reporte.
- [x] **"Mantenimiento"** (icono `CheckCircle`): siempre habilitado. Abre `ConfirmarMantenimientoDialog`.
- [x] Chip muestra `inst.estado` real del equipo, no el reporte ni "Mantenimiento completado".

### 4. `pages/PostClase.tsx` — Wire de botones y diálogos ✅

- [x] Estado `mantenimientoConfirm` para controlar `ConfirmarMantenimientoDialog`.
- [x] `onCompletarMantenimiento` determina modo dinámicamente según `completadosEquiposMap`.
- [x] `onConfirmar` del diálogo llama a `completarMantenimientoEquipo` (modo completar).
- [x] `onEliminar` del diálogo llama a `handleEliminarCompletado` (modo deshacer).
- [x] `key` dinámico en `<EstadoEquipoDialog>` para forzar remount con datos correctos.

### 5. `components/PostClase/ConfirmarMantenimientoDialog.tsx` — Nuevo componente ✅

- [x] Diálogo de confirmación con dos modos según contexto.
- [x] Botón "Confirmar mantenimiento" (verde) en modo completar.
- [x] Botón "Eliminar registro" (rojo) en modo deshacer.
- [x] Cancelar cierra el diálogo sin acción.

## Resumen de archivos a modificar

| Archivo | Cambio | Estado |
|---------|--------|--------|
| `services/api.ts` | Agregar `apiEquipos.completarMantenimiento()` | ⏳ |
| `hooks/useGestionRecursos.ts` | Agregar `completarMantenimientoEquipo()` | ⏳ |
| `components/GestionRecursos/EquiposTabla.tsx` | Botón "Realizar mantenimiento" en filas con estado mantenimiento | ⏳ |
| `pages/GestionRecursos.tsx` | Wire del nuevo método al componente | ⏳ |
| `POST` | `/reactivos-sustancias` | Crear vínculo reactivo ↔ sustancia  ✅ |
| `PUT` | `/reactivos-sustancias/:id` | Actualizar cantidad de un vínculo  ✅ |
| `DELETE` | `/reactivos-sustancias/:id` | Eliminar vínculo  ✅ |
| `GET` | `/recursos/agrupados` | Obtener sustancias básicas disponibles para el dropdown  ✅ |

---

## 15. 🔬 Cobertura de tests

### 15.1 Tests agregados

| Archivo | Tests | Descripción |
|---------|-------|-------------|
| `src/test/pages/HistorialStock.test.tsx` | 4 nuevos | Reactivo con prep oculta desglose/columna/filtro; sustancia_basica acceso |
| `src/test/pages/RecursoDialog.test.tsx` | 10 nuevos | Formulario, switch preparación, agregar/quitar sustancias, validación, onGuardar con sustancias, hasStock, tabs |
| `src/test/pages/StockByEdificioDialog.test.tsx` | 11 nuevos | Tabla stock, readOnly + composición, sumar/restar, selección edificio, validación, loading |
| `src/test/pages/useGestionRecursos.test.tsx` | 6 nuevos | Inicializar, actualizarStock refresca + snackbar, crearRecurso vincula sustancias, editarRecurso, sin sustancias no vincula |

### 15.2 Fixes aplicados a tests preexistentes

| Archivo | Fix |
|---------|-----|
| `src/test/pages/FormPedido.test.tsx` | Envuelto en `SnackbarProvider` para que Snackbar renderice en DOM |
| `src/test/pages/EvaluacionPedido.test.tsx` | Envuelto en `SnackbarProvider` + `ThemeProvider`; optional chaining en mock `snackbarEvaluacion`; assertions cambiadas de `getByTestId("snackbar-message")` a `findByText` |
| `src/test/pages/GestionRecursos.test.tsx` | Agregado `BiotechOutlined` al mock de `@mui/icons-material` |

### 15.3 Coverage actual

```
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines |
-------------------|---------|----------|---------|---------|-------------------
All files          |   81.86 |    71.13 |   66.18 |   85.15 |
 src               |     100 |       50 |     100 |     100 |
  theme.ts         |     100 |      100 |     100 |     100 |
  types.ts         |     100 |       50 |     100 |     100 |
 src/components    |      80 |       75 |   68.75 |   84.37 |
  OrdenarPedidosDialog.tsx | 82.35 | 50 | 85.71 | 81.25 |
  ProtectedRoute.tsx      | 100   | 87.5 | 100   | 100   |
  SnackbarGlobal.tsx      | 50    | 100  | 33.33 | 66.66 |
 src/components/GestionRecursos | 76.19 | 72.13 | 76.19 | 85.07 |
 src/components/HistorialStock | 97.5  | 82    | 100   | 100   |
 src/components/PostClase | 88.35 | 73.2  | 85.18 | 90.51 |
 src/hooks           |   84.9  | 59.4  | 75.8  | 90.02 |
  useGestionRecursos.ts | 76.19 | 72.13 | 76.19 | 85.07 |
  useHistorialStock.ts  | 95.16 | 78.26 | 100   | 100   |
  usePostClase.ts       | 81.76 | 57.14 | 79.31 | 85.54 |
  useSnackbar.ts        | 100   | 100   | 100   | 100   |
 src/pages         |   85.87 | 76.79 | 78.94 | 88.46 |
 src/pages/FormPedido | 89.25 | 82.81 | 60    | 92.24 |
  FormPedido.tsx   | 88.88 | 82.81 | 60    | 91.96 |
 src/services      | 14.92 |  6.66 |  2.19 | 15.87 |
 src/utils         | 95.52 | 82.25 | 100   | 95.52 |
  transformaciones.ts | 100 | 100 | 100 | 100 |
-------------------|---------|----------|---------|---------|-------------------
```

### 15.4 Tests agregados en esta sesión

| Archivo | Tests | Descripción |
|---------|-------|-------------|
| `src/test/utils/transformaciones.test.ts` | 17 (nuevo) | `toLocalRecurso`, `toLocalEquipo`, `toLocalLaboratorio`, `toLocalStock` con casos bordes |
| `src/test/components/OrdenarPedidosDialog.test.tsx` | 10 (nuevo) | Open/close, selección campo/dirección, reset, valores iniciales |
| `src/test/pages/FormPedido.test.tsx` | 7 (nuevos) | Rol Docente auto-fill, validación docente, campos obligatorios, onInvalidSubmit, stock error, comentarios vacíos, guardando disabled |
| `src/test/pages/useGestionRecursos.test.tsx` | 25 (nuevos) | `getStock`, `getTipoIdPorNombre`, CRUD equipos/labs/edificios (éxito + error), `eliminarRecurso`, `actualizarStock` error, error tipo_nombre, vincularSustancias edit path |

Total: **211 tests** (128 → 211) en **20 archivos** de test.

---

## 16. Stock decimal para reactivos

### 16.1 StockByEdificioDialog: step=0.25 para reactivos ✅

El campo de cantidad debe usar `step=0.25` y `min=0.25` cuando el recurso es tipo `reactivo` o `sustancia_basica`:

```typescript
const permitirDecimales = tipo === 'reactivo' || tipo === 'sustancia_basica';
const step = permitirDecimales ? 0.25 : 1;
const min = permitirDecimales ? 0.25 : 1;
```

### 16.2 RecursoDialog: step=0.25 en cantidad de sustancias vinculadas ✅

Las cantidades de cada sustancia vinculada en la preparación deben usar `step=0.25` y `min=0.25`, dado que esos valores se consumen de stock (validado con `@IsMultiploDe025()`).

### 16.3 Mostrar decimales sin redondeo ✅

En todos los componentes que muestren `cantidadActual` o `stockActual` de reactivos o sustancias básicas, mostrar valores exactos sin truncar (`Math.trunc`/`Math.floor` eliminados).

**Componentes afectados:**
- **HistorialStockView.tsx** — columna cantidad con decimales exactos ✅
- **RecursosTabla.tsx** — `getStock()` debe retornar `Number()` sin truncar ✅
- **SeccionRecursos.tsx** / **SeccionRecursosForm.tsx** — mostrar `{cantidad.toFixed(2)}` cuando corresponda ✅
- **PanelDisponibilidad.tsx** — cantidades disponibles exactas ✅
- **DetallePedido.tsx** — badges y columnas de stock respetan decimales ✅

### 16.4 Formateo condicional ✅

Para recursos tipo `equipo` o `material` (no divisibles) se puede seguir mostrando enteros. Para `reactivo` y `sustancia_basica` mostrar con 2 decimales:

```typescript
const formatearCantidad = (cantidad: number, tipo?: string) => {
  if (tipo === 'reactivo' || tipo === 'sustancia_basica') {
    return cantidad.toFixed(2);
  }
  return Math.round(cantidad).toString();
};
```

Implementado en `utils/formatearCantidad.ts` y aplicado en `PanelDisponibilidad.tsx`, `SeccionRecursos.tsx`, `SeccionRecursosForm.tsx`, `DetallePedido.tsx`, `RecursosEditables.tsx`.

### 16.5 Múltiplos de 0.25 en inputs de formularios ✅

Todos los inputs de cantidad para reactivos deben tener `step={0.25}` y validar que el valor ingresado sea múltiplo de 0.25.

**Componentes afectados:**
- **FormPedido** (SeccionRecursosForm) — inputs de reactivos ✅
- **EdicionPedido** (SeccionRecursosForm) — inputs de reactivos ✅ (comparte SeccionRecursosForm)
- **EvaluacionPedido** (RecursosEditables) — inputs de reactivos ✅
- **PostClase** (DescarteDialog) — inputs de descarte de reactivos ✅

### 16.6 Sugerencia de redondeo en error de múltiplo ✅

Cuando el usuario ingrese un valor no múltiplo de 0.25 para reactivos, el mensaje de error debe sugerir los valores múltiplos más cercanos (floor y ceil). Ejemplo: si ingresa `0.30`, mostrar `"Usá 0.25 o 0.50 en su lugar."`.

**Componentes afectados:**
- **SeccionRecursosForm.tsx** — helperText del inline edit ✅
- **RecursosEditables.tsx** — display de error con sugerencia ✅
- **ModalAgregarRecurso.tsx** — error en handleConfirm con sugerencia ✅
- **StockDialog.tsx** — helperText con sugerencia ✅
- **DescarteDialog.tsx** — errorMsg con sugerencia ✅
- **StockByEdificioDialog.tsx** — validationError con sugerencia ✅
---

## 17. Archivos a modificar — Stock decimal en reactivos

A continuación se listan todos los archivos del frontend que manejan reactivos y deben ser modificados para soportar cantidades decimales con step=0.25.

### 17.1 Inputs de cantidad (step + min) ✅

| Archivo | Cambio necesario | Estado |
|---------|-----------------|--------|
| `components/FormPedidoYEditarPedido/SeccionRecursosForm.tsx` | `min: 1` → `min: 0.25`, agregar `step: 0.25` condicional para reactivos; `parseInt` → `Number()` | ✅ |
| `components/FormPedidoYEditarPedido/ModalAgregarRecurso.tsx` | `min: 1` → `min: 0.25` condicional para reactivos; `Number()` para aceptar decimales | ✅ |
| `components/GestionRecursos/StockDialog.tsx` | `min: 1` → `min: 0.25` para reactivos/sustancias; `parseInt` → `Number()` | ✅ |
| `components/GestionRecursos/StockByEdificioDialog.tsx` | `step: 0.01` → `step: 0.25` y `min: 0.01` → `min: 0.25` para reactivos y sustancias | ✅ |
| `components/GestionRecursos/RecursoDialog.tsx` | `step: 0.01` → `step: 0.25` en sustancias vinculadas | ✅ |
| `components/EvaluacionPedido/RecursosEditables.tsx` | Regex `/^\d+$/` → permitir decimales; `parseInt` → `Number()`; agregar `step` condicional | ✅ |
| `components/PostClase/DescarteDialog.tsx` | `parseInt` → `Number()`; `Math.trunc` → valor exacto; `min: 1` → `min: 0.25` para reactivos | ✅ |

### 17.2 Validación de cantidad ✅

| Archivo | Cambio necesario | Estado |
|---------|-----------------|--------|
| `hooks/useRecursosForm.ts` | Regla `Number(value) >= 1` → `>= 0.25` condicional para reactivos; `Number(draft.cantidad)` sin redondeo | ✅ |

### 17.3 Display de stock (sin truncar) ✅

| Archivo | Cambio necesario | Estado |
|---------|-----------------|--------|
| `components/GestionRecursos/RecursosTabla.tsx` | `getStock()` eliminar `Math.trunc()`, retornar `Number()` | ✅ |
| `components/HistorialStock/HistorialStockView.tsx` | Eliminar `Math.trunc(stockActual)` en todas las cards y filas | ✅ |
| `components/PostClase/MaterialesDescarteTable.tsx` | Eliminar helper `int = Math.trunc`, usar `Number()` | ✅ |
| `components/SeccionRecursos.tsx` | Mostrar `cantidad.toFixed(2)` si es reactivo | ✅ |
| `components/EvaluacionPedido/PanelDisponibilidad.tsx` | Mostrar `stockActual` exacto sin truncar | ✅ |
| `components/EvaluacionPedido/RecursosEditables.tsx` | Display de cantidad, stock y errores con `formatearCantidad` | ✅ |
| `pages/DetallePedido.tsx` | Stock en badges/columnas sin truncar | ✅ |

### 17.4 PDF / exportaciones

| Archivo | Cambio necesario |
|---------|-----------------|
| `utils/historialStock.ts` | Eliminar `Math.trunc()`, usar `Number()` para valores exactos | ✅ |
---
| `services/api.ts` | Agregar `apiEquipos.completarMantenimiento(id, pedidoId?)` | ✅ |
| `hooks/usePostClase.ts` | Separar en 2 Maps + `completarMantenimientoEquipo()` + `handleEliminarCompletado()` | ✅ |
| `components/PostClase/EquiposEstadoTable.tsx` | Usar ambos Maps, 2 botones siempre visibles, chip con estado real | ✅ |
| `components/PostClase/ConfirmarMantenimientoDialog.tsx` | Nuevo — modal de confirmación para completar/deshacer mantenimiento | ✅ |
| `components/PostClase/EstadoEquipoDialog.tsx` | Corregido key para precargar comentario al editar reporte | ✅ |
| `pages/PostClase.tsx` | Wire de Maps, diálogos y modo dinámico | ✅ |
