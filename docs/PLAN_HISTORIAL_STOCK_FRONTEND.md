# Plan: Ajustar la pagina HistorialStock del frontend

## Objetivo
Dejar la pagina [frontend/src/pages/HistorialStock.tsx](../frontend/src/pages/HistorialStock.tsx) funcionando de forma consistente con la API del proyecto, con manejo correcto de carga, error, estados vacios y tipos de movimientos de stock, e incorporar la funcionalidad para generar un PDF con el historial asociado a un recurso.
El historial de stock aplica solo a materiales y reactivos; los equipos no deben usar este flujo.
La entrada a esta pagina se hara desde la pagina de Gestion de Recursos mediante un boton o accion dedicada, por lo que el flujo de navegacion tambien debe quedar cubierto y restringido a materiales y reactivos.

## Diagnostico actual

La pagina ya tiene la estructura visual base, pero depende de varios puntos que deben alinearse para que funcione correctamente:

1. Usa `apiMovimientosStock`, pero en la capa de servicios actual la API expone `apiStock.getHistorial(...)`.
2. Importa `useNavigate` y `useParams` desde `react-router`, mientras el resto del frontend usa `react-router-dom`.
3. El tipo `MovimientoStock` en [frontend/src/types.ts](../frontend/src/types.ts) solo contempla `ingreso`, `en_uso` y `desecho`, mientras que el modulo de stock tiene pendientes estadisticas que usan tambien `rotura` y `expirado`; por eso hay que validar si esos valores deben incorporarse al dominio compartido o mantenerse solo para estadisticas.
4. La pagina asume que puede derivar si el recurso es material o reactivo usando `tipo_id === 1`; eso debe confirmarse con el modelo real del backend.
5. Falta una capa de tests específica para cubrir carga, error, estado vacio, render de registros y el acceso desde Gestion de Recursos.
6. La capa `apiStock` sigue pendiente de exponer los endpoints de estadisticas de movimientos de stock definidos en `pendienteFrontend.md`, por lo que conviene resolverlos junto con la integracion de historial para no duplicar tipos ni helpers.
7. Falta definir si la exportacion a PDF reutiliza los datos del historial ya cargado o si requiere un endpoint dedicado para la generacion del documento.

## Endpoints confirmados de stock y movimientos

El backend ya expone estos endpoints utiles para la pagina y para el PDF:

- `GET /stock/:recursoId/historial`: historial de movimientos del recurso, ordenado por fecha descendente.
- `POST /stock/movimiento`: registra un movimiento de stock. El backend acepta `ingreso`, `en_uso`, `desecho`, `rotura` y `expirado`.
- `GET /stock/movimientos/estadisticas/tipos`: total acumulado por tipo de movimiento.
- `GET /stock/movimientos/estadisticas/recursos?tipo=`: totales agrupados por recurso, con filtro opcional por tipo.
- `GET /stock/movimientos/estadisticas/recursos-edificio?tipo=`: totales agrupados por recurso y edificio, con filtro opcional por tipo.
- `GET /stock/:recursoId`: stock actual del recurso.
- `GET /stock/agrupados`: stock agrupado por materiales y reactivos.
- `GET /stock/tipo/:tipo`: stock filtrado por material o reactivo.

## Plan de cambios

### 1. Alinear la llamada a la API

**Archivo:** [frontend/src/pages/HistorialStock.tsx](../frontend/src/pages/HistorialStock.tsx)

- Reemplazar `apiMovimientosStock.getByRecursoId(...)` por la API real disponible en el frontend.
- Opciones válidas:
  - Usar `apiStock.getHistorial(recursoId)` si el endpoint esperado es `/stock/:recursoId/historial`.
  - O crear un alias `apiMovimientosStock` en [frontend/src/services/api.ts](../frontend/src/services/api.ts) si se quiere mantener el nombre en la pagina.
- Verificar que la respuesta devuelta coincida con `MovimientoStock[]`.

### 1.1 Completar la capa de stock compartida

**Archivo:** [frontend/src/services/api.ts](../frontend/src/services/api.ts)

- Mantener `apiStock.getHistorial(recursoId)` como punto de acceso de la pagina HistorialStock.
- Agregar los tres endpoints pendientes del modulo de stock:
  - `GET /stock/movimientos/estadisticas/tipos`
  - `GET /stock/movimientos/estadisticas/recursos?tipo=`
  - `GET /stock/movimientos/estadisticas/recursos-edificio?tipo=`
- Definir tipos de respuesta concretos en lugar de `any` para no mezclar la pagina de historial con datos de estadisticas.
- Revisar si los tipos compartidos del modulo deben incluir `rotura` y `expirado` o si esos valores quedan encapsulados solo en las respuestas de estadisticas.
- Exponer tambien `apiStock.getByRecursoId(recursoId)` para mostrar el stock actual del recurso en la cabecera o en el resumen.

### 2. Corregir imports de router

**Archivo:** [frontend/src/pages/HistorialStock.tsx](../frontend/src/pages/HistorialStock.tsx)

- Cambiar `useNavigate` y `useParams` para importarlos desde `react-router-dom`.
- Mantener un flujo consistente con el resto de las paginas del frontend.
- Si se desea robustez extra, validar que `id` exista y que `Number(id)` no produzca `NaN` antes de hacer la consulta.

### 2.1 Conectar la pagina desde Gestion de Recursos

**Archivo probable:** [frontend/src/pages/GestionRecursos.tsx](../frontend/src/pages/GestionRecursos.tsx)

- Agregar el boton o accion que lleve al historial de stock del recurso seleccionado.
- Agregar el boton o accion que lleve al historial de stock solo para materiales y reactivos.
- Definir la ruta exacta de navegacion hacia `HistorialStock` con el `recursoId` correspondiente.
- Alinear el texto del boton con la funcion real de la pagina, por ejemplo "Ver historial" o "Historial de stock".
- Validar que el acceso sea visible solo donde corresponda dentro del flujo de gestion de recursos.

### 3. Confirmar el modelo de recurso

**Archivo probable:** [frontend/src/pages/HistorialStock.tsx](../frontend/src/pages/HistorialStock.tsx) y [frontend/src/types.ts](../frontend/src/types.ts)

- Verificar con el backend si `tipo_id` realmente distingue material y reactivo con el valor `1`.
- Verificar con el backend que el acceso al historial se habilite solo para materiales y reactivos.
- Si el criterio no es estable, reemplazarlo por una propiedad más explícita como `tipo.nombre`.
- Completar el tipo local `RecursoInfo` con los campos necesarios para renderizar correctamente:
  - nombre del recurso
  - tipo o tipo_id
  - unidad
- Confirmar que `unidad` exista en la respuesta del endpoint de recurso; si no existe, extender el tipo o ajustar el texto mostrado.
- Si el backend retorna `tipo.nombre` y `edificio.nombre`, usar esos campos en la cabecera y en el PDF para describir mejor el recurso.

### 4. Revisar los tipos de movimiento de stock

**Archivo:** [frontend/src/types.ts](../frontend/src/types.ts)

- Confirmar que los valores permitidos en `MovimientoStock.tipo` coincidan con el backend.
- Si el backend ya usa solo `ingreso`, `en_uso` y `desecho`, mantener el union type actual.
- Si los endpoints de estadisticas o el historial retornan `rotura` y `expirado`, agregar esos valores al tipo y ampliar el mapeo visual de `TIPO_CONFIG` donde corresponda.

### 5. Endurecer el manejo de estados de UI

**Archivo:** [frontend/src/pages/HistorialStock.tsx](../frontend/src/pages/HistorialStock.tsx)

- Mantener estado de carga mientras se resuelven recurso y movimientos.
- Mostrar error claro si falla la consulta.
- Mostrar estado de recurso no encontrado si la API devuelve error o si no llega información válida.
- Mostrar mensaje de lista vacía cuando no haya movimientos.
- Evitar que la pantalla quede en blanco ante `id` inválido.
- Si el recurso tiene stock actual disponible, mostrarlo junto al historial para dar contexto del estado actual frente al historial acumulado.

### 6. Validar calculos de resumen

**Archivo:** [frontend/src/pages/HistorialStock.tsx](../frontend/src/pages/HistorialStock.tsx)

- Revisar el calculo de `totalEntradas` y `totalSalidas` para que solo use movimientos con tipos reconocidos.
- Confirmar que la suma de cantidades no falle si llega un tipo inesperado.
- Verificar que el texto de unidad (`{recurso.unidad}s`) sea correcto para singular/plural o ajustar el formato si hace falta.
- Agregar un desglose por tipo de movimiento usando los totales de `ingreso`, `en_uso`, `desecho`, `rotura` y `expirado` cuando exista información suficiente para mostrarlo.

### 7. Crear tests de pagina

**Archivo nuevo sugerido:** [frontend/src/test/pages/HistorialStock.test.tsx](../frontend/src/test/pages/HistorialStock.test.tsx)

Agregar cobertura para estos casos:

1. Muestra spinner mientras carga.
2. Muestra error cuando falla la API.
3. Muestra estado vacio cuando no hay movimientos.
4. Renderiza correctamente el encabezado y el resumen con movimientos de ingreso y salida.
5. Ejecuta la navegacion de volver a `/gestion`.
6. Ejecuta el breadcrumb de inicio hacia `/`.
7. Renderiza correctamente los chips de tipo de movimiento.
8. Desde Gestion de Recursos, navega al historial del recurso seleccionado.
9. No muestra acceso al historial para equipos.

### 8. Exportar historial a PDF

**Archivo probable:** [frontend/src/pages/HistorialStock.tsx](../frontend/src/pages/HistorialStock.tsx)

- Agregar una accion para generar y descargar un PDF con el historial del recurso.
- Definir si el PDF se arma desde los datos ya cargados en la pagina o mediante una consulta adicional.
- Incluir en el documento el recurso, el detalle de movimientos, stock actual, totales por tipo de movimiento y cualquier resumen relevante que ya se muestre en pantalla.
- Validar que la exportacion solo esté disponible para materiales y reactivos, igual que el acceso al historial.
- Aprovechar `tipo.nombre`, `edificio.nombre` y `unidad` para que el PDF identifique claramente el recurso exportado.

### 9. Verificacion final

- Ejecutar typecheck o test dirigido del frontend.
- Ejecutar `npm run test -- src/test/pages/HistorialStock.test.tsx` cuando el archivo de test exista.
- Ejecutar `npm run test:coverage` para confirmar que la pagina queda integrada con el resto de los flujos.

## Archivos a tocar

- [frontend/src/pages/HistorialStock.tsx](../frontend/src/pages/HistorialStock.tsx)
- [frontend/src/pages/GestionRecursos.tsx](../frontend/src/pages/GestionRecursos.tsx)
- [frontend/src/services/api.ts](../frontend/src/services/api.ts)
- [frontend/src/types.ts](../frontend/src/types.ts)
- [frontend/src/test/pages/HistorialStock.test.tsx](../frontend/src/test/pages/HistorialStock.test.tsx)

## Orden recomendado de implementacion

1. Corregir la capa de servicios para exponer el endpoint correcto.
2. Ajustar imports y tipado de la pagina.
3. Revisar el modelo de recurso y el mapeo de tipos.
4. Agregar tests de pagina.
5. Validar con test y coverage.

## Criterio de aceptacion

La pagina debe:

- cargar sin errores de compilacion,
- consultar el historial del recurso correcto,
- limitar el acceso y la consulta a materiales y reactivos,
- mostrar spinner, error, vacio y datos reales,
- navegar correctamente al volver,
- permitir la exportacion del historial a PDF,
- mostrar stock actual y resúmenes útiles cuando la API lo permita,
- y contar con tests que cubran los flujos criticos.
