# Correcciones de Bugs y UI/UX

## Login

### Bugs

1. **Hydration error: `<h6>` dentro de `<h2>`**
   - **Problema**: `ForgotPasswordDialog.tsx:73` — `DialogTitle` renderiza un `<h2>` y contiene un `<Typography variant="h6">` que renderiza un `<h6>`. HTML no permite headings anidados.
   - **Corrección**: Se agregó `component="div"` al `Typography variant="h6"` para que no renderice como elemento heading.

2. **`aria-hidden` bloqueado al abrir ForgotPasswordDialog**
   - **Problema**: Al abrir el diálogo, MUI aplica `aria-hidden` al `#root` sincrónicamente. El botón "¿Olvidaste tu contraseña?" retiene el foco, por lo que el navegador bloquea el `aria-hidden` y muestra una advertencia de accesibilidad.
   - **Corrección**: En `LoginCard.tsx:161`, se agregó `(e.currentTarget as HTMLElement).blur()` en el `onClick` del Link antes de llamar a `onForgotPassword()`, para que el botón pierda el foco antes de que el Modal intente aplicar `aria-hidden`.

### Mejoras UI/UX
-

---

## ~~Inicio~~ (Eliminada)

### Bugs
- **Página `Inicio.tsx` no utilizada**
  - **Problema**: El componente `Inicio` (`frontend/src/pages/Inicio/Inicio.tsx`) no estaba importado ni referenciado en ninguna ruta de `App.tsx`. Era código muerto.
  - **Corrección**: Se eliminó la carpeta `frontend/src/pages/Inicio/` completa.

### Mejoras UI/UX
-

---

## Formulario de Pedido (Nuevo Pedido) / Edición de Pedido

### Bugs

1. **MUI Select warning: out-of-range value al seleccionar actividad predefinida**
   - **Problema**: `FormPedido.tsx:241` — Al seleccionar una actividad predefinida sin antes elegir fecha/jornada, se ejecutaba `setValue("laboratorioId", actividad.laboratorioId)` cuando el Select de laboratorios no tenía opciones cargadas (laboratorios vacío). MUI mostraba: *"You have provided an out-of-range value `1` for the select (name='laboratorioId')"*.
   - **Corrección**: Se eliminó la rama `else if (actividad.laboratorioId)` que forzaba el valor sin verificar disponibilidad de opciones. Ahora el laboratorio solo se pre-selecciona cuando hay opciones cargadas y el laboratorio está disponible (primer branch).

2. **Selector de actividad predefinida habilitado sin fecha/jornada**
   - **Problema**: El Select de actividad predefinida estaba siempre habilitado, incluso cuando no había fecha ni jornada seleccionada. Las actividades dependen de estos datos, por lo que no tiene sentido seleccionarlas antes.
   - **Corrección**: En `InformacionPedido.tsx`, se agregó `disabled` al Select de actividad predefinida cuando falta fecha o jornada, con un mensaje de ayuda: "Seleccione fecha y jornada primero".

### Mejoras UI/UX
1. **Validación de reactivos: eliminar restricción de múltiplos de 0.25**
   - **Problema**: Los reactivos solo aceptaban cantidades múltiplos de 0.25 (ej: 0.25, 0.5, 0.75). Esto limitaba casos de uso real donde se requieren cantidades más precisas.
   - **Corrección**: Se cambió el mínimo de 0.25 a 0.01 y se eliminó la validación de múltiplos en:
     - `useRecursosForm.ts` — validación del hook
     - `SeccionRecursosForm.tsx` — step, min, error/helperText
     - `ModalAgregarRecurso.tsx` — min, step, validación al confirmar
     - `formatearCantidad.ts` — se eliminó `sugerirRedondeoMultiplos()`

2. **Actividad predefinida: re-validar disponibilidad al cambiar fecha/jornada**
   - **Problema**: Al seleccionar una actividad predefinida cuyo laboratorio no está disponible para la fecha/jornada actual, los recursos no se cargaban. Si el usuario cambiaba a otra fecha/jornada donde el laboratorio sí está disponible, los recursos no se poblaban automáticamente, obligando a cambiar manualmente la actividad de nuevo.
   - **Corrección**:
     - **`FormPedido.tsx`**: Se extrajo la lógica de aplicar recursos de la actividad a `aplicarActividad()` (`useCallback`), reutilizable desde el handler y un nuevo `useEffect`. Se agregó un `useEffect` que observa cambios en `fecha`, `jornada` y `laboratoriosDisponibles`. Si hay una actividad predefinida seleccionada cuyo laboratorio ahora está disponible, aplica automáticamente el laboratorio y recursos. No muestra snackbar cuando la re-validación es automática (solo cuando el usuario selecciona manualmente la actividad).
     - **`EdicionPedido.tsx`**: Misma lógica. Al cargar el pedido, si tiene `actividadRef`, se buscan sus recursos completos via `apiActividades.getAll()` (el backend no carga `actividadRef.recursos` en la relación del pedido). Se agrega el mismo `useEffect` con `aplicarActividad()` para re-aplicar automáticamente los recursos de la actividad al cambiar fecha/jornada si el laboratorio está disponible.

---

## Lista de Pedidos

### Bugs
-

### Mejoras UI/UX
1. **Persistir paginación en localStorage**
   - **Problema**: Al navegar al detalle de un pedido y volver al listado, la página y la cantidad de pedidos por página se reseteban a 1 y 10 respectivamente.
   - **Corrección**: Se guardan `page` y `limit` en `localStorage` (`listaPedidos_page`, `listaPedidos_limit`) al cambiar, y se restauran al montar el componente.

---

## Mis Pedidos

### Bugs
-

### Mejoras UI/UX
1. **Ocultar columna Profesor en Mis Pedidos**
   - **Problema**: En la vista de "Mis Pedidos" del docente se mostraba la columna "Profesor" con el nombre del docente, que es siempre el mismo usuario logueado. Información redundante.
   - **Corrección**: En `ListaPedidos.tsx`, se condicionó la columna Profesor (header, celdas y vista mobile) a `!docenteId`. Cuando se filtra por docente (Mis Pedidos), la columna no se renderiza.

2. **Ocultar opción de ordenar por Docente en Mis Pedidos**
   - **Problema**: En el diálogo de ordenar pedidos aparecía la opción "Docente" incluso cuando se filtra por un solo docente (Mis Pedidos), donde no tiene sentido ordenar por un campo con un solo valor.
   - **Corrección**: Se agregó la prop `hideDocenteOption` a `OrdenarPedidosDialog.tsx`. En `ListaPedidos.tsx` se pasa `hideDocenteOption={!!docenteId}` para ocultar la opción cuando se filtra por docente.

---

## Detalle de Pedido

### Bugs
- Ninguno

### Mejoras UI/UX
- Ninguna

---

## Evaluación de Pedido

### Bugs

1. **Botón eliminar se deshabilita por sección en vez de globalmente**
   - **Problema**: `RecursosEditables.tsx:338-341`, `RecursosEditables.tsx:111-114` y `useEvaluacionPedido.ts:216-219` — El botón de eliminar, `handleRemoveItem` y la validación en `onEliminarRecurso` verificaban si el recurso era el último de su sección (`equipos.length === 1 || materiales.length === 1 || reactivos.length === 1`). Esto impedía eliminar recursos aunque hubiera muchos en otras secciones.
   - **Corrección**: Se cambió la condición a `equipos.length + materiales.length + reactivos.length === 1` en `RecursosEditables.tsx` (tanto en el JSX como en `handleRemoveItem`) y en `useEvaluacionPedido.ts` (`onEliminarRecurso`). Ahora solo se deshabilita/bloquea si es el único recurso total del pedido.

2. **ReferenceError: Cannot access 'fetchCompletarStock' before initialization**
   - **Problema**: `useEvaluacionPedido.ts` — `const fetchCompletarStock` se definía después del `useEffect` que lo referenciaba en su dependencia. Por el temporal dead zone de `const`, al evaluarse el array de dependencias durante el render, la variable aún no estaba inicializada.
   - **Corrección**: Se movió `fetchCompletarStock` antes del `useEffect` de fetch inicial, y se cambió `refetchStock` a `useCallback` con dependencia de `fetchCompletarStock`.

### Mejoras UI/UX
1. **Validación de reactivos: eliminar restricción de múltiplos de 0.25**
   - **Problema**: En la edición inline de cantidades de reactivos se validaba que fueran múltiplos de 0.25.
   - **Corrección**: Se eliminó la validación de múltiplos y el mensaje de error asociado en `RecursosEditables.tsx`. Ahora solo valida mínimo 0.01.

2. **Modal de confirmación en botones Guardar cambio y Eliminar**
   - **Problema**: Los botones "Guardar cambio" y "Eliminar" ejecutaban la acción inmediatamente sin confirmación, pudiendo generar cambios accidentales.
   - **Corrección**: En `RecursosEditables.tsx`:
     - Se agregó un `Dialog` de confirmación que se abre antes de ejecutar cada acción.
     - Se extrajo la lógica de guardado a `ejecutarGuardar()` para separar la confirmación de la ejecución.
     - El modal muestra el nombre del recurso y confirma la acción antes de proceder.

3. **Mensajes de éxito/error usar Snackbar en vez de UI inline**
   - **Problema**: Los mensajes de éxito o error al guardar/eliminar recursos se mostraban como `Alert` inline dentro de la sección, saturando visualmente.
   - **Corrección**:
     - Se agregó prop `onMostrarSnackbar` desde `EvaluacionPedido.tsx` → `EvaluacionPedidoContenido.tsx` → `SeccionRecursosEvaluacion.tsx` → `RecursosEditables.tsx`.
     - Se eliminó el estado `mensajePorItem` y el `Alert` inline.
     - Todos los mensajes de éxito/error ahora usan `mostrarSnackbar` del `SnackbarGlobal`.

4. **Stock de recursos usa disponibilidad (con descuento de reservas) en vez de stock total**
   - **Problema**: `fetchCompletarStock` usaba `apiStock.getAgrupados()` (stock total de todos los edificios) y `apiEquipos.getByEdificio()` (equipos sin filtrar por reserva). El stock mostrado en los modales de agregar recurso no reflejaba las reservas existentes.
   - **Corrección**: Se reemplazó por `apiDisponibilidad.getEquipos()`, `getMateriales()` y `getReactivos()` que descuentan las cantidades comprometidas por reservas previas.

5. **Modal de equipos filtrado por laboratorio**
   - **Problema**: En el modal de agregar equipo se mostraban todos los equipos de `recursosAgrupados.equipos` (todos los tipos de equipo del sistema), sin filtrar por los que realmente existen en el edificio del laboratorio seleccionado.
   - **Corrección**: Se agregó `equiposDisponiblesEdificio: Recurso[]` al estado del hook `useEvaluacionPedido`, calculado via `apiEquipos.getByEdificio()` + deduplicación. En `RecursosEditables.tsx`, `recursosDisponiblesPorSeccion` interseca los equipos disponibles con los del edificio. Se propaga por la cadena de componentes: `EvaluacionPedido.tsx` → `EvaluacionPedidoContenido.tsx` → `SeccionRecursosEvaluacion.tsx` → `RecursosEditables.tsx`.
   - **Nota**: El backend (`getEquiposDisponibles`) cuenta los equipos así: los **movibles** (`esMovible=true`) siempre se incluyen sin importar su edificio; los **no movibles** solo si su `laboratorio.edificioId` coincide con el edificio consultado. Además solo cuenta equipos en estado `DISPONIBLE` y descuenta los comprometidos por reservas en la misma fecha/jornada.

6. **Stock de materiales/reactivos sin filtro de edificio**
   - **Problema**: `fetchCompletarStock` pasaba `edificioId` a `getMateriales()` y `getReactivos()`, mostrando solo el stock disponible en el edificio del laboratorio seleccionado. Los materiales y reactivos pueden usarse de cualquier edificio.
   - **Corrección**: Se eliminó el parámetro `edificioId` en las llamadas a `apiDisponibilidad.getMateriales(fecha, jornada)` y `apiDisponibilidad.getReactivos(fecha, jornada)`, mostrando el stock disponible sin reserva de todos los edificios. Equipos conserva el filtro por edificio.

---

## Calendario de Reservas

### Bugs
-

### Mejoras UI/UX
1. **Carga de reservas por semana en vez de por día seleccionado**
   - **Problema**: Cada vez que se seleccionaba un día en el calendario, se disparaban 2 llamadas al backend (`apiReservas.getByFecha` + `apiReservas.getOcupacion`), generando consultas innecesarias al navegar entre días de la misma semana.
   - **Corrección**: En `useCalendarioReservas.ts`, se eliminó el `useEffect` dependiente de `selectedDate` y se movió la lógica al `useEffect` de `weekDays`. Ahora al cambiar la semana se fetchean:
     - **Reservas**: Una sola llamada a `apiReservas.getByRango(fechaInicio, fechaFin)` que trae todas las reservas de la semana.
     - **Ocupación**: 6 llamadas paralelas a `apiReservas.getOcupacion` (una por día).
   - `reservasList` y `ocupacionDelDia` se derivan vía `useMemo` filtrando por la fecha seleccionada, sin nuevas consultas al backend al cambiar de día dentro de la misma semana.

2. **Secciones colapsables en las cards del calendario**
   - **Problema**: Las cards de cada día mostraban siempre expandidas las 4 secciones de pedidos (aceptadas, en curso, pendientes, rechazadas). El tamaño de la card crecía según la cantidad de pedidos, haciendo que cards con pocos pedidos fueran pequeñas y cards con muchos pedidos ocuparan mucho espacio vertical.
   - **Corrección**: En `SeccionPedidosEstado.tsx` se agregaron props `expanded` y `onToggle`. Cada sección se muestra inicialmente colapsada con un `Chip` indicando la cantidad de pedidos (ej. `3`). Al hacer clic en el chip o el título, la sección se expande vía `Collapse` de MUI mostrando los `PedidoResumenChip` completos. Al hacer clic nuevamente en el título/contador, se colapsa. Cada sección es independiente.

3. **Cards del calendario no ocupan todo el ancho disponible en pantallas grandes**
   - **Problema**: El `Container maxWidth="xl"` limitaba el ancho máximo a 1536px, y las cards tenían `width: 340px` fijo. En pantallas grandes quedaba espacio vacío a los costados y las cards no crecían.
   - **Corrección**:
     - Se reemplazó `Container maxWidth="xl"` por un `Box` con padding responsive, permitiendo que el calendario use todo el viewport.
     - `DiaCalendarioCard` cambió a `flex: "1 1 0"` con `minWidth: 340px` (sin width fija). El `Stack` mantiene `minWidth: "max-content"` para scroll horizontal.
     - En pantallas angostas las cards mantienen su ancho mínimo y scrolleán; en pantallas anchas `flex: 1` las distribuye equitativamente ocupando todo el espacio.

4. **Botones grandes y chip de estado desprolijo en DetalleReservaDialog**
   - **Problema**: Los botones de acción ("Ver Detalle", "Evaluar Pedido") usaban `variant="contained"` con iconos, resultando demasiado grandes visualmente, especialmente en pedidos pendientes donde aparecen dos botones. El `Chip` de estado en la vista mobile ocupaba todo el ancho del `Stack`.
   - **Corrección**:
     - Todos los botones cambiaron a `size="small"` `variant="outlined"` sin iconos, con texto más conciso ("Evaluar" en vez de "Evaluar Pedido"), manteniendo UI consistente entre todos los estados.
     - Se agregó `alignSelf: "flex-start"` al `Chip` de estado en la vista mobile para que no se estire al ancho completo.

---

## Gestión de Recursos

### Bugs
-

### Mejoras UI/UX
1. **Validación de reactivos: eliminar restricción de múltiplos de 0.25**
   - **Problema**: Los diálogos de stock (`StockDialog`, `StockByEdificioDialog`, `RecursoDialog`) y el diálogo de descarte (`DescarteDialog`) validaban que las cantidades de reactivos fueran múltiplos de 0.25.
   - **Corrección**: Se cambió min a 0.01, step a 0.01, y se eliminó la validación de múltiplos en:
     - `StockDialog.tsx`
     - `StockByEdificioDialog.tsx`
     - `RecursoDialog.tsx`

---

## Detalle de Recurso

### Bugs
-

### Mejoras UI/UX
-

---

## Historial de Stock

### Bugs
-

### Mejoras UI/UX
-

---

## Historial de Equipo

### Bugs
-

### Mejoras UI/UX
-

---

## Post-Clase

### Bugs
-

### Mejoras UI/UX
-

---

## Tareas de Pedido

### Bugs
-

### Mejoras UI/UX
-

---

## Mantenimiento Pedidos

### Bugs
-

### Mejoras UI/UX
-

---

## Navbar / Navegación General

### Bugs
-

### Mejoras UI/UX
-

---

## Snackbar / Retroalimentación General

### Bugs
-

### Mejoras UI/UX
-

---

## Backend - Pedidos

### Bugs

1. **Auto-rechazo por fecha vencida usa UTC en vez de local timezone**
   - **Problema**: `pedido.service.ts:168` — `new Date().toISOString().split('T')[0]` obtiene la fecha actual en UTC. A las 21:10 en Argentina (UTC-3), UTC ya es el día siguiente, entonces `hoy = "2026-07-08"` mientras `pedido.fecha = "2026-07-07"`, causando falsos rechazos al final del día.
   - **Corrección**: Se reemplazó por `new Date().toLocaleDateString('en-CA')`, que produce formato `YYYY-MM-DD` usando la timezone local del servidor.

---

## Resumen

| Sección | Bugs | Mejoras UI/UX |
|---------|:----:|:-------------:|
| Login | 2 (h6 heading, aria-hidden) | - |
| ~~Inicio~~ (Eliminada) | 1 (código muerto) | - |
| Formulario de Pedido / Edición de Pedido | 2 (out-of-range Select, actividad sin fecha/jornada) | 2 (validación reactivos, auto-re-aplicar actividad en crear y editar) |
| Lista de Pedidos | - | 1 (persistir paginación) |
| Mis Pedidos | - | 2 (ocultar columna Profesor, ocultar sort Docente) |
| Detalle de Pedido | - | - |
| Evaluación de Pedido | 2 (botón eliminar por sección, temporal dead zone) | 6 (validación reactivos, confirmación guardar/eliminar, snackbar en vez de mensajes inline, stock usa disponibilidad, equipos filtrados por edificio, stock materiales/reactivos sin filtro de edificio) |
| Calendario de Reservas | - | 4 (carga de reservas por semana, secciones colapsables, ancho adaptable, DetalleReservaDialog compacto) |
| Gestión de Recursos | - | 1 (validación reactivos) |
| Detalle de Recurso | - | - |
| Historial de Stock | - | - |
| Historial de Equipo | - | - |
| Post-Clase | - | - |
| Tareas de Pedido | - | - |
| Mantenimiento Pedidos | - | - |
| Navbar / Navegación General | - | - |
| Snackbar / Retroalimentación General | - | - |
| Backend - Pedidos | 1 (auto-rechazo usa UTC) | - |
