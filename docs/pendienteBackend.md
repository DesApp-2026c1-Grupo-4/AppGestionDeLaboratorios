
## A implementar

### Endpoints recomendados para el backend

#### Endpoint 1: Aprobar pedido con actualización de stock automática

**POST /pedidos/:id/aprobar**

Este endpoint aprueba el pedido y automáticamente descuenta el stock de todos los recursos involucrados.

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

**Respuesta de error (400):** Si el pedido no está en estado "En Curso" o no tiene recursos asignados.

---

#### Endpoint 2: Rechazar pedido con justificación

**POST /pedidos/:id/rechazar**

Este endpoint rechaza el pedido y guarda la justificación del rechazo.

**Request Body:**
```json
{
  "justificacion": "No hay disponibilidad de reactivos necesarios"
}
```

**Response Body:**
```json
{
  "id": 1,
  "estado": "Rechazado",
  "justificacion": "No hay disponibilidad de reactivos necesarios",
  ...
}
```

---

#### Endpoint 3: Obtener recursos del pedido con información de stock

**GET /pedidos/:id/recursos-stock**

Retorna todos los recursos del pedido con su información de stock actual y el tipo de movimiento que se aplicaría al aprobar.

**Response Body:**
```json
{
  "pedidoId": 1,
  "estado": "En Curso",
  "recursos": [
    {
      "recursoId": 5,
      "nombre": "Tubos de ensayo",
      "tipo": "material",
      "cantidadSolicitada": 20,
      "stockActual": 50,
      "tipoMovimiento": "descarte"
    },
    {
      "recursoId": 8,
      "nombre": "Reactivo A",
      "tipo": "reactivo",
      "cantidadSolicitada": 5,
      "stockActual": 10,
      "tipoMovimiento": "descarte"
    }
  ]
}
```

---

#### Endpoint 4: Vista previa de movimientos de stock

**GET /pedidos/:id/prevista-stock**

Muestra qué movimientos de stock se realizarían al aprobar el pedido, sin ejecutarlos.

**Response Body:**
```json
{
  "pedidoId": 1,
  "movimientos": [
    { "recurso": "Tubos de ensayo", "cantidad": 20, "tipo": "material", "accion": "descarte" },
    { "recurso": "Reactivo A", "cantidad": 5, "tipo": "reactivo", "accion": "descarte" }
  ],
  "resumen": {
    "totalEquipos": 0,
    "totalMateriales": 20,
    "totalReactivos": 5
  }
}
```

---

**Nota sobre el parámetro fecha:** El parámetro `fecha` es de tipo datetime y ya indica la jornada:
- **Mañana**: 08:00 AM
- **Tarde**: 14:00 PM
- **Noche**: 18:00 PM

No se necesita parámetro adicional de jornada.

---

#### Endpoint 5: Obtener disponibilidad de equipos por fecha

**GET /disponibilidad/equipos?fecha=YYYY-MM-DDTHH:mm:ss**

Retorna los equipos disponibles considerando los recursos ya comprometidos en pedidos aceptados para esa fecha y hora.

**Response Body:**
```json
{
  "fecha": "2024-03-15T08:00:00",
  "equipos": [
    { "id": 1, "nombre": "Microscopio", "cantidadTotal": 10, "cantidadComprometida": 4, "cantidadDisponible": 6 }
  ]
}
```

---

#### Endpoint 6: Obtener disponibilidad de materiales por fecha

**GET /disponibilidad/materiales?fecha=YYYY-MM-DDTHH:mm:ss**

**Response Body:**
```json
{
  "fecha": "2024-03-15T08:00:00",
  "materiales": [
    { "id": 5, "nombre": "Tubos de ensayo", "stockActual": 50, "comprometido": 20, "disponible": 30 }
  ]
}
```

---

#### Endpoint 7: Obtener disponibilidad de reactivos por fecha

**GET /disponibilidad/reactivos?fecha=YYYY-MM-DDTHH:mm:ss**

**Response Body:**
```json
{
  "fecha": "2024-03-15T08:00:00",
  "reactivos": [
    { "id": 8, "nombre": "Reactivo A", "stockActual": 10, "comprometido": 5, "disponible": 5, "requierePreparacion": true }
  ]
}
```

---

#### Endpoint 8: Obtener laboratorios disponibles por fecha

**GET /disponibilidad/laboratorios?fecha=YYYY-MM-DDTHH:mm:ss**

**Response Body:**
```json
{
  "fecha": "2024-03-15T08:00:00",
  "laboratorios": [
    { "id": 1, "nombre": "Lab 101", "capacidad": 30, "disponible": true },
    { "id": 2, "nombre": "Lab 102", "capacidad": 25, "disponible": false }
  ]
}
```

---

#### Endpoint 9: Validar disponibilidad antes de aprobar

**POST /pedidos/:id/validar-disponibilidad**

**Request Body:**
```json
{
  "laboratorioId": 1,
  "fecha": "2024-03-15T08:00:00"
}
```

**Response Body:**
```json
{
  "valido": true,
  "conflictos": [],
  "recursosInsuficientes": []
}
```

---

### Cambios en la entidad Recurso

Se debe agregar el campo `esReutilizable` (boolean, default true) a la entidad Recurso para distinguir entre materiales que se pueden reutilizar y los de un solo uso.

---

### Mejora en historial existente

Actualizar el método `updateEstado` en `pedido.service.ts` para registrar el tipo correcto de historial:

- Cuando el estado cambia de "Pendiente" → "En Curso": usar `TipoCambio.INICIO_EVALUACION`
- Cuando el estado cambia a "Rechazado": usar `TipoCambio.RECHAZO`

Currently siempre usa `TipoCambio.CAMBIO_ESTADO`.

---

### Endpoints de stock

El endpoint `POST /stock/movimiento` debe:
- Al registrar tipo `descarte`: descontar la cantidad del recurso (reduce el stock)
- Al registrar tipo `uso`: NO descuenta el stock, solo registra el movimiento para historial
- Al registrar tipo `ingreso`: aumentar la cantidad del recurso

**Nota sobre disponibilidad:** La disponibilidad se calcula como: `stock total - movimientos de esa fecha y hora (jornada)`

---

### Pendiente: Lista de tareas pendientes para mantenimiento

**TODO - Implementar posteriormente:**
- Crear sistema de lista de tareas pendientes para el personal de mantenimiento
- Las tareas generadas automáticamente al aprobar pedido deben aparecer en un panel accessible por el perfil de mantenimiento
- Posible endpoint: `GET /tareas/pendientes` - Listar todas las tareas pendientes de todos los pedidos aceptados

---

## Resumen del Flujo (Frontend)

El frontend debe realizar las siguientes llamadas a la API:

1. Obtener recursos del pedido
2. Determinar tipo de movimiento por cada recurso (equipos=uso, reactivos=descarte, materiales=descarte)
3. Llamar a `POST /stock/movimiento` por cada recurso
4. Luego actualizar el estado del pedido a "Aceptado"

---

## Endpoints para evitar procesamiento en frontend

El frontend actualmente procesa datos con arrays (filter, map, reduce). Los siguientes endpoints devuelven datos ya procesados:

### Endpoint 10: Obtener pedidos por fecha agrupados por estado

**GET /pedidos/:fecha/agrupados**

Devuelve los pedidos de una fecha específicos agrupados por estado, evitando que el frontend haga filter.

**Response:**
```json
{
  "aceptados": [
    { "id": 1, "actividad": "Práctica de Química", "jornada": "Mañana", "laboratorio": { "nombre": "Lab 101" } }
  ],
  "enCurso": [],
  "pendientes": [],
  "rechazados": []
}
```

---

### Endpoint 11: Obtenerlaboratorios con disponibilidad por capacidad

**GET /laboratorios/disponibles?cantidadAlumnos=30**

Devuelve solo los laboratorios que tienen capacidad suficiente, evitando filter en frontend.

**Response:**
```json
[
  { "id": 1, "nombre": "Laboratorio de Química", "capacidad": 30 },
  { "id": 2, "nombre": "Laboratorio de Física", "capacidad": 25 }
]
```

---

### Endpoint 12: Obtener pedido con recursos agrupados por tipo

**GET /pedidos/:id/recursos-agrupados**

Devuelve los recursos del pedido ya agrupados por tipo (equipos, materiales, reactivos), evitando filter en frontend.

**Request:** No requiere body.

**Response:**
```json
{
  "id": 1,
  "estado": "En Curso",
  "equipos": [
    { "recursoId": 1, "nombre": "Microscopio", "cantidad": 2, "tipo": "equipo" }
  ],
  "materiales": [
    { "recursoId": 3, "nombre": "Tubos de ensayo", "cantidad": 20, "tipo": "material" }
  ],
  "reactivos": [
    { "recursoId": 5, "nombre": "Cloruro de sodio", "cantidad": 5, "tipo": "reactivo" }
  ]
}
```

---

### Endpoint 13: Obtener stock agrupado por tipo

**GET /stock/agrupado**

Devuelve el stock agrupado por tipo de recurso (materiales, reactivos), evitando filter en frontend.

**Response:**
```json
{
  "materiales": [
    { "recursoId": 1, "nombre": "Tubos de ensayo", "cantidadActual": 100, "unidad": "unidades" }
  ],
  "reactivos": [
    { "recursoId": 5, "nombre": "Cloruro de sodio", "cantidadActual": 10, "unidad": "kg" }
  ]
}
```

---

### Endpoint 14: Obtener recursos agrupados por tipo del pedido

**GET /recursos/agrupados**

Devuelve todos los recursos agrupados por tipo, evitando filter en frontend.

**Response:**
```json
{
  "equipos": [
    { "id": 1, "nombre": "Microscopio", "tipo": "equipo", "unidad": "unidades" }
  ],
  "materiales": [
    { "id": 3, "nombre": "Tubos de ensayo", "tipo": "material", "unidad": "unidades" }
  ],
  "reactivos": [
    { "id": 5, "nombre": "Cloruro de sodio", "tipo": "reactivo", "unidad": "kg" }
  ]
}
```

---

### Endpoint 15: Obtienequipos con información de recurso anidado

**GET /equipos/detallado**

Devuelve equipos con el recurso y laboratorio completos, evitando necesidad de relaciones en frontend.

**Response:**
```json
[
  {
    "id": 1,
    "estado": "disponible",
    "esMovible": true,
    "recurso": { "id": 1, "nombre": "Microscopio", "tipo": "equipo", "unidad": "unidades" },
    "laboratorio": { "id": 1, "nombre": "Laboratorio de Química" }
  }
]
```

---

### Endpoint 16: Obtener reservas agrupadas por tipo de recurso

**GET /reservas/:fecha/detallada**

Devuelve reservas con equipos ya agrupados por nombre y cantidad, evitando procesamiento en frontend.

**Response:**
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
    "recursos": [
      { "nombre": "Tubos de ensayo", "tipo": "material", "cantidad": 20, "unidad": "unidades" }
    ],
    "equipos": [
      { "nombre": "Microscopio", "cantidad": 2, "estado": "disponible" }
    ]
  }
]
```