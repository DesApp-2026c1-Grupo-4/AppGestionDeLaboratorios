# Endpoints Pendientes - Backend ✅

## Refactor `edificioId` de Recurso a Stock ✅

✅ **Todo implementado.** El backend ya soporta múltiples stocks por recurso (uno por edificio), con endpoints que devuelven totales agregados y permiten filtrar por edificio.

### Objetivo funcional ✅

1. ✅ `FormPedido` y `EdicionPedido`
	 - ✅ Stock total por recurso sumando todos los edificios.
	 - ✅ Contrato de stock agregado para validaciones y selección de cantidades.

2. ✅ `EvaluacionPedido`
	 - ✅ Disponibilidad calculada contra stock total (todos los edificios).
	 - ✅ `updateCantidadRecurso()` valida contra stock total.
	 - ✅ Al **aprobar**: descuenta primero del edificio del laboratorio, luego del resto.

3. ✅ `GestionRecursos`
	 - ✅ `GET /stock/:recursoId` devuelve array con detalle por edificio.
	 - ✅ `POST /stock/movimiento` acepta `edificioId`, auto-crea stock si no existe.
	 - ✅ Unique constraint `(recursoId, edificioId)` ya existe en entidad.

4. ✅ `HistorialStock`
	 - ✅ `GET /stock/:recursoId/historial?edificioId=` filtra por edificio.
	 - ✅ Estadísticas con `?edificioId=` y desglose `porEdificio` en `/recursos`.

#### Mapa página → endpoints ✅

| Página frontend | Endpoints |
|---|---|
| `FormPedido` / `EdicionPedido` | ✅ `GET /stock/:recursoId` devuelve array con todos los edificios. ✅ `GET /stock/agrupados` devuelve total por recurso (sumando todos los edificios). |
| `EvaluacionPedido` | ✅ `GET /reservas/disponibilidad/materiales` ya sumaba stock total. ✅ `GET /reservas/disponibilidad/reactivos` ya sumaba stock total. ✅ `POST /pedidos/:id/validar-disponibilidad` valida contra stock agregado. ✅ `POST /pedidos/:id/aprobar` descuenta priorizando edificio del laboratorio. |
| `GestionRecursos` | ✅ `GET /stock/:recursoId` devuelve array. ✅ `POST /stock/movimiento` acepta `edificioId`. |
| `HistorialStock` | ✅ `GET /stock/:recursoId/historial?edificioId=` filtra por edificio. ✅ Estadísticas devuelven desglose y aceptan `?edificioId=`. |

### Endpoints — Estado de implementación ✅

#### Vista general

| Endpoint | Estado | Cambio realizado |
|---|---|---|
| `GET /stock` | ✅ | Devuelve **total** por recurso (sumando todos los edificios). Sin `edificio` en la respuesta. |
| `GET /stock/:recursoId` | ✅ | Devuelve **array** de stocks (uno por edificio). Acepta `?edificioId=` para filtrar. |
| `GET /stock/agrupados` | ✅ | Devuelve **total** por recurso (sumando todos los edificios). Sin `edificio` en la respuesta. |
| `POST /stock/movimiento` | ✅ | Acepta `edificioId`. Suma/resta según tipo. Auto-crea stock si no existe en ingreso. Valida stock suficiente en egreso. Middleware alineado. |
| `GET /stock/:recursoId/historial` | ✅ | Acepta `?edificioId=` para filtrar por edificio. |
| `GET /stock/movimientos/estadisticas/tipos` | ✅ | Acepta `?edificioId=` para filtrar por edificio. |
| `GET /stock/movimientos/estadisticas/recursos` | ✅ | Devuelve `total` + `porEdificio[]` (desglose). Acepta `?edificioId=`. |
| `GET /stock/movimientos/estadisticas/recursos-edificio` | ✅ | Legacy mantenido. Acepta `?edificioId=`. |
| `GET /reservas/disponibilidad/materiales` | ✅ (pre-existente) | Ya consultaba stock total sumando todos los edificios. |
| `GET /reservas/disponibilidad/reactivos` | ✅ (pre-existente) | Ya consultaba stock total sumando todos los edificios. |
| `POST /pedidos/:id/validar-disponibilidad` | ✅ (pre-existente) | Ya validaba contra stock agregado (no descuenta). |
| `POST /pedidos/:id/aprobar` | ✅ | Descuenta stock priorizando edificio del laboratorio. Si no alcanza, descuenta del resto. Crea `MovimientoStock` por cada edificio. |
| `GET /recursos` | ✅ (pre-existente) | Ya devolvía recursos sin `edificio`. |
| `POST /recursos` | ✅ (pre-existente) | Ya no recibía `edificioId`. |
| `PUT /recursos/:id` | ✅ (pre-existente) | Ya no recibía `edificioId`. |

#### Stock ✅

Todos los endpoints de stock están implementados según el contrato descrito.

- ✅ `GET /stock`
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

- ✅ `GET /stock/:recursoId`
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

- ✅ `GET /stock/agrupados`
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

- ✅ `POST /stock/movimiento`
	- Ruta existente, acepta `edificioId` (ya estaba implementado).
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

- ✅ `GET /stock/:recursoId/historial`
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

- ✅ `GET /stock/movimientos/estadisticas/tipos`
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

- ✅ `GET /stock/movimientos/estadisticas/recursos`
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

- ✅ `GET /stock/movimientos/estadisticas/recursos-edificio`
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

#### Disponibilidad ✅

Endpoints de disponibilidad — sin cambios requeridos para este refactor (ya funcionaban correctamente).

- ✅ `GET /reservas/disponibilidad/laboratorios?fecha=...&jornada=...`
	- Sin cambios. Devuelve laboratorios con disponibilidad.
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

- ✅ `GET /reservas/disponibilidad/equipos?fecha=...&jornada=...`
	- Sin cambios (equipos no usan stock).
	```json
	{
		"fecha": "2026-06-15",
		"jornada": "manana",
		"equipos": [
			{ "recursoId": 1, "nombre": "Microscopio", "cantidadTotal": 10, "cantidadComprometida": 3, "cantidadDisponible": 7 }
		]
	}
	```

- ✅ `GET /reservas/disponibilidad/materiales?fecha=...&jornada=...`
	- Ya sumaba stock de todos los edificios (pre-existente).
	```json
	{
		"fecha": "2026-06-15",
		"jornada": "manana",
		"materiales": [
			{ "recursoId": 1, "nombre": "Tubos de ensayo", "stockActual": 50, "comprometido": 10, "disponible": 40 }
		]
	}
	```

- ✅ `GET /reservas/disponibilidad/reactivos?fecha=...&jornada=...`
	- Ya sumaba stock de todos los edificios (pre-existente).
	```json
	{
		"fecha": "2026-06-15",
		"jornada": "manana",
		"reactivos": [
			{ "recursoId": 1, "nombre": "Acido sulfurico", "stockActual": 20, "comprometido": 5, "disponible": 15, "requierePreparacion": true }
		]
	}
	```

- ✅ `POST /pedidos/:id/validar-disponibilidad`
	- Validación contra stock agregado (pre-existente). **No descuenta stock.**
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

- ✅ `POST /pedidos/:id/aprobar`
	- **Implementado:** descuenta stock priorizando edificio del laboratorio. Si no alcanza, descuenta del resto de edificios. Crea un `MovimientoStock` por cada edificio.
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

#### Recurso ✅

Sin cambios requeridos — nunca tuvieron `edificioId`.

- ✅ `POST /recursos`
	- Ya no recibía `edificioId` (pre-existente).
	```json
	{
		"nombre": "Microscopio",
		"tipoId": 1,
		"unidad": "unidades",
		"requierePreparacion": false,
		"esReutilizable": true
	}
	```

- ✅ `PUT /recursos/:id`
	- Ya no recibía `edificioId` (pre-existente).
	```json
	{
		"nombre": "Microscopio digital",
		"tipoId": 1,
		"unidad": "unidades",
		"requierePreparacion": false,
		"esReutilizable": true
	}
	```

- ✅ `GET /recursos`
	- Ya devolvía recursos sin `edificio` (pre-existente).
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

### Ajustes de negocio resueltos ✅

- ✅ Restricción única `(recursoId, edificioId)` ya existe en `Stock.entity`.
- ✅ `Recurso.entity` nunca tuvo `edificioId` (no hizo falta migrar).
- ✅ Repositorios, joins, DTOs y middlewares alineados con el nuevo modelo.
- ✅ Compatibilidad mantenida: frontend suma stock total por recurso.
- ✅ **Descuento de stock al aprobar pedido:** Implementado con lógica multi-edificio.

### Impacto en frontend ✅

El backend ya entrega el contrato final. Los cambios de frontend están documentados en `pendienteFrontend.md`.

---

### Archivos modificados

| Entidad | Módulo | Archivos | Estado |
|---|---|---|---|
| **Stock** | `modules/stock/` | `stock.entity.ts` — ya tenía `edificioId` + unique constraint. `stock.service.ts` — consultas agrupan por recurso, aceptan `?edificioId=`. `stock.controller.ts` — `GET /stock` sin edificio, `GET /stock/:recursoId` acepta `?edificioId=`, estadísticas aceptan `?edificioId=`. | ✅ |
| **MovimientoStock** | `modules/stock/` | `movimiento-stock.entity.ts` — ya tenía `edificioId`. | ✅ (pre-existente) |
| **Stock DTO** | `modules/stock/dto/` | `stock.dto.ts` — ya tenía `edificioId` en `CreateMovimientoStockDto`. Se agregaron `EstadisticasPorEdificioDto` y `EstadisticasRecursoConEdificiosDto`. | ✅ |
| **Stock Middleware** | `modules/stock/middlewares/` | `stock.middleware.ts` — ya validaba por `(recursoId, edificioId)`. | ✅ (pre-existente) |
| **Recurso** | `modules/recurso/` | `recurso.entity.ts` — nunca tuvo `edificioId`. | ✅ (pre-existente) |
| **Reserva** | `modules/reserva/` | `reserva.service.ts` — ya sumaba stock total para disponibilidad. | ✅ (pre-existente) |
| **Pedido** | `modules/pedido/` | `pedido.service.ts` — `aprobar()` con descuento multi-edificio; `updateCantidadRecurso()` y `getRecursosConStock()` usan stock total. | ✅ |