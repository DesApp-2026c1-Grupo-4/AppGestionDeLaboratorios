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

2. **Cards mobile unificadas al patrón global**
   - **Problema**: La vista mobile de `ListaPedidos.tsx` usaba `Paper elevation={2}` con `backgroundColor: "#fff"`, sin `variant="outlined"` ni `borderColor`, y los bloques de información (Fecha, Jornada, Laboratorio, Estado) eran `Box` simples sin el fondo `grey.50` ni el padding/borderRadius del patrón global.
   - **Corrección**: Se reemplazó por el patrón de cards mobile unificado: `variant="outlined"` con `boxShadow: 'none'`, header con label "Profesor" + acciones, y grid 2-col con bloques `Paper variant="outlined" bgcolor: 'grey.50'` para cada campo.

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

2. **Filtro aplicado solo al hacer clic en el checkbox, no en todo el item**
   - **Problema**: En `FiltrosBuscador.tsx`, cada opción de filtro estaba envuelta en un `FormControlLabel` que solo activaba la selección al hacer clic directamente sobre el checkbox. El `Paper` contenedor tenía su propio `onClick`, pero el `FormControlLabel` interfería con la propagación del evento al hacer clic sobre el texto de la etiqueta.
   - **Corrección**:
     - Se reemplazó `FormControlLabel` por un `Box` simple con `Checkbox` + `Typography` dentro del `Paper`.
     - Se agregó `pointerEvents: "none"` al `Box` contenedor para que todo clic en el item vaya directo al `Paper`.
     - Ahora el `onClick` del `Paper` es el único manejador, activando el filtro al hacer clic en cualquier parte (checkbox, texto o área vacía).

3. **Fondo celeste al seleccionar filtro dificulta la lectura**
   - **Problema**: Cuando un filtro estaba seleccionado, el `Paper` mostraba `bgcolor: "primary.light"` (fondo celeste) que dificultaba la lectura del texto.
   - **Corrección**: Se eliminó el cambio de `bgcolor` al seleccionar, dejando solo el borde (`borderColor: "primary.main"`) como indicador visual.

4. **Switch "Requiere preparación previa" visible en materiales**
   - **Problema**: En `RecursoDialog.tsx`, el switch de "Requiere preparación previa" se mostraba para materiales cuando debería ser exclusivo de reactivos.
   - **Corrección**: Se cambió la condición de `tipoId !== "sustancia_basica"` a `tipoId === "reactivo"`.

5. **Mostrar "Sin stock" en vez de 0 cuando no hay registros de stock**
   - **Problema**: `RecursosTabla.tsx` mostraba `0` como stock para recursos recién creados que aún no tienen ningún registro en la tabla de stock. El `0` daba a entender que hay 0 unidades, pero en realidad el recurso nunca tuvo stock asignado.
   - **Corrección**:
     - Se eliminó la función `getStock()` y se reemplazó por el cálculo inline de `stockEntries`, `tieneStock` y `stockActual` en cada renderizado de fila (desktop y mobile).
     - Cuando `tieneStock` es `false` (no hay registros de stock), el chip muestra "Sin stock" con color `text.disabled` en vez del número.
     - El botón de historial (`HistoryOutlined`) se oculta condicionalmente con `{tieneStock && (...)}`, ya que no tiene sentido navegar al historial si no hay movimientos.
     - Los recursos con registros de stock existentes siguen mostrando el número real (incluyendo `0` si están agotados).

6. **Recurso nuevo se agrega al final de la tabla sin orden alfabético**
   - **Problema**: Al crear un recurso, se agregaba al final de la tabla porque no había ningún ordenamiento en el listado.
   - **Corrección**: Se agregó `.sort((a, b) => a.nombre.localeCompare(b.nombre))` al final del `useMemo` de `filtrados` en `RecursosTabla.tsx`, ordenando alfabéticamente por nombre.

7. **Botones del modal de filtros no centrados en desktop**
   - **Problema**: En `FiltrosBuscador.tsx`, los 3 botones de acción (Limpiar todo, Cancelar, Aplicar filtros) no estaban centrados en desktop. "Limpiar todo" quedaba pegado a la izquierda y los otros dos a la derecha, mediados por un `<Box>` spacer.
   - **Corrección**: Se eliminó el spacer `flex: 1` y se agregó `justifyContent: "center"` al `DialogActions`, manteniendo `flexDirection: { xs: "column", sm: "row" }` para que los 3 botones queden centrados en desktop y apilados en mobile.

8. **Visualización de stock incómoda en mobile**
   - **Problema**: En la vista mobile de `RecursosTabla.tsx`, los recursos no-reactivo mostraban el stock con un layout de 3 elementos (`RemoveIcon` + `Chip` + `AddIcon`) que ocupaba mucho espacio horizontal y se veía desordenado en pantallas chicas.
   - **Corrección**: Se unificó el stock en mobile a un único `Chip` clickeable (igual que los reactivos con preparación), que abre el `StockByEdificioDialog` al hacer clic. El usuario elige la operación (sumar/restar) dentro del diálogo.

9. **DeleteDialog ocupa pantalla completa en mobile**
   - **Problema**: `DeleteDialog.tsx` usaba `fullScreen={isMobile}`, haciendo que un modal pequeño (solo título + texto + 2 botones) ocupara toda la pantalla en celular.
   - **Corrección**: Se eliminó la prop `fullScreen` (y la variable `isMobile` ya no se usa), dejando solo `maxWidth="xs" fullWidth` para que sea igual que en desktop.

10. **Stock mobile usa Chip en vez de Button — no se entiende que es clickeable**
    - **Problema**: El stock en mobile se mostraba como un `Chip` con `cursor:pointer`, parecía una etiqueta, no un botón.
    - **Corrección**: Se reemplazó por un `<Button variant="outlined">` con color condicional por nivel de stock y `height: 24px` para que tenga la misma altura que los chips de "Reutilizable" / "Con prep." en la misma fila.

11. **Botón "Nuevo" debe decir "Nueva sustancia básica" para el tipo correspondiente**
    - **Problema**: El botón "Nuevo" en sustancias básicas decía "Nuevo Sustancia básica" (con error de género).
    - **Corrección**: Se condicionó el texto: `tipoId === "sustancia_basica"` → "Nueva sustancia básica"; para los demás "Nuevo Material" / "Nuevo Reactivo".

12. **Stock muestra "0" y botón historial en recursos sin stock real**
    - **Problema**: Al crear un recurso nuevo, si el backend crea un registro de stock con `cantidad_actual = 0`, la tabla mostraba "0 unidades" y mostraba el botón de historial. Esto confundía al usuario: parecía que el recurso tenía 0 unidades asignadas, cuando en realidad nunca tuvo stock. El botón de historial no debía aparecer si no hay movimientos reales.
    - **Corrección**: En `RecursosTabla.tsx` (desktop y mobile), se cambió la lógica de `tieneStock` de `stockEntries.length > 0` a `stockActual > 0` (suma de cantidades > 0). Ahora:
      - Si `stockActual === 0` → muestra "Sin stock" con color `text.disabled`
      - El botón de historial solo se renderiza cuando `tieneStock` es true (hay stock real > 0)
      - Recursos con stock real 0 (agotados) siguen mostrando "0" y el botón historial, ya que tuvieron movimientos previos.

13. **Botón "Agregar" en sustancias no tiene el mismo alto que los TextField**
    - **Problema**: En `RecursoDialog.tsx`, el botón "Agregar" (sustancias básicas) medía ~32px mientras los `TextField` con `size="small"` medían ~40px.
    - **Corrección**: Se agregó `height: 40` al botón y se cambió `alignItems` del `Stack` de `flex-start` a `flex-end` en desktop para alinear al fondo.

14. **Tooltip anchorEl warning por Tooltips dentro de contenedor `display: none`**
    - **Problema**: `RecursosTabla.tsx` ocultaba la tabla desktop en mobile con `display: { xs: "none", sm: "block" }`. Los `Tooltip` dentro se montaban en un contenedor invisible, y MUI lanzaba: *"The anchorEl prop provided to the component is invalid"*.
    - **Corrección**: Se reemplazó `display: none` por renderizado condicional con `useMediaQuery` y `useTheme`. Ahora solo se monta la vista correspondiente al breakpoint (desktop o mobile), eliminando los tooltips del DOM oculto y el warning.

15. **Visualización de stock simplificada: cantidad con unidades si hay historial, "Sin stock" si no**
    - **Problema**: La lógica anterior mostraba "0" o "Sin stock" de forma confusa. Recursos recién creados (sin historial) mostraban "0 unidades" y botón de historial. Recursos agotados mostraban "Sin stock".
    - **Corrección**: En `RecursosTabla.tsx` (desktop y mobile):
      - Si `tieneHistorial` (hay registros de stock): muestra la cantidad real con unidades (ej. "0 unidades", "10 tubos"), color semántico (verde >5, amarillo 1-5, rojo =0), botón historial visible
      - Si no hay historial (recién creado): muestra "Sin stock" en gris, sin botón historial
      - Lógica unificada: `labelStock = tieneHistorial ? \`${formatearCantidad(stockActual)} ${unidad}\` : "Sin stock"`
      - Color: `stockActual > 5 ? success : stockActual > 0 ? warning : tieneHistorial ? error : text.disabled`

16. **Stock display: distinguir historial real vs entrada fake al crear recurso**
    - **Problema**: Al crear un recurso, el hook `useGestionRecursos` agregaba una entrada fake de stock con `{ recurso_id: res.id, cantidad_actual: 0 }` (sin propiedad `edificio`). Esto hacía que la lógica de `tieneHistorial` (basada en `stockEntries.length > 0`) considerara que el recurso tenía historial, mostrando "0 unidades" y botón de historial incorrectamente.
    - **Corrección**: En `RecursosTabla.tsx`, se filtran las entradas de stock reales verificando la propiedad `edificio` (las entradas reales del backend siempre tienen `edificio: null` o `{id, nombre}`, la entrada fake no tiene esa propiedad). Ahora:
      - `realEntries = stockEntries.filter(s => 'edificio' in s)`
      - `tieneHistorial = realEntries.length > 0`
      - Esto hace que recursos recién creados muestren "Sin stock" correctamente hasta que se les asigne stock real via modal.

### Equipos (subsección de Gestión de Recursos)

#### Bugs
1. **Al crear/editar/eliminar un equipo la tabla se recarga completamente como un F5**
   - **Problema**: `crearEquipo`, `editarEquipo`, `eliminarEquipo` y `crearEquipoConNuevoRecurso` en `useGestionRecursos.ts` llamaban `await inicializar()` después de cada operación, lo que recargaba **todos** los datos (recursos, stock, equipos, laboratorios, edificios) y mostraba el spinner de loading.
   - **Corrección**: Se eliminó `await inicializar()` de las 4 funciones. Ahora solo llaman `await refreshEquiposDetallados()` que actualiza únicamente los datos de equipos sin recargar todo ni mostrar loading. Funciona igual que `RecursosTabla`.

2. **Al crear un tipo de equipo duplicado no muestra el error del backend**
   - **Problema**: `crearEquipoConNuevoRecurso` mostraba un mensaje genérico "Error al crear el equipo" sin extraer el mensaje del backend.
   - **Corrección**: Se extrae `error.response.data.message` del backend y se muestra como "No se pudo crear. [mensaje]".

#### Mejoras UI/UX
1. **StockByEdificioDialog: diseño básico en modo readOnly (reactivos con preparación)**
   - **Problema**: El modal de stock para reactivos con preparación mostraba solo un `Alert` + `Typography` + `Table` sin estilo.
   - **Corrección**:
     - Stock total en un `Paper` con fondo `grey.50`, número grande con `variant="h4"`, color verde/rojo según stock > 0.
     - Composición: se reemplazó la tabla por `Paper` cards individuales con chips `outlined` para cantidad/unidad y stock, más `Divider` y encabezado con icono `ScienceOutlined`.
     - Misma mejora aplicada a la versión editable (stock por edificio): tabla reemplazada por `Paper` cards con chips outlined.
     - Diseño responsive en los cards de composición: `flexDirection: { xs: 'column', sm: 'row' }`.

#### Mejoras UI/UX (transversales a todas las tablas)
1. **Paginación agregada a todas las tablas de Gestión de Recursos**
   - **Problema**: Las tablas de recursos, equipos, laboratorios y edificios no tenían paginación. Con muchos registros era difícil navegar.
   - **Corrección**:
     - Se creó `PaginationControls.tsx` componente reutilizable con `TablePagination` de MUI, mismo estilo que `ListaPedidos`.
     - Se agregó `page`, `rowsPerPage`, `paginados` (useMemo) y `useEffect` para resetear página si se filtra a menos páginas.
     - Aplicado a `RecursosTabla`, `EquiposTabla`, `LaboratoriosTabla` y `EdificiosTabla`.
     - Se oculta automáticamente cuando `count <= rowsPerPage && page === 1`.

2. **Texto de filtros en modal desktop se sale del borde en resoluciones intermedias**
   - **Problema**: En `FiltrosBuscador.tsx`, los items de filtro con textos largos (ej. "No reutilizable") se salían del `Paper` en resoluciones donde `xs=6` no daba suficiente espacio.
   - **Corrección**: Se agregó `wordBreak: "break-word"` al `Typography`, `overflow: "hidden"` al Box contenedor, y `height: "100%"` + `p: 1` al Paper para que todos los items tengan la misma altura y el texto no se desborde.

3. **Paginación: endpoints backend + tipos frontend para recursos, equipos, laboratorios, edificios**
    - **Problema**: La paginación en todas las tablas de Gestión de Recursos era puramente frontend (client-side), sin endpoints backend preparados. La UI usaba `PaginationControls` pero la lógica de paginación y conteo era local.
    - **Corrección**:
      - **Backend**: Se agregaron DTOs de consulta paginados (`QueryRecursoDto`, `QueryEquipoDto`, `QueryLaboratorioDto`, `QueryEdificioDto`) con `page`, `limit`.
      - **Servicios**: Se modificaron los métodos `findAll` de los 4 servicios para aceptar query opcional y devolver `{ data, meta: { total, page, limit, totalPages } }` con `createQueryBuilder`, `skip/take` y `getManyAndCount`.
      - **Controladores**: Se actualizaron los endpoints `GET /recursos`, `GET /equipos`, `GET /laboratorios`, `GET /edificios` para aceptar query params y retornar respuesta paginada.
      - **Frontend types**: Se agregaron `PaginatedRecursoResponse`, `PaginatedEquipoResponse`, `PaginatedLaboratorioResponse`, `PaginatedEdificioResponse` con `{ data, meta: PaginationMeta }`.
      - **Frontend API**: Se agregaron métodos `getAllPaginated` en `apiRecursos`, `apiEquipos`, `apiLaboratorios`, `apiEdificios` que aceptan solo `page`, `limit` y se usan en Gestión de Recursos.
      - **Frontend API**: Los métodos `getAll` se mantienen para los flujos que necesitan el catálogo completo en una sola respuesta, como creación/edición de pedido, post-clase y evaluación.
      - **Compatibilidad**: La separación queda así: `getAll` para catálogos completos y `getAllPaginated` para tablas paginadas.
    - **Limpieza posterior (julio 2026)**: Se eliminaron los filtros (`search`, `tipo`, `estado`, `laboratorioId`, `edificioId`, `esMovible`, `requierePreparacion`, `esReutilizable`) de los DTOs, servicios y controladores backend. Todas las filter queries (`where`/`andWhere`) en los 4 servicios `findAll` fueron removidas — el backend solo aplica paginación. También se limpiaron los `getAllPaginated` del frontend para solo pasar `page`/`limit`. El filtrado sigue siendo 100% client-side en los componentes tabla.

4. **Paginación siempre visible (no se oculta cuando hay pocos registros)**
    - **Problema**: `PaginationControls.tsx` tenía un early return `if (count <= rowsPerPage && page === 1) return null`, ocultando los controles cuando había pocos registros. El usuario perdía referencia visual de la paginación.
    - **Corrección**: Se eliminó el early return. Ahora `PaginationControls` siempre se renderiza.

5. **Persistir página y límite en localStorage para cada tabla**
     - **Problema**: Al navegar al detalle de un recurso/equipo (ej. desde `RecursosTabla` o `EquiposTabla`) y volver atrás, la página y cantidad por página se reseteban a 1 y 10.
     - **Corrección**:
       - En `RecursosTabla`, `EquiposTabla`, `LaboratoriosTabla` y `EdificiosTabla`:
         - `page` y `rowsPerPage` se inicializan desde `localStorage` con lazy initializer.
         - Cada vez que cambian, se persisten via `useEffect`.
         - Claves: `gestionRecursos_{tipo}_page`, `gestionRecursos_{tipo}_rowsPerPage` (para recursos usa `gestionRecursos_material/reactivo/sustancia_basica`), `gestionRecursos_equipos`, `gestionRecursos_laboratorios`, `gestionRecursos_edificios`.

6. **Refactorización completa de la paginación: componente unificado, layout responsive 3 filas**
   - **Problema**:
     - `PaginationControls.tsx` usaba `TablePagination` de MUI (todo en una sola fila), sin diseño responsive propio.
     - Cada tabla renderizaba `PaginationControls` dos veces (una para desktop, otra para mobile) siendo exactamente el mismo componente.
     - `ListaPedidos.tsx` tenía su propio `TablePagination` inline duplicando lógica y estilos.
     - `RecursosTabla.tsx` tenía la paginación entre la tabla desktop y las cards mobile, en vez de al final.
     - La label genérica `${tipoLabel}s por página` producía "Materials" (incorrecto en español).
   - **Corrección**:
     - `PaginationControls.tsx`: se reescribió completamente usando componentes MUI básicos (`Paper`, `Select`, `Typography`, `IconButton`). Ahora tiene 3 filas:
       - **Fila 1**: Selector de filas por página + label
       - **Fila 2**: Texto "X–Y de Z" mostrando el rango actual
       - **Fila 3**: Botones de navegación (solo Anterior/Siguiente con número de página actual)
     - Se eliminaron los botones `FirstPage` y `LastPage` (quedan solo los 2 de navegación básica).
     - Se eliminó el renderizado duplicado de `PaginationControls` en todas las tablas (ahora se renderiza una sola vez, sin condición `isMobile`).
     - `ListaPedidos.tsx`: reemplazó su `TablePagination` inline por `PaginationControls` compartido.
     - Se movió `PaginationControls` al final de todas las tablas (después de tabla desktop y cards mobile).
     - Se corrigió la label de `RecursosTabla.tsx` usando `paginationLabel` con plural correcto: "Materiales por página", "Reactivos por página", "Sustancias básicas por página".
     - Se exportó desde `GestionRecursos/index.ts`.
     - **Archivos modificados**: `PaginationControls.tsx`, `RecursosTabla.tsx`, `EquiposTabla.tsx`, `LaboratoriosTabla.tsx`, `EdificiosTabla.tsx`, `GestionUsuarios.tsx`, `ListaPedidos.tsx`.

---

## Detalle de Recurso

### Bugs
-

### Mejoras UI/UX
1. **Ocultar etiqueta de No reutilizable**
   - **Problema**: En `DetalleRecurso.tsx` se mostraba una etiqueta explícita de "No reutilizable" para recursos que no podían reutilizarse, lo que añadía ruido visual en una pantalla de detalle que sigue el mismo patrón simple del resto de la aplicación.
   - **Corrección**: Ahora solo se muestra la etiqueta "Reutilizable" cuando aplica. Si el recurso no es reutilizable, la etiqueta no se renderiza.

---

## Historial de Stock

### Bugs
-

### Mejoras UI/UX
1. **Tabla responsive**
   - **Problema**: La tabla de historial de stock se veía rígida en pantallas chicas y no aprovechaba bien el espacio disponible.
   - **Corrección**: En desktop, la tabla ahora permite scroll horizontal si el ancho no alcanza. En mobile, cada movimiento se muestra como una tarjeta con bloques separados para fecha, cantidad, pedido y edificio.

2. **Pedido navegable al detalle**
   - **Problema**: En la vista de historial de stock, el chip del pedido solo mostraba el identificador, pero no permitía acceder rápidamente al detalle del pedido relacionado.
   - **Corrección**: Cuando un movimiento tiene `pedidoId`, el chip ahora es clickeable y redirecciona al detalle del pedido desde desktop y mobile. Si no hay pedido asociado, se mantiene el guion como antes.

---

## Historial de Equipo

### Bugs
-

### Mejoras UI/UX
1. **Tabla responsive y pedido navegable al detalle**
   - **Problema**: La tabla de historial de equipo se veía demasiado rígida en pantallas chicas y el chip del pedido solo mostraba el identificador, sin acceso rápido al detalle relacionado.
   - **Corrección**: En desktop, la tabla ahora permite scroll horizontal cuando el ancho no alcanza. En mobile, cada cambio se muestra como una tarjeta más legible con bloques separados para fecha, tipo, pedido, usos restantes y comentario. Si el movimiento tiene `pedidoId`, el chip redirige al detalle del pedido.

---

## Post-Clase

### Bugs
-

### Mejoras UI/UX
1. **Diseño responsive de tabla de equipos (`EquiposEstadoTable.tsx`)**
   - **Problema**: Las acciones (Reportar/Mantenimiento) estaban apiladas verticalmente en una columna, ocupando mucho alto por fila. El ancho de columnas estaba mal distribuido y los botones tenían `width: 130px` fijo.
   - **Corrección**:
     - Acciones cambiadas a `flexDirection: "row"` para que los botones estén lado a lado.
     - Anchos de columna ajustados: Tipo 20%, # 12%, Estado 23%, Acciones 45%.
     - Botones sin width fijo, se ajustan al contenido.

2. **Botones de Cancelar y Guardar cambios en EstadoEquipoDialog tenían tamaño excesivo**
   - **Problema**: `EstadoEquipoDialog.tsx` — Los botones usaban `fullWidth`, `flex: { xs: 1 }`, wrappers `Box` innecesarios y múltiples propiedades sx (`textTransform`, `fontWeight`, `bgcolor`, `borderColor`), resultando en botones muy grandes visualmente y con estilo inconsistente.
   - **Corrección**: Se simplificaron los `DialogActions` eliminando `fullWidth`, wrappers `Box` y sx redundantes. Ahora usan solo `variant` básico con el patrón simple de `GestionRecursos`.

3. **Botones grandes con texto extenso en ConfirmarMantenimientoDialog**
   - **Problema**: `ConfirmarMantenimientoDialog.tsx` — "Confirmar mantenimiento" y "Eliminar registro" con `startIcon` y `color="success"/"error"` resultaban en botones demasiado grandes. El texto no seguía la convención del resto de la app.
   - **Corrección**: El botón de confirmar ahora dice solo "Confirmar" (sin icono). El botón de eliminar dice solo "Eliminar" (sin icono). Se eliminaron sx redundantes.

4. **Máximo disponible no resaltado en DescarteDialog**
   - **Problema**: En `DescarteDialog.tsx`, el máximo disponible se mostraba como un simple `Chip` (info sutil). No se destacaba visualmente y podía pasar desapercibido.
   - **Corrección**: Se reemplazó el Chip por un `Box` con borde `warning.light`, fondo blanco y texto `warning.main` con fontWeight 700, manteniendo el estilo outlined consistente con el resto de la UI.

5. **Información redundante y formularios inconsistentes en DescarteDialog (crear vs editar)**
   - **Problema**: El paso "form" de `DescarteDialog` mostraba en modo "crear": chips por edificio, un `Select` de edificio y el `TextField` de cantidad deshabilitado hasta elegir edificio. En modo "editar" solo mostraba el `TextField`. El edificio ya fue seleccionado en el paso "elegir", por lo que la información era redundante y la experiencia inconsistente.
   - **Corrección**:
     - Se eliminaron los chips por edificio y el `Select` de edificio del paso "form" (el usuario ya eligió edificio en el paso "elegir").
     - El `TextField` de cantidad ahora siempre está habilitado.
     - La UI del formulario es idéntica para crear y editar: solo muestra recurso, edificio seleccionado, máximo disponible destacado y campo de cantidad.
     - Los `DialogActions` simplificados (sin `fullWidth`) para consistencia con el patrón de `GestionRecursos`.

6. **Cantidad usada poco visible en tabla responsive de descartes**
   - **Problema**: En `MaterialesDescarteTable.tsx`, la cantidad usada se mostraba como `Typography` simple (tanto en desktop como mobile), sin destacarse del resto de la información.
   - **Corrección**: Se reemplazó por un `Chip` `color="primary"` `variant="outlined"` con `fontWeight: 600`, haciéndolo visualmente más prominente en ambos layouts.

 7. **Diseño responsive de tabla de descartes (`MaterialesDescarteTable.tsx`)**
    - **Problema**: Las celdas de Expirado/Rotura usaban un layout complejo con `Box` spacers para centrar contenido. Los anchos de columna no estaban bien balanceados. En mobile, la fila de expirado/rotura usaba texto suelto como label y el chip de cantidad usada estaba separado del nombre del recurso en una fila aparte.
    - **Corrección**:
      - Celdas Expirado/Rotura simplificadas: se eliminaron los `Box` spacers, ahora usan `justifyContent: "center"` con `gap` directo.
      - Los headers Expirado/Rotura y el contenido están centrados (`align="center"`). El icono de lápiz está pegado al chip (`gap: 0.5`, sin spacer). Se agregó `pl: 4` al `Box` contenedor para que el inicio del chip se alinee con el inicio del texto del header centrado.
      - Columnas rebalanceadas: Material 28%, Cant. usada 14%, Expirado 29%, Rotura 29%.
      - Mobile: el label de tipo (Expirado/Rotura) ahora es un `Chip` coloreado (default/error) en vez de texto suelto, mejorando la jerarquía visual.
      - Mobile: la cantidad usada se movió a la misma fila que el nombre del recurso como chip alineado a la derecha, ahorrando una línea vertical.

8. **Chips de estado sólidos y botones contained en tabla de equipos**
   - **Problema**: En `EquiposEstadoTable.tsx`, los chips de estado (Disponible/Mantenimiento/Fuera de servicio) se renderizaban sólidos (sin `variant="outlined"`), diferente al estilo de chips en otras tablas del sistema. El botón de Mantenimiento usaba `variant="contained"` cuando estaba completado.
   - **Corrección**: Todos los chips de estado ahora usan `variant="outlined"`. El botón de Mantenimiento/Completado siempre usa `variant="outlined"` (sin cambiar a `contained` al completarse). El color semántico se mantiene: success para disponible/completado, warning para mantenimiento, error para fuera de servicio.

 9. **Título "Descartes de materiales" y chips de cantidad en verde success**
    - **Problema**: El título de la sección "Descartes de materiales" usaba `color: "primary.main"` (azul) y los chips de cantidad (Cant. usada y en celdas Expirado/Rotura) usaban `color="primary"` y `variant="outlined"` sin color, respectivamente. El icono `Inventory2Outlined` ya usaba `success.main`.
    - **Corrección**: Se cambió el título de la sección a `color: "success.main"` y todos los chips de cantidad (`Cant. usada`, Expirado, Rotura en desktop y mobile) a `color="success"` `variant="outlined"`, unificando con el icono para jerarquía visual consistente.

  10. **Título y descripción de tabla en filas separadas**
     - **Problema**: El título "Descartes de materiales" y la descripción estaban en la misma fila del header de la tabla, ocupando demasiado ancho horizontal en mobile y dificultando la lectura.
     - **Corrección**: Se separaron en dos filas: icono + título en una línea, y la descripción debajo con `mt: 0.5`. Mismo cambio aplicado en `EquiposEstadoTable.tsx`.

11. **Bordes duplicados en vista mobile de tablas Post-Clase**
    - **Problema**: En la vista mobile de `MaterialesDescarteTable` y `EquiposEstadoTable`, el `Paper` contenedor principal tiene `variant="outlined"` y cada card interna también. Las cards quedaban pegadas al borde del contenedor, creando bordes superpuestos visualmente feos.
    - **Corrección**: Se agregó `p: 1.5` al `Box` contenedor mobile de ambas tablas, generando espacio entre el borde del `Paper` principal y las cards internas, eliminando la superposición de bordes.

12. **Botones con estilo inconsistente en diálogos de Post-Clase**
   - **Problema**: Los botones en `EstadoEquipoDialog`, `ConfirmarMantenimientoDialog` y `DescarteDialog` usaban `variant="contained"`, cuando el resto de la app usa solo `variant="outlined"` con colores semánticos. Además, `EstadoEquipoDialog` tenía 3 botones (Cancelar, Eliminar, Confirmar/Guardar) que provocaban que el texto se saliera del contenedor en edición.
   - **Corrección**:
     - Todos los botones de acción cambiaron a `variant="outlined"`.
     - Colores semánticos: mantenimiento → `warning` (naranja), fuera de servicio → `error` (rojo), descarte rotura → `error` (rojo), completar mantenimiento → `success` (verde).
     - `EstadoEquipoDialog`: se eliminó el botón Cancelar y se reemplazó por un icono `CloseOutlined` en el `DialogTitle` (mismo patrón que `DescarteDialog`). "Guardar cambios" acortado a "Guardar".
     - `ConfirmarMantenimientoDialog`: "Confirmar" usa `color="success"`, "Eliminar" usa `color="error"`.
     - `DescarteDialog`: el botón Registrar usa `color="error"` solo para tipo rotura.

---

## Chips y etiquetas (global)

### Mejoras UI/UX

1. **Chips sin `variant="outlined"` en vistas mobile (y algunas desktop)**
   - **Problema**: Varios componentes renderizaban `<Chip>` sin `variant="outlined"`, mostrándose como chips sólidos con fondo de color en vez del estilo solo-borde que usa el resto de la app. Ejemplos:
     - `EquiposTabla.tsx` — chip de estado en mobile renderizado sólido (sin `variant="outlined"`).
     - `HistorialEquipo.tsx` — chips de estado en tabla, stats summary y mobile sin `variant="outlined"`.
   - **Corrección**: Se agregó `variant="outlined"` a todos los chips que faltaban.

2. **Chips con `fontWeight` inconsistente (500, 600 vs 700)**
   - **Problema**: Muchos chips tenían `fontWeight: 500` o `fontWeight: 600` o directamente no tenían `fontWeight`, cuando el estándar de `ListaPedidos` es `fontWeight: 700`.
   - **Corrección**: Se unificó a `fontWeight: 700` en:
     - `GestionUsuarios.tsx` — chips Rol y Estado mobile.
     - `RecursosTabla.tsx` — chips prep. previa, reutilizable mobile.
     - `LaboratoriosTabla.tsx` — chip capacidad mobile.
     - `EquiposTabla.tsx` — chips estado, usos restantes, movible mobile.
     - `HistorialEquipo.tsx` — chips estado (stats, tabla, mobile), tipo (tabla, mobile), pedido (tabla, mobile).
     - `HistorialStockView.tsx` — chips pedido (tabla, mobile).
     - `EquiposEstadoTable.tsx` — chips ID, estado (tabla, mobile).
     - `MaterialesDescarteTable.tsx` — chips cantidad usada, expirado/rotura, sin registro (tabla, mobile).

3. **Stock mobile con `borderWidth: 2`**
   - **Problema**: `RecursosTabla.tsx:378` — el `<Button>` de stock en mobile usaba `borderWidth: 2`, dando un borde más grueso que el estándar de 1px del resto de los chips/buttons outlined.
   - **Corrección**: Se eliminó `borderWidth: 2`, dejando el borde default de `variant="outlined"` (1px).

---

## Cards mobile (global)

### Mejoras UI/UX

1. **Cards mobile con layout inconsistente entre componentes**
   - **Problema**: Cada tabla implementaba su vista mobile con un layout distinto: algunas usaban `flexWrap` con chips sueltos (`RecursosTabla`, `EquiposTabla`, `LaboratoriosTabla`, `EdificiosTabla`), otras usaban `Box` simples sin Paper interno (`GestionUsuarios`), `Paper elevation={2}` con colores default (`ListaPedidos`), o variantes mixtas en Post-Clase. No existía un patrón CSS unificado.
   - **Corrección**: Se unificaron todas las cards mobile al patrón de `HistorialStockView`/`HistorialEquipo`:
     - **Card**: `Paper variant="outlined" sx={{ p: 2, borderRadius: 2, borderColor: 'grey.300', boxShadow: 'none' }}`
     - **Header row**: `display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 1, mb: 1.25`
       - Label como `variant="caption" color="text.secondary" sx={{ display: 'block' }}` + valor como `variant="body2" sx={{ fontWeight: 700 }}`
       - Acciones/chips a la derecha con `flexShrink: 0`
     - **Info grid**: `display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1`
       - Bloques internos: `Paper variant="outlined" sx={{ p: 1.25, borderRadius: 1.5, borderColor: 'grey.300', bgcolor: 'grey.50' }}`
       - Items full-width: `gridColumn: '1 / -1'`
     - **Empty state**: `Paper variant="outlined" sx={{ p: 3, textAlign: "center", color: "text.secondary", borderRadius: 2, borderColor: 'grey.300' }}`
     - Archivos actualizados: `GestionUsuarios.tsx`, `RecursosTabla.tsx`, `LaboratoriosTabla.tsx`, `EquiposTabla.tsx`, `EdificiosTabla.tsx`, `ListaPedidos.tsx`, `EquiposEstadoTable.tsx`, `MaterialesDescarteTable.tsx`.

---

## Tareas de Pedido

### Bugs
-

### Mejoras UI/UX
1. **Tabs scrolleables, progreso responsive y bloqueo de post-clase con snackbar**
   - **Problema**: En mobile, las tabs de filtrado no se podían desplazar bien, el bloque de progreso quedaba desordenado y el acceso a post-clase no explicaba por qué estaba bloqueado.
   - **Corrección**: Las tabs ahora son scrolleables en celular. El panel de progreso se reorganizó con una distribución responsive más limpia. Si post-clase aún no está habilitado, al intentar entrar se muestra un snackbar indicando que primero deben completarse las tareas de pre-clase.

2. **Personal de mantenimiento visible en vista de gestión**
   - **Problema**: Cuando la pantalla se consultaba desde gestión, no quedaba visible el personal de mantenimiento asignado al pedido.
   - **Corrección**: En la vista de gestor se agregó un bloque destacado con el personal de mantenimiento asignado al pedido, con jerarquía visual más fuerte para que no se pierda a simple vista.

3. **Personal de mantenimiento asignado reubicado sobre información del pedido**
   - **Problema**: El bloque de personal de mantenimiento asignado se encontraba dentro del encabezado del componente (junto al título y chips de estado), lo que lo hacía pasar desapercibido y no seguir la jerarquía visual lógica (información general del pedido primero, luego detalles).
   - **Corrección**: Se movió el bloque `personalMantenimientoAsignado` fuera del `Box` del encabezado, ubicándolo **justo antes del `<Stack spacing={3}>`** que contiene a `DetallesGenerales`. Ahora aparece como un `Paper` destacado entre el encabezado y la información general del pedido, visible solo para rol Gestor.

4. **Barra de progreso con ancho completo y porcentaje en la misma fila**
   - **Problema**: El `LinearProgress` se mostraba en una fila `grid` separada del porcentaje, y en mobile su ancho era menor al de los botones del panel.
   - **Corrección**: Se movió la barra y el porcentaje a un `Box` con `display: "flex"` y `width: "100%"` directamente dentro del `Stack` principal (`spacing={3}`), eliminando el grid intermedio. Ahora la barra ocupa el mismo ancho que los botones superiores y el porcentaje se muestra alineado a la derecha en la misma fila.

---

## Gestión de Usuarios

### Bugs

1. **`aria-hidden` bloqueado al abrir diálogos modales**
   - **Problema**: Al abrir filtros, ordenar, crear/editar usuario o cambiar estado, los botones que disparaban los diálogos retenían el foco. MUI aplica `aria-hidden` al `#root` sincrónicamente al abrir un Modal, y el navegador bloquea el `aria-hidden` porque el elemento con foco es descendiente de `#root`, mostrando la advertencia: *"Blocked aria-hidden on an element because its descendant retained focus"*.
   - **Corrección**: En `GestionUsuarios.tsx`:
     - `handleAbrirFiltros()` y `handleAbrirSort()`: se agregó `document.activeElement?.blur()` antes de abrir el diálogo.
     - `onClose` de `FiltroUsuariosDialog` y `OrdenarUsuariosDialog`: se agregó `document.activeElement?.blur()` para el mismo motivo.
     - Todos los `onClick` de `IconButton` (Editar y Activar/Desactivar en desktop y mobile): se agregó `document.activeElement?.blur()` antes de abrir el diálogo correspondiente.

### Mejoras UI/UX

1. **Diseño responsive de tabla y cards mobile**
   - **Problema**: `GestionUsuarios.tsx` no tenía:
     - Paginación client-side.
     - Breakpoint responsive correcto (usaba display breakpoints en vez de `useMediaQuery`).
     - Cards mobile con estilo inconsistente (borderRadius, variant, chips sin outlined).
     - Estado vacío como Paper.
   - **Corrección**:
     - Añadido `useMediaQuery(useTheme().breakpoints.down("sm"))`.
     - Paginación con `PaginationControls` + localStorage.
     - Cards mobile iniciales con `borderRadius: 2`, `variant="outlined"`, empty state en Paper.
     - Posteriormente (julio 2026) se actualizaron al patrón global de cards mobile (grid 2-col con bloques `Paper variant="outlined" bgcolor: 'grey.50'`).
     - IconButtons en mobile con `color="primary"/"error"` sin sx inline.

2. **Headers de tabla inconsistentes entre todos los componentes**
   - **Problema**: Existían 3 estilos distintos de TableHead:
     - **Campo A**: `ListaPedidos` → `bgcolor: "white"` + `borderBottom`, `fontWeight: 600, fontSize: "0.75rem", letterSpacing: "0.05em"`.
     - **Campo B**: `GestionRecursos` (RecursosTabla, LaboratoriosTabla, EquiposTabla, EdificiosTabla) → `bgcolor: "grey.50"`, `fontWeight: 500, fontSize: "0.875rem"`, `letterSpacing: "0.02857em"`.
     - **Campo C**: `HistorialEquipo`, `HistorialStock`, `EquiposEstadoTable`, `MaterialesDescarteTable`, `UserTable`, `DetalleRecurso` → cada uno con su propio estilo (fontWeight 700, 600, colores grey.700, primary.main, etc.).
   - **Corrección**: Se unificaron TODOS los TableHead de la app al estilo de `ListaPedidos`:
     - `TableRow`: `sx={{ bgcolor: "white", '& th': { borderBottom: '1px solid', borderBottomColor: 'grey.300' } }}`
     - `TableCell`: `sx={{ fontWeight: 600, fontSize: "0.75rem", color: "primary.main", textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5 }}`
     - Archivos actualizados: `GestionUsuarios.tsx`, `RecursosTabla.tsx`, `LaboratoriosTabla.tsx`, `EquiposTabla.tsx`, `EdificiosTabla.tsx`, `HistorialEquipo.tsx`, `HistorialStockView.tsx` (2 tablas), `EquiposEstadoTable.tsx`, `MaterialesDescarteTable.tsx`, `UserTable.tsx` (2 tablas), `DetalleRecurso.tsx`.

---

## Backend - Recursos

### Bugs

1. **Nombre de recurso no es único, permitiendo duplicados**
   - **Problema**: La columna `nombre` en la entidad `Recurso` no tenía restricción `unique`. Se podían crear múltiples recursos con el mismo nombre, causando ambigüedad.
   - **Corrección**:
     - En `recurso.entity.ts`: se agregó índice único parcial `@Index('IDX_recurso_nombre_unique', ['nombre'], { unique: true, where: '"deletedAt" IS NULL' })`. La unicidad ahora solo aplica a recursos **sin** soft-delete, permitiendo reutilizar el nombre tras eliminar.
     - En `recurso.service.ts`:
       - En `create()`: se cambió la verificación previa a `createQueryBuilder().where('nombre = :nombre').andWhere('deletedAt IS NULL').getOne()` (solo no eliminados). Se mantiene try-catch para `code === '23505'` como fallback.
       - En `update()`: misma lógica, excluyendo el `id` actual y filtrando `deletedAt IS NULL`.

---

## Backend - Pedidos

### Bugs

1. **Auto-rechazo por fecha vencida usa UTC en vez de local timezone**
   - **Problema**: `pedido.service.ts:168` — `new Date().toISOString().split('T')[0]` obtiene la fecha actual en UTC. A las 21:10 en Argentina (UTC-3), UTC ya es el día siguiente, entonces `hoy = "2026-07-08"` mientras `pedido.fecha = "2026-07-07"`, causando falsos rechazos al final del día.
   - **Corrección**: Se reemplazó por `new Date().toLocaleDateString('en-CA')`, que produce formato `YYYY-MM-DD` usando la timezone local del servidor.

---

## Backend - Stock

### Bugs

1. **Endpoints de stock devuelven datos de recursos soft-deleteados**
   - **Problema**: Los endpoints `GET /stock/:recursoId`, `GET /stock` y `GET /stock/agrupados` devolvían stock de recursos eliminados con soft-delete. `GET /stock/:recursoId` además no lanzaba 404 para recursos activos sin stock (reactivos con preparación exceptuados).
   - **Corrección**:
     - `getStockConDetalles()`: filtra `stocks.filter(s => s.recurso !== null)`; si no hay stocks activos devuelve `[]`.
     - `getStockWithRelations()`: mismo filtro.
     - `getAgrupadosPorTipo()`: mismo filtro.
     - `findByTipo()`: ya tenía `recurso.deletedAt IS NULL` en la query.
     - `ValidateStockExistsMiddleware`: ahora distingue tres casos:
       - Recurso soft-deleteado → `next()` (el servicio devuelve `[]`)
       - Recurso activo sin stock y es reactivo con preparación → `next()`
       - Recurso activo sin stock y no es reactivo con prep → `throw NotFoundException` (404)

2. **Stock de equipos sin instancias activas devolvía 404 en vez de []**
    - **Problema**: Cuando un recurso de tipo `equipo` ya no tenía ninguna instancia activa, el middleware de stock seguía tratando el caso como un stock ausente normal y cortaba el flujo con 404.
    - **Corrección**: `ValidateStockExistsMiddleware` ahora consulta las instancias activas del equipo. Si no existe ninguna, deja continuar la request para que el endpoint responda `[]`.

3. **GET /stock/:recursoId lanza 404 en recursos sin stock (en vez de devolver [])**
    - **Problema**: El middleware `ValidateStockExistsMiddleware` se aplicaba incorrectamente al endpoint `GET /stock/:recursoId`. Al consultar stock de un recurso que no tiene registros (recién creado sin asignar stock), el middleware lanzaba 404. Esto rompía:
      - El modal "Agregar recurso" en formulario de pedido/edición: recursos sin stock no aparecían en la lista.
      - El modal "Stock por edificio" en Gestión de Recursos: al abrir para un recurso sin stock, tiraba error 404 en vez de mostrar vacío.
    - **Corrección**: Se removió `ValidateStockExistsMiddleware` de la ruta `GET /stock/:recursoId` en `stock.module.ts`. El middleware solo debe validar existencia de stock en operaciones de escritura (POST/PUT/DELETE). El endpoint GET ahora devuelve `[]` cuando no hay stock (comportamiento ya implementado en `StockService.getStockConDetalles()`).

4. **Stock by Edificio modal lanza 404 para recursos sin stock**
    - **Problema**: En Gestión de Recursos, al abrir el modal "Stock por edificio" para un recurso que no tiene stock asignado, la llamada a `GET /stock/:recursoId` lanzaba 404 por el mismo middleware. El modal justamente sirve para ver/crear stock, por lo que debería mostrar vacío sin error.
    - **Corrección**: La misma corrección del punto 3 soluciona este caso: al quitar el middleware del GET, el endpoint devuelve `[]` y el modal muestra "Sin stock" correctamente.

---

## Lint (global)

### Errores corregidos

1. **`_` asignado pero no usado en `RecursosEditables.tsx:410`**
   - **Problema**: Destructuring `const { [item.id]: _, ...rest } = prev` asignaba `_` que la regla `@typescript-eslint/no-unused-vars` rechaza.
   - **Corrección**: Se renombró a `_unused` y se agregó `void _unused` para indicar intencionalidad.

2. **Unused imports en `EquipoDialog.tsx` y `StockByEdificioDialog.tsx`**
   - **Problema**: `Paper`, `Typography` importados pero no usados en `EquipoDialog.tsx`. `Table`, `TableBody`, `TableCell`, `TableHead`, `TableRow` importados pero no usados en `StockByEdificioDialog.tsx`.
   - **Corrección**: Se eliminaron los imports no utilizados.

3. **`setState` síncrono en `useEffect` en 5 archivos**
   - **Problema**: `RecursosTabla`, `EquiposTabla`, `LaboratoriosTabla`, `EdificiosTabla` y `GestionUsuarios` tenían un `useEffect` que llamaba `setPage(1)` cuando la página actual excedía el máximo disponible tras filtrar. La regla `react-hooks/set-state-in-effect` rechaza este patrón por causar renders en cascada.
   - **Corrección**: Se reemplazó el `useEffect` por render-phase state update (condicional `if` antes del `useMemo` de `paginados`), que es el patrón recomendado por React para sincronizar estado con props/valores derivados.

4. **`catch {}` vacíos en 5 archivos**
   - **Problema**: Bloques `catch {}` sin comentario en `RecursosTabla`, `EquiposTabla`, `LaboratoriosTabla`, `EdificiosTabla`, `GestionUsuarios` y `EdicionPedido.tsx`. La regla `no-empty` rechaza bloques vacíos.
   - **Corrección**: Se agregó `{ /* ignore */ }` a todos los catches.

5. **`any` types en `useGestionRecursos.ts:369`**
   - **Problema**: `(error as any)?.response?.data?.message` usaba `any` dos veces, rechazado por `@typescript-eslint/no-explicit-any`.
   - **Corrección**: Se reemplazó por `error as { response?: { data?: { message?: string } }; message?: string }`.

6. **Missing dependency en `useEvaluacionPedido.ts:223`**
   - **Problema**: `fetchEquiposPorEdificio` se usaba dentro del `useEffect` pero no estaba en el array de dependencias.
   - **Corrección**: Se agregó `fetchEquiposPorEdificio` al array de dependencias.

---

## Resumen

| Sección | Bugs | Mejoras UI/UX |
|---------|:----:|:-------------:|
| Login | 2 (h6 heading, aria-hidden) | - |
| ~~Inicio~~ (Eliminada) | 1 (código muerto) | - |
| Formulario de Pedido / Edición de Pedido | 2 (out-of-range Select, actividad sin fecha/jornada) | 2 (validación reactivos, auto-re-aplicar actividad en crear y editar) |
| Lista de Pedidos | - | 3 (persistir paginación, cards mobile unificadas, usa PaginationControls compartido) |
| Mis Pedidos | - | 2 (ocultar columna Profesor, ocultar sort Docente) |
| Detalle de Pedido | - | - |
| Evaluación de Pedido | 2 (botón eliminar por sección, temporal dead zone) | 6 (validación reactivos, confirmación guardar/eliminar, snackbar en vez de mensajes inline, stock usa disponibilidad, equipos filtrados por edificio, stock materiales/reactivos sin filtro de edificio) |
| Calendario de Reservas | - | 4 (carga de reservas por semana, secciones colapsables, ancho adaptable, DetalleReservaDialog compacto) |
| Gestión de Recursos (incluye Equipos) | 2 (full reload equipos, snackbar sin mensaje backend equipos) | 23 (15 recursos + 1 StockByEdificioDialog + 2 paginación + 1 filtros responsive + 1 limpieza filtros backend + 1 paginación siempre visible + 1 persistir paginación en localStorage + 1 refactor unificado 3 filas) |
| Detalle de Recurso | - | 1 (ocultar etiqueta No reutilizable) |
| Historial de Stock | - | 2 (tabla responsive, pedido navegable) |
| Historial de Equipo | - | 1 (tabla responsive, pedido navegable) |
| Post-Clase | - | 12 (tabla equipos responsive, chips outlined, botones outlined con colores semánticos, X close en EstadoEquipoDialog, ConfirmarMantenimientoDialog outlined, max disponible destacado, formulario descarte simplificado, cant usada resaltada, tabla descartes responsive, título Descartes/Cant. usada en verde, título y descripción en filas separadas, bordes duplicados en mobile) |
| Tareas de Pedido | - | 4 (tabs scrolleables + progreso responsive, personal mantenimiento visible, personal mantenimiento reubicado, barra progreso ancho completo) |
| Backend - Recursos | 1 (nombre duplicado) | - |
| Backend - Pedidos | 1 (auto-rechazo usa UTC) | - |
| Gestión de Usuarios | 1 (aria-hidden al abrir diálogos) | 2 (diseño responsive + paginación + cards mobile unificadas, headers de tabla unificados con ListaPedidos) |
| Headers de tablas (global) | - | 1 (unificación de todos los TableHead de la app al estilo ListaPedidos: 10 archivos, 13 tablas) |
| Lint (global) | 6 (unused `_`, unused imports EquipoDialog y StockByEdificioDialog, setState en effect en 5 archivos, catch vacíos, any types, missing dependency) + 1 (test skip removido en ListaPedidos: "permite cambiar pagina y cantidad por pagina") | - |
| Cards mobile (global) | - | 1 (unificación de todas las cards mobile de la app al patrón HistorialStock/HistorialEquipo: 8 archivos) |
| Backend - Stock | 4 (stock devuelve datos soft-deleteados, equipos sin instancias, GET /stock/:id lanza 404 sin stock, Stock by Edificio 404 sin stock) | - |
