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
| Gestión de recursos — Diálogo de recurso | `RecursoDialog.test.tsx` |
| Gestión de recursos — Stock por edificio | `StockByEdificioDialog.test.tsx` |
| Historial de stock | `HistorialStock.test.tsx` |
| Historial de stock (componente) | `HistorialStockView.test.tsx` |
| Lista de pedidos | `ListaPedidos.test.tsx` |
| Detalle de pedido | `DetallePedido.test.tsx` |
| Inicio de sesión | `Login.test.tsx` |
| Login — Recuperar contraseña | `ForgotPasswordDialog.test.tsx` |
| Rutas protegidas | `ProtectedRoute.test.tsx` |
| Calendario de reservas | `CalendarioReservas.test.tsx` |
| Ordenar pedidos (diálogo) | `OrdenarPedidosDialog.test.tsx` |
| Ordenar genérico (diálogo) | `SortDialog.test.tsx` |
| TablaHeader (componente) | `TablaHeader.test.tsx` |
| PostClase — Reportar estado equipos | `EstadoEquipoDialog.test.tsx` |
| PostClase — Tabla de estado de equipos | `EquiposEstadoTable.test.tsx` |
| PostClase — Descartes de materiales | `DescarteDialog.test.tsx` |
| PostClase — Tabla de descartes de materiales | `MaterialesDescarteTable.test.tsx` |
| PostClase — Tabla de descartes (extra) | `MaterialesDescarteTableExtra.test.tsx` |
| PostClase — Sección de recursos | `SeccionRecursos.test.tsx` |
| PostClase — Hook usePostClase | `usePostClase.test.ts` |
| Transformaciones (utilidades) | `transformaciones.test.ts` |
| Servicios de API | `api.test.ts` |
| Utilidades de autenticación | `auth.test.ts` |
| Snackbar global | `SnackbarGlobal.test.tsx` |
| Resumen de tipos | `ResumenTipos.test.tsx` |
| Gestión de usuarios — Formulario | `UserFormDialog.test.tsx` |
| Gestión de usuarios — Filtros | `FiltroUsuariosDialog.test.tsx` |
| Gestión de usuarios — Ordenamiento | `OrdenarUsuariosDialog.test.tsx` |
| Actividades (hook) | `useActividades.test.ts` |
| Actividades — Recursos | `SeccionRecursosActividad.test.tsx` |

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

### 4.19 Servicios de API (`api.test.ts`)

| # | Caso | Descripción |
|---|---|---|
| 1 | Docentes — getAll | GET /docentes |
| 2 | Edificios — getAll | GET /edificios con fetchAllPaginated (1 página y múltiples páginas) |
| 3 | Edificios — getAllPaginated, getById, create, update, delete | CRUD completo |
| 4 | Laboratorios — getAll, getAllPaginated, getById, create, update, delete | CRUD completo |
| 5 | TiposRecurso — getAll | GET /tipos-recurso |
| 6 | Recursos — getAll, getAllPaginated, getById, getAgrupados, create, update, delete | CRUD completo |
| 7 | Equipos — getAll, getAllPaginated, getById, getByEdificio, getDetallados, updateEstado, create, update, delete, createHistorial, updateHistorial, deleteHistorial, completarMantenimiento, arreglarEquipo, getHistorialByPedido, getHistorialByEquipo, getHistorialEstadisticasPorTipo | CRUD + endpoints específicos |
| 8 | Pedidos — getAll (sin parámetros, con página, con filtros), getById, create, update, updateEstado, updateLaboratorioEvaluacion, updateCantidadRecurso, eliminarRecursoEvaluacion, agregarRecursoEvaluacion, updateJustificacionEvaluacion, validarDisponibilidad, aprobar, rechazar, getRecursosStock, getPrevistaStock, getRecursosAgrupadosPedido, getStockRecursosPedido | CRUD + evaluación |
| 9 | PersonalMantenimiento — getAll | GET /personal-mantenimiento |
| 10 | Stock — getAgrupados, getByRecursoId, getByTipo, createMovimiento, getMovimientosByPedido, getHistorial, getEstadisticasPorTipo, getEstadisticasPorRecurso, getEstadisticasPorRecursoEdificio, updateMovimiento, deleteMovimiento | CRUD + estadísticas |
| 11 | ReactivosSustancias — getByReactivo, create, update, delete | CRUD |
| 12 | Historial — getByPedido | GET /historial/pedido/:id |
| 13 | Tareas — getByPedido (con/sin tipo), getProgreso, getById, create, createBatch, update, updateEstado, updateBatchEstado, delete | CRUD |
| 14 | Reservas — getByFecha, getOcupacion, getByRango, getByPedido, getAgenda, create, deleteByPedido | CRUD |
| 15 | Disponibilidad — getLaboratorios, getEquipos, getMateriales, getReactivos (con/sin parámetros opcionales) | Consultas |
| 16 | Actividades — getAll, getById, create, update, delete, getRecursosPorEdificio | CRUD |
| 17 | Usuarios — getAll, create, update, updateStatus | CRUD |

### 4.20 Utilidades de autenticación (`auth.test.ts`)

| # | Caso | Descripción |
|---|---|---|
| 1 | getCurrentUser sin sesión | Retorna null |
| 2 | getCurrentUser con sesión | Retorna usuario parseado |
| 3 | getCurrentUser JSON inválido | Retorna null |
| 4 | getRoleHome sin usuario | Retorna '/' |
| 5 | getRoleHome — Docente | Ruta /docente |
| 6 | getRoleHome — Mantenimiento | Ruta /mantenimiento |
| 7 | getRoleHome — Gestor | Ruta /gestor |
| 8 | login exitoso | Fetch a /auth/login y guarda token/usuario |
| 9 | login error | Lanza error si respuesta no es ok |
| 10 | login error genérico | Lanza error sin mensaje |
| 11 | logout | Limpia localStorage y redirige |
| 12 | getToken null | Retorna null sin token |
| 13 | getToken existente | Retorna el token |
| 14 | getTokenPayload null | Retorna null sin token |
| 15 | getTokenPayload válido | Decodifica payload |
| 16 | getTokenPayload inválido | Retorna null |
| 17 | isAuthenticated sin token | false |
| 18 | isAuthenticated sin payload | false |
| 19 | isAuthenticated expirado | false |
| 20 | isAuthenticated válido | true |
| 21 | forgotPassword | POST /auth/forgot-password |
| 22 | resetPassword | POST /auth/reset-password |

### 4.21 Snackbar global (`SnackbarGlobal.test.tsx`)

| # | Caso | Descripción |
|---|---|---|
| 1 | Renderiza children | El provider renderiza correctamente |
| 2 | Sin snackbar inicial | No se muestra al montar |
| 3 | Snackbar éxito | Muestra alerta de éxito con mensaje |
| 4 | Snackbar error | Muestra alerta de error |
| 5 | Cerrar snackbar | Al hacer clic en cerrar, se oculta |

### 4.22 Historial de Stock — Componente (`HistorialStockView.test.tsx`)

| # | Caso | Descripción |
|---|---|---|
| 1 | Carga (loading) | Muestra CircularProgress |
| 2 | Error | Muestra mensaje de error y botón Volver |
| 3 | ID inválido | Muestra advertencia |
| 4 | Restricción a equipos | Muestra mensaje informativo |
| 5 | Encabezado con nombre | Muestra nombre del recurso |
| 6 | Subtitle con/sin edificio | Muestra edificio o "Stock global" |
| 7 | Tipo reactivo/sustancia | Muestra preparación correcta |
| 8 | Botón PDF deshabilitado | Durante descarga |
| 9 | Cards de resumen | 4 cards con valores correctos |
| 10 | Stock actual null | Muestra 0 |
| 11 | ResumenTipos con datos | Chips con valores |
| 12 | Filtro por edificio | Select con opciones, onChange, limpiar |
| 13 | Tabla por edificio | Renderizado condicional |
| 14 | Tabla de movimientos | Datos, columna edificio, vacío |

### 4.23 MaterialesDescarteTable — Tests extra (`MaterialesDescarteTableExtra.test.tsx`)

| # | Caso | Descripción |
|---|---|---|
| 1 | Filtro por búsqueda | Filtra materiales por nombre |
| 2 | Búsqueda sin resultados | Mensaje "No hay materiales que coincidan" |
| 3 | Ambos tipos ocupados | Oculta expirado/rotura cuando todos los edificios tienen entradas |
| 4 | existingEntries en onRegistrar | Pasa entradas previas al callback |

### 4.24 Gestión de usuarios — Formulario (`UserFormDialog.test.tsx`)

| # | Caso | Descripción |
|---|---|---|
| 1 | Modo creación vs edición | Título y campos correctos |
| 2 | Open/close | Se abre y cierra según prop |
| 3 | Precarga de datos en edición | Valores iniciales correctos |
| 4 | Campos contraseña/rol visibles solo en creación | Ocultos en edición |
| 5 | onSave crear | POST con datos correctos |
| 6 | onSave editar | PUT con datos correctos |
| 7 | Validación nombre requerido | Error si vacío |
| 8 | Contraseñas no coinciden | Error visible |
| 9 | Email inválido | Error de formato |
| 10 | Contraseña corta | Error < 6 caracteres |
| 11 | Toggle visibilidad contraseña | Mostrar/ocultar contraseña |

### 4.25 Gestión de usuarios — Filtros (`FiltroUsuariosDialog.test.tsx`)

| # | Caso | Descripción |
|---|---|---|
| 1 | Open/close | Se muestra/oculta según prop |
| 2 | Filtro por rol | onChange con rol seleccionado |
| 3 | Filtro por estado | onChange con activo/inactivo |
| 4 | Limpiar filtros | Deshabilita botón aplicar |
| 5 | Valores iniciales | Carga con filtros predefinidos |

### 4.26 Gestión de usuarios — Ordenamiento (`OrdenarUsuariosDialog.test.tsx`)

| # | Caso | Descripción |
|---|---|---|
| 1 | Open/close | Se muestra/oculta según prop |
| 2 | Opciones de ordenamiento | Lista de campos y direcciones |
| 3 | onChange al seleccionar | Callback con campo/dirección |
| 4 | onClear | Limpia y cierra |

### 4.27 Actividades — Hook (`useActividades.test.ts`)

| # | Caso | Descripción |
|---|---|---|
| 1 | fetchActividades éxito | Carga lista de actividades |
| 2 | fetchActividades error | Muestra error |
| 3 | createActividad éxito | POST y refetch |
| 4 | createActividad error | Muestra error |
| 5 | updateActividad éxito | PUT y refetch |
| 6 | updateActividad error | Muestra error |
| 7 | deleteActividad éxito | DELETE y refetch |
| 8 | deleteActividad error | Muestra error |
| 9 | fetchLaboratorios | Carga laboratorios |
| 10 | Loading state | Se actualiza durante fetch |

### 4.28 Actividades — Recursos (`SeccionRecursosActividad.test.tsx`)

| # | Caso | Descripción |
|---|---|---|
| 1 | Renderiza título en chip | Título en chip de color |
| 2 | Recursos seleccionados | Tabla con items agregados |
| 3 | Recursos disponibles | Tabla con items disponibles |
| 4 | onRemove | Click en eliminar recurso |
| 5 | onAdd | Click en agregar recurso |
| 6 | Sin recursos disponibles | Mensaje informativo |
| 7 | Sin seleccionados | Oculta tabla de agregados |
| 8 | Encabezado Agregados | Visible cuando hay items |
| 9 | Encabezado Disponibles | Siempre visible |

### 4.29 Gestión de recursos — Diálogo de recurso (`RecursoDialog.test.tsx`)

| # | Caso | Descripción |
|---|---|---|
| 1 | Formulario básico para crear reactivo | Renderiza campos básicos |
| 2 | Sin preparación ni reutilizable para sustancias básicas | Switches ocultos según tipo |
| 3 | Sección de sustancias al activar preparación | Muestra sección al marcar requiere preparación |
| 4 | Agregar sustancia básica | Permite agregar a la lista |
| 5 | Eliminar sustancia | Permite remover de la lista |
| 6 | Validación sin sustancias | No guarda si requiere preparación y no hay sustancias |
| 7 | Guardar con sustancias | Llama onGuardar con la lista de sustancias |
| 8 | Switch deshabilitado con stock | No permite cambiar preparación si hay stock |
| 9 | Tabs al editar reactivo con preparación | Muestra pestañas de información y sustancias |

### 4.30 Gestión de recursos — Stock por edificio (`StockByEdificioDialog.test.tsx`)

| # | Caso | Descripción |
|---|---|---|
| 1 | Título y nombre del recurso | Muestra encabezado con datos del recurso |
| 2 | Tabla de stock por edificio | Renderiza filas con cantidad y ubicación |
| 3 | Modo readOnly para reactivos con preparación | Muestra composición sin controles |
| 4 | Sin controles en readOnly | Oculta botones de sumar/restar |
| 5 | Sumar stock | Selecciona edificio y registra ingreso |
| 6 | Restar stock | Registra egreso con tipo de salida |
| 7 | Validación de cantidad | Error si cantidad supera stock disponible |
| 8 | Botón Aplicar deshabilitado | Deshabilitado sin datos suficientes |
| 9 | Loading durante operación | Muestra indicador de progreso |

### 4.31 Login — Recuperar contraseña (`ForgotPasswordDialog.test.tsx`)

| # | Caso | Descripción |
|---|---|---|
| 1 | Open/close | Se muestra/oculta según prop open |
| 2 | Email vacío | Muestra error de validación |
| 3 | Email inválido | Muestra error de formato |
| 4 | forgotPassword exitoso | Llama API con email y pasa al paso reset |
| 5 | forgotPassword error | Maneja error de la API |
| 6 | Contraseña corta | Validación < 6 caracteres en paso reset |
| 7 | resetPassword exitoso | Llama API y cierra el diálogo |
| 8 | resetPassword error | Maneja error en reset |
| 9 | Cancelar | Cierra el diálogo |

### 4.32 TablaHeader — Componente (`TablaHeader.test.tsx`)

| # | Caso | Descripción |
|---|---|---|
| 1 | Campo de búsqueda por defecto | Renderiza input de búsqueda |
| 2 | Placeholder personalizado | Muestra texto personalizado |
| 3 | Ocultar búsqueda | No renderiza input cuando mostrarBusqueda=false |
| 4 | onChange al escribir | Llama callback con el texto |
| 5 | Botón Filtrar con contador | Muestra badge con cantidad de filtros activos |
| 6 | Botón Filtrar sin contador | Sin badge cuando no hay filtros |
| 7 | Ocultar botón Filtrar | No renderiza cuando mostrarFiltrar=false |
| 8 | Ocultar botón Ordenar | No renderiza cuando mostrarOrdenar=false |
| 9 | Ocultar botón Crear | No renderiza cuando mostrarCrear=false |
| 10 | Label personalizado en Crear | Texto del botón configurable |
| 11 | onClick en Nuevo | Llama onCreateClick |
| 12 | onClick en Filtrar | Llama onAbrirFiltros |
| 13 | onClick en Ordenar | Llama onAbrirSort |
| 14 | Chips de filtros activos | Muestra chips cuando hay filtros |
| 15 | Chip de sort activo | Muestra chip de ordenamiento |
| 16 | Sin chips | No renderiza cuando no hay filtros ni sort |
| 17 | Botón Limpiar todo | Visible cuando hay chips |
| 18 | onClick en Limpiar todo | Llama onLimpiarTodo |

---

## 5. Resultados actuales

### 5.1 Resumen de ejecución

| Métrica | Valor |
|---|---|
| Archivos de test | 34 |
| Tests totales | 454 |
| Tests pasados | 454 (100%) |
| Tests fallidos | 0 |

### 5.2 Cobertura de código

| Métrica | Porcentaje |
|---|---|---|
| Statements (sentencias) | 81.14% |
| Branches (ramas condicionales) | 67.41% |
| Functions (funciones) | 79.62% |
| Lines (líneas) | 84.04% |

### 5.3 Desglose por módulo

| Módulo | Statements | Branches | Functions | Lines |
|---|---|---|---|---|
| `theme.ts` | 100% | 100% | 100% | 100% |
| `types.ts` | 100% | 50% | 100% | 100% |
| `FiltroDialog.tsx` | 57.14% | 63.63% | 66.66% | 57.14% |
| `InformacionProfesorCard.tsx` | 100% | 100% | 100% | 100% |
| `OrdenarPedidosDialog.tsx` | 100% | 100% | 100% | 100% |
| `ProtectedRoute.tsx` | 100% | 90% | 100% | 100% |
| `ResumenTipos.tsx` | 100% | 100% | 100% | 100% |
| `SeccionRecursos.tsx` | 100% | 100% | 100% | 100% |
| `SeccionRecursosActividad.tsx` | 100% | 100% | 100% | 100% |
| `SnackbarGlobal.tsx` | 100% | 100% | 100% | 100% |
| `SortDialog.tsx` | 75% | 77.77% | 80% | 75% |
| `TablaHeader.tsx` | 100% | 100% | 100% | 100% |
| `PaginationControls.tsx` | 77.77% | 60% | 60% | 77.77% |
| `RecursoDialog.tsx` | 72.8% | 66.97% | 72.91% | 82.47% |
| `StockByEdificioDialog.tsx` | 86.66% | 78.16% | 87.5% | 92.5% |
| `HistorialStockView.tsx` | 85% | 62.5% | 80% | 84.21% |
| `ForgotPasswordDialog.tsx` | 100% | 100% | 100% | 100% |
| `LoginCard.tsx` | 88% | 66.66% | 71.42% | 88% |
| `LoginFooter.tsx` | 100% | 100% | 100% | 100% |
| `LoginHeader.tsx` | 100% | 100% | 100% | 100% |
| `LoginLayout.tsx` | 87.5% | 50% | 100% | 87.5% |
| `DescarteDialog.tsx` | 92.85% | 71.2% | 100% | 92.59% |
| `EquiposEstadoTable.tsx` | 89.65% | 81.48% | 66.66% | 89.65% |
| `EstadoEquipoDialog.tsx` | 100% | 100% | 100% | 100% |
| `MaterialesDescarteTable.tsx` | 41.55% | 33.33% | 33.33% | 45.16% |
| `FiltroUsuariosDialog.tsx` | 100% | 86.36% | 100% | 100% |
| `OrdenarUsuariosDialog.tsx` | 100% | 100% | 100% | 100% |
| `UserFormDialog.tsx` | 86.17% | 89.58% | 75% | 88.88% |
| `useActividades.ts` | 97.56% | 100% | 100% | 97.56% |
| `useGestionRecursos.ts` | 77.68% | 42.04% | 63.23% | 82.75% |
| `useHistorialStock.ts` | 95.16% | 78.26% | 100% | 100% |
| `usePostClase.ts` | 60.18% | 34.48% | 58.69% | 62.58% |
| `useSnackbar.ts` | 100% | 100% | 100% | 100% |
| `CalendarioReservas.tsx` | 88.14% | 74.13% | 92.59% | 91.26% |
| `DetallePedido.tsx` | 97.95% | 72.97% | 92.3% | 100% |
| `EvaluacionPedido.tsx` | 83.47% | 75% | 66.66% | 88.39% |
| `GestionRecursos.tsx` | 91.3% | 93.75% | 81.81% | 91.3% |
| `HistorialStock.tsx` | 82.22% | 91.66% | 66.66% | 89.47% |
| `ListaPedidos.tsx` | 72.39% | 67.11% | 63.63% | 76.02% |
| `Login.tsx` | 90.9% | 100% | 80% | 90.9% |
| `FormPedido.tsx` | 60.97% | 53.84% | 53.48% | 68.18% |
| `formPedidoConfig.ts` | 100% | 100% | 100% | 100% |
| `api.ts` | 99.11% | 86.95% | 98.87% | 99.29% |
| `axios.ts` | 84.61% | 50% | 66.66% | 84.61% |
| `auth.ts` | 100% | 92.3% | 100% | 100% |
| `formatearCantidad.ts` | 100% | 100% | 100% | 100% |
| `historialStock.ts` | 95.45% | 67.64% | 100% | 95.45% |
| `jornadaHorario.ts` | 30% | 16.66% | 50% | 33.33% |
| `transformaciones.ts` | 100% | 100% | 100% | 100% |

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
- El archivo `src/test/setup.ts` contiene la configuración global del entorno jsdom, incluyendo mocks globales de iconos MUI y silenciado de `console.error`.
- Los estilos y animaciones de MUI se resuelven automáticamente gracias a jsdom; no requieren mockeo adicional.
- Los tests se ejecutan en un entorno headless, sin necesidad de navegador gráfico.
- La configuración de Vitest reside en `vite.config.ts` con entorno `jsdom`.
- Los tests de API (`api.test.ts`) mockean `axios` directamente a nivel de módulo usando `vi.mock("axios")`, reemplazando los métodos `get`, `post`, `put`, `patch` y `delete` con `vi.fn()`. Cada test verifica que se llame al endpoint correcto con los parámetros esperados.
- Los tests de hooks (`usePostClase`, `useActividades`, `useGestionRecursos`) utilizan `renderHook` de `@testing-library/react` y mockean los servicios de API. Se encapsulan en `Wrapper` con `SnackbarProvider` y `MemoryRouter` cuando es necesario.
- Los tests de autenticación (`auth.test.ts`) mockean `localStorage` y `window.location` usando `vi.stubGlobal` y spies de `vi.fn()`.
- Los tests de componentes de PostClase (`MaterialesDescarteTable`, `EquiposEstadoTable`) mockean `@mui/icons-material` localmente en cada archivo para evitar conflictos con otros tests que puedan usar mocks diferentes.
- Los diálogos de gestión de usuarios (`UserFormDialog`, `FiltroUsuariosDialog`, `OrdenarUsuariosDialog`) se prueban renderizando con `Dialog` abierto/cerrado y verificando callbacks y renderizado condicional.
- Los tests de actividades (`SeccionRecursosActividad`) verifican la interacción de dos listas (seleccionados y disponibles) con botones de agregar/remover.
