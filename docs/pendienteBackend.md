# Endpoints Pendientes - Backend

## Refactor `edificioId` de Recurso a Stock

El frontend ya quedó preparado para consumir stock agregado por recurso y, cuando existe, por edificio. Falta completar en backend la reestructuración de los endpoints de stock para que soporten múltiples stocks por recurso y para que la información por edificio esté disponible de forma consistente.

### Objetivo funcional

Los cambios deben cubrir los flujos que hoy consumen stock de materiales y reactivos:

1. `FormPedido` y `EdicionPedido`
	 - Mostrar el stock total por recurso sumando todos los edificios.
	 - Mantener el contrato de stock agregado para validaciones y selección de cantidades.

2. `EvaluacionPedido`
	 - Calcular disponibilidad y edición de cantidades teniendo en cuenta todos los edificios.
	 - Evitar que la lógica siga dependiendo de un único stock global por recurso.
	 - Al **aprobar** el pedido, para recursos **no reutilizables** (materiales/reactivos):
	   - Descontar stock primero del edificio del laboratorio asignado.
	   - Si no alcanza, descontar del resto de edificios que tengan stock disponible.

3. `GestionRecursos`
	 - La tabla debe mostrar el stock total y el detalle por edificio.
	 - Debe poder crearse stock asignado a un edificio.
	 - La combinación `(recursoId, edificioId)` debe ser única.

4. `HistorialStock`
	 - Debe mostrar historial total y, cuando aplique, historial por edificio.
	 - Las estadísticas y movimientos deben poder filtrarse o agruparse por edificio.

#### Mapa página → endpoints a modificar

| Página frontend | Endpoints a modificar/crear |
|---|---|
| `FormPedido` / `EdicionPedido` | `GET /stock/:recursoId`<br>→ devolver array con todos los edificios (frontend suma el total)<br><br>`GET /stock/agrupados`<br>→ devolver total por recurso (sumando todos los edificios) |
| `EvaluacionPedido` | `GET /reservas/disponibilidad/materiales`<br>→ consultar stock total sumando edificios<br><br>`GET /reservas/disponibilidad/reactivos`<br>→ consultar stock total sumando edificios<br><br>`POST /pedidos/:id/validar-disponibilidad`<br>→ validar contra stock agregado<br><br>`POST /pedidos/:id/aprobar`<br>→ descontar stock priorizando edificio del laboratorio asignado |
| `GestionRecursos` | `GET /stock/:recursoId`<br>→ devolver array con todos los edificios (frontend muestra detalle por edificio)<br><br>`POST /stock/movimiento`<br>→ aceptar `edificioId`; sumar o restar stock por edificio según `tipo` |
| `HistorialStock` | `GET /stock/:recursoId/historial?edificioId=`<br>→ filtrar por edificio<br><br>Estadísticas<br>→ devolver total + desglose por edificio y aceptar `?edificioId=` |

### Endpoints que requieren cambios

#### Vista general

| Endpoint | Funcionamiento actual | Cambio a realizar |
|---|---|---|
| `GET /stock` | Devuelve stock con `edificio` dentro de `recurso` | Devolver **total** por recurso (sumando todos los edificios)<br>Sin `edificio` en la respuesta |
| `GET /stock/:recursoId` | Devuelve un solo registro de stock | Devolver **array** de stocks (uno por edificio)<br>Filtrar con `?edificioId=` |
| `GET /stock/agrupados` | Devuelve materiales/reactivos agrupados, un registro por recurso | Devolver **total** por recurso (sumando todos los edificios)<br>Sin `edificio` en la respuesta |
| `POST /stock/movimiento` | Acepta `recursoId`, `cantidad`, `tipo` | Agregar `edificioId` al payload<br>Según `tipo`: suma stock (`ingreso`) o resta (`desecho`, `rotura`, `expirado`)<br>Auto-crea stock si no existe para `(recursoId, edificioId)` en ingreso<br>Valida stock suficiente en egreso |
| `GET /stock/:recursoId/historial` | Lista todos los movimientos del recurso | Aceptar `?edificioId=` para filtrar por edificio |
| `GET /stock/movimientos/estadisticas/tipos` | Devuelve totales globales por tipo | Aceptar `?edificioId=` para filtrar por edificio |
| `GET /stock/movimientos/estadisticas/recursos` | Devuelve suma por recurso (global) | Devolver `total` + `porEdificio` (desglose)<br>Aceptar `?edificioId=` |
| `GET /stock/movimientos/estadisticas/recursos-edificio` | Devuelve suma por recurso + edificio | Legacy, se mantiene<br>Aceptar `?edificioId=` |
| `GET /reservas/disponibilidad/materiales` | Consulta disponibilidad de materiales | Consultar stock total **sumando todos los edificios** |
| `GET /reservas/disponibilidad/reactivos` | Consulta disponibilidad de reactivos | Consultar stock total **sumando todos los edificios** |
| `POST /pedidos/:id/validar-disponibilidad` | Valida disponibilidad contra stock | Validar contra stock **agregado** (todos los edificios)<br>**No** descuenta stock |
| `POST /pedidos/:id/aprobar` | Cambia estado y descuenta stock (global) | Descontar stock priorizando edificio del laboratorio asignado<br>Si no alcanza, descontar del resto de edificios<br>Registrar movimiento `en_uso` por cada edificio |
| `GET /recursos` | Devuelve recursos con `edificio` | Devolver recursos **sin** `edificio` |
| `POST /recursos` | Acepta `edificioId` en el payload | **No** recibir `edificioId` |
| `PUT /recursos/:id` | Acepta `edificioId` en el payload | **No** recibir `edificioId` |

#### Stock

- `GET /stock`
	- Devuelve el stock **total** por recurso (suma de todos los edificios).
	- No incluye `edificio` en la respuesta, es un valor agregado.
	```json
	[
		{
			"recursoId": 1,
			"cantidadActual": 50,
			"recurso": {
				"id": 1,
				"nombre": "Tubos de ensayo",
				"tipo": { "id": 2, "nombre": "material" }
			}
		},
		{
			"recursoId": 2,
			"cantidadActual": 18,
			"recurso": {
				"id": 2,
				"nombre": "Pipetas",
				"tipo": { "id": 2, "nombre": "material" }
			}
		}
	]
	```

- `GET /stock/:recursoId`
	- Devuelve un array de stocks por recurso.
	- Si se pasa `edificioId`, filtra por edificio.
	- El frontend suma estos registros para mostrar stock total.
	```json
	[
		{
			"recursoId": 1,
			"cantidadActual": 20,
			"edificio": { "id": 1, "nombre": "Edificio A" },
			"recurso": {
				"id": 1,
				"nombre": "Tubos de ensayo",
				"tipo": { "id": 2, "nombre": "material" }
			}
		},
		{
			"recursoId": 1,
			"cantidadActual": 30,
			"edificio": { "id": 2, "nombre": "Edificio B" },
			"recurso": {
				"id": 1,
				"nombre": "Tubos de ensayo",
				"tipo": { "id": 2, "nombre": "material" }
			}
		},
		{
			"recursoId": 1,
			"cantidadActual": 12,
			"edificio": { "id": 3, "nombre": "Edificio Norte" },
			"recurso": {
				"id": 1,
				"nombre": "Tubos de ensayo",
				"tipo": { "id": 2, "nombre": "material" }
			}
		}
	]
	```

- `GET /stock/agrupados`
	- Devuelve materiales/reactivos agrupados con el stock **total** por recurso (suma de todos los edificios).
	- Sin `edificio` en cada entrada, es un valor agregado.
	```json
	{
		"materiales": [
			{
				"recursoId": 1,
				"cantidadActual": 50,
				"recurso": {
					"id": 1,
					"nombre": "Tubos de ensayo",
					"tipo": { "id": 2, "nombre": "material" }
				}
			},
			{
				"recursoId": 2,
				"cantidadActual": 18,
				"recurso": {
					"id": 2,
					"nombre": "Pipetas",
					"tipo": { "id": 2, "nombre": "material" }
				}
			}
		],
		"reactivos": []
	}
	```

- `POST /stock/movimiento`
	- Ruta existente, se actualiza la lógica para aceptar `edificioId`.
	- Según el `tipo`, suma (`ingreso`) o resta (`desecho`, `rotura`, `expirado`) stock.
	- Si no existe stock para `(recursoId, edificioId)`, se crea automáticamente al hacer un ingreso.
	- En egresos valida que haya stock suficiente antes de restar.
	- Request:
	```json
	{
		"recursoId": 1,
		"edificioId": 2,
		"cantidad": 10,
		"tipo": "ingreso"
	}
	```
	- Response:
	```json
	{
		"id": 55,
		"recursoId": 1,
		"edificioId": 2,
		"cantidad": 10,
		"tipo": "ingreso",
		"fecha": "2026-05-31T12:00:00.000Z",
		"nuevoStock": 60
	}
	```

- `GET /stock/:recursoId/historial`
	- Por defecto devuelve todos los movimientos del recurso (todos los edificios).
	- Si se pasa `?edificioId=`, filtra solo los movimientos de ese edificio.
	```json
	[
		{
			"id": 55,
			"recursoId": 1,
			"edificioId": 2,
			"cantidad": 10,
			"tipo": "ingreso",
			"fecha": "2026-05-31T12:00:00.000Z"
		},
		{
			"id": 56,
			"recursoId": 1,
			"edificioId": 2,
			"cantidad": 5,
			"tipo": "desecho",
			"fecha": "2026-05-31T13:00:00.000Z"
		}
	]
	```

- `GET /stock/movimientos/estadisticas/tipos`
	- Devuelve total global de cantidad por tipo de movimiento.
	- Acepta `?edificioId=` para filtrar por edificio.
	```json
	{
		"ingreso": 100,
		"desecho": 12,
		"rotura": 3,
		"expirado": 1
	}
	```
	- Con `?edificioId=2`:
	```json
	{
		"ingreso": 45,
		"desecho": 5,
		"rotura": 1,
		"expirado": 0
	}
	```

- `GET /stock/movimientos/estadisticas/recursos`
	- Devuelve suma por recurso con total global + desglose por edificio.
	- Cada entrada incluye `total` (todos los edificios) y `porEdificio` (desglose).
	- Acepta `?edificioId=` para filtrar por edificio específico.
	```json
	[
		{
			"recursoId": 1,
			"nombre": "Tubos de ensayo",
			"tipo": "material",
			"total": 50,
			"porEdificio": [
				{ "edificioId": 2, "edificio": "Edificio de Ciencias", "total": 30 },
				{ "edificioId": 3, "edificio": "Edificio Norte", "total": 20 }
			]
		},
		{
			"recursoId": 2,
			"nombre": "Pipetas",
			"tipo": "material",
			"total": 18,
			"porEdificio": [
				{ "edificioId": 4, "edificio": "Edificio Química", "total": 18 }
			]
		}
	]
	```

- `GET /stock/movimientos/estadisticas/recursos-edificio`
	- Endpoint legacy, se mantiene por compatibilidad.
	- Agrupa por recurso + edificio usando `MovimientoStock.edificioId`.
	- Acepta `?edificioId=` para filtrar por edificio.
	```json
	[
		{
			"recursoId": 1,
			"nombre": "Tubos de ensayo",
			"edificio": { "id": 2, "nombre": "Edificio de Ciencias" },
			"tipo": "material",
			"total": 30
		},
		{
			"recursoId": 1,
			"nombre": "Tubos de ensayo",
			"edificio": { "id": 3, "nombre": "Edificio Norte" },
			"tipo": "material",
			"total": 20
		}
	]
	```

#### Disponibilidad

Endpoints que el frontend consume durante la evaluación de pedidos para verificar disponibilidad de recursos y laboratorios.

**Nota:** Los cambios de este refactor solo afectan a materiales y reactivos. Los equipos se gestionan mediante reservas (no usan stock), por lo que su endpoint de disponibilidad no requiere modificaciones.

Deben consultar el stock total por recurso (sumando todos los edificios) y las reservas existentes.

- `GET /reservas/disponibilidad/laboratorios?fecha=...&jornada=...`
	- Devuelve laboratorios con su disponibilidad para la fecha y jornada indicadas.
	- Response:
	```json
	{
		"fecha": "2026-06-15",
		"jornada": "manana",
		"laboratorios": [
			{ "id": 1, "nombre": "Lab A", "capacidad": 30, "edificio": { "id": 2, "nombre": "Edificio de Ciencias" }, "disponible": true },
			{ "id": 2, "nombre": "Lab B", "capacidad": 25, "edificio": { "id": 2, "nombre": "Edificio de Ciencias" }, "disponible": false }
		]
	}
	```

- `GET /reservas/disponibilidad/equipos?fecha=...&jornada=...`
	- Devuelve equipos con su cantidad disponible (total - comprometido), considerando todas las reservas en esa fecha/jornada.
	- Response:
	```json
	{
		"fecha": "2026-06-15",
		"jornada": "manana",
		"equipos": [
			{ "recursoId": 1, "nombre": "Microscopio", "cantidadTotal": 10, "cantidadComprometida": 3, "cantidadDisponible": 7 }
		]
	}
	```

- `GET /reservas/disponibilidad/materiales?fecha=...&jornada=...`
	- Devuelve materiales con stock actual y disponible (stock actual - comprometido), sumando stock de todos los edificios.
	- Response:
	```json
	{
		"fecha": "2026-06-15",
		"jornada": "manana",
		"materiales": [
			{ "recursoId": 1, "nombre": "Tubos de ensayo", "stockActual": 50, "comprometido": 10, "disponible": 40 }
		]
	}
	```

- `GET /reservas/disponibilidad/reactivos?fecha=...&jornada=...`
	- Devuelve reactivos con stock actual y disponible, sumando stock de todos los edificios.
	- Response:
	```json
	{
		"fecha": "2026-06-15",
		"jornada": "manana",
		"reactivos": [
			{ "recursoId": 1, "nombre": "Acido sulfurico", "stockActual": 20, "comprometido": 5, "disponible": 15, "requierePreparacion": true }
		]
	}
	```

- `POST /pedidos/:id/validar-disponibilidad`
	- Validación previa a aprobar un pedido.
	- Verifica laboratorio y recursos contra el estado actual de stock y reservas.
	- **No descuenta stock**, solo valida disponibilidad.
	- Request:
	```json
	{
		"laboratorioId": 1,
		"fecha": "2026-06-15",
		"jornada": "manana"
	}
	```
	- Response:
	```json
	{
		"valido": false,
		"conflictos": ["El laboratorio no está disponible"],
		"recursosInsuficientes": [
			{ "recursoId": 1, "nombre": "Tubos de ensayo", "tipo": "material", "solicitado": 50, "disponible": 40 }
		]
	}
	```

- `POST /pedidos/:id/aprobar`
	- Aprueba el pedido: cambia estado a `Aceptado` y **descuenta stock** de recursos no reutilizables.
	- Para cada material/reactivo no reutilizable:
	  1. Descontar primero del stock del edificio donde está el laboratorio asignado.
	  2. Si no alcanza, descontar del resto de edificios que tengan stock disponible.
	  3. Crear un `MovimientoStock` de tipo `en_uso` **por cada edificio** del que se descuente, registrando la cantidad exacta descontada de cada uno.
	- Request:
	```json
	{
		"personalMantenimientoId": 1
	}
	```
	- Response:
	```json
	{
		"id": 1,
		"estado": "Aceptado",
		"laboratorio": { "id": 2, "nombre": "Lab A", "edificio": { "id": 2, "nombre": "Edificio de Ciencias" } }
	}
	```

#### Recurso

##### Bodies esperados

- `POST /recursos`
	- Request body:
	```json
	{
		"nombre": "Microscopio",
		"tipoId": 1,
		"unidad": "unidades",
		"requierePreparacion": false,
		"esReutilizable": true
	}
	```
	- Response body:
	```json
	{
		"id": 1,
		"nombre": "Microscopio",
		"tipo": { "id": 1, "nombre": "equipo" },
		"unidad": "unidades",
		"requierePreparacion": false,
		"esReutilizable": true
	}
	```

- `PUT /recursos/:id`
	- Request body:
	```json
	{
		"nombre": "Microscopio digital",
		"tipoId": 1,
		"unidad": "unidades",
		"requierePreparacion": false,
		"esReutilizable": true
	}
	```
	- Response body:
	```json
	{
		"id": 1,
		"nombre": "Microscopio digital",
		"tipo": { "id": 1, "nombre": "equipo" },
		"unidad": "unidades",
		"requierePreparacion": false,
		"esReutilizable": true
	}
	```

- `POST /recursos` y `PUT /recursos/:id` no deben recibir `edificioId` en el contrato final.

##### Response bodies esperados

- `GET /recursos`
	- Devuelve los recursos sin `edificio`.
	```json
	[
		{
			"id": 1,
			"nombre": "Microscopio",
			"tipo": { "id": 1, "nombre": "equipo" },
			"unidad": "unidades",
			"requierePreparacion": false,
			"esReutilizable": true
		},
		{
			"id": 2,
			"nombre": "Centrifuga",
			"tipo": { "id": 1, "nombre": "equipo" },
			"unidad": "unidades",
			"requierePreparacion": false,
			"esReutilizable": true
		}
	]
	```

### Ajustes de negocio que deben quedar resueltos en backend

- Crear la restricción única `(recursoId, edificioId)` en stock.
- Migrar los datos existentes desde `recurso.edificioId` a `stock.edificioId`.
- Alinear repositorios, joins, DTOs y middlewares con el nuevo modelo.
- Mantener compatibilidad con los consumos frontend que ya suman stock total por recurso.
- **Descuento de stock al aprobar pedido:** Para recursos no reutilizables (materiales/reactivos):
  1. Descontar primero del stock del edificio donde está el laboratorio asignado.
  2. Si no alcanza, descontar del resto de edificios que tengan stock disponible.
  3. Registrar los movimientos de egreso indicando el `edificioId` correspondiente en cada uno.

### Impacto en frontend luego del refactor backend

Cuando estos endpoints queden listos, el frontend debe seguir consumiendo:

- `FormPedido` y `EdicionPedido`: stock total por recurso.
- `EvaluacionPedido`: disponibilidad agregada por todos los edificios.
- `GestionRecursos`: tabla con total + detalle por edificio y acciones sobre stock por edificio.
- `HistorialStock`: historial y estadísticas por recurso y por edificio.

El frontend ya tiene la estructura preparada para estos casos; lo pendiente es que el backend entregue el contrato final y que se ajusten los payloads de stock con `edificioId` donde corresponda.

---

### Archivos a modificar por entidad

| Entidad | Módulo | Archivos |
|---|---|---|
| **Stock** | `modules/stock/` | `stock.entity.ts` — agregar `edificioId`, unique constraint `(recursoId, edificioId)`; `stock.service.ts` — modificar consultas para soportar múltiples stocks por recurso y filtrar por edificio; `stock.controller.ts` — modificar `POST /stock/movimiento` (aceptar `edificioId`), `GET /stock` (mover edificio a raíz), `GET /stock/:recursoId` (devolver array, aceptar `?edificioId=`), estadísticas (aceptar `?edificioId=`) |
| **MovimientoStock** | `modules/stock/` | `movimiento-stock.entity.ts` — verificar que `edificioId` esté presente y alineado con el movimiento |
| **Stock DTO** | `modules/stock/dto/` | `stock.dto.ts` — agregar `edificioId` en CreateStockDto, IngresoDto, EgresoDto; agregar query params opcionales |
| **Stock Middleware** | `modules/stock/middlewares/` | `stock.middleware.ts` — actualizar lógica de validación de stock para usar `(recursoId, edificioId)` |
| **Recurso** | `modules/recurso/` | `recurso.entity.ts` — eliminar `edificioId` si existe (pasa a stock) |
| **Reserva** | `modules/reserva/` | `reserva.service.ts` — consultar stock total (sumando edificios) para disponibilidad; `reserva.controller.ts` — endpoints `GET /reservas/disponibilidad/*` |
| **Pedido** | `modules/pedido/` | `pedido.service.ts` — método `aprobar()` descontar stock priorizando edificio del laboratorio; `validarDisponibilidad()` usar stock agregado; `pedido.controller.ts` — endpoint `POST /pedidos/:id/aprobar`, `POST /pedidos/:id/validar-disponibilidad` |