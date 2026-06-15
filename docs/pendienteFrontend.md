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
| `services/api.ts` | Agregar `apiEquipos.completarMantenimiento(id, pedidoId?)` | ✅ |
| `hooks/usePostClase.ts` | Separar en 2 Maps + `completarMantenimientoEquipo()` + `handleEliminarCompletado()` | ✅ |
| `components/PostClase/EquiposEstadoTable.tsx` | Usar ambos Maps, 2 botones siempre visibles, chip con estado real | ✅ |
| `components/PostClase/ConfirmarMantenimientoDialog.tsx` | Nuevo — modal de confirmación para completar/deshacer mantenimiento | ✅ |
| `components/PostClase/EstadoEquipoDialog.tsx` | Corregido key para precargar comentario al editar reporte | ✅ |
| `pages/PostClase.tsx` | Wire de Maps, diálogos y modo dinámico | ✅ |
