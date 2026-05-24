# Integracion de Endpoints en el Frontend

Documento de referencia para alinear cada endpoint del backlog con el cambio concreto que requiere el frontend. La estructura sigue el orden del documento de backend para que sea simple ubicar cada endpoint, ver su estado y saber en que pagina se usa. Solo los endpoints ya consumidos por la UI aparecen como implementados en el titulo.

## Resumen rapido

| # | Endpoint | Estado |
|---|---|---|
| 1 | Aprobar pedido con actualizacion de stock automatica | Implementado |
| 2 | Rechazar pedido con justificacion | Implementado |
| 3 | Obtener recursos del pedido con informacion de stock | Implementado |
| 4 | Vista previa de movimientos de stock | Implementado |
| 5 | Equipos disponibles por fecha y jornada | Implementado |
| 6 | Materiales disponibles por fecha y jornada | Implementado |
| 7 | Reactivos disponibles por fecha y jornada | Implementado |
| 8 | Laboratorios disponibles por fecha y jornada | Implementado |
| 9 | Validar disponibilidad antes de aprobar | A implementar ahora |
| 10 | Recursos agrupados por tipo | Implementado |
| 11 | Stock agrupado por tipo | Implementado |
| 12 | Equipos con detalle | Implementado |
| 13 | Pedido con recursos agrupados | Implementado |
| 14 | Reservas detalladas por fecha | Implementado |
| 15 | Equipos disponibles por edificio del laboratorio | Implementado |
| 16 | Validar equipos por edificio y fecha | A implementar ahora |
| 17 | Stock de recursos del pedido | A implementar ahora |

## Endpoints de Evaluacion de Pedidos

### Endpoint 1: Aprobar pedido con actualizacion de stock automatica ✅ IMPLEMENTADO

**POST /pedidos/:id/aprobar**

Aprobar el pedido y descontar automaticamente el stock de todos los recursos.

**Frontend:** `pages/EvaluacionPedido.tsx` - Boton "Aprobar pedido"

**Implementacion en el frontend:**
- `frontend/src/services/api.ts` - Metodo `aprobarPedido()`.
- `frontend/src/hooks/useEvaluacionPedido.ts` - Orquesta la aprobacion y refresca el estado local.
- `frontend/src/pages/EvaluacionPedido.tsx` - Dispara la accion desde la UI.

**Paso a paso:**
1. Mantener el metodo de servicio que ejecuta `POST /pedidos/:id/aprobar`.
2. Invocarlo desde `useEvaluacionPedido.ts` despues de validar que el pedido este en curso.
3. Refrescar los recursos y el estado visual del pedido al completar la operacion.

### Endpoint 2: Rechazar pedido con justificacion ✅ IMPLEMENTADO

**POST /pedidos/:id/rechazar**

Rechazar el pedido y guardar una justificacion obligatoria.

**Frontend:** `pages/EvaluacionPedido.tsx` - Boton "Rechazar pedido"

**Implementacion en el frontend:**
- `frontend/src/services/api.ts` - Metodo `rechazarPedido()`.
- `frontend/src/hooks/useEvaluacionPedido.ts` - Envuelve la llamada y maneja errores.
- `frontend/src/pages/EvaluacionPedido.tsx` - Muestra el dialogo o campo de justificacion.

**Paso a paso:**
1. Reutilizar el servicio para enviar la justificacion junto con el id del pedido.
2. Validar en la pagina que la justificacion no este vacia antes de enviar.
3. Actualizar el estado local del pedido cuando el backend confirme el rechazo.

### Endpoint 3: Obtener recursos del pedido con informacion de stock ✅ IMPLEMENTADO

**GET /pedidos/:id/recursos-stock**

Devuelve los recursos del pedido con su stock actual para evitar una llamada por recurso.

**Frontend:** `pages/EvaluacionPedido.tsx` - Seccion de recursos en evaluacion

**Implementacion en el frontend:**
- `frontend/src/services/api.ts` - Metodo `getRecursosStockPedido()`.
- `frontend/src/hooks/useEvaluacionPedido.ts` - Carga el detalle de recursos al abrir la evaluacion.
- `frontend/src/pages/EvaluacionPedido.tsx` - Renderiza el detalle con stock.

**Paso a paso:**
1. Mantener una unica llamada al endpoint para obtener todos los recursos del pedido.
2. Consumir la respuesta desde el hook de evaluacion y guardar el resultado en estado.
3. Mostrar en la pagina el nombre, tipo, cantidad solicitada y stock actual de cada recurso.

### Endpoint 4: Vista previa de movimientos de stock ✅ IMPLEMENTADO

**GET /pedidos/:id/prevista-stock**

Muestra la vista previa de los movimientos que se aplicarian al aprobar el pedido.

**Frontend:** `pages/EvaluacionPedido.tsx` - Preview antes de aprobar

**Implementacion en el frontend:**
- `frontend/src/services/api.ts` - Metodo `getPrevistaStockPedido()`.
- `frontend/src/pages/EvaluacionPedido.tsx` - Presenta el resumen y el detalle previo a aprobar.

**Paso a paso:**
1. Solicitar la previsión con los datos actuales del pedido editado.
2. Renderizar el resumen por tipo de recurso en la vista de evaluacion.
3. Usar la misma informacion para que el usuario confirme antes de aprobar.

## Endpoints de Disponibilidad y Reservas

### Endpoint 5: Equipos disponibles por fecha y jornada ✅ IMPLEMENTADO

**GET /reservas/disponibilidad/equipos?fecha=YYYY-MM-DD&jornada=Mañana**

**Frontend (uso actual):** `pages/EvaluacionPedido.tsx` — Usado únicamente durante la evaluación de un pedido para verificar que los equipos asignados estén disponibles en la fecha y jornada seleccionadas (NO se usa desde `FormPedido`).

**Implementacion en el frontend:**
- `frontend/src/services/api.ts` - `apiDisponibilidad.getEquipos(fecha, jornada)` (wrapper existente).
- `frontend/src/hooks/useDisponibilidad.ts` - Llama a `apiDisponibilidad.getEquipos` cuando hay `fecha`, `jornada` y `equipos` asignados; procesa la respuesta y la integra en la verificación (`equipos` verificados, errores/advertencias).
- `frontend/src/pages/EvaluacionPedido.tsx` - Consume `useDisponibilidad` para mostrar conflictos y bloquear la aprobación si hay errores críticos.

**Paso a paso (implementación ya aplicada):**
1. `apiDisponibilidad.getEquipos(fecha, jornada)` solicita `/reservas/disponibilidad/equipos` y devuelve la lista de disponibilidad por recurso.
2. `useDisponibilidad` mapea la respuesta a un `Record<recursoId, cantidadDisponible>` y la utiliza para validar cada equipo solicitado.
3. `pages/EvaluacionPedido.tsx` muestra los conflictos detectados por el hook y evita la aprobación si hay errores críticos.
4. Reiteración: NO invocar este endpoint desde `FormPedido`; `FormPedido` sigue usando `apiEquipos.getByEdificio` para poblar selectores.

### Endpoint 6: Materiales disponibles por fecha y jornada ✅ IMPLEMENTADO

**GET /reservas/disponibilidad/materiales?fecha=YYYY-MM-DD&jornada=Mañana**

**Frontend (uso actual):** `pages/EvaluacionPedido.tsx` — Usado únicamente durante la evaluación de un pedido para verificar que los materiales asignados estén disponibles en la fecha y jornada seleccionadas (NO se usa desde `FormPedido`).

**Implementacion en el frontend:**
- `frontend/src/services/api.ts` - `apiDisponibilidad.getMateriales(fecha, jornada)` (wrapper añadido).
- `frontend/src/hooks/useDisponibilidad.ts` - Llama a `apiDisponibilidad.getMateriales` cuando hay `fecha`, `jornada` y `materiales` asignados; combina la respuesta con la de equipos en `apiStockPorRecurso` para validar tanto equipos como materiales.
- `frontend/src/pages/EvaluacionPedido.tsx` - Consume `useDisponibilidad` para mostrar conflictos y bloquear la aprobación si hay errores críticos.

**Paso a paso (implementación ya aplicada):**
1. `apiDisponibilidad.getMateriales(fecha, jornada)` solicita `/reservas/disponibilidad/materiales` y devuelve la lista de disponibilidad por recurso (incluyendo `stockActual` y `disponible`).
2. `useDisponibilidad` mapea la respuesta a un `Record<recursoId, cantidadDisponible>` y la combina con la respuesta de equipos para validar cada recurso solicitado.
3. `pages/EvaluacionPedido.tsx` muestra los conflictos detectados por el hook y evita la aprobación si hay errores críticos.
4. Reiteración: NO invocar este endpoint desde `FormPedido`; `FormPedido` sigue usando `apiRecursos.getAll()` para poblar selectores.

### Endpoint 7: Reactivos disponibles por fecha y jornada ✅ IMPLEMENTADO

**GET /reservas/disponibilidad/reactivos?fecha=YYYY-MM-DD&jornada=Mañana**

**Frontend (uso actual):** `pages/EvaluacionPedido.tsx` — Usado únicamente durante la evaluación de un pedido para verificar que los reactivos asignados estén disponibles en la fecha y jornada seleccionadas (NO se usa desde `FormPedido`).

**Implementacion en el frontend:**
- `frontend/src/services/api.ts` - `apiDisponibilidad.getReactivos(fecha, jornada)` (wrapper añadido).
- `frontend/src/hooks/useDisponibilidad.ts` - Llama a `apiDisponibilidad.getReactivos` cuando hay `fecha`, `jornada` y `reactivos` asignados; combina la respuesta con la de equipos y materiales en `apiStockPorRecurso` para validar todos los recursos.
- `frontend/src/pages/EvaluacionPedido.tsx` - Consume `useDisponibilidad` para mostrar conflictos y bloquear la aprobación si hay errores críticos.

**Paso a paso (implementación ya aplicada):**
1. `apiDisponibilidad.getReactivos(fecha, jornada)` solicita `/reservas/disponibilidad/reactivos` y devuelve la lista de disponibilidad por recurso (incluyendo `stockActual` y `disponible`).
2. `useDisponibilidad` mapea la respuesta a un `Record<recursoId, cantidadDisponible>` y la combina con las respuestas de equipos y materiales para validar cada recurso solicitado.
3. `pages/EvaluacionPedido.tsx` muestra los conflictos detectados por el hook y evita la aprobación si hay errores críticos.
4. Reiteración: NO invocar este endpoint desde `FormPedido`; `FormPedido` sigue usando `apiRecursos.getAll()` para poblar selectores.

### Endpoint 8: Laboratorios disponibles por fecha y jornada ✅ IMPLEMENTADO

**GET /reservas/disponibilidad/laboratorios?fecha=YYYY-MM-DD&jornada=Mañana**

**Frontend (uso actual):** `components/FormPedidoYEditarPedido/InformacionPedido.tsx`, `pages/EdicionPedido/EdicionPedido.tsx` y `pages/EvaluacionPedido.tsx` — usado tanto para poblar el selector de laboratorio en formularios como durante la evaluación para validar que el laboratorio asignado sigue disponible.

**Implementacion en el frontend:**
- `frontend/src/services/api.ts` - Metodo `getLaboratoriosDisponibles()`.
- `frontend/src/components/FormPedidoYEditarPedido/InformacionPedido.tsx` - Filtra o muestra solo laboratorios disponibles en el selector.
- `frontend/src/hooks/useDisponibilidad.ts` - Usar este endpoint para validar el laboratorio ya asignado al pedido (fecha + jornada + laboratorioId) y devolver advertencias/errores.
- `frontend/src/pages/EdicionPedido/EdicionPedido.tsx` - Reutiliza la disponibilidad al editar.
- `frontend/src/pages/EvaluacionPedido.tsx` - Consumir la verificación para bloquear la aprobación si el laboratorio no está disponible.

**Paso a paso recomendado (solo documentación):**
1. Obtener la lista de laboratorios disponibles con `fecha` y `jornada` para poblar el selector en `InformacionPedido`.
2. En `useDisponibilidad`, cuando exista un `laboratorio` ya asignado al pedido junto con `fecha` y `jornada`, llamar a `GET /reservas/disponibilidad/laboratorios` y verificar que el `laboratorioId` esté marcado como disponible.
3. Si el laboratorio asignado no está disponible, agregar un error crítico en la verificación y notificar en `pages/EvaluacionPedido.tsx`, evitando la aprobación hasta resolver la situación.
4. Mantener el comportamiento de `FormPedido` (selector) sin sustituir por lógica de evaluación: `FormPedido` usa `InformacionPedido`/`apiLaboratorios.getAll()` y la lista de disponibles para selección; la validación estricta corresponde a la etapa de evaluación.

**Implementacion en el frontend (actualizada):**
- `frontend/src/services/api.ts` - `apiDisponibilidad.getLaboratorios(fecha, jornada)` (wrapper existente).
- `frontend/src/hooks/useDisponibilidad.ts` - Ahora llama a `apiDisponibilidad.getLaboratorios` cuando hay `fecha` y `jornada`, y valida que el `laboratorio` asignado esté marcado como `disponible`. Añade errores críticos si no está disponible.
- `frontend/src/pages/EvaluacionPedido.tsx` - Consume `useDisponibilidad` para bloquear la aprobación si el laboratorio no está disponible.

**Paso a paso (implementación ya aplicada):**
1. `apiDisponibilidad.getLaboratorios(fecha, jornada)` solicita `/reservas/disponibilidad/laboratorios`.
2. `useDisponibilidad` consulta la lista y verifica que el `laboratorio` asignado esté `disponible` para la fecha/jornada.
3. Si no está disponible, `useDisponibilidad` agrega un error crítico que impide la aprobación hasta resolver el conflicto.

### Endpoint 9: Validar disponibilidad antes de aprobar 🟡 A IMPLEMENTAR AHORA

**POST /pedidos/:id/validar-disponibilidad**

Valida laboratorio, fecha, jornada y recursos antes de permitir la aprobacion.

**Frontend (uso esperado):** `pages/EvaluacionPedido.tsx` - Debería ejecutarse la validación desde `useEvaluacionPedido` antes de aprobar.

**Implementacion en el frontend (pendiente):**
- Añadir wrapper `apiPedidos.validarDisponibilidad(id, { laboratorioId, fecha, jornada })` en `frontend/src/services/api.ts`.
- En `frontend/src/hooks/useEvaluacionPedido.ts`, antes de `apiPedidos.aprobar`, invocar `validarDisponibilidad` y abortar la aprobación si devuelve conflictos o recursos insuficientes.
- `frontend/src/pages/EvaluacionPedido.tsx` debe mostrar el mensaje de error si la validación falla.

**Paso a paso recomendado:**
1. Implementar el wrapper en el servicio de API.
2. Invocar la validación en `useEvaluacionPedido.aceptarPedido()` con `laboratorioId`, `fecha` y `jornada`.
3. Manejar la respuesta: si hay conflictos, mostrar mensaje y no llamar a `POST /pedidos/:id/aprobar`; si es válido, proceder con la aprobación.

## Endpoints de Pedidos y Listados

### Endpoint 10: Recursos agrupados por tipo ✅ IMPLEMENTADO

**GET /recursos/agrupados**

Devuelve equipos, materiales y reactivos ya separados por tipo.

**Frontend:** `pages/FormPedido/FormPedido.tsx`, `pages/EdicionPedido/EdicionPedido.tsx` y `components/FormPedidoYEditarPedido/SeccionRecursosForm.tsx`

**Implementacion en el frontend:**
- `frontend/src/services/api.ts` - Metodo `getRecursosAgrupados()`.
- `frontend/src/hooks/useRecursosForm.ts` - Adapta el estado interno al formato agrupado.
- `frontend/src/pages/FormPedido/FormPedido.tsx` - Usa la respuesta para cargar las listas.
- `frontend/src/pages/EdicionPedido/EdicionPedido.tsx` - Usa la respuesta para cargar las listas en modo edición.
- `frontend/src/components/FormPedidoYEditarPedido/SeccionRecursosForm.tsx` - Renderiza cada tipo.

**Paso a paso (implementación ya aplicada):**
1. Se agregó `apiRecursos.getAgrupados()` en `frontend/src/services/api.ts` que consume `GET /recursos/agrupados`.
2. `FormPedido.tsx` y `EdicionPedido.tsx` ahora llaman a `apiRecursos.getAgrupados()` al cargar la página.
3. Se eliminaron los filtros manuales `.filter((r) => r.tipo.nombre === "...")` que separaban recursos por tipo en memoria.

### Endpoint 11: Stock agrupado por tipo ✅ IMPLEMENTADO

**GET /stock/agrupados**

Devuelve el stock agrupado por tipo para la pantalla de gestion.

**Frontend:** `pages/GestionRecursos.tsx`

**Implementacion en el frontend:**
- `frontend/src/services/api.ts` - Metodo `getStockAgrupado()`.
- `frontend/src/hooks/useGestionRecursos.ts` - Carga el stock agrupado.
- `frontend/src/pages/GestionRecursos.tsx` - Renderiza los paneles o tablas.

**Paso a paso (implementacion ya aplicada):**
1. Se agregó `apiStock.getAgrupados()` en `frontend/src/services/api.ts` que consume `GET /stock/agrupados`.
2. `useGestionRecursos.ts` ahora llama a `apiStock.getAgrupados()` en lugar de `apiStock.getAll()`, aplanando los arrays de `materiales` y `reactivos` para mantener compatibilidad con el formato local `Stock[]`.
3. Se eliminó la dependencia del endpoint genérico `/stock` que requería filtrar en memoria.

### Endpoint 12: Equipos con detalle ✅ IMPLEMENTADO

**GET /equipos/detallado**

Retorna cada equipo con recurso, laboratorio y edificio completos.

**Frontend:** `components/GestionRecursos/EquiposTabla.tsx`

**Implementacion en el frontend:**
- `frontend/src/services/api.ts` - Metodo `getEquiposDetallados()`.
- `frontend/src/hooks/useGestionRecursos.ts` - Consume la respuesta detallada.
- `frontend/src/components/GestionRecursos/EquiposTabla.tsx` - Muestra el detalle completo.

**Paso a paso (implementacion ya aplicada):**
1. Se agregó `apiEquipos.getDetallados()` en `frontend/src/services/api.ts` que consume `GET /equipos/detallado`.
2. `useGestionRecursos.ts` ahora carga `equiposDetallados` desde el endpoint detallado y lo expone al componente.
3. `EquiposTabla.tsx` recibe `EquipoDetallado[]` con datos anidados completos (`recurso.nombre`, `laboratorio.nombre`, `laboratorio.edificio.nombre`), eliminando las funciones `getRecurso()`, `getLaboratorio()` y `getEdificio()` que hacían joins en memoria entre 4 arrays separados.

### Endpoint 13: Pedido con recursos agrupados ✅ IMPLEMENTADO

**GET /pedidos/:id/recursos-agrupados**

Retorna los recursos del pedido separados por tipo para evitar agrupar en memoria.

**Frontend:** `pages/DetallePedido.tsx` y `pages/EvaluacionPedido.tsx`

**Implementacion en el frontend:**
- `frontend/src/services/api.ts` - Metodo `getRecursosAgrupadosPedido()`.
- `frontend/src/pages/DetallePedido.tsx` - Muestra el desglose por tipo.
- `frontend/src/pages/EvaluacionPedido.tsx` - Reutiliza la misma respuesta si necesita el detalle.

**Paso a paso (implementacion ya aplicada):**
1. Se agregó `apiPedidos.getRecursosAgrupadosPedido()` en `frontend/src/services/api.ts` que consume `GET /pedidos/:id/recursos-agrupados`.
2. `DetallePedido.tsx` ahora carga los recursos agrupados en paralelo con `getById()` y usa la respuesta directamente, eliminando los filtros manuales `.filter(pr => pr.recurso.tipo.nombre === ...)`.
3. `useEvaluacionPedido.ts` también consume el endpoint agrupado para inicializar los `equiposEditados`, `materialesEditados` y `reactivosEditados`, reemplazando la misma lógica de filtrado manual.

### Endpoint 14: Reservas detalladas por fecha ✅ IMPLEMENTADO

**GET /reservas/fecha/:fecha/detallada**

Retorna las reservas del dia con el detalle completo para el calendario.

**Frontend:** `pages/CalendarioReservas.tsx` - Calendario de reservas

**Implementacion en el frontend:**
- `frontend/src/services/api.ts` - Metodo `getReservasDetalladasPorFecha()`.
- `frontend/src/hooks/useCalendarioReservas.ts` - Solicita la informacion por fecha.
- `frontend/src/pages/CalendarioReservas.tsx` - Dibuja el calendario con la respuesta del backend.

**Paso a paso:**
1. Agregar el metodo al servicio con la fecha como parametro.
2. Consumir la respuesta directamente en la pagina del calendario.
3. Eliminar agrupados manuales por dia, jornada o laboratorio si ya no son necesarios.

### Endpoint 15: Equipos disponibles por edificio del laboratorio ✅ IMPLEMENTADO

**GET /equipos/edificio/:edificioId?incluirMovibles=true**

Retorna equipos disponibles para un laboratorio segun el edificio y la movilidad del equipo.

**Frontend:** `pages/FormPedido/FormPedido.tsx` y `pages/EdicionPedido/EdicionPedido.tsx`

**Implementacion en el frontend:**
- `frontend/src/services/api.ts` - Metodo `getEquiposPorEdificio()`.
- `frontend/src/pages/FormPedido/FormPedido.tsx` - Usa el edificio del laboratorio seleccionado.
- `frontend/src/pages/EdicionPedido/EdicionPedido.tsx` - Reutiliza la logica en edicion.

**Paso a paso:**
1. Obtener el edificio del laboratorio seleccionado.
2. Llamar al endpoint con `edificioId` y, si aplica, `incluirMovibles`.
3. Reemplazar la consulta local que filtraba equipos por edificio.

### Endpoint 16: Validar equipos por edificio y fecha 🟡 A IMPLEMENTAR AHORA

**POST /equipos/validar**

Valida si hay equipos suficientes para una cantidad dada en una fecha y jornada concretas.

**Frontend:** `hooks/useRecursosForm.ts` y `pages/EvaluacionPedido.tsx`

**Implementacion en el frontend:**
- `frontend/src/services/api.ts` - Metodo `validarEquipo()`.
- `frontend/src/hooks/useRecursosForm.ts` - Puede usar la validacion al agregar equipos.
- `frontend/src/pages/EvaluacionPedido.tsx` - Bloquea cambios de cantidad si la validacion falla.

**Paso a paso:**
1. Mantener la validacion disponible en el servicio para cuando se habilite en la UI.
2. Consumirla desde el hook de recursos solo si el flujo lo requiere.
3. Bloquear la edicion o mostrar un mensaje si el backend rechaza la cantidad.

### Endpoint 17: Stock de recursos del pedido 🟡 A IMPLEMENTAR AHORA

**GET /pedidos/:id/stock-recursos**

Retorna el stock de todos los recursos de un pedido en una sola llamada.

**Frontend:** `pages/EvaluacionPedido.tsx` - Stock de los recursos del pedido

**Implementacion en el frontend:**
- `frontend/src/services/api.ts` - Metodo `getStockRecursosPedido()`.
- `frontend/src/hooks/useEvaluacionPedido.ts` - Reemplaza el loop de consultas individuales.
- `frontend/src/pages/EvaluacionPedido.tsx` - Muestra el stock consolidado.

**Paso a paso:**
1. Crear la llamada unica al endpoint para todos los recursos del pedido.
2. Eliminar el ciclo que consultaba stock por cada recurso de forma separada.
3. Verificar que la seccion de evaluacion muestre los mismos valores que retorna el backend.

## Resumen rapido

| Estado | Cantidad | Alcance |
|---|---|---|
| Implementado | 14 | Aprobar, rechazar, recursos con stock, preview de stock, laboratorios disponibles por fecha y jornada, reservas detalladas, equipos por edificio, reservas detalladas por fecha, recursos agrupados, stock agrupado, equipos con detalle y pedido con recursos agrupados. |
| A implementar ahora | 3 | Validacion de disponibilidad; validacion de equipos por edificio/fecha; stock por pedido. |
| A futuro | 0 | Ninguno. |
