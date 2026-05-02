# Gestión de Stock

## 1. Objetivo

Documentar la gestión de stock de materiales y reactivos en el sistema, incluyendo las tablas necesarias, endpoints y cálculos.

---

## 2. Tablas del DER

### Tabla `stock`
Control de cantidad disponible de materiales y reactivos.

| Campo | Tipo | Descripción |
|------|------|------------|
| id | PK | Identificador único |
| recurso_id | FK | Relación con Recurso |
| cantidad_actual | int | Cantidad disponible actualmente |

### Tabla `movimiento_stock`
Historial de movimientos de stock (ingreso, uso, descarte).

| Campo | Tipo | Descripción |
|------|------|------------|
| id | PK | Identificador único |
| recurso_id | FK | Relación con Recurso |
| tipo | varchar | Tipo de movimiento (ingreso / uso / descarte) |
| cantidad | int | Cantidad del movimiento |
| fecha | datetime | Fecha del movimiento |

---

## 3. Endpoints de Stock (Próximamente)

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
      "tipo": {
        "id": 2,
        "nombre": "material"
      },
      "edificio": {
        "id": 1,
        "nombre": "Edificio de Ciencias"
      }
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
  "recurso": {
    "id": 1,
    "nombre": "Tubos de ensayo",
    "tipo": { "id": 2, "nombre": "material" }
  }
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
  {
    "recursoId": 1,
    "cantidadActual": 50,
    "recurso": { "id": 1, "nombre": "Tubos de ensayo" }
  }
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
  {
    "id": 1,
    "recursoId": 1,
    "cantidad": 20,
    "tipo": "ingreso",
    "fecha": "2026-05-15T10:30:00.000Z"
  },
  {
    "id": 2,
    "recursoId": 1,
    "cantidad": 5,
    "tipo": "uso",
    "fecha": "2026-05-16T14:00:00.000Z"
  }
]
```

| Código | Descripción |
|--------|-------------|
| 200 | Historial de movimientos |
| 404 | Recurso no encontrado |

---

## 4. Cálculos de Disponibilidad

### Stock Disponible
```
stock_disponible = cantidad_actual - SUM(cantidad_reservada)
```

Donde `cantidad_reservada` viene de `reserva_recurso` para pedidos con estado="Aceptado" en la fecha y jornada especificadas.

### Suficiencia
```
suficiente = stock_disponible >= solicitado
```

---

## 5. Integración con Disponibilidad

Cuando se verifica disponibilidad de un pedido:

1. Se consulta `stock` para obtener cantidad_actual
2. Se consulta `reserva_recurso` para obtener lo reservado
3. Se calcula: `disponible = cantidad_actual - reservado`

---

## 6. Estados Pendientes

- [ ] Crear entidad Stock en backend
- [ ] Crear entidad MovimientoStock en backend
- [ ] Implementar endpoints de stock
- [ ] Integrar con verificación de disponibilidad
- [ ] Actualizar stock al aprobar pedido

---

## 7. Middlewares Existentes

El backend ya cuenta con middlewares de validación:

| Middleware | Ubicación | Función |
|------------|-----------|--------|
| ValidateEntityExistsMiddleware | common/middlewares | Valida que una entidad exista por ID |
| ValidateForeignKeyMiddleware | common/middlewares | Valida FK en POST/PUT |

### Middlewares a Desarrollar para Stock

| Middleware | Ruta | Función |
|-----------|------|---------|
| ValidateStockRecursoMiddleware | stock/* | Valida que recurso tenga stock configurado |
| ValidateMovimientoStockMiddleware | stock/movimiento | Valida cantidad y tipo de movimiento |
| ValidateStockSuficienteMiddleware | disponibilidad/* | Valida stock suficiente para solicitud |