# Endpoints - API de Gestión de Laboratorios

Base URL: `http://localhost:3000/api`

---

## Edificios

### GET /api/edificios
Obtener todos los edificios.

**Responses:**

| Código | Descripción |
|--------|-------------|
| 200 | Lista de edificios |

```json
[
  {
    "id": 1,
    "nombre": "Edificio de Ciencias",
    "ubicacion": "Campus Principal"
  }
]
```

---

### POST /api/edificios
Crear un nuevo edificio.

**RequestBody:**
```json
{
  "nombre": "Edificio de Ciencias",
  "ubicacion": "Campus Principal"
}
```

**Responses:**

| Código | Descripción |
|--------|-------------|
| 201 | Edificio creado |

```json
{
  "id": 1,
  "nombre": "Edificio de Ciencias",
  "ubicacion": "Campus Principal"
}
```

| Código | Descripción |
|--------|-------------|
| 400 | Error de validación |

```json
{
  "statusCode": 400,
  "message": [
    "nombre debe ser un string",
    "ubicacion debe ser un string"
  ],
  "error": "Bad Request"
}
```

---

### GET /api/edificios/:id
Obtener un edificio por ID.

**Responses:**

| Código | Descripción |
|--------|-------------|
| 200 | Edificio encontrado |

```json
{
  "id": 1,
  "nombre": "Edificio de Ciencias",
  "ubicacion": "Campus Principal"
}
```

| Código | Descripción |
|--------|-------------|
| 404 | Edificio no encontrado |

```json
{
  "statusCode": 404,
  "message": "Edificio con id 1 no encontrado",
  "error": "Not Found"
}
```

---

### PUT /api/edificios/:id
Actualizar un edificio.

**RequestBody:**
```json
{
  "nombre": "Edificio de Ciencias Actualizado",
  "ubicacion": "Campus Norte"
}
```

**Responses:**

| Código | Descripción |
|--------|-------------|
| 200 | Edificio actualizado |

```json
{
  "id": 1,
  "nombre": "Edificio de Ciencias Actualizado",
  "ubicacion": "Campus Norte"
}
```

| Código | Descripción |
|--------|-------------|
| 404 | Edificio no encontrado |

```json
{
  "statusCode": 404,
  "message": "Edificio con id 1 no encontrado",
  "error": "Not Found"
}
```

---

### DELETE /api/edificios/:id
Eliminar un edificio.

**Responses:**

| Código | Descripción |
|--------|-------------|
| 204 | Edificio eliminado |

(sin contenido)

| Código | Descripción |
|--------|-------------|
| 404 | Edificio no encontrado |

```json
{
  "statusCode": 404,
  "message": "Edificio con id 1 no encontrado",
  "error": "Not Found"
}
```

---

## Laboratorios

### GET /api/laboratorios
Obtener todos los laboratorios.

**Responses:**

| Código | Descripción |
|--------|-------------|
| 200 | Lista de laboratorios |

```json
[
  {
    "id": 1,
    "nombre": "Laboratorio de Química 1",
    "capacidad": 30,
    "edificio": {
      "id": 1,
      "nombre": "Edificio de Ciencias",
      "ubicacion": "Campus Principal"
    }
  }
]
```

---

### POST /api/laboratorios
Crear un nuevo laboratorio.

**RequestBody:**
```json
{
  "nombre": "Laboratorio de Química 1",
  "capacidad": 30,
  "edificioId": 1
}
```

**Responses:**

| Código | Descripción |
|--------|-------------|
| 201 | Laboratorio creado |

```json
{
  "id": 1,
  "nombre": "Laboratorio de Química 1",
  "capacidad": 30,
  "edificio": {
    "id": 1,
    "nombre": "Edificio de Ciencias",
    "ubicacion": "Campus Principal"
  }
}
```

| Código | Descripción |
|--------|-------------|
| 400 | Error de validación |

```json
{
  "statusCode": 400,
  "message": [
    "nombre debe ser un string",
    "capacidad debe ser un número"
  ],
  "error": "Bad Request"
}
```

| Código | Descripción |
|--------|-------------|
| 404 | Edificio no encontrado |

```json
{
  "statusCode": 404,
  "message": "Edificio con id 1 no encontrado",
  "error": "Not Found"
}
```

---

### GET /api/laboratorios/:id
Obtener un laboratorio por ID.

**Responses:**

| Código | Descripción |
|--------|-------------|
| 200 | Laboratorio encontrado |

```json
{
  "id": 1,
  "nombre": "Laboratorio de Química 1",
  "capacidad": 30,
  "edificio": {
    "id": 1,
    "nombre": "Edificio de Ciencias",
    "ubicacion": "Campus Principal"
  }
}
```

| Código | Descripción |
|--------|-------------|
| 404 | Laboratorio no encontrado |

```json
{
  "statusCode": 404,
  "message": "Laboratorio con id 1 no encontrado",
  "error": "Not Found"
}
```

---

### PUT /api/laboratorios/:id
Actualizar un laboratorio.

**RequestBody:**
```json
{
  "nombre": "Laboratorio de Química Actualizado",
  "capacidad": 35,
  "edificioId": 2
}
```

**Responses:**

| Código | Descripción |
|--------|-------------|
| 200 | Laboratorio actualizado |

```json
{
  "id": 1,
  "nombre": "Laboratorio de Química Actualizado",
  "capacidad": 35,
  "edificio": {
    "id": 2,
    "nombre": "Edificio B",
    "ubicacion": "Campus Norte"
  }
}
```

| Código | Descripción |
|--------|-------------|
| 404 | Laboratorio no encontrado |

```json
{
  "statusCode": 404,
  "message": "Laboratorio con id 1 no encontrado",
  "error": "Not Found"
}
```

---

### DELETE /api/laboratorios/:id
Eliminar un laboratorio.

**Responses:**

| Código | Descripción |
|--------|-------------|
| 204 | Laboratorio eliminado |

(sin contenido)

| Código | Descripción |
|--------|-------------|
| 404 | Laboratorio no encontrado |

```json
{
  "statusCode": 404,
  "message": "Laboratorio con id 1 no encontrado",
  "error": "Not Found"
}
```

---

## Tipos de Recurso

### GET /api/tipos-recurso
Obtener todos los tipos de recurso.

**Responses:**

| Código | Descripción |
|--------|-------------|
| 200 | Lista de tipos de recurso |

```json
[
  {
    "id": 1,
    "nombre": "equipo"
  }
]
```

---

### POST /api/tipos-recurso
Crear un nuevo tipo de recurso.

**RequestBody:**
```json
{
  "nombre": "equipo"
}
```

**Responses:**

| Código | Descripción |
|--------|-------------|
| 201 | Tipo de recurso creado |

```json
{
  "id": 1,
  "nombre": "equipo"
}
```

| Código | Descripción |
|--------|-------------|
| 400 | Error de validación |

```json
{
  "statusCode": 400,
  "message": [
    "nombre debe ser un string",
    "nombre no debe estar vacío"
  ],
  "error": "Bad Request"
}
```

---

### GET /api/tipos-recurso/:id
Obtener un tipo de recurso por ID.

**Responses:**

| Código | Descripción |
|--------|-------------|
| 200 | Tipo de recurso encontrado |

```json
{
  "id": 1,
  "nombre": "equipo"
}
```

| Código | Descripción |
|--------|-------------|
| 404 | Tipo de recurso no encontrado |

```json
{
  "statusCode": 404,
  "message": "TipoRecurso con id 1 no encontrado",
  "error": "Not Found"
}
```

---

### PUT /api/tipos-recurso/:id
Actualizar un tipo de recurso.

**RequestBody:**
```json
{
  "nombre": "material"
}
```

**Responses:**

| Código | Descripción |
|--------|-------------|
| 200 | Tipo de recurso actualizado |

```json
{
  "id": 1,
  "nombre": "material"
}
```

| Código | Descripción |
|--------|-------------|
| 404 | Tipo de recurso no encontrado |

```json
{
  "statusCode": 404,
  "message": "TipoRecurso con id 1 no encontrado",
  "error": "Not Found"
}
```

---

### DELETE /api/tipos-recurso/:id
Eliminar un tipo de recurso.

**Responses:**

| Código | Descripción |
|--------|-------------|
| 204 | Tipo de recurso eliminado |

(sin contenido)

| Código | Descripción |
|--------|-------------|
| 404 | Tipo de recurso no encontrado |

```json
{
  "statusCode": 404,
  "message": "TipoRecurso con id 1 no encontrado",
  "error": "Not Found"
}
```

---

## Recursos

### GET /api/recursos
Obtener todos los recursos.

**Responses:**

| Código | Descripción |
|--------|-------------|
| 200 | Lista de recursos |

```json
[
  {
    "id": 1,
    "nombre": "Balanza Analítica",
    "tipo": {
      "id": 1,
      "nombre": "equipo"
    },
    "edificio": {
      "id": 1,
      "nombre": "Edificio de Ciencias",
      "ubicacion": "Campus Principal"
    }
  }
]
```

---

### POST /api/recursos
Crear un nuevo recurso.

**RequestBody:**
```json
{
  "nombre": "Balanza Analítica",
  "tipoId": 1,
  "edificioId": 1
}
```

**Responses:**

| Código | Descripción |
|--------|-------------|
| 201 | Recurso creado |

```json
{
  "id": 1,
  "nombre": "Balanza Analítica",
  "tipo": {
    "id": 1,
    "nombre": "equipo"
  },
  "edificio": {
    "id": 1,
    "nombre": "Edificio de Ciencias",
    "ubicacion": "Campus Principal"
  }
}
```

| Código | Descripción |
|--------|-------------|
| 400 | Error de validación |

```json
{
  "statusCode": 400,
  "message": [
    "nombre debe ser un string",
    "tipoId debe ser un número"
  ],
  "error": "Bad Request"
}
```

| Código | Descripción |
|--------|-------------|
| 404 | TipoRecurso no encontrado |

```json
{
  "statusCode": 404,
  "message": "TipoRecurso con id 1 no encontrado",
  "error": "Not Found"
}
```

---

### GET /api/recursos/:id
Obtener un recurso por ID.

**Responses:**

| Código | Descripción |
|--------|-------------|
| 200 | Recurso encontrado |

```json
{
  "id": 1,
  "nombre": "Balanza Analítica",
  "tipo": {
    "id": 1,
    "nombre": "equipo"
  },
  "edificio": {
    "id": 1,
    "nombre": "Edificio de Ciencias",
    "ubicacion": "Campus Principal"
  }
}
```

| Código | Descripción |
|--------|-------------|
| 404 | Recurso no encontrado |

```json
{
  "statusCode": 404,
  "message": "Recurso con id 1 no encontrado",
  "error": "Not Found"
}
```

---

### PUT /api/recursos/:id
Actualizar un recurso.

**RequestBody:**
```json
{
  "nombre": "Balanza Actualizada",
  "tipoId": 1,
  "edificioId": 2
}
```

**Responses:**

| Código | Descripción |
|--------|-------------|
| 200 | Recurso actualizado |

```json
{
  "id": 1,
  "nombre": "Balanza Actualizada",
  "tipo": {
    "id": 1,
    "nombre": "equipo"
  },
  "edificio": {
    "id": 2,
    "nombre": "Edificio B",
    "ubicacion": "Campus Norte"
  }
}
```

| Código | Descripción |
|--------|-------------|
| 404 | Recurso no encontrado |

```json
{
  "statusCode": 404,
  "message": "Recurso con id 1 no encontrado",
  "error": "Not Found"
}
```

---

### DELETE /api/recursos/:id
Eliminar un recurso.

**Responses:**

| Código | Descripción |
|--------|-------------|
| 204 | Recurso eliminado |

(sin contenido)

| Código | Descripción |
|--------|-------------|
| 404 | Recurso no encontrado |

```json
{
  "statusCode": 404,
  "message": "Recurso con id 1 no encontrado",
  "error": "Not Found"
}
```

---

## Equipos

### GET /api/equipos
Obtener todos los equipos.

**Responses:**

| Código | Descripción |
|--------|-------------|
| 200 | Lista de equipos |

```json
[
  {
    "id": 1,
    "estado": "disponible",
    "recurso": {
      "id": 1,
      "nombre": "Microscopio",
      "tipo": {
        "id": 1,
        "nombre": "equipo"
      }
    },
    "laboratorio": {
      "id": 1,
      "nombre": "Laboratorio de Química 1"
    }
  }
]
```

---

### POST /api/equipos
Crear un nuevo equipo.

**RequestBody:**
```json
{
  "recursoId": 1,
  "estado": "disponible",
  "laboratorioId": 1
}
```

**Responses:**

| Código | Descripción |
|--------|-------------|
| 201 | Equipo creado |

```json
{
  "id": 1,
  "estado": "disponible",
  "recurso": {
    "id": 1,
    "nombre": "Microscopio",
    "tipo": {
      "id": 1,
      "nombre": "equipo"
    }
  },
  "laboratorio": {
    "id": 1,
    "nombre": "Laboratorio de Química 1"
  }
}
```

| Código | Descripción |
|--------|-------------|
| 400 | Error de validación |

```json
{
  "statusCode": 400,
  "message": [
    "recursoId debe ser un número",
    "estado debe ser un valor válido"
  ],
  "error": "Bad Request"
}
```

| Código | Descripción |
|--------|-------------|
| 404 | Recurso no encontrado |

```json
{
  "statusCode": 404,
  "message": "Recurso con id 1 no encontrado",
  "error": "Not Found"
}
```

---

### GET /api/equipos/:id
Obtener un equipo por ID.

**Responses:**

| Código | Descripción |
|--------|-------------|
| 200 | Equipo encontrado |

```json
{
  "id": 1,
  "estado": "disponible",
  "recurso": {
    "id": 1,
    "nombre": "Microscopio",
    "tipo": {
      "id": 1,
      "nombre": "equipo"
    }
  },
  "laboratorio": {
    "id": 1,
    "nombre": "Laboratorio de Química 1"
  }
}
```

| Código | Descripción |
|--------|-------------|
| 404 | Equipo no encontrado |

```json
{
  "statusCode": 404,
  "message": "Equipo con id 1 no encontrado",
  "error": "Not Found"
}
```

---

### PUT /api/equipos/:id
Actualizar un equipo.

**RequestBody:**
```json
{
  "estado": "mantenimiento",
  "laboratorioId": 2
}
```

**Responses:**

| Código | Descripción |
|--------|-------------|
| 200 | Equipo actualizado |

```json
{
  "id": 1,
  "estado": "mantenimiento",
  "recurso": {
    "id": 1,
    "nombre": "Microscopio",
    "tipo": {
      "id": 1,
      "nombre": "equipo"
    }
  },
  "laboratorio": {
    "id": 2,
    "nombre": "Laboratorio de Física 1"
  }
}
```

| Código | Descripción |
|--------|-------------|
| 404 | Equipo no encontrado |

```json
{
  "statusCode": 404,
  "message": "Equipo con id 1 no encontrado",
  "error": "Not Found"
}
```

---

### DELETE /api/equipos/:id
Eliminar un equipo.

**Responses:**

| Código | Descripción |
|--------|-------------|
| 204 | Equipo eliminado |

(sin contenido)

| Código | Descripción |
|--------|-------------|
| 404 | Equipo no encontrado |

```json
{
  "statusCode": 404,
  "message": "Equipo con id 1 no encontrado",
  "error": "Not Found"
}
```

---

## Docentes

### GET /api/docentes
Obtener todos los docentes.

**Responses:**

| Código | Descripción |
|--------|-------------|
| 200 | Lista de docentes |

```json
[
  {
    "id": 1,
    "nombre": "Dr. Juan Pérez"
  }
]
```

---

### POST /api/docentes
Crear un nuevo docente.

**RequestBody:**
```json
{
  "nombre": "Dr. Juan Pérez"
}
```

**Responses:**

| Código | Descripción |
|--------|-------------|
| 201 | Docente creado |

```json
{
  "id": 1,
  "nombre": "Dr. Juan Pérez"
}
```

| Código | Descripción |
|--------|-------------|
| 400 | Error de validación |

```json
{
  "statusCode": 400,
  "message": [
    "nombre debe ser un string",
    "nombre no debe estar vacío"
  ],
  "error": "Bad Request"
}
```

---

### GET /api/docentes/:id
Obtener un docente por ID.

**Responses:**

| Código | Descripción |
|--------|-------------|
| 200 | Docente encontrado |

```json
{
  "id": 1,
  "nombre": "Dr. Juan Pérez"
}
```

| Código | Descripción |
|--------|-------------|
| 404 | Docente no encontrado |

```json
{
  "statusCode": 404,
  "message": "Docente con id 1 no encontrado",
  "error": "Not Found"
}
```

---

### PUT /api/docentes/:id
Actualizar un docente.

**RequestBody:**
```json
{
  "nombre": "Juan Actualizado"
}
```

**Responses:**

| Código | Descripción |
|--------|-------------|
| 200 | Docente actualizado |

```json
{
  "id": 1,
  "nombre": "Juan Actualizado"
}
```

| Código | Descripción |
|--------|-------------|
| 404 | Docente no encontrado |

```json
{
  "statusCode": 404,
  "message": "Docente con id 1 no encontrado",
  "error": "Not Found"
}
```

---

### DELETE /api/docentes/:id
Eliminar un docente.

**Responses:**

| Código | Descripción |
|--------|-------------|
| 204 | Docente eliminado |

(sin contenido)

| Código | Descripción |
|--------|-------------|
| 404 | Docente no encontrado |

```json
{
  "statusCode": 404,
  "message": "Docente con id 1 no encontrado",
  "error": "Not Found"
}
```

---

## Pedidos

### GET /api/pedidos
Obtener todos los pedidos con paginación y filtros.

**Query Params:**
| Param | Tipo | Descripción | Ejemplo |
|-------|------|-------------|---------|
| page | number | Página para paginación | 1 |
| limit | number | Límite de resultados | 10 |
| estado | string | Filtrar por estado | Pendiente, Aceptado, Rechazado |
| fecha | string | Filtrar por fecha (YYYY-MM-DD) | 2026-05-10 |

**Ejemplo:** `GET /api/pedidos?page=1&limit=10&estado=Pendiente&fecha=2026-05-10`

**Responses:**

| Código | Descripción |
|--------|-------------|
| 200 | Lista de pedidos |

```json
{
  "data": [
    {
      "id": 1,
      "fecha": "2026-05-10",
      "jornada": "Mañana",
      "actividad": "Práctica de Química",
      "cantidadAlumnos": 30,
      "comentarios": "Necesito materiales para experimentos",
      "estado": "Pendiente",
      "docente": {
        "id": 1,
        "nombre": "Dr. Juan Pérez"
      },
      "laboratorio": {
        "id": 1,
        "nombre": "Laboratorio de Química 1"
      }
    }
  ],
  "meta": {
    "total": 50,
    "page": 1,
    "limit": 10,
    "totalPages": 5
  }
}
```

---

### POST /api/pedidos
Crear un nuevo pedido con recursos.

**RequestBody:**
```json
{
  "fecha": "2026-05-10",
  "jornada": "Mañana",
  "actividad": "Práctica de Química",
  "cantidadAlumnos": 30,
  "comentarios": "Necesito materiales para experimentos",
  "docenteId": 1,
  "laboratorioId": 1,
  "equipos": [
    { "recursoId": 1, "cantidad": 5 },
    { "recursoId": 2, "cantidad": 10 }
  ],
  "materiales": [
    { "recursoId": 3, "cantidad": 20 }
  ],
  "reactivos": [
    { "recursoId": 4, "cantidad": 15 },
    { "recursoId": 5, "cantidad": 8 }
  ]
}
```

**Responses:**

| Código | Descripción |
|--------|-------------|
| 201 | Pedido creado exitosamente |

```json
{
  "id": 1,
  "fecha": "2026-05-10",
  "jornada": "Mañana",
  "actividad": "Práctica de Química",
  "cantidadAlumnos": 30,
  "comentarios": "Necesito materiales para experimentos",
  "estado": "Pendiente",
  "docente": {
    "id": 1,
    "nombre": "Dr. Juan Pérez"
  },
  "laboratorio": {
    "id": 1,
    "nombre": "Laboratorio de Química 1"
  },
  "pedidoRecursos": [
    {
      "id": 1,
      "cantidad": 5,
      "recurso": {
        "id": 1,
        "nombre": "Microscopio",
        "tipo": {
          "id": 1,
          "nombre": "equipo"
        }
      }
    },
    {
      "id": 2,
      "cantidad": 10,
      "recurso": {
        "id": 2,
        "nombre": "Balanza",
        "tipo": {
          "id": 1,
          "nombre": "equipo"
        }
      }
    },
    {
      "id": 3,
      "cantidad": 20,
      "recurso": {
        "id": 3,
        "nombre": "Tubos de ensayo",
        "tipo": {
          "id": 2,
          "nombre": "material"
        }
      }
    }
  ]
}
```

| Código | Descripción |
|--------|-------------|
| 400 | Error de validación |

```json
{
  "statusCode": 400,
  "message": [
    "fecha debe ser una fecha válida",
    "docenteId debe ser un número"
  ],
  "error": "Bad Request"
}
```

---

### GET /api/pedidos/:id
Obtener un pedido por ID con todos sus recursos.

**Responses:**

| Código | Descripción |
|--------|-------------|
| 200 | Pedido encontrado |

```json
{
  "id": 1,
  "fecha": "2026-05-10",
  "jornada": "Mañana",
  "actividad": "Práctica de Química",
  "cantidadAlumnos": 30,
  "comentarios": "Necesito materiales para experimentos",
  "estado": "Pendiente",
  "docente": {
    "id": 1,
    "nombre": "Dr. Juan Pérez"
  },
  "laboratorio": {
    "id": 1,
    "nombre": "Laboratorio de Química 1"
  },
  "pedidoRecursos": [
    {
      "id": 1,
      "cantidad": 5,
      "recurso": {
        "id": 1,
        "nombre": "Microscopio",
        "tipo": {
          "id": 1,
          "nombre": "equipo"
        }
      }
    }
  ]
}
```

| Código | Descripción |
|--------|-------------|
| 404 | Pedido no encontrado |

```json
{
  "statusCode": 404,
  "message": "Pedido con id 1 no encontrado",
  "error": "Not Found"
}
```

---

### PUT /api/pedidos/:id
Actualizar un pedido.

**RequestBody:**
```json
{
  "fecha": "2026-05-12",
  "jornada": "Tarde",
  "actividad": "Práctica de Física",
  "cantidadAlumnos": 25,
  "comentarios": "Actualizado",
  "laboratorioId": 2,
  "equipos": [
    { "recursoId": 3, "cantidad": 2 }
  ],
  "materiales": [],
  "reactivos": []
}
```

**Responses:**

| Código | Descripción |
|--------|-------------|
| 200 | Pedido actualizado |

```json
{
  "id": 1,
  "fecha": "2026-05-12",
  "jornada": "Tarde",
  "actividad": "Práctica de Física",
  "cantidadAlumnos": 25,
  "comentarios": "Actualizado",
  "estado": "Pendiente",
  "docente": {
    "id": 1,
    "nombre": "Dr. Juan Pérez"
  },
  "laboratorio": {
    "id": 2,
    "nombre": "Laboratorio de Física 1"
  },
  "pedidoRecursos": [
    {
      "id": 1,
      "cantidad": 2,
      "recurso": {
        "id": 3,
        "nombre": "Proyector",
        "tipo": {
          "id": 1,
          "nombre": "equipo"
        }
      }
    }
  ]
}
```

| Código | Descripción |
|--------|-------------|
| 404 | Pedido no encontrado |

```json
{
  "statusCode": 404,
  "message": "Pedido con id 1 no encontrado",
  "error": "Not Found"
}
```

---

### DELETE /api/pedidos/:id
Eliminar un pedido.

**Responses:**

| Código | Descripción |
|--------|-------------|
| 204 | Pedido eliminado |

(sin contenido)

| Código | Descripción |
|--------|-------------|
| 404 | Pedido no encontrado |

```json
{
  "statusCode": 404,
  "message": "Pedido con id 1 no encontrado",
  "error": "Not Found"
}
```

---

### PATCH /api/pedidos/:id/estado
Cambiar el estado de un pedido.

**RequestBody:**
```json
{
  "estado": "Aceptado"
}
```

**Estados válidos:** `Pendiente`, `Aceptado`, `Rechazado`

**Responses:**

| Código | Descripción |
|--------|-------------|
| 200 | Estado actualizado |

```json
{
  "id": 1,
  "estado": "Aceptado"
}
```

| Código | Descripción |
|--------|-------------|
| 404 | Pedido no encontrado |

```json
{
  "statusCode": 404,
  "message": "Pedido con id 1 no encontrado",
  "error": "Not Found"
}
```

---

## Disponibilidad (Próximamente)

Endpoints para verificar disponibilidad de recursos, equipos y laboratorios.

### POST /api/disponibilidad/verificar
Verifica la disponibilidad completa para un pedido.

**RequestBody:**
```json
{
  "fecha": "2026-05-15",
  "jornada": "Mañana",
  "laboratorioId": 1,
  "cantidadAlumnos": 30,
  "recursos": [
    { "recursoId": 1, "tipo": "equipo", "cantidad": 5 },
    { "recursoId": 2, "tipo": "material", "cantidad": 10 }
  ]
}
```

**ResponseBody:**
```json
{
  "laboratorio": {
    "disponible": true,
    "nombre": "Laboratorio de Química",
    "capacidadMaxima": 30,
    "capacidadSuficiente": true,
    "motivo": null
  },
  "equipos": [
    {
      "id": "1",
      "nombre": "Microscopio",
      "solicitado": 5,
      "disponible": 3,
      "suficiente": false,
      "estado": "disponible",
      "edificio": "Edificio Central",
      "esMovible": true
    }
  ],
  "materiales": [
    {
      "id": "2",
      "nombre": "Tubos de ensayo",
      "solicitado": 10,
      "stockActual": 50,
      "suficiente": true
    }
  ],
  "reactivos": [
    {
      "id": "3",
      "nombre": "Etanol",
      "solicitado": 5,
      "stockActual": 20,
      "suficiente": true,
      "requierePreparacion": false,
      "unidad": "litros"
    }
  ],
  "esAprobable": false,
  "erroresCriticos": ["No hay suficientes equipos"],
  "advertencias": []
}
```

| Código | Descripción |
|--------|-------------|
| 200 | Verificación completada |
| 400 | Datos inválidos |

---

### GET /api/disponibilidad/laboratorio/:id
Verifica disponibilidad de un laboratorio específico.

**Query params:**
- `fecha`: string (obligatorio)
- `jornada`: string (obligatorio)

**ResponseBody:**
```json
{
  "disponible": true,
  "nombre": "Laboratorio de Química",
  "capacidadMaxima": 30,
  "capacidadSuficiente": true,
  "motivo": null
}
```

| Código | Descripción |
|--------|-------------|
| 200 | Laboratorio disponible |
| 404 | Laboratorio no encontrado |

---

### GET /api/disponibilidad/equipos
Lista equipos disponibles para una fecha y jornada.

**Query params:**
- `fecha`: string (obligatorio)
- `jornada`: string (obligatorio)

**ResponseBody:**
```json
{
  "equipos": [
    {
      "id": 1,
      "nombre": "Microscopio",
      "estado": "disponible",
      "edificio": "Edificio Central",
      "esMovible": true,
      "disponible": true
    }
  ]
}
```

| Código | Descripción |
|--------|-------------|
| 200 | Lista de equipos |

---

### GET /api/disponibilidad/stock
Lista stock de recursos (materiales/reactivos) disponibles.

**Query params:**
- `tipo`: string ("material" | "reactivo") (obligatorio)
- `fecha`: string (obligatorio)
- `jornada`: string (obligatorio)

**ResponseBody:**
```json
{
  "recursos": [
    {
      "id": 1,
      "nombre": "Tubos de ensayo",
      "stockActual": 50,
      "reservado": 10,
      "disponible": 40,
      "suficiente": true
    }
  ]
}
```

| Código | Descripción |
|--------|-------------|
| 200 | Lista de recursos |
| 400 | Tipo inválido |

---

### POST /api/disponibilidad/laboratorio/validar
Valida que un laboratorio tenga capacidad suficiente.

**RequestBody:**
```json
{
  "laboratorioId": 1,
  "cantidadAlumnos": 30,
  "fecha": "2026-05-15",
  "jornada": "Mañana"
}
```

**ResponseBody:**
```json
{
  "valido": true,
  "capacidadMaxima": 30,
  "capacidadSuficiente": true,
  "motivo": null
}
```

| Código | Descripción |
|--------|-------------|
| 200 | Validación completada |
| 404 | Laboratorio no encontrado |

---

## Stock (Próximamente)

Endpoints para gestión de stock de materiales y reactivos.

### GET /api/stock
Obtener todo el stock disponible.

**Response:**
```json
[
  {
    "recursoId": 1,
    "cantidadActual": 50,
    "recurso": {
      "id": 1,
      "nombre": "Tubos de ensayo",
      "tipo": { "id": 2, "nombre": "material" },
      "edificio": { "id": 1, "nombre": "Edificio de Ciencias" }
    }
  }
]
```

| Código | Descripción |
|--------|-------------|
| 200 | Lista de stock |

---

### GET /api/stock/:recursoId
Obtener stock de un recurso específico.

**Response:**
```json
{
  "recursoId": 1,
  "cantidadActual": 50,
  "recurso": { "id": 1, "nombre": "Tubos de ensayo", "tipo": { "id": 2, "nombre": "material" } }
}
```

| Código | Descripción |
|--------|-------------|
| 200 | Stock del recurso |
| 404 | Recurso no encontrado |

---

### GET /api/stock/tipo/:tipo
Obtener stock por tipo (material o reactivo).

**Path params:**
- `tipo`: "material" | "reactivo"

**Response:**
```json
[
  { "recursoId": 1, "cantidadActual": 50, "recurso": { "id": 1, "nombre": "Tubos de ensayo" } }
]
```

| Código | Descripción |
|--------|-------------|
| 200 | Lista de stock por tipo |
| 400 | Tipo inválido |

---

### POST /api/stock/movimiento
Registrar un movimiento de stock.

**RequestBody:**
```json
{
  "recursoId": 1,
  "cantidad": 20,
  "tipo": "ingreso"
}
```

**tipo válido:** `ingreso`, `uso`, `descarte`

**Response:**
```json
{
  "id": 1,
  "recursoId": 1,
  "cantidad": 20,
  "tipo": "ingreso",
  "fecha": "2026-05-15T10:30:00.000Z"
}
```

| Código | Descripción |
|--------|-------------|
| 201 | Movimiento registrado |
| 400 | Datos inválidos |
| 404 | Recurso no encontrado |

---

### GET /api/stock/:recursoId/historial
Obtener historial de movimientos de un recurso.

**Response:**
```json
[
  { "id": 1, "recursoId": 1, "cantidad": 20, "tipo": "ingreso", "fecha": "2026-05-15T10:30:00.000Z" },
  { "id": 2, "recursoId": 1, "cantidad": 5, "tipo": "uso", "fecha": "2026-05-16T14:00:00.000Z" }
]
```

| Código | Descripción |
|--------|-------------|
| 200 | Historial de movimientos |
| 404 | Recurso no encontrado |

---

## Notas

- Todos los endpoints retornan errores de validación con formato `class-validator` cuando los datos no son válidos.
- Los `findAll` de Edificio, Laboratorio, TipoRecurso, Recurso, Equipo y Docente devuelven directamente un array (sin objeto `data`).
- Solo Pedido `findAll` devuelve `{ data, meta }`.
- Las respuestas de `create` y `update` incluyen las relaciones definidas en los services.
- Los IDs en las URLs son números enteros (`:id` se reemplaza por el valor numérico).