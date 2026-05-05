# Gestión de Tareas de Preparación

## 1. Objetivo

Documentar los endpoints necesarios para gestionar las tareas de preparación de pedidos, permitiendo crear, modificar, completar y eliminar tareas asociadas a un pedido.

---

## 2. Resumen de Tareas

| # | Tarea | Descripción |
|---|-------|-------------|
| 1 | Crear tabla `tarea` | Almacenar tareas de preparación asociadas a pedidos |
| 2 | Implementar endpoints CRUD de tareas | Endpoints para gestionar tareas |
| 3 | Integrar con historial de pedidos | Registrar cambios en historial |

---

## 3. Tablas del DER

### Tabla `tarea`
Checklist de preparación para cada pedido.

| Campo | Tipo | Descripción |
|------|------|------------|
| id | PK | Identificador único |
| pedido_id | FK | Relación con Pedido |
| descripcion | varchar(300) | Descripción de la tarea |
| estado | varchar(20) | Estado de la tarea (pendiente / completada) |

---

## 4. Endpoints de Tareas (Próximamente)

### GET /api/tareas/pedido/:pedidoId
Obtener todas las tareas de un pedido.

**Response:**
```json
[
  {
    "id": 1,
    "pedidoId": 42,
    "descripcion": "Preparar solución de ácido salicílico (50 mL)",
    "estado": "pendiente"
  },
  {
    "id": 2,
    "pedidoId": 42,
    "descripcion": "Verificar stock de anhídrido acético",
    "estado": "completada"
  }
]
```

| Código | Descripción |
|--------|-------------|
| 200 | Lista de tareas |
| 404 | Pedido no encontrado |

---

### POST /api/tareas
Crear una nueva tarea.

**RequestBody:**
```json
{
  "pedidoId": 42,
  "descripcion": "Nueva tarea de preparación"
}
```

**Response:**
```json
{
  "id": 11,
  "pedidoId": 42,
  "descripcion": "Nueva tarea de preparación",
  "estado": "pendiente"
}
```

| Código | Descripción |
|--------|-------------|
| 201 | Tarea creada |
| 400 | Datos inválidos |
| 404 | Pedido no encontrado |

---

### PATCH /api/tareas/:id
Actualizar una tarea (cambiar descripción o estado).

**RequestBody:**
```json
{
  "descripcion": "Nueva descripción",
  "estado": "completada"
}
```

**Response:**
```json
{
  "id": 1,
  "pedidoId": 42,
  "descripcion": "Nueva descripción",
  "estado": "completada"
}
```

| Código | Descripción |
|--------|-------------|
| 200 | Tarea actualizada |
| 400 | Datos inválidos |
| 404 | Tarea no encontrada |

---

### POST /api/tareas/batch
Crear múltiples tareas para un pedido.

**RequestBody:**
```json
{
  "pedidoId": 42,
  "tareas": [
    { "descripcion": "Tarea 1" },
    { "descripcion": "Tarea 2" },
    { "descripcion": "Tarea 3" }
  ]
}
```

**Response:**
```json
[
  { "id": 11, "pedidoId": 42, "descripcion": "Tarea 1", "estado": "pendiente" },
  { "id": 12, "pedidoId": 42, "descripcion": "Tarea 2", "estado": "pendiente" },
  { "id": 13, "pedidoId": 42, "descripcion": "Tarea 3", "estado": "pendiente" }
]
```

| Código | Descripción |
|--------|-------------|
| 201 | Tareas creadas |
| 400 | Datos inválidos |
| 404 | Pedido no encontrado |

---

### PATCH /api/tareas/pedido/:pedidoId/batch-estado
Cambiar el estado de todas las tareas de un pedido.

**RequestBody:**
```json
{
  "estado": "completada"
}
```

**Response:**
```json
{
  "actualizadas": 10
}
```

| Código | Descripción |
|--------|-------------|
| 200 | Estados actualizados |
| 404 | Pedido no encontrado |

---

## 5. Cálculos de Progreso

### Porcentaje de completado
```
progreso = (tareas_completadas / total_tareas) * 100
```

### Estado de tareas
```
pendientes = total_tareas - completadas
```

---

## 7. Flujo de Uso en Frontend

### 7.1 Cargar Tareas
1. Frontend llama a `GET /api/tareas/pedido/:id`
2. Muestra lista de tareas con checkboxes

### 7.2 Crear Tarea
1. Usuario hace clic en "Nueva tarea"
2. Frontend abre diálogo para ingresar descripción
3. Usuario confirma
4. Frontend llama a `POST /api/tareas`
5. Backend crea tarea y registra en historial

### 7.3 Completar Tarea
1. Usuario hace clic en checkbox
2. Frontend llama a `PATCH /api/tareas/:id/estado`
3. Backend actualiza estado y registra en historial

### 7.4 Eliminar Tarea
1. Usuario hace clic en eliminar
2. Frontend llama a `DELETE /api/tareas/:id`
3. Backend elimina tarea

---

## 8. Swagger

Documentar la API con Swagger/OpenAPI para el módulo de tareas:

### Tags
```yaml
tags:
  - name: Tareas
    description: Endpoints para gestionar tareas de preparación de pedidos
```

### Endpoints a documentar

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | /api/tareas/pedido/{pedidoId} | Obtener todas las tareas de un pedido |
| POST | /api/tareas | Crear una nueva tarea |
| PATCH | /api/tareas/{id} | Actualizar una tarea |
| PATCH | /api/tareas/{id}/estado | Cambiar el estado de una tarea |
| DELETE | /api/tareas/{id} | Eliminar una tarea |
| POST | /api/tareas/batch | Crear múltiples tareas |

### Ejemplo de esquema Tarea
```yaml
components:
  schemas:
    Tarea:
      type: object
      properties:
        id:
          type: integer
          description: Identificador único de la tarea
        pedidoId:
          type: integer
          description: ID del pedido asociado
        descripcion:
          type: string
          maxLength: 300
          description: Descripción de la tarea
        estado:
          type: string
          enum: [pendiente, completada]
          description: Estado de la tarea
      required:
        - pedidoId
        - descripcion
        - estado

    TareaResponse:
      allOf:
        - $ref: '#/components/schemas/Tarea'
        - type: object
          properties:
            createdAt:
              type: string
              format: date-time
            updatedAt:
              type: string
              format: date-time
```

### Ejemplo de RequestBody para POST
```yaml
components:
  requestBodies:
    CreateTarea:
      content:
        application/json:
          schema:
            type: object
            required:
              - pedidoId
              - descripcion
            properties:
              pedidoId:
                type: integer
                example: 42
              descripcion:
                type: string
                example: "Preparar solución de ácido salicílico (50 mL)"
```

---

## 9. Estados Pendientes

- [x] Crear entidad Tarea en backend
- [x] Implementar GET /tareas/pedido/:pedidoId
- [x] Implementar POST /tareas
- [x] Implementar PATCH /tareas/:id
- [x] Implementar PATCH /tareas/:id/estado
- [x] Implementar DELETE /tareas/:id
- [x] Implementar POST /tareas/batch
- [x] Integrar con historial de pedidos
- [x] Tests unitarios para TareaService

---

## 10. Middlewares Existentes

El backend ya cuenta con middlewares de validación:

| Middleware | Ubicación | Función |
|------------|-----------|--------|
| ValidateEntityExistsMiddleware | common/middlewares | Valida que una entidad exista por ID |
| ValidateForeignKeyMiddleware | common/middlewares | Valida FK en POST/PUT |

### Middlewares a Desarrollar para Tareas

| Middleware | Ruta | Función |
|-----------|------|---------|
| ValidateTareaPedidoMiddleware | tareas/* | Valida que pedido exista |
| ValidateTareaEstadoMiddleware | tareas/:id/estado | Valida estado válido |
| ValidateTareaDescripcionMiddleware | tareas/* | Valida descripción no vacía |

---

## 11. Orden de Implementación

### Fase 1: Base de datos
1. Crear tabla `tarea` en la base de datos
2. Crear entidad Tarea en NestJS

### Fase 2: Endpoints básicos
3. Implementar GET /tareas/pedido/:pedidoId
4. Implementar POST /tareas
5. Implementar PATCH /tareas/:id/estado
6. Implementar DELETE /tareas/:id

### Fase 3: Endpoints avanzados
7. Implementar POST /tareas/batch

### Fase 4: Integración
9. Integrar con historial de pedidos
10. Integrar con verificación de disponibilidad