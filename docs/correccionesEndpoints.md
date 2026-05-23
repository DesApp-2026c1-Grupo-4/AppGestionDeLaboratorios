Corrección: comportamiento del endpoint de *aprobar pedido*

- **Ruta**: `POST /pedidos/:id/aprobar`

- **Regla**: al aprobar un pedido, **no** se debe restar la cantidad del `stock` directamente.
- **Acción requerida**: en lugar de modificar `stock.cantidadActual`, el endpoint de aprobación debe crear uno o varios registros en la tabla/entidad de movimientos de stock (p. ej. `movimientoStock`) que representen la reserva.
- **Razonamiento**: la aprobación reserva los recursos (los marca como comprometidos) pero no los consume físicamente. Crear movimientos permite auditar la reserva y, si procede, revertirla o convertirla en consumo cuando se complete el pedido.

Corrección adicional: cálculo de recursos reservados y verificación

- **Materiales / Reactivos**: el backend calcula la disponibilidad como
	`disponible = stock.cantidadActual - comprometido`, donde `comprometido` se obtiene sumando `rr.cantidad` en `reserva_recurso` para los pedidos de la misma `fecha` y `jornada`.

- **Equipos**: se cuentan las instancias físicas en `equipo` con `estado = 'disponible'` (cantidadTotal) y se resta el número de filas comprometidas en `reserva_equipo` para la misma `fecha`/`jornada` (cantidadComprometida). Resultado: `cantidadDisponible = cantidadTotal - cantidadComprometida`.

- **Cómo verificar (ejemplos SQL)**:

	Materiales / Reactivos:

			SELECT rr.recursoId, SUM(rr.cantidad) AS comprometido
			FROM reserva_recurso rr
			JOIN pedido p ON rr.pedidoId = p.id
			WHERE p.fecha = 'YYYY-05-20' AND p.jornada = 'Mañana'
			GROUP BY rr.recursoId;

	Equipos:

			SELECT e.recursoId, COUNT(*) AS comprometido
			FROM reserva_equipo re
			JOIN equipo e ON re.equipoId = e.id
			JOIN pedido p ON re.pedidoId = p.id
			WHERE p.fecha = 'YYYY-05-20' AND p.jornada = 'Mañana'
			GROUP BY e.recursoId;

- **Propuesta (opcional)**: agregar `fecha DATE` y `jornada VARCHAR(16)` a `reserva_recurso` y `reserva_equipo` para permitir consultas directas por fecha/jornada sin JOIN a `pedido`. Si se aplica, hay que poblar esos campos al crear reservas (usando los valores del `Pedido`) y planear una migración/backfill.

Corrección adicional: listado de pedidos por docente
--------------------------------------------

- **Ruta**: `GET /pedidos`
- **Observación**: el listado de pedidos que usa `ListaPedidos` todavía recibe todos los pedidos y luego filtra en el frontend por `docenteId`.
- **Acción requerida**: el endpoint debe aceptar el parámetro de query `docenteId` para devolver directamente solo los pedidos de ese docente.
- **Impacto**: así se elimina el `filter` local en la UI y se reduce la cantidad de datos que se transfieren y procesan en el cliente.
- **Ejemplo de uso propuesto**: `GET /pedidos?page=1&limit=10&docenteId=5`


