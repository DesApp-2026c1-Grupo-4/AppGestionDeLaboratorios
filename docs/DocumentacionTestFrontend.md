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
| Historial de stock | `HistorialStock.test.tsx` |
| Lista de pedidos | `ListaPedidos.test.tsx` |
| Detalle de pedido | `DetallePedido.test.tsx` |
| Inicio de sesión | `Login.test.tsx` |
| Rutas protegidas | `ProtectedRoute.test.tsx` |
| Calendario de reservas | `CalendarioReservas.test.tsx` |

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

---

## 5. Resultados actuales

### 5.1 Resumen de ejecución

| Métrica | Valor |
|---|---|
| Archivos de test | 9 |
| Tests totales | 81 |
| Tests pasados | 81 (100%) |
| Tests fallidos | 0 |

### 5.2 Cobertura de código

| Métrica | Porcentaje |
|---|---|
| Statements (sentencias) | 80.83% |
| Branches (ramas condicionales) | 69.68% |
| Functions (funciones) | 60.51% |
| Lines (líneas) | 83.07% |

### 5.3 Desglose por módulo

| Módulo | Statements | Branches | Functions | Lines |
|---|---|---|---|---|
| `HistorialStockView.tsx` | 97.29% | 79.41% | 100% | 100% |
| `DetallePedido.tsx` | 98.03% | 71.42% | 92.85% | 100% |
| `EvaluacionPedido.tsx` | 84.61% | 75.71% | 66.66% | 88.99% |
| `GestionRecursos.tsx` | 94.11% | 100% | 88.88% | 94.11% |
| `HistorialStock.tsx` | 93.10% | 75% | 83.33% | 96.15% |
| `Login.tsx` | 88.57% | 85.29% | 100% | 88.23% |
| `CalendarioReservas.tsx` | 87.17% | 72.72% | 91.30% | 90.82% |
| `FormPedido.tsx` | 82.35% | 76.56% | 56.25% | 85.08% |
| `ListaPedidos.tsx` | 74.21% | 64.70% | 64.70% | 76.22% |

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
