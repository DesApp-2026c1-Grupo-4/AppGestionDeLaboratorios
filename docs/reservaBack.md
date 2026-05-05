# Endpoints de Reservas - Backend

## 1. GET /reservas/fecha/:fecha

Obtener todas las reservas para una fecha específica.

**Parámetros de URL:**
| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| fecha | string | Fecha en formato YYYY-MM-DD |

**Response:**
```json
[
  {
    "id": 1,
    "pedidoId": 1,
    "fecha": "2026-05-15",
    "jornada": "Mañana",
    "horaInicio": "08:00:00",
    "horaFin": "12:00:00",
    "actividad": "Práctica de Química Orgánica",
    "cantidadAlumnos": 30,
    "laboratorio": {
      "id": 1,
      "nombre": "Laboratorio de Química 1",
      "edificio": "Edificio de Ciencias"
    },
    "docente": {
      "id": 1,
      "nombre": "Dr. Juan Pérez"
    },
    "recursos": [
      { "nombre": "Tubos de ensayo", "tipo": "material", "cantidad": 10, "unidad": "unidades" }
    ],
    "equipos": [
      { "id": 5, "nombre": "Microscopio", "estado": "disponible" }
    ]
  }
]
```

| Código | Descripción |
|--------|-------------|
| 200 | Reservas obtenidas |
| 400 | Formato de fecha inválido |

---

## 2. GET /reservas/rango

Obtener reservas para un rango de fechas.

**Query params:**
| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| fechaInicio | string | Fecha inicio YYYY-MM-DD |
| fechaFin | string | Fecha fin YYYY-MM-DD |

**Response:** Array de reservas (mismo formato que endpoint anterior)

---

## 3. GET /reservas/pedido/:pedidoId

Obtener todas las reservas asociadas a un pedido.

**Response:**
```json
{
  "laboratorio": {
    "id": 1,
    "pedidoId": 1,
    "laboratorioId": 1,
    "laboratorio": {
      "id": 1,
      "nombre": "Laboratorio de Química 1",
      "capacidad": 30,
      "edificio": { "id": 1, "nombre": "Edificio de Ciencias" }
    },
    "fecha": "2026-05-15",
    "horaInicio": "08:00:00",
    "horaFin": "12:00:00"
  },
  "recursos": [
    {
      "id": 1,
      "pedidoId": 1,
      "recursoId": 2,
      "recurso": {
        "id": 2,
        "nombre": "Tubos de ensayo",
        "tipo": { "id": 2, "nombre": "material" },
        "unidad": "unidades"
      },
      "cantidad": 10
    }
  ],
  "equipos": [
    {
      "id": 1,
      "pedidoId": 1,
      "equipoId": 5,
      "equipo": {
        "id": 5,
        "recurso": { "id": 1, "nombre": "Microscopio" },
        "estado": "disponible",
        "laboratorio": { "id": 1, "nombre": "Laboratorio de Química 1" },
        "esMovible": true
      }
    }
  ]
}
```

---

## 4. POST /reservas/crear

Crear reservas manualmente para un pedido.

**RequestBody:**
```json
{
  "pedidoId": 1,
  "jornada": "Mañana"
}
```

> **Nota:** La jornada determina el horario automáticamente:
> - `Mañana`: 08:00 - 12:00
> - `Tarde`: 13:00 - 17:00
> - `Noche`: 18:00 - 22:00

**Response:**
```json
{
  "success": true,
  "mensaje": "Reservas creadas correctamente",
  "reservas": {
    "laboratorio": { "id": 1 },
    "recursos": [{ "id": 1 }, { "id": 2 }],
    "equipos": [{ "id": 1 }, { "id": 2 }, { "id": 3 }]
  }
}
```

| Código | Descripción |
|--------|-------------|
| 201 | Reservas creadas |
| 400 | Error en los datos |

---

## 5. DELETE /reservas/pedido/:pedidoId

Eliminar todas las reservas asociadas a un pedido.

**Response:**
```json
{
  "success": true,
  "mensaje": "Reservas eliminadas correctamente"
}
```

---

## Resumen

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | /reservas/fecha/:fecha | Reservas por fecha |
| GET | /reservas/rango | Reservas por rango |
| GET | /reservas/pedido/:pedidoId | Reserva por pedido |
| POST | /reservas/crear | Crear reservas |
| DELETE | /reservas/pedido/:pedidoId | Eliminar reservas |

---

## Consideraciones Importantes

### Horario por Jornada

El horario se calcula automáticamente desde la `jornada` del pedido:

| Jornada | Hora Inicio | Hora Fin |
|---------|-------------|---------|
| Mañana | 08:00 | 12:00 |
| Tarde | 13:00 | 17:00 |
| Noche | 18:00 | 22:00 |

### Creación Automática de Reservas

Las reservas se crean automáticamente cuando el estado del pedido cambia a «Aceptado»:
1. Se crea `ReservaLaboratorio` con el laboratorio asignado y el horario calculado desde la jornada
2. Se crea `ReservaRecurso` para cada material y reactivo del pedido
3. Se crea `ReservaEquipo` para cada equipo físico asignado

### Eliminación de Reservas

Las reservas se eliminan automáticamente cuando:
- El pedido cambia de «Aceptado» a otro estado
- El pedido es eliminado