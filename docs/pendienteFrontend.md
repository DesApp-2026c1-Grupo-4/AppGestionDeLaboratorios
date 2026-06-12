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

### 16.1 StockByEdificioDialog: step=0.25 para reactivos

El campo de cantidad debe usar `step=0.25` y `min=0.25` cuando el recurso es tipo `reactivo` o `sustancia_basica`:

```typescript
const permitirDecimales = tipo === 'reactivo' || tipo === 'sustancia_basica';
const step = permitirDecimales ? 0.25 : 1;
const min = permitirDecimales ? 0.25 : 1;
```

### 16.2 RecursoDialog: stock inicial decimal con step=0.25

El formulario de crear/editar recurso debe aceptar decimales con step=`0.25` en el campo de stock inicial cuando el tipo es `sustancia_basica` o `reactivo`.

### 16.3 Mostrar decimales sin redondeo ✅

En todos los componentes que muestren `cantidadActual` o `stockActual` de reactivos o sustancias básicas, mostrar valores exactos sin truncar (`Math.trunc`/`Math.floor` eliminados).

**Componentes afectados:**
- **HistorialStockView.tsx** — columna cantidad con decimales exactos ⏳
- **RecursosTabla.tsx** — `getStock()` debe retornar `Number()` sin truncar ⏳
- **SeccionRecursos.tsx** / **SeccionRecursosForm.tsx** — mostrar `{cantidad.toFixed(2)}` cuando corresponda ✅
- **PanelDisponibilidad.tsx** — cantidades disponibles exactas ✅
- **DetallePedido.tsx** — badges y columnas de stock respetan decimales ✅
- **ListaPedidos.tsx** — badges y columnas de stock respetan decimales ⏳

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
- **PostClase** (DescarteDialog) — inputs de descarte de reactivos ⏳

### 16.6 api.ts — Nuevos/actualizados endpoints

Actualizar `api.ts` para que los payloads de creación/edición de pedidos envíen cantidades decimales para reactivos.

- **`apiPedidos.crear(payload)`**: La sección `reactivos` debe aceptar `cantidad: number` (decimal)
- **`apiPedidos.editar(id, payload)`**: La sección `reactivos` debe aceptar `cantidad: number` (decimal)
- **`apiPedidos.evaluarActualizarReactivo(pedidoId, recursoId, cantidad)`**: Enviar `cantidad` como número decimal

---

## 17. Archivos a modificar — Stock decimal en reactivos

A continuación se listan todos los archivos del frontend que manejan reactivos y deben ser modificados para soportar cantidades decimales con step=0.25.

### 17.1 Inputs de cantidad (step + min) ✅

| Archivo | Cambio necesario | Estado |
|---------|-----------------|--------|
| `components/FormPedidoYEditarPedido/SeccionRecursosForm.tsx` | `min: 1` → `min: 0.25`, agregar `step: 0.25` condicional para reactivos; `parseInt` → `Number()` | ✅ |
| `components/FormPedidoYEditarPedido/ModalAgregarRecurso.tsx` | `min: 1` → `min: 0.25` condicional para reactivos; `Number()` para aceptar decimales | ⏳ |
| `components/GestionRecursos/StockDialog.tsx` | `min: 1` → `min: 0.25` para reactivos/sustancias; `parseInt` → `Number()` | ⏳ |
| `components/GestionRecursos/StockByEdificioDialog.tsx` | `step: 0.01` → `step: 0.25` y `min: 0.01` → `min: 0.25` para reactivos y sustancias | ⏳ |
| `components/GestionRecursos/RecursoDialog.tsx` | `step: 0.01` → `step: 0.25` en sustancias vinculadas | ⏳ |
| `components/EvaluacionPedido/RecursosEditables.tsx` | Regex `/^\d+$/` → permitir decimales; `parseInt` → `Number()`; agregar `step` condicional | ✅ |
| `components/PostClase/DescarteDialog.tsx` | `parseInt` → `Number()`; `Math.trunc` → valor exacto; `min: 1` → `min: 0.25` para reactivos | ⏳ |

### 17.2 Validación de cantidad ✅

| Archivo | Cambio necesario | Estado |
|---------|-----------------|--------|
| `hooks/useRecursosForm.ts` | Regla `Number(value) >= 1` → `>= 0.25` condicional para reactivos; `Number(draft.cantidad)` sin redondeo | ✅ |
| `hooks/useDisponibilidad.ts` | `stock >= rea.cantidad` ya funciona con `Number()` — verificar step 0.25 en la UI | ⏳ |
| `hooks/useEvaluacionPedido.ts` | `guardarCantidad` ya usa `apiPedidos.updateCantidadRecurso` con decimal — verificar tipos | ⏳ |
| `hooks/usePostClase.ts` | Helpers de descarte (`parseInt`/`Math.trunc`) → `Number()` para soportar decimales | ⏳ |

### 17.3 Display de stock (sin truncar) ✅

| Archivo | Cambio necesario | Estado |
|---------|-----------------|--------|
| `components/GestionRecursos/RecursosTabla.tsx` | `getStock()` eliminar `Math.trunc()`, retornar `Number()` | ⏳ |
| `components/HistorialStock/HistorialStockView.tsx` | Eliminar `Math.trunc(stockActual)` en todas las cards y filas | ⏳ |
| `components/PostClase/MaterialesDescarteTable.tsx` | Eliminar helper `int = Math.trunc`, usar `Number()` | ⏳ |
| `components/SeccionRecursos.tsx` | Mostrar `cantidad.toFixed(2)` si es reactivo | ✅ |
| `components/EvaluacionPedido/PanelDisponibilidad.tsx` | Mostrar `stockActual` exacto sin truncar | ✅ |
| `components/EvaluacionPedido/RecursosEditables.tsx` | Display de cantidad, stock y errores con `formatearCantidad` | ✅ |
| `pages/DetallePedido.tsx` | Stock en badges/columnas sin truncar | ✅ |
| `pages/ListaPedidos.tsx` | Stock en badges/columnas sin truncar | ⏳ |

### 17.4 PDF / exportaciones

| Archivo | Cambio necesario |
|---------|-----------------|
| `utils/historialStock.ts` | Eliminar `Math.trunc()`, usar `Number()` para valores exactos |

### 17.5 Servicios API

| Archivo | Cambio necesario |
|---------|-----------------|
| `services/api.ts` | `apiPedidos.crear`/`.editar` — la sección `reactivos` envía `cantidad: number` (decimal); `apiPedidos.evaluarActualizarReactivo` envía `cantidad` como decimal |
| `types.ts` | Verificar que `VerificacionReactivo.stockActual`, `StockRecurso.cantidadActual`, `DisponibilidadReactivo.stockActual` usen `number` (ya es así) |

---
