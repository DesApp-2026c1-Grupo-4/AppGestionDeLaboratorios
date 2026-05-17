# Refactor de `CalendarioReservas`

## Objetivo
Separar el archivo actual en componentes pequeños, cada uno con una sola responsabilidad, para mejorar legibilidad, mantenimiento y reutilización.

## Problema actual
El archivo concentra demasiadas tareas en un solo lugar:
- manejo de estado
- obtención de datos
- lógica de filtrado y clasificación
- cálculo de indicadores
- renderizado de tarjetas del calendario
- renderizado del panel inferior
- renderizado del modal de detalle
- navegación y acciones de botones

## Estrategia general
1. Identificar qué parte del UI o lógica hace cada bloque.
2. Extraer primero la lógica pura.
3. Luego separar el render en componentes.
4. Dejar la página principal solo como orquestador.

## Paso a paso del refactor

### 1. Separar la lógica junto al componente que la usa
Antes de mover JSX, identificar qué funciones sirven solo a un componente y dejar esa lógica dentro del mismo archivo o en un helper local del componente.

Regla general:
- si una función solo se usa en un componente, se queda con ese componente
- si una función solo sirve para una sección específica, se define al lado de esa sección

Ejemplos:
- `getEstadoInfo` y `getRecursosPorTipo` pueden vivir dentro del modal si solo se usan ahí
- `esReserva`, `esPedido` y `getDetalleId` pueden vivir dentro del modal o del componente que los consuma
- el cálculo de ocupación puede vivir en el panel de métricas si no se reutiliza en otro lado

Resultado esperado:
- cada componente conserva su propia lógica
- no se crea un archivo `utils` innecesario
- el refactor sigue reduciendo tamaño sin mover lógica a un lugar artificial

### 2. Extraer el encabezado del calendario
El bloque superior solo muestra título, mes actual y navegación semanal.

Sugerencia de componente:
- `frontend/src/pages/CalendarioReservas/components/CalendarioHeader.tsx`

Responsabilidad única:
- mostrar el encabezado
- disparar `onPreviousWeek`
- disparar `onNextWeek`

Props sugeridas:
- `currentMonthName`
- `onPreviousWeek`
- `onNextWeek`

### 3. Extraer la tarjeta de día
Cada tarjeta de día contiene el resumen de un día y sus cuatro secciones.

Sugerencia de componente:
- `frontend/src/pages/CalendarioReservas/components/DiaCalendarioCard.tsx`

Responsabilidad única:
- mostrar un día del calendario
- renderizar los pedidos agrupados por estado
- emitir selección del día

Props sugeridas:
- `day`
- `isSelected`
- `isLoading`
- `pedidosDelDia`
- `onSelectDay`
- `onOpenDetalle`
- `onGoToEvaluacion`
- `onGoToDetalle`

Dentro de este componente conviene dividir aún más la UI en subcomponentes pequeños si sigue creciendo.

### 4. Extraer el bloque de pedido resumido
Las tarjetas internas de cada estado repiten estructura visual similar.

Sugerencia de componente:
- `frontend/src/pages/CalendarioReservas/components/PedidoResumenChip.tsx`

Responsabilidad única:
- mostrar una tarjeta resumida de un pedido
- recibir color, icono y acción principal por props

Esto evita repetir `Paper`, `Chip`, `Typography` y acciones en cada estado.

### 5. Separar el panel de agenda inferior
El bloque inferior mezcla métricas, barras, contadores y lista de reservas.

Sugerencia de componente:
- `frontend/src/pages/CalendarioReservas/components/AgendaDetalle.tsx`

Responsabilidad única:
- mostrar los indicadores del día
- mostrar el listado de reservas del día seleccionado
- decidir entre estado de carga, vacío o contenido

Props sugeridas:
- `selectedDate`
- `reservasList`
- `todosLosPedidosDelDia`
- `cargandoReservas`
- `onOpenDetalleReserva`
- `onGoToDetalleReserva`

### 6. Extraer el panel de métricas
Los indicadores de ocupación y conteos por estado deben vivir separados del listado.

Sugerencia de componente:
- `frontend/src/pages/CalendarioReservas/components/PanelMetricasDia.tsx`

Responsabilidad única:
- calcular y mostrar ocupación
- mostrar contadores de confirmados, en curso, pendientes y rechazados

Si el cálculo de métricas ya quedó en helpers, este componente solo renderiza.

### 7. Extraer el listado de reservas del día
La columna derecha del panel inferior contiene una lista de cards de reservas.

Sugerencia de componente:
- `frontend/src/pages/CalendarioReservas/components/ListaReservasDia.tsx`

Responsabilidad única:
- renderizar la lista de reservas del día seleccionado
- mostrar estado de carga y estado vacío
- emitir acción para abrir el detalle

### 8. Extraer el modal de detalle
El modal hoy mezcla presentación, navegación y lógica de estado.

Sugerencia de componente:
- `frontend/src/pages/CalendarioReservas/components/DetalleReservaDialog.tsx`

Responsabilidad única:
- mostrar el detalle de un pedido o reserva
- renderizar acciones según el estado
- disparar navegación o cierre

Props sugeridas:
- `open`
- `selectedReserva`
- `onClose`
- `onGoToDetalle`
- `onGoToEvaluacion`
- `onUpdatePendienteAEvaluacion`

### 9. Crear un hook para la carga de datos del calendario
La página principal tiene dos `useEffect` y bastante lógica de sincronización.

Sugerencia de hook:
- `frontend/src/pages/CalendarioReservas/hooks/useCalendarioReservas.ts`

Responsabilidad única:
- obtener pedidos por semana
- obtener reservas por día seleccionado
- exponer loading, errores y datos listos para render

Con esto la página deja de conocer detalles de fetch y solo consume resultados.

### 10. Dejar `CalendarioReservas.tsx` como orquestador
El archivo principal debe quedarse con:
- estado mínimo de navegación y selección
- uso del hook de datos
- composición de componentes

Idealmente, el archivo principal solo hace esto:
- obtiene datos
- pasa props
- conecta callbacks

## Orden recomendado de implementación
1. Definir qué lógica queda en cada componente.
2. Extraer el modal con su lógica local.
3. Extraer la tarjeta de día con su lógica local.
4. Extraer el panel inferior.
5. Extraer header y métricas.
6. Mover la carga de datos al hook.
7. Simplificar `CalendarioReservas.tsx`.

## Criterio de éxito
El refactor está bien hecho si:
- cada componente tiene una sola responsabilidad clara
- la página principal queda corta y legible
- la lógica repetida desaparece
- los estados siguen funcionando igual
- la navegación no cambia

## Recomendación final
Hacer este refactor en etapas pequeñas y verificables, sin cambiar funcionalidad en cada paso. Eso reduce el riesgo de romper el calendario mientras se separa el archivo.