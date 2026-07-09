# Documentación de Tests — Frontend

**Proyecto:** Sistema de Gestión de Laboratorios  
**Tecnologías:** React + Vite + TypeScript + MUI v9  
**Framework de tests:** Vitest + React Testing Library + jsdom  

---

## 1. Objetivo

Validar el correcto funcionamiento de los flujos críticos del sistema desde la capa de presentación, asegurando que los componentes y páginas se comporten según las reglas de negocio definidas. Los tests cubren tanto casos de éxito como escenarios de error, estados de carga y restricciones de UI.

---

## 2. Alcance

| Área | Archivo de test |
|---|---|
| Evaluación de pedidos | `EvaluacionPedido.test.tsx` |
| Creación de pedidos | `FormPedido.test.tsx` |
| Gestión de recursos | `GestionRecursos.test.tsx` |
| Gestión de recursos (hook) | `useGestionRecursos.test.tsx` |
| Historial de stock | `HistorialStock.test.tsx` |
| Lista de pedidos | `ListaPedidos.test.tsx` |
| Detalle de pedido | `DetallePedido.test.tsx` |
| Inicio de sesión | `Login.test.tsx` |
| Rutas protegidas | `ProtectedRoute.test.tsx` |
| Calendario de reservas | `CalendarioReservas.test.tsx` |
| Ordenar pedidos (diálogo) | `OrdenarPedidosDialog.test.tsx` |
| PostClase — Reportar estado equipos | `EstadoEquipoDialog.test.tsx` |
| PostClase — Tabla de estado de equipos | `EquiposEstadoTable.test.tsx` |
| PostClase — Descartes de materiales | `DescarteDialog.test.tsx` |
| PostClase — Tabla de descartes de materiales | `MaterialesDescarteTable.test.tsx` |
| PostClase — Sección de recursos | `SeccionRecursos.test.tsx` |
| PostClase — Hook usePostClase | `usePostClase.test.ts` |
| Transformaciones (utilidades) | `transformaciones.test.ts` |

---

## 3. Estrategia de pruebas

### 3.1 Niveles

- **Tests unitarios de componentes:** Verifican el renderizado y comportamiento de componentes aislados.
- **Tests de integración por página:** Simulan la interacción del usuario sobre una página completa, con todas las llamadas a API mockeadas.
- **Validación de estados:** Cada test cubre estados de carga (*loading*), error y éxito.

### 3.2 Mocks

- Los servicios de API (`src/services/api.ts`) se reemplazan con `vi.mock` para retornar datos controlados en cada escenario.
- Los iconos de MUI se mockean para evitar problemas de resolución de módulos en el entorno de test.
- La librería `jspdf` se mockea para verificar la generación de PDFs sin ejecutarla realmente.
- El enrutador se envuelve con `MemoryRouter` para controlar las rutas sin dependencia del navegador.

### 3.3 Herramientas

- **Vitest:** Ejecutor de tests con soporte nativo para TypeScript y Vite.
- **React Testing Library:** Renderizado de componentes y consultas sobre el DOM.
- **jsdom:** Entorno de navegador simulado para las pruebas.
- **@testing-library/user-event:** Simulación de interacciones reales del usuario (clicks, escritura, selección).

---

## 4. Casos de prueba

### 4.1 Evaluación de Pedido (`EvaluacionPedido.test.tsx`)

| # | Caso | Descripción |
|---|---|---|
| 1 | Carga inicial con spinner | Mientras se obtiene el pedido, se muestra un indicador de progreso. |
| 2 | Renderizado de datos del pedido | Se visualiza correctamente la información del docente, jornada, alumnos, laboratorio y recursos. |
| 3 | Error al cargar pedido | Si la API falla, se muestra un mensaje de error y la UI no se rompe. |
| 4 | Botón Aprobar habilitado | Solo se habilita cuando el estado es "En Curso" y no hay conflictos de disponibilidad. |
| 5 | Botón Aprobar deshabilitado con cambios sin guardar | Si hay modificaciones pendientes, el botón se desactiva. |
| 6 | Botón Rechazar habilitado | Siempre está habilitado cuando el estado es "En Curso". |
| 7 | Cambio de laboratorio | Modificar el laboratorio asignado y persistir el cambio. |
| 8 | Modificar cantidad de equipo | Editar la cantidad de un equipo y guardar correctamente. |
| 9 | Modificar cantidad de material | Editar la cantidad de un material y guardar correctamente. |
| 10 | Modificar cantidad de reactivo | Editar la cantidad de un reactivo y guardar correctamente. |
| 11 | Eliminar recurso asignado | Remover un recurso y reflejar el cambio en la UI. |
| 12 | Error al guardar cambios | Si falla la persistencia, se mantienen los cambios locales y se muestra un error. |
| 13 | Conflictos de disponibilidad | Se muestran alertas cuando no hay stock suficiente. |
| 14 | Resolución de conflicto | Al corregir la disponibilidad, se rehabilita la aprobación. |
| 15 | Guardar justificación | Persistir el texto de justificación correctamente. |
| 16 | Aprobar pedido | Cambia el estado a "Aceptado" y muestra confirmación. |
| 17 | Rechazar pedido | Cambia el estado a "Rechazado" y registra el motivo. |

### 4.2 Creación de Pedido (`FormPedido.test.tsx`)

| # | Caso | Descripción |
|---|---|---|
| 1 | Renderizado del formulario | Se muestran las secciones de información general y recursos. |
| 2 | Carga de listas desde API | Se obtienen docentes, laboratorios y recursos correctamente. |
| 3 | Error al cargar listas | Si una lista falla, se muestra el error sin bloquear la vista. |
| 4 | Docente obligatorio | Validación impide enviar sin seleccionar docente. |
| 5 | Jornada obligatoria | Validación impide enviar sin seleccionar jornada. |
| 6 | Cantidad de alumnos >= 1 | Validación rechaza valores menores a 1. |
| 7 | Laboratorio obligatorio | Validación impide enviar sin seleccionar laboratorio. |
| 8 | Recursos obligatorios | Validación exige al menos un recurso por sección. |
| 9 | Mensajes de error via Snackbar | Los errores se muestran con el formato esperado. |
| 10 | Agregar recurso sin selección | No se permite agregar sin elegir un recurso. |
| 11 | Cantidad menor a 1 | No se permite agregar con cantidad inválida. |
| 12 | Recursos duplicados | No se permite el mismo `recursoId` dos veces. |
| 13 | Editar cantidad | Modificar la cantidad de un recurso y ver el total actualizado. |
| 14 | Eliminar recurso | Remover un recurso y ver la disponibilidad actualizada. |
| 15 | Envío exitoso | Crear pedido redirige o muestra feedback correcto. |
| 16 | Error en envío | Error 400/500 muestra mensaje entendible. |
| 17 | Bloqueo de doble envío | El botón se deshabilita durante el submit. |

### 4.3 Gestión de Recursos (`GestionRecursos.test.tsx`)

| # | Caso | Descripción |
|---|---|---|
| 1 | Listado inicial | Se cargan y muestran los recursos disponibles. |
| 2 | Filtro por tipo | Filtrar por equipo, material o reactivo. |
| 3 | Filtro por texto | Filtrar por nombre o código. |
| 4 | Limpiar filtros | Restaurar el listado completo. |
| 5 | Crear recurso | Alta exitosa con campos válidos. |
| 6 | Validación de campos obligatorios | No permitir guardar con datos faltantes. |
| 7 | Editar recurso | Modificar y persistir cambios. |
| 8 | Cancelar edición | Descartar cambios sin persistir. |
| 9 | Eliminar recurso | Baja con confirmación previa. |
| 10 | Error al eliminar recurso en uso | Manejar error cuando el recurso está referenciado. |
| 11 | Registrar ingreso de stock | Movimiento de ingreso con motivo y edificio. |
| 12 | Registrar egreso de stock | Movimiento de egreso validando stock disponible. |
| 13 | Actualización de stock visible | El stock se refleja inmediatamente después del movimiento. |
| 14 | Historial por recurso | Navegación al historial con datos consistentes. |

### 4.4 Historial de Stock (`HistorialStock.test.tsx`)

| # | Caso | Descripción |
|---|---|---|
| 1 | Spinner de carga | Indicador de progreso mientras se obtienen los datos. |
| 2 | Error al cargar recurso | Mensaje de error si falla la API. |
| 3 | Estado vacío sin movimientos | Se muestra "Sin movimientos registrados." y stock en 0. |
| 4 | Encabezado y resumen con movimientos | Se renderizan correctamente nombre, stock, entradas, salidas y movimientos. |
| 5 | Desglose por edificio | Tarjetas con métricas individuales por cada edificio. |
| 6 | Navegación "Volver" | Botón de retorno a gestión de recursos. |
| 7 | Breadcrumb "Inicio" | Navegación a la raíz del sistema. |
| 8 | Descarga de PDF | Generación del PDF historial-stock-{nombre}.pdf. |
| 9 | Paginación de PDF | División del bloque de movimientos en varias páginas cuando es extenso. |
| 10 | Restricción a equipos | Mensaje informando que el historial solo aplica a materiales y reactivos. |
| 11 | ID inválido | Mensaje de advertencia para identificadores no válidos. |
| 12 | Recursos reactivos | Renderizado correcto para recursos de tipo reactivo. |
| 13 | Columna Edificio en tabla | La columna de edificio se muestra en cada movimiento. |
| 14 | Filtro por edificio | Al seleccionar un edificio, los movimientos se filtran correctamente. |

### 4.5 Lista de Pedidos (`ListaPedidos.test.tsx`)

| # | Caso | Descripción |
|---|---|---|
| 1 | Ver detalle disponible | Botón visible para todos los estados. |
| 2 | Editar solo en Pendiente | Botón Editar visible únicamente para pedidos pendientes. |
| 3 | Evaluar navegación | Botón Evaluar visible y navegación correcta. |
| 4 | Ver tareas solo en Aceptado | Botón Ver tareas visible solo para pedidos aceptados. |
| 5 | Filtro por estado | Filtrado correcto de la lista por estado del pedido. |
| 6 | Error al evaluar pendiente | Cuando falla `updateEstado`, no navega a evaluación. |
| 7 | Limpieza de filtros | Reset de filtros manteniendo estado y limpiando fecha. |
| 8 | Cambiar página y filas por página | Selector de paginación y límite funciona, llama API con parámetros correctos. |

### 4.6 Detalle de Pedido (`DetallePedido.test.tsx`)

| # | Caso | Descripción |
|---|---|---|
| 1 | Información general | Muestra datos del pedido, recursos e historial de cambios. |
| 2 | Pedido inexistente (404) | Manejo de error controlado. |
| 3 | Estados | Visualización correcta de cambios de estado. |
| 4 | Justificación | Muestra justificación solo cuando corresponde. |
| 5 | Volver según rol | Navegación de retorno diferenciada para rol Docente. |
| 6 | Estado no mapeado | Renderizado de etiqueta para estado desconocido. |
| 7 | Copiar ID al portapapeles | Botón de copia del identificador del pedido. |

### 4.7 Inicio de Sesión (`Login.test.tsx`)

| # | Caso | Descripción |
|---|---|---|
| 1 | Login exitoso | Guarda sesión y redirige. |
| 2 | Credenciales inválidas | Muestra mensaje de error. |
| 3 | Limpieza de error al cambiar rol | Al cambiar de rol, se limpia el mensaje de error previo. |
| 4 | Login como Mantenimiento | Inicio de sesión exitoso para rol Mantenimiento. |
| 5 | Cierre de sesión | Limpia estado y bloquea acceso privado. |

### 4.8 Rutas Protegidas (`ProtectedRoute.test.tsx`)

| # | Caso | Descripción |
|---|---|---|
| 1 | Redirección sin sesión | Ruta protegida redirige al login. |
| 2 | Rol no permitido | Redirección a inicio si el rol no está autorizado. |
| 3 | Acceso permitido | Renderizado del contenido si el rol es válido. |

### 4.9 Calendario de Reservas (`CalendarioReservas.test.tsx`)

| # | Caso | Descripción |
|---|---|---|
| 1 | Renderizado de eventos | Visualización de reservas por fecha. |
| 2 | Cambio de vista | Navegación entre día, semana y mes. |
| 3 | Filtros | Filtrado por laboratorio o tipo de recurso. |
| 4 | Error de carga | Manejo de error sin romper el calendario. |

### 4.10 PostClase — Reportar estado de equipos (`EstadoEquipoDialog.test.tsx`)

| # | Caso | Descripción |
|---|---|---|
| 1 | Instancia nula | Retorna null si `instancia` es null. |
| 2 | Título crear reporte | Muestra "Reportar estado" cuando no hay `historialEditando`. |
| 3 | Título editar reporte | Muestra "Editar reporte" cuando hay `historialEditando`. |
| 4 | Selección de estado | Permite seleccionar estado en ToggleButtonGroup. |
| 5 | Confirmar con comentario | Llama a `onConfirmar` con estado y comentario. |
| 6 | Confirmar sin comentario | Llama a `onConfirmar` sin comentario si está vacío. |
| 7 | Botón Eliminar en edición | Muestra botón "Eliminar reporte" solo en modo edición. |
| 8 | Ejecutar eliminación | Llama a `onEliminar` con el id del historial. |
| 9 | Cancelar | Llama a `onClose` al hacer clic en Cancelar. |

### 4.11 PostClase — Tabla de estado de equipos (`EquiposEstadoTable.test.tsx`)

| # | Caso | Descripción |
|---|---|---|
| 1 | Sin equipos en pedido | Muestra mensaje "Este pedido no tiene equipos". |
| 2 | Sin instancias | Muestra "No se encontraron instancias". |
| 3 | Reportar (sin historial) | Muestra botón "Reportar" para instancia sin historial. |
| 4 | Reportado (con historial) | Muestra botón "Reportado" para instancia con historial. |
| 5 | Click en Reportar | Llama a `onReportar` con la instancia. |
| 6 | Click en Reportado | Llama a `onReportar` con la instancia. |

### 4.12 PostClase — Descartes de materiales (`DescarteDialog.test.tsx`)

| # | Caso | Descripción |
|---|---|---|
| 1 | Título con tipo y recurso | Muestra título con tipo (expirado/rotura) y nombre del recurso. |
| 2 | Tres botones de modo | Muestra Crear, Editar y Eliminar en ToggleButtonGroup. |
| 3 | Editar deshabilitado sin entradas | Botón Editar deshabilitado cuando no hay `existingEntries`. |
| 4 | Crear deshabilitado completo | Crear deshabilitado cuando todos los edificios tienen registro. |
| 5 | Editar habilitado con entradas | Editar habilitado cuando hay `existingEntries`. |
| 6 | Eliminar edificio | Llama a `onEliminar` al hacer clic en un edificio en modo eliminar. |
| 7 | Navegar a paso form | Navega al paso formulario al hacer clic en un edificio en modo crear. |
| 8 | Campo cantidad visible | Muestra campo de cantidad en paso formulario. |
| 9 | Confirmar crear | Llama a `onConfirmar` con cantidad y edificioId en modo crear. |
| 10 | Volver del paso form | Llama a `onClose` al hacer clic en Volver. |
| 11 | Cantidad cero deshabilitado | Botón Registrar deshabilitado cuando cantidad es 0. |
| 12 | Cantidad excede máximo | Registrar deshabilitado cuando cantidad supera el máximo del edificio. |
| 13 | Confirmar editar | Llama a `onConfirmar` al editar un registro existente. |

### 4.13 PostClase — Tabla de descartes de materiales (`MaterialesDescarteTable.test.tsx`)

| # | Caso | Descripción |
|---|---|---|
| 1 | Sin materiales en pedido | Muestra "Este pedido no tiene materiales". |
| 2 | Sin registros de descarte | Muestra chip "Sin registro" cuando no hay entradas. |
| 3 | Cantidad visible | Muestra chip con cantidad cuando existen entradas. |
| 4 | Registrar expirado | Llama a `onRegistrar` al hacer clic en editar de expirado. |
| 5 | Registrar rotura | Llama a `onRegistrar` con tipo rotura al hacer clic en editar de rotura. |

### 4.14 PostClase — Sección de recursos (`SeccionRecursos.test.tsx`)

| # | Caso | Descripción |
|---|---|---|
| 1 | Título y contador | Muestra título y contador de items. |
| 2 | Sin ítems | Muestra mensaje "Sin ítems en esta categoría" cuando está vacío. |
| 3 | Items renderizados | Cada item se renderiza con nombre, ID y cantidad. |

### 4.15 PostClase — Hook usePostClase (`usePostClase.test.ts`)

| # | Caso | Descripción |
|---|---|---|
| 1 | Carga inicial al montar | Obtiene pedido, recursos de pedido y reserva al montarse. |
| 2 | Error al cargar pedido | Setea estado de error si falla la carga. |
| 3 | Crear historial de equipo | `handleConfirmarCambioEstado` crea historial vía POST. |
| 4 | Actualizar historial existente | `handleConfirmarCambioEstado` actualiza vía PUT si ya existe. |
| 5 | Eliminar historial | `handleEliminarHistorial` llama a DELETE. |
| 6 | Crear movimiento de descarte | `handleConfirmarDescarte` crea movimiento vía POST. |
| 7 | Actualizar descarte existente | `handleConfirmarDescarte` actualiza vía PUT. |
| 8 | Eliminar descarte | `handleEliminarDescarte` llama a DELETE movimiento. |
| 9 | Navegar al pedido | `handleVolver` navega al detalle del pedido. |
| 10 | Edificios para recurso | `getEdificiosParaRecurso` agrupa movimientos en uso por edificio. |
| 11 | Cantidad máxima descarte | `getCantidadMaximaDescarte` calcula restando el otro tipo. |

### 4.16 Ordenar pedidos — diálogo (`OrdenarPedidosDialog.test.tsx`)

| # | Caso | Descripción |
|---|---|---|
| 1 | No renderiza si open=false | Retorna contenido vacío cuando el diálogo está cerrado. |
| 2 | Título y opciones visibles | Muestra el título "Ordenar pedidos" y los campos/direcciones disponibles. |
| 3 | Valores por defecto | Fecha y Descendente seleccionados por defecto al abrir. |
| 4 | Cambiar campo de ordenamiento | Seleccionar Docente y luego Laboratorio se refleja en los radios. |
| 5 | Cambiar dirección | Seleccionar Ascendente se refleja en el radio. |
| 6 | Aplicar ordenamiento | Llama a `onApply` con `{ field, direction }` al hacer clic en Ordenar. |
| 7 | Valores iniciales custom | Si se pasan `initialField` y `initialDirection`, se usan en `onApply`. |
| 8 | Cancelar cierra el diálogo | Llama a `onClose` al hacer clic en Cancelar. |
| 9 | Limpiar resetea a valores por defecto | Llama a `onClear` y restaura field=fecha, direction=desc. |
| 10 | Funciona sin onClear | Limpiar sin callback no rompe y resetea internamente. |

### 4.17 Transformaciones — utilidades (`transformaciones.test.ts`)

| # | Caso | Descripción |
|---|---|---|
| 1 | `toLocalRecurso` mapea todos los campos | Incluye tipo anidado con `tipo_id` y `tipo_nombre`. |
| 2 | `toLocalRecurso` usa valores por defecto | Cuando faltan campos, asigna "unidades", false, 0, "". |
| 3 | `toLocalRecurso` soporta snake_case antiguo | Acepta `requiere_preparacion` (snake_case) desde backend legacy. |
| 4 | `toLocalRecurso` prefiere camelCase | `requierePreparacion` tiene prioridad sobre `requiere_preparacion`. |
| 5 | `toLocalEquipo` mapea todos los campos | Incluye objetos anidados recurso y laboratorio. |
| 6 | `toLocalEquipo` usa 0 cuando falta objeto | `recurso_id` y `laboratorio_id` son 0 si no existen. |
| 7 | `toLocalEquipo` default cantidad_usos=10 | Cuando faltan `cantidadUsos` y `usosRestantes`, usa 10. |
| 8 | `toLocalEquipo` usa usosRestantes | `usosRestantes` se usa cuando falta `cantidadUsos`. |
| 9 | `toLocalLaboratorio` mapea con edificio | Incluye `edificio_id` desde el objeto anidado. |
| 10 | `toLocalLaboratorio` usa 0 sin edificio | `edificio_id` es 0 cuando no hay objeto edificio. |
| 11 | `toLocalStock` mapea stock simple | Sin edificio, `edificio: null`, `esDerivado: false`. |
| 12 | `toLocalStock` con edificio | Mapea el objeto edificio correctamente. |
| 13 | `toLocalStock` derivado con sustancias | Mapea `esDerivado: true` y array de sustancias. |

### 4.18 Gestión de Recursos — Hook (`useGestionRecursos.test.tsx`)

| # | Caso | Descripción |
|---|---|---|
| 1 | Inicializar carga datos | Llama a APIs y setea recursos, stock, equipos, laboratorios, edificios. |
| 2 | actualizarStock ingreso | Crea movimiento con `tipo: "ingreso"` y refresca stock. |
| 3 | actualizarStock egreso | Crea movimiento con tipo específico (desecho). |
| 4 | crearRecurso con sustancias | Vincula sustancias y refresca stock del nuevo recurso. |
| 5 | editarRecurso con sustancias | Actualiza vínculos existentes (PUT) y crea nuevos (POST). |
| 6 | crearRecurso sin sustancias | No vincula ni refresca. |
| 7 | getTipoIdPorNombre | Retorna el ID correcto (case-insensitive) o 0 si no existe. |
| 8 | getStock | Retorna cantidad total del recurso o 0 si no existe. |
| 9 | eliminarRecurso | Elimina recurso y lo remueve del estado local. |
| 10 | crearEquipo exitoso | Crea equipo y su historial de ingreso. |
| 11 | crearEquipo error | Muestra snackbar de error si falla la API. |
| 12 | editarEquipo con cambio de estado | Crea historial cuando el estado cambia. |
| 13 | editarEquipo sin cambio de estado | No crea historial si el estado no cambia. |
| 14 | editarEquipo error | Muestra snackbar de error si falla la API. |
| 15 | eliminarEquipo exitoso | Elimina y muestra snackbar de éxito. |
| 16 | eliminarEquipo error | Muestra snackbar de error si falla la API. |
| 17 | crearLaboratorio exitoso | Crea laboratorio y lo agrega al estado. |
| 18 | crearLaboratorio error | Muestra snackbar de error si falla. |
| 19 | editarLaboratorio exitoso | Actualiza laboratorio y muestra éxito. |
| 20 | editarLaboratorio error | Muestra snackbar de error si falla. |
| 21 | eliminarLaboratorio exitoso | Elimina y lo remueve del estado. |
| 22 | eliminarLaboratorio error | Muestra snackbar de error si falla. |
| 23 | crearEdificio exitoso | Crea edificio y lo agrega al estado. |
| 24 | crearEdificio error | Muestra snackbar de error si falla. |
| 25 | eliminarEdificio exitoso | Elimina y lo remueve del estado. |
| 26 | eliminarEdificio error | Muestra snackbar de error si falla. |
| 27 | actualizarStock error | Muestra error en consola si falla la API. |
| 28 | crearRecurso tipo_nombre inválido | Lanza "Tipo de recurso no encontrado". |
| 29 | editarRecurso tipo_nombre inválido | Lanza "Tipo de recurso no encontrado". |
| 30 | editarRecurso sin sustancias | No vincula ni refresca. |
| 31 | vincularSustancias en edición elimina enlaces removidos | DELETE + PUT sobre vínculos existentes. |

---

## 5. Resultados actuales

### 5.1 Resumen de ejecución

| Métrica | Valor |
|---|---|
| Archivos de test | 20 |
| Tests totales | 215 |
| Tests pasados | 215 (100%) |
| Tests fallidos | 0 |

### 5.2 Cobertura de código

| Métrica | Porcentaje |
|---|---|
| Statements (sentencias) | 70.31% |
| Branches (ramas condicionales) | 62.49% |
| Functions (funciones) | 53.26% |
| Lines (líneas) | 76.07% |

### 5.3 Desglose por módulo

| Módulo | Statements | Branches | Functions | Lines |
|---|---|---|---|---|
| `theme.ts` | 100% | 100% | 100% | 100% |
| `types.ts` | 100% | 50% | 100% | 100% |
| `transformaciones.ts` | 100% | 100% | 100% | 100% |
| `formPedidoConfig.ts` | 100% | 100% | 100% | 100% |
| `SeccionRecursos.tsx` | 100% | 100% | 100% | 100% |
| `EstadoEquipoDialog.tsx` | 100% | 100% | 100% | 100% |
| `ProtectedRoute.tsx` | 100% | 90% | 100% | 100% |
| `EquiposEstadoTable.tsx` | 96% | 88.37% | 85.71% | 96% |
| `useSnackbar.ts` | 100% | 100% | 100% | 100% |
| `HistorialStockView.tsx` | 91.66% | 84.72% | 90% | 94.11% |
| `useHistorialStock.ts` | 95.16% | 78.26% | 100% | 100% |
| `historialStock.ts` | 95.45% | 67.64% | 100% | 95.45% |
| `HistorialStock.tsx` | 91.66% | 84.72% | 90% | 94.11% |
| `DescarteDialog.tsx` | 92.85% | 71.2% | 100% | 92.59% |
| `FormPedido.tsx` | 61.19% | 53.9% | 53.48% | 68.6% |
| `Login.tsx` | 90% | 100% | 75% | 90% |
| `CalendarioReservas.tsx` | 88.09% | 72.22% | 92% | 91.45% |
| `GestionRecursos.tsx` | 91.3% | 93.75% | 81.81% | 91.3% |
| `usePostClase.ts` | 60.18% | 34.52% | 58.69% | 62.58% |
| `DetallePedido.tsx` | 97.91% | 71.42% | 92.3% | 100% |
| `EvaluacionPedido.tsx` | 83.47% | 75% | 66.66% | 88.39% |
| `ListaPedidos.tsx` | 71.71% | 68.2% | 61.9% | 73.94% |
| `useGestionRecursos.ts` | 79.57% | 42.04% | 64.17% | 85.2% |
| `MaterialesDescarteTable.tsx` | 63.38% | 48.52% | 55.88% | 66.07% |
| `StockByEdificioDialog.tsx` | 86.66% | 78.16% | 87.5% | 92.5% |
| `RecursoDialog.tsx` | 72.8% | 66.97% | 72.91% | 82.47% |
| `OrdenarPedidosDialog.tsx` | 82.35% | 50% | 85.71% | 81.25% |
| `api.ts` | 7.75% | 0% | 0.51% | 12.5% |

---

## 6. Ejecución

### 6.1 Comandos

```bash
cd frontend
npm run test           # Ejecutar suite completa en modo desarrollo
npm run test:coverage  # Ejecutar y generar reporte de cobertura
npm run test:watch     # Ejecutar en modo watch (reejecución ante cambios)
```

### 6.2 Requisitos del entorno

- Node.js >= 18
- Todas las dependencias instaladas (`npm install`)
- Sin dependencia de backend: todas las llamadas API son mockeadas

---

## 7. Notas técnicas

- Los módulos pesados (`@mui/icons-material`, `jspdf`) se mockean para evitar errores de resolución y mejorar la velocidad de ejecución.
- El archivo `src/test/setup.ts` contiene la configuración global del entorno jsdom.
- Los estilos y animaciones de MUI se resuelven automáticamente gracias a jsdom; no requieren mockeo adicional.
- Los tests se ejecutan en un entorno headless, sin necesidad de navegador gráfico.
- La configuración de Vitest reside en `vite.config.ts` con el plugin `@vitest/plugin-vue` (o el correspondiente para React) y entorno `jsdom`.
