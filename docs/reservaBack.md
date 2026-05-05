# Endpoints de Reservas - Backend

## Plan de Implementación

### Validaciones de Disponibilidad

Las validaciones de冲突 de disponibilidad (laboratorio, equipos, stock) se realizan durante la **Evaluación del Pedido**, NO al crear la reserva.

El módulo de reservas funciona como un registro de lo validado en evaluación:
- Cuando el pedido pasa a "Aceptado", se crean los registros de reserva
- No se realizan validaciones adicionales en este punto

---

## 1. Entidades

### ReservaLaboratorio
```typescript
{
  id: number;
  pedidoId: number;
  laboratorioId: number;
  fecha: string;           // YYYY-MM-DD
  jornada: string;        // Mañana | Tarde | Noche
  horaInicio: string;     // HH:MM:SS
  horaFin: string;        // HH:MM:SS
}
```

### ReservaRecurso
```typescript
{
  id: number;
  pedidoId: number;
  recursoId: number;
  cantidad: number;
}
```

### ReservaEquipo
```typescript
{
  id: number;
  pedidoId: number;
  equipoId: number;
}
```

---

## 2. Endpoints

### GET /reservas/fecha/:fecha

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

### GET /reservas/rango

Obtener reservas para un rango de fechas.

**Query params:**
| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| fechaInicio | string | Fecha inicio YYYY-MM-DD |
| fechaFin | string | Fecha fin YYYY-MM-DD |

**Response:** Array de reservas (mismo formato que endpoint anterior)

---

### GET /reservas/pedido/:pedidoId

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

### POST /reservas/crear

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

### DELETE /reservas/pedido/:pedidoId

Eliminar todas las reservas asociadas a un pedido.
**Efecto:** Libera los equipos (actualiza laboratorioId a null).

**Response:**
```json
{
  "success": true,
  "mensaje": "Reservas eliminadas correctamente"
}
```

---

### GET /reservas/agenda

Obtener pedidos aceptados agrupados por fecha.

**Response:**
```json
{
  "2026-05-15": [
    { "id": 1, "actividad": "Práctica de Química", "jornada": "Mañana", "laboratorio": "Laboratorio 1" },
    { "id": 2, "actividad": "Práctica de Física", "jornada": "Tarde", "laboratorio": "Laboratorio 2" }
  ],
  "2026-05-16": [
    { "id": 3, "actividad": "Laboratorio de Biología", "jornada": "Mañana", "laboratorio": "Laboratorio 1" }
  ]
}
```

---

## 3. Resumen de Endpoints

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | /reservas/fecha/:fecha | Reservas por fecha |
| GET | /reservas/rango | Reservas por rango |
| GET | /reservas/pedido/:pedidoId | Reserva por pedido |
| GET | /reservas/agenda | Agenda agrupada por fecha |
| POST | /reservas/crear | Crear reservas |
| DELETE | /reservas/pedido/:pedidoId | Eliminar reservas |

---

## 4. Integración con PedidoService

### Creación Automática

En `PedidoService.updateEstado()`, cuando el estado cambia a "Aceptado":
1. Obtener el pedido con todos sus recursos y equipos asignados en evaluación
2. Crear `ReservaLaboratorio` con laboratorioId, fecha, jornada y horarios
3. Crear `ReservaRecurso` por cada material y reactivo del pedido
4. Crear `ReservaEquipo` por cada equipo físico asignado
5. **Importante**: Actualizar `equipo.laboratorioId` al laboratorio de la reserva (asignar físicamente)

### Eliminación Automática

Cuando el pedido cambia de "Aceptado" a otro estado:
1. Eliminar todos los registros de reserva
2. **Liberar equipos**: Actualizar `equipo.laboratorioId` a null

---

## 5. Estructura de Archivos

```
backend/src/modules/reserva/
├── reserva.module.ts
├── reserva.controller.ts
├── reserva.service.ts
├── entities/
│   ├── reserva-laboratorio.entity.ts
│   ├── reserva-recurso.entity.ts
│   └── reserva-equipo.entity.ts
└── dto/
    └── reserva.dto.ts
```

---

## 6. Horarios por Jornada

| Jornada | Hora Inicio | Hora Fin |
|---------|-------------|---------|
| Mañana | 08:00:00 | 12:00:00 |
| Tarde | 13:00:00 | 17:00:00 |
| Noche | 18:00:00 | 22:00:00 |