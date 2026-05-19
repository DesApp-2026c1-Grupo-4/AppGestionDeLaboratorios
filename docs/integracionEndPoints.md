# Integracion de Endpoints en el Frontend

Documento de referencia para alinear cada endpoint del backlog con el cambio concreto que requiere el frontend. Los estados se leen desde la perspectiva del frontend: implementado, a implementar ahora o a futuro.

## Evaluacion de pedidos

| # | Endpoint | Estado | Accion | Archivos |
|---|---|---|---|---|
| 1 | `POST /pedidos/:id/aprobar` | Implementado | Ya integrado. | `frontend/src/hooks/useEvaluacionPedido.ts`, `frontend/src/services/api.ts` |
| 2 | `POST /pedidos/:id/rechazar` | Implementado | Ya integrado. | `frontend/src/hooks/useEvaluacionPedido.ts`, `frontend/src/services/api.ts` |
| 3 | `GET /pedidos/:id/recursos-stock` | Implementado | Ya integrado. | `frontend/src/hooks/useEvaluacionPedido.ts`, `frontend/src/services/api.ts` |
| 4 | `GET /pedidos/:id/prevista-stock` | Implementado | Ya integrado. | `frontend/src/pages/EvaluacionPedido.tsx`, `frontend/src/services/api.ts` |
| 9 | `POST /pedidos/:id/validar-disponibilidad` | A implementar ahora | Validar antes de aprobar. | `frontend/src/services/api.ts`, `frontend/src/hooks/useEvaluacionPedido.ts`, `frontend/src/pages/EvaluacionPedido.tsx` |
| 15 | `GET /pedidos/:id/recursos-agrupados` | A implementar ahora | Usar recursos por tipo. | `frontend/src/services/api.ts`, `frontend/src/pages/DetallePedido.tsx`, `frontend/src/pages/EvaluacionPedido.tsx` |
| 19 | `GET /pedidos/:id/stock-recursos` | A implementar ahora | Unificar stock del pedido. | `frontend/src/hooks/useEvaluacionPedido.ts`, `frontend/src/services/api.ts` |

### Paso a paso por endpoint

#### 9. `POST /pedidos/:id/validar-disponibilidad`
1. Agregar el metodo en `frontend/src/services/api.ts` con laboratorio, fecha y jornada como entrada.
2. Invocar la validacion desde `frontend/src/hooks/useEvaluacionPedido.ts` antes de ejecutar la aprobacion.
3. Bloquear la accion en `frontend/src/pages/EvaluacionPedido.tsx` si la respuesta indica conflictos o recursos insuficientes.

#### 15. `GET /pedidos/:id/recursos-agrupados`
1. Agregar el metodo en `frontend/src/services/api.ts` para obtener recursos separados por tipo.
2. Adaptar `frontend/src/pages/DetallePedido.tsx` para renderizar equipos, materiales y reactivos sin agrupar en memoria.
3. Reusar la misma respuesta en `frontend/src/pages/EvaluacionPedido.tsx` si la evaluacion necesita el mismo detalle.

#### 19. `GET /pedidos/:id/stock-recursos`
1. Agregar el metodo en `frontend/src/services/api.ts`.
2. Reemplazar en `frontend/src/hooks/useEvaluacionPedido.ts` el loop de consultas individuales por una sola llamada.
3. Verificar en `frontend/src/pages/EvaluacionPedido.tsx` que el stock mostrado coincida con la nueva respuesta agregada.

## Disponibilidad y reservas

| # | Endpoint | Estado | Accion | Archivos |
|---|---|---|---|---|
| 5 | `GET /reservas/disponibilidad/equipos` | A futuro | Postergar. | `frontend/src/pages/FormPedido/FormPedido.tsx`, `frontend/src/pages/EdicionPedido/EdicionPedido.tsx` |
| 6 | `GET /reservas/disponibilidad/materiales` | A futuro | Postergar. | `frontend/src/pages/FormPedido/FormPedido.tsx`, `frontend/src/pages/EdicionPedido/EdicionPedido.tsx` |
| 7 | `GET /reservas/disponibilidad/reactivos` | A futuro | Postergar. | `frontend/src/pages/FormPedido/FormPedido.tsx`, `frontend/src/pages/EdicionPedido/EdicionPedido.tsx` |
| 8 | `GET /reservas/disponibilidad/laboratorios` | Implementado | Ya integrado. | `frontend/src/components/FormPedidoYEditarPedido/InformacionPedido.tsx`, `frontend/src/pages/EdicionPedido/EdicionPedido.tsx` |
| 16 | `GET /reservas/fecha/:fecha/detallada` | A implementar ahora | Cargar reservas del calendario. | `frontend/src/services/api.ts`, `frontend/src/hooks/useCalendarioReservas.ts`, `frontend/src/pages/CalendarioReservas.tsx` |

### Paso a paso por endpoint

#### 16. `GET /reservas/fecha/:fecha/detallada`
1. Agregar el metodo en `frontend/src/services/api.ts` con la fecha como parametro.
2. Consumir la respuesta en `frontend/src/pages/CalendarioReservas.tsx` para pintar el calendario sin transformaciones extras.
3. Eliminar en esa pantalla cualquier agrupado manual por dia, jornada o laboratorio.

## Recursos, stock y gestion

| # | Endpoint | Estado | Accion | Archivos |
|---|---|---|---|---|
| 11 | `GET /laboratorios/disponibles?cantidadAlumnos=30` | A implementar ahora | Filtrar por capacidad. | `frontend/src/services/api.ts`, `frontend/src/pages/FormPedido/FormPedido.tsx`, `frontend/src/components/FormPedidoYEditarPedido/InformacionPedido.tsx` |
| 12 | `GET /recursos/agrupados` | A implementar ahora | Cargar recursos agrupados. | `frontend/src/services/api.ts`, `frontend/src/hooks/useRecursosForm.ts`, `frontend/src/pages/FormPedido/FormPedido.tsx`, `frontend/src/components/FormPedidoYEditarPedido/SeccionRecursosForm.tsx` |
| 13 | `GET /stock/agrupados` | A implementar ahora | Usar stock agrupado. | `frontend/src/services/api.ts`, `frontend/src/hooks/useGestionRecursos.ts`, `frontend/src/pages/GestionRecursos.tsx` |
| 14 | `GET /equipos/detallado` | A implementar ahora | Mostrar detalle completo. | `frontend/src/services/api.ts`, `frontend/src/hooks/useGestionRecursos.ts`, `frontend/src/components/GestionRecursos/EquiposTabla.tsx` |
| 17 | `GET /equipos/edificio/:edificioId` | Implementado | Ya integrado. | `frontend/src/pages/FormPedido/FormPedido.tsx`, `frontend/src/pages/EdicionPedido/EdicionPedido.tsx` |
| 18 | `POST /equipos/validar` | A futuro | Postergar validacion. | `frontend/src/hooks/useRecursosForm.ts`, `frontend/src/pages/EvaluacionPedido.tsx` |

### Paso a paso por endpoint

#### 11. `GET /laboratorios/disponibles?cantidadAlumnos=30`
1. Agregar el metodo en `frontend/src/services/api.ts`.
2. Consumirlo en `frontend/src/pages/FormPedido/FormPedido.tsx` para cargar laboratorios segun cantidad de alumnos.
3. Eliminar el filtrado manual de capacidad cuando la nueva respuesta este disponible.

#### 12. `GET /recursos/agrupados`
1. Agregar el metodo en `frontend/src/services/api.ts`.
2. Usarlo en `frontend/src/pages/FormPedido/FormPedido.tsx` para poblar equipos, materiales y reactivos sin separar en memoria.
3. Revisar la estructura de datos usada por el formulario para que acepte la agrupacion de backend.

#### 13. `GET /stock/agrupados`
1. Agregar el metodo en `frontend/src/services/api.ts`.
2. Consumirlo en `frontend/src/pages/GestionRecursos.tsx` para renderizar stock agrupado por tipo.
3. Retirar en esa pantalla los filtros y agrupaciones hechos en memoria.

#### 14. `GET /equipos/detallado`
1. Agregar el metodo en `frontend/src/services/api.ts`.
2. Reemplazar en `frontend/src/components/GestionRecursos/EquiposTabla.tsx` las consultas o joins hechos en la UI.
3. Ajustar la tabla para mostrar la relacion completa de recurso y laboratorio.

#### 18. `POST /equipos/validar`
1. Dejar la validacion para una fase posterior y no incorporarla todavia en `frontend/src/hooks/useRecursosForm.ts`.
2. Cuando se habilite, agregar el metodo en `frontend/src/services/api.ts` y consumirlo desde el formulario o la evaluacion.
3. Ajustar `frontend/src/pages/EvaluacionPedido.tsx` para bloquear cambios de cantidad si el backend devuelve un rechazo.

## Pedidos y listados

| # | Endpoint | Estado | Accion | Archivos |
|---|---|---|---|---|
| 10 | `GET /pedidos/fecha/:fecha/agrupados` | A implementar ahora | Agrupar desde backend. | `frontend/src/services/api.ts`, `frontend/src/pages/ListaPedidos.tsx` |

### Paso a paso por endpoint

#### 10. `GET /pedidos/fecha/:fecha/agrupados`
1. Agregar el metodo en `frontend/src/services/api.ts` con la fecha como parametro.
2. Consumir la respuesta en `frontend/src/pages/ListaPedidos.tsx` para renderizar cada estado sin agrupar en memoria.
3. Eliminar en esa pantalla los `filter` o `reduce` usados solo para separar pedidos por estado.

## Resumen rapido

| Estado | Cantidad | Alcance |
|---|---|---|
| Implementado | 6 | Aprobar, rechazar, stock de evaluacion, preview de stock, laboratorios por fecha y jornada, equipos por edificio. |
| A implementar ahora | 8 | Validacion de disponibilidad, pedidos agrupados, laboratorios por capacidad, recursos agrupados, stock agrupado, equipos detallados, recursos agrupados del pedido, reservas detalladas y stock por pedido. |
| A futuro | 5 | Disponibilidad por fecha y jornada para equipos/materiales/reactivos y validacion de equipos. |
