# Endpoints Pendientes - Backend

## Endpoints de Evaluación de Pedidos

### Endpoint 1: Aprobar pedido con actualización de stock automática ✅ IMPLEMENTADO

**POST /pedidos/:id/aprobar**

Aprobar el pedido y automáticamente descuenta el stock de todos los recursos.

**Request Body:** No requiere body.

**Response Body:**
```json
{
  "id": 1,
  "estado": "Aceptado",
  "actividad": "Práctica de Química",
  "fecha": "2024-03-15",
  "jornada": "Mañana",
  "laboratorio": { "id": 1, "nombre": "Lab 101" },
  "pedidoRecursos": [...]
}
```

**Frontend:** `pages/EvaluacionPedido.tsx` - Botón "Aprobar pedido"

**Implementación:**
- `backend/src/modules/pedido/pedido.controller.ts` - Método `aprobar()`
- `backend/src/modules/pedido/pedido.service.ts` - Método `aprobar()`

**Validaciones:**
- Solo permite aprobar pedidos en estado "En Curso"
- Verifica stock disponible para cada recurso antes de aprobar
- Equipos → movimiento tipo "uso"
- Materiales → movimiento tipo "descarte"
- Reactivos → movimiento tipo "descarte"

---

### Endpoint 2: Rechazar pedido con justificación ✅ IMPLEMENTADO

**POST /pedidos/:id/rechazar**

```json
// Request
{ "justificacion": "No hay disponibilidad de reactivos necesarios" }
```

**Frontend:** `pages/EvaluacionPedido.tsx` - Botón "Rechazar pedido"

**Implementación:**
- `backend/src/modules/pedido/pedido.controller.ts` - Método `rechazar()`
- `backend/src/modules/pedido/pedido.service.ts` - Método `rechazar()`

**Validaciones:**
- Solo permite rechazar pedidos en estado "En Curso"
- Justificación obligatoria (400 si está vacía)

---

### Endpoint 3: Obtener recursos del pedido con información de stock ✅ IMPLEMENTADO

**GET /pedidos/:id/recursos-stock**

```json
{
  "pedidoId": 1,
  "recursos": [
    { "recursoId": 5, "nombre": "Tubos de ensayo", "tipo": "material", "cantidadSolicitada": 20, "stockActual": 50, "tipoMovimiento": "descarte" }
  ]
}
```

**Frontend:** `pages/EvaluacionPedido.tsx` - Sección de recursos en evaluación

**Implementación:**
- `backend/src/modules/pedido/pedido.controller.ts` - Método `getRecursosStock()`
- `backend/src/modules/pedido/pedido.service.ts` - Método `getRecursosConStock()`

**Beneficio:** Reemplaza N llamadas (una por recurso) por 1 sola llamada.

---

### Endpoint 4: Vista previa de movimientos de stock ✅ IMPLEMENTADO

**GET /pedidos/:id/prevista-stock**

```json
{
  "pedidoId": 1,
  "movimientos": [
    { "recurso": "Tubos de ensayo", "cantidad": 20, "tipo": "material", "accion": "descarte" }
  ],
  "resumen": { "totalEquipos": 0, "totalMateriales": 20, "totalReactivos": 5 }
}
```

**Frontend:** `pages/EvaluacionPedido.tsx` - Preview antes de aprobar

**Implementación:**
- `backend/src/modules/pedido/pedido.controller.ts` - Método `getPrevistaStock()`
- `backend/src/modules/pedido/pedido.service.ts` - Método `getPrevistaStock()`

**Características:**
- Muestra preview de los movimientos que se harían al aprobar
- Usa los recursos editados (valores actuales)
- Incluye resumen por tipo: totalEquipos, totalMateriales, totalReactivos
- Equipos → accion "uso", Materiales/Reactivos → accion "descarte"

---

### Endpoint 9: Validar disponibilidad antes de aprobar ✅ IMPLEMENTADO

**POST /pedidos/:id/validar-disponibilidad**

```json
{ "laboratorioId": 1, "fecha": "2024-03-15", "jornada": "Mañana" }
```

```json
{ "valido": true, "conflictos": [], "recursosInsuficientes": [] }
```

**Frontend:** `pages/EvaluacionPedido.tsx` - Validar antes de aprobar

**Implementación:**
- `backend/src/modules/pedido/pedido.controller.ts` - Método `validarDisponibilidad()`
- `backend/src/modules/pedido/pedido.service.ts` - Método `validarDisponibilidad()`
- `backend/src/modules/pedido/dto/pedido.dto.ts` - DTO `ValidarDisponibilidadDto`

**Validaciones:**
- Solo pedidos en estado "En Curso" pueden validarse
- Verifica disponibilidad del laboratorio (reserva con estado Aceptado)
- Compara cantidad solicitada vs disponible para equipos, materiales y reactivos

---

## Endpoints de Disponibilidad (Fecha + Jornada)

El frontend actualmente filtra equipos por edificio en memoria. Se necesitan endpoints que consideren **fecha y jornada**.

### Endpoint 5: Equipos disponibles por fecha y jornada ✅ IMPLEMENTADO

**GET /reservas/disponibilidad/equipos?fecha=YYYY-MM-DD&jornada=Mañana**

```json
{
  "fecha": "2024-03-15",
  "jornada": "Mañana",
  "equipos": [
    { "recursoId": 5, "nombre": "Microscopio", "cantidadTotal": 10, "cantidadComprometida": 4, "cantidadDisponible": 6 }
  ]
}
```

**Frontend:**
- `pages/FormPedido/FormPedido.tsx` - Dropdown de equipos
- `pages/EvaluacionPedido.tsx` - Mostrar disponibilidad en evaluación

**Implementación:**
- `backend/src/modules/reserva/reserva.controller.ts` - Método `getEquiposDisponibles()`
- `backend/src/modules/reserva/reserva.service.ts` - Método `getEquiposDisponibles()`

**Validaciones:**
- Fecha en formato YYYY-MM-DD
- Jornada: Mañana, Tarde o Noche

---

### Endpoint 6: Materiales disponibles por fecha y jornada ✅ IMPLEMENTADO

**GET /reservas/disponibilidad/materiales?fecha=YYYY-MM-DD&jornada=Mañana**

```json
{
  "fecha": "2024-03-15",
  "jornada": "Mañana",
  "materiales": [
    { "recursoId": 10, "nombre": "Tubos de ensayo", "stockActual": 50, "comprometido": 20, "disponible": 30 }
  ]
}
```

**Frontend:**
- `pages/FormPedido/FormPedido.tsx` - Dropdown de materiales
- `pages/EvaluacionPedido.tsx` - Mostrar disponibilidad en evaluación

**Implementación:**
- `backend/src/modules/reserva/reserva.controller.ts` - Método `getMaterialesDisponibles()`
- `backend/src/modules/reserva/reserva.service.ts` - Método `getMaterialesDisponibles()`

**Validaciones:**
- Fecha en formato YYYY-MM-DD
- Jornada: Mañana, Tarde o Noche

---

### Endpoint 7: Reactivos disponibles por fecha y jornada ✅ IMPLEMENTADO

**GET /reservas/disponibilidad/reactivos?fecha=YYYY-MM-DD&jornada=Mañana**

```json
{
  "fecha": "2024-03-15",
  "jornada": "Mañana",
  "reactivos": [
    { "recursoId": 15, "nombre": "Reactivo A", "stockActual": 10, "comprometido": 5, "disponible": 5, "requierePreparacion": true }
  ]
}
```

**Frontend:**
- `pages/FormPedido/FormPedido.tsx` - Dropdown de reactivos
- `pages/EvaluacionPedido.tsx` - Mostrar disponibilidad en evaluación

**Implementación:**
- `backend/src/modules/reserva/reserva.controller.ts` - Método `getReactivosDisponibles()`
- `backend/src/modules/reserva/reserva.service.ts` - Método `getReactivosDisponibles()`

**Validaciones:**
- Fecha en formato YYYY-MM-DD
- Jornada: Mañana, Tarde o Noche
- `requierePreparacion`: campo reservado para futura expansión (actualmente false)

---

### Endpoint 8: Laboratorios disponibles por fecha y jornada ✅ IMPLEMENTADO

**GET /reservas/disponibilidad/laboratorios?fecha=YYYY-MM-DD&jornada=Mañana**

```json
{
  "fecha": "2024-03-15",
  "jornada": "Mañana",
  "laboratorios": [
    { "id": 1, "nombre": "Lab 101", "capacidad": 30, "edificio": "Edificio A", "disponible": true },
    { "id": 2, "nombre": "Lab 102", "capacidad": 25, "edificio": "Edificio A", "disponible": false }
  ]
}
```

**Frontend:**
- `pages/FormPedido/FormPedido.tsx` - Dropdown de laboratorios
- `components/FormInformacionGeneral.tsx` - Mostrar solo disponibles

**Implementación:**
- `backend/src/modules/reserva/reserva.controller.ts` - Método `getLaboratoriosDisponibles()`
- `backend/src/modules/reserva/reserva.service.ts` - Método `getLaboratoriosDisponibles()`

**Validaciones:**
- Fecha en formato YYYY-MM-DD
- Jornada: Mañana, Tarde o Noche
- Un laboratorio se considera "ocupado" solo si tiene reserva con pedido en estado "Aceptado"

---

## Endpoints para Evitar Procesamiento en Frontend

### Endpoint 10: Pedidos agrupados por estado ✅ IMPLEMENTADO

**GET /pedidos/fecha/:fecha/agrupados**

```json
{
  "aceptados": [{ "id": 1, "actividad": "Práctica", "jornada": "Mañana", "laboratorio": { "nombre": "Lab 101" } }],
  "enCurso": [],
  "pendientes": [],
  "rechazados": []
}
```

**Frontend:** `pages/ListaPedidos.tsx` - Listado de pedidos por fecha (evita filter)

**Implementación:**
- `backend/src/modules/pedido/pedido.controller.ts` - Método `getPedidosAgrupadosPorEstado()`
- `backend/src/modules/pedido/pedido.service.ts` - Método `getPedidosAgrupadosPorEstado()`

**Validaciones:**
- Fecha en formato YYYY-MM-DD
- Agrupa por: Aceptado, En Curso, Pendiente, Rechazado
- Retorna arrays vacíos si no hay pedidos en ese estado

---

### Endpoint 11: Laboratorios por capacidad ✅ IMPLEMENTADO

**GET /laboratorios/disponibles?cantidadAlumnos=30**

```json
[
  { "id": 1, "nombre": "Laboratorio de Química", "capacidad": 30, "edificio": { "id": 1, "nombre": "Edificio A" } }
]
```

**Frontend:** `pages/FormPedido/FormPedido.tsx` - Dropdown laboratorios (evita filter por capacidad)

**Implementación:**
- `backend/src/modules/laboratorio/laboratorio.controller.ts` - Método `getDisponiblesPorCapacidad()`
- `backend/src/modules/laboratorio/laboratorio.service.ts` - Método `getDisponiblesPorCapacidad()`

**Validaciones:**
- `cantidadAlumnos` debe ser mayor a 0
- Retorna solo laboratorios con capacidad >= cantidadAlumnos

---

### Endpoint 12: Recursos agrupados por tipo ✅ IMPLEMENTADO

**GET /recursos/agrupados**

```json
{
  "equipos": [{ "id": 1, "nombre": "Microscopio", "tipo": "equipo", "edificio": { "id": 1, "nombre": "Edificio A" } }],
  "materiales": [{ "id": 3, "nombre": "Tubos de ensayo", "tipo": "material" }],
  "reactivos": [{ "id": 5, "nombre": "Cloruro de sodio", "tipo": "reactivo" }]
}
```

**Frontend:** `pages/FormPedido/FormPedido.tsx` - Carga inicial de recursos (evita filter por tipo)

**Implementación:**
- `backend/src/modules/recurso/recurso.controller.ts` - Método `getAgrupadosPorTipo()`
- `backend/src/modules/recurso/recurso.service.ts` - Método `getAgrupadosPorTipo()`

---

### Endpoint 13: Stock agrupado por tipo ✅ IMPLEMENTADO

**GET /stock/agrupados**

```json
{
  "materiales": [{ "recursoId": 1, "recurso": { "nombre": "Tubos de ensayo" }, "cantidadActual": 100 }],
  "reactivos": [{ "recursoId": 5, "recurso": { "nombre": "Cloruro de sodio" }, "cantidadActual": 10 }]
}
```

**Frontend:** `pages/GestionRecursos.tsx` - Panel de stock (evita filter por tipo)

**Implementación:**
- `backend/src/modules/stock/stock.controller.ts` - Método `getAgrupadosPorTipo()`
- `backend/src/modules/stock/stock.service.ts` - Método `getAgrupadosPorTipo()`

---

### Endpoint 14: Equipos con detalle ✅ IMPLEMENTADO

**GET /equipos/detallado**

```json
[
  {
    "id": 1,
    "estado": "disponible",
    "esMovible": true,
    "recurso": { "id": 1, "nombre": "Microscopio", "tipo": { "id": 1, "nombre": "equipo" } },
    "laboratorio": { "id": 1, "nombre": "Laboratorio de Química", "edificio": { "id": 1, "nombre": "Edificio A" } }
  }
]
```

**Frontend:** `components/GestionRecursos/EquiposTabla.tsx` - Tabla de equipos (evita múltiples llamadas)

**Implementación:**
- `backend/src/modules/equipo/equipo.controller.ts` - Método `getDetallado()`
- `backend/src/modules/equipo/equipo.service.ts` - Método `getDetallado()`

---

### Endpoint 15: Pedido con recursos agrupados ✅ IMPLEMENTADO

**GET /pedidos/:id/recursos-agrupados**

```json
{
  "id": 1,
  "estado": "En Curso",
  "equipos": [{ "recursoId": 1, "nombre": "Microscopio", "cantidad": 2 }],
  "materiales": [{ "recursoId": 3, "nombre": "Tubos de ensayo", "cantidad": 20 }],
  "reactivos": [{ "recursoId": 5, "nombre": "Cloruro de sodio", "cantidad": 5 }]
}
```

**Frontend:**
- `pages/DetallePedido.tsx` - Ver detalle del pedido (evita filter)
- `pages/EvaluacionPedido.tsx` - Evaluación de recursos

**Implementación:**
- `backend/src/modules/pedido/pedido.controller.ts` - Método `getRecursosAgrupados()`
- `backend/src/modules/pedido/pedido.service.ts` - Método `getRecursosAgrupados()`

---

### Endpoint 16: Reservas detalladas por fecha ✅ IMPLEMENTADO

**GET /reservas/fecha/:fecha/detallada**

```json
[
  {
    "id": 1,
    "pedidoId": 1,
    "fecha": "2026-05-01",
    "jornada": "Mañana",
    "laboratorio": { "id": 1, "nombre": "Laboratorio de Química", "edificio": "Edificio A" },
    "docente": { "id": 1, "nombre": "Dr. Juan Pérez" },
    "actividad": "Práctica de Química",
    "cantidadAlumnos": 30,
    "recursos": [{ "nombre": "Tubos de ensayo", "tipo": "material", "cantidad": 20 }],
    "equipos": [{ "nombre": "Microscopio", "cantidad": 2, "estado": "disponible" }]
  }
]
```

**Frontend:** `pages/CalendarioReservas.tsx` - Calendario de reservas (evita procesamiento)

**Implementación:**
- `backend/src/modules/reserva/reserva.controller.ts` - Método `findByFechaDetallada()`
- `backend/src/modules/reserva/reserva.service.ts` - Método `findByFechaDetallada()`

---

## Endpoints Adicionales

### Endpoint 17: Equipos disponibles por edificio del laboratorio ✅ IMPLEMENTADO

**GET /equipos/edificio/:edificioId?incluirMovibles=true**

Retorna los equipos disponibles para un laboratorio según estas reglas:
- **Equipos no movibles**: Solo los del mismo edificio del laboratorio
- **Equipos movibles**: Los de cualquier edificio (se pueden mover)

**Nota:** Este endpoint es para el **formulario de crear pedido**, no considera fecha/jornada. Para validar disponibilidad en una fecha específica, usar Endpoint 5.

```json
[
  { "id": 1, "recurso": { "id": 5, "nombre": "Microscopio" }, "laboratorio": { "id": 1, "edificio": { "id": 1, "nombre": "Edificio A" } }, "esMovible": false },
  { "id": 2, "recurso": { "id": 5, "nombre": "Microscopio" }, "laboratorio": { "id": 3, "edificio": { "id": 2, "nombre": "Edificio B" } }, "esMovible": true }
]
```

**Frontend:** `pages/FormPedido/FormPedido.tsx` - Reemplazaría `apiEquipos.getByEdificio()`

**Implementación:**
- `backend/src/modules/equipo/equipo.controller.ts` - Método `findByEdificio()`
- `backend/src/modules/equipo/equipo.service.ts` - Método `findByEdificio()`

**Parámetros:**
- `edificioId` (path): ID del edificio
- `incluirMovibles` (query): `true` (default) incluye movibles de cualquier edificio, `false` solo no movibles del mismo edificio

**Validaciones:**
- Solo equipos con estado "disponible"

---

### Endpoint 18: Validar equipos por edificio y fecha ✅ IMPLEMENTADO

**POST /equipos/validar**

```json
{ "laboratorioId": 1, "recursoId": 5, "cantidad": 2, "fecha": "2024-03-15", "jornada": "Mañana" }
```

```json
{ "valido": true, "disponible": 5, "mensaje": null }
```

**Frontend:**
- `hooks/useRecursosForm.ts` - Validar al agregar equipo
- `pages/EvaluacionPedido.tsx` - Validar modificación de cantidad

**Implementación:**
- `backend/src/modules/equipo/equipo.controller.ts` - Método `validarEquipo()`
- `backend/src/modules/equipo/equipo.service.ts` - Método `validarEquipoEnFecha()`
- `backend/src/modules/equipo/dto/equipo.dto.ts` - DTO `ValidarEquipoDto`

---

### Endpoint 19: Stock de recursos del pedido ✅ IMPLEMENTADO

**GET /pedidos/:id/stock-recursos**

Retorna el stock de todos los recursos de un pedido en una sola llamada (evita el loop en frontend).

```json
{
  "pedidoId": 1,
  "stockPorRecurso": [
    { "recursoId": 5, "cantidadActual": 50 },
    { "recursoId": 10, "cantidadActual": 30 }
  ]
}
```

**Frontend:** `pages/EvaluacionPedido.tsx` - Reemplaza el loop que llama `apiStock.getByRecursoId` por cada recurso.

**Implementación:**
- `backend/src/modules/pedido/pedido.controller.ts` - Método `getStockRecursos()`
- `backend/src/modules/pedido/pedido.service.ts` - Método `getStockRecursos()`

---

## Resumen de Endpoints Faltantes

✅ **Todos los endpoints han sido implementados**

---

## NO Requieren Backend (Procesamiento UI)

Estos procesamientos son solo para display y no necesitan nuevos endpoints:

- **Contar elementos** - Ej: `recursos.filter(r => r.tipo_nombre === "material").length` (GestionRecursos.tsx)
- **Filtrar para contar estados** - Ej: `reservas.filter(r => r.estado === "aceptado")` (CalendarioReservas.tsx)
- **Map para dar formato** - Ej: `pedidos.map(p => formatFecha(p.fecha))` (ListaPedidos.tsx)
- **Buscar para mostrar labels** - Ej: `laboratorios.find(l => l.id === id)?.nombre` (varios)