# Refactor HistorialStock

## Objetivo
Reducir la complejidad de [frontend/src/pages/HistorialStock.tsx](../frontend/src/pages/HistorialStock.tsx), separando responsabilidades para que el componente deje de concentrar carga de datos, validaciones, presentación, cálculos de resumen y exportación PDF en un solo archivo.

## Problema actual
La página ya resuelve demasiadas cosas a la vez:

- obtiene el recurso, el historial y el stock actual;
- valida si el recurso es material o reactivo;
- administra estados de carga, error, acceso restringido e id inválido;
- calcula totales y resúmenes;
- renderiza breadcrumbs, cabecera, tarjetas, tabla y acciones;
- genera el PDF.

Eso hace más difícil probarla, mantenerla y extenderla sin introducir regresiones.

## Estrategia de refactor
La idea es refactorizar por capas, sin cambiar el comportamiento visible.

### 1. Congelar el comportamiento actual
Antes de mover lógica, asegurar cobertura suficiente con tests sobre:

- carga inicial;
- error de API;
- id inválido;
- acceso restringido a equipos;
- render de recurso material y reactivo;
- resumen visible;
- descarga del PDF;
- navegación de volver e inicio.

### 2. Extraer la lógica de datos
Mover la lógica de carga y validación a un hook dedicado, por ejemplo:

- `useHistorialStock(recursoId)`

Ese hook debería encargarse de:

- validar el id;
- consultar recurso, historial y stock actual;
- exponer `loading`, `error`, `idInvalido`, `accesoRestringido`;
- devolver `recurso`, `movimientos`, `stockActual`;
- exponer un método para recargar si fuera necesario.

### 3. Separar cálculos derivados
Extraer los cálculos de la vista a utilidades puras o a un hook pequeño:

- total de entradas;
- total de salidas;
- conteo por tipo de movimiento;
- preparación de datos para PDF.

Esto permite probar la lógica sin renderizar toda la página.

### 4. Dividir la UI en componentes pequeños
Separar el JSX de la página en piezas con una responsabilidad clara:

- `HistorialStockHeader` para breadcrumbs, título y acciones;
- `HistorialStockResumen` para tarjetas y chips de resumen;
- `HistorialStockTabla` para la lista de movimientos;
- `HistorialStockEmptyState` para el caso sin movimientos;
- `HistorialStockErrorState` para mensajes de error y acceso restringido.

### 5. Aislar la exportación PDF
Mover la generación del PDF a una función dedicada o a un helper independiente, por ejemplo:

- `buildHistorialStockPdf`
- `downloadHistorialStockPdf`

Esa capa debería recibir solo los datos necesarios:

- recurso;
- movimientos;
- stock actual;
- totales por tipo.

Así el componente deja de conocer detalles internos de armado del documento.

### 6. Estandarizar tipos compartidos
Aprovechar el refactor para revisar tipos y evitar duplicación:

- tipo de movimiento;
- estadísticas por recurso;
- datos del recurso usados por historial;
- modelos para exportación PDF.

Si hay campos que sólo usa la vista de historial, conviene definir tipos locales o específicos del módulo.

### 7. Normalizar el manejo de permisos
Centralizar la regla de acceso a historial:

- sólo materiales y reactivos;
- equipos no deben mostrar acceso ni consulta.

Idealmente esa validación vive en el hook o en una utilidad de dominio, no dispersa en el JSX.

### 8. Simplificar la página final
Cuando la lógica esté extraída, `HistorialStock.tsx` debería quedar como una composición simple:

- obtiene el estado desde el hook;
- decide qué estado mostrar;
- renderiza componentes presentacionales;
- dispara navegación y exportación.

## Orden recomendado
1. Agregar o ajustar tests existentes para fijar el comportamiento.
2. Extraer la carga de datos a un hook.
3. Mover cálculos a utilidades.
4. Separar componentes visuales.
5. Extraer la exportación PDF.
6. Limpiar la página principal.
7. Ejecutar tests y build del frontend.

## Criterio de éxito
El refactor está bien resuelto si:

- [frontend/src/pages/HistorialStock.tsx](../frontend/src/pages/HistorialStock.tsx) queda mucho más corta y legible;
- la lógica de negocio queda fuera del JSX principal;
- el PDF se genera desde una función aislada;
- los tests cubren la lógica separada;
- no cambia el comportamiento visible para el usuario.

## Sugerencia de entregables
- `frontend/src/hooks/useHistorialStock.ts`
- `frontend/src/components/HistorialStock/`
- `frontend/src/utils/historialStockPdf.ts`
- `frontend/src/utils/historialStockSummary.ts`
- `frontend/src/test/hooks/useHistorialStock.test.tsx`
- `frontend/src/test/utils/historialStockSummary.test.ts`
