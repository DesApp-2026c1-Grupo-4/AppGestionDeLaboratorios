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

**Evaluación de Pedidos consume StockService:**

El módulo de disponibilidad (evaluación de pedidos) consume internamente `StockService.getStock()` para obtener las cantidades disponibles.

Flux:
```
EvaluacionPedido → POST /disponibilidad/verificar
                          │
                          ▼
                    DisponibilidadService
                          │
                    StockService.getStock()  ← obtiene cantidad_actual
                    ReservaService.getReservas()  ← obtiene cantidad_reservada
                          │
                          ▼
                    disponible = cantidad_actual - reservado
```

> Ver EvaluacionPedido.md para más detalles sobre el flujo.

---

## 6. Estados Completados

- [x] Crear entidad Stock en backend
- [x] Crear entidad MovimientoStock en backend
- [x] Implementar endpoints de stock
- [x] Evaluación consume StockService (integrado en módulo disponibilidad)
- [ ] Actualizar stock al aprobar pedido

## 7. Archivos Implementados

### Entidades
- `backend/src/modules/stock/stock.entity.ts` - Entidad Stock
- `backend/src/modules/stock/movimiento-stock.entity.ts` - Entidad MovimientoStock

### DTOs
- `backend/src/modules/stock/dto/stock.dto.ts` - DTOs para stock y movimientos

### Servicio y Controlador
- `backend/src/modules/stock/stock.service.ts` - Lógica de negocio
- `backend/src/modules/stock/stock.controller.ts` - Endpoints REST

### Módulo
- `backend/src/modules/stock/stock.module.ts` - Módulo NestJS con configuración de middlewares

---

## 8. Middlewares de Stock Implementados

| Middleware | Ubicación | Función |
|-----------|----------|---------|
| ValidateStockRecursoMiddleware | stock/middlewares | Valida que recurso exista. Permite ingreso sin stock (crea uno nuevo). Bloquea uso/descarte si no hay stock |
| ValidateMovimientoStockMiddleware | stock/middlewares | Valida cantidad > 0 y tipo de movimiento válido |
| ValidateStockSuficienteMiddleware | stock/middlewares | Valida stock suficiente para uso/descarte. Permite ingreso sin stock existente |
| ValidateStockExistsMiddleware | stock/middlewares | Valida que exista stock para el recurso |
| RecursoExistsMiddleware | stock/middlewares | Valida que el recurso exista (para historial, sin requerir stock) |

**Flujo de validación por endpoint:**
- `/stock/:recursoId`: Requiere stock configurado
- `/stock/:recursoId/historial`: Solo requiere que el recurso exista (no necesita stock)
- `/stock/movimiento` (ingreso): Permite recurso sin stock (crea uno nuevo)
- `/stock/movimiento` (uso/descarte): Requiere stock existente y cantidad suficiente

**Ubicación**: `backend/src/modules/stock/middlewares/stock.middleware.ts`

## 9. Pruebas y Validación

Para probar los endpoints de stock:

1. Iniciar el servidor: `npm run dev` (en backend)
2. Acceder a Swagger: `http://localhost:3000/api`
3. Ejecutar los siguientes casos de prueba:

### Casos de Prueba

| Endpoint | Método | Descripción | Resultado Esperado |
|----------|--------|-------------|-------------------|
| /stock | GET | Obtener todo el stock | 200 - Lista de stocks |
| /stock/4 | GET | Stock de recurso específico | 200 - Stock existente |
| /stock/999 | GET | Stock de recurso sin stock | 404 - Stock no encontrado |
| /stock/tipo/material | GET | Stock por tipo material | 200 - Lista de materiales |
| /stock/tipo/reactivo | GET | Stock por tipo reactivo | 200 - Lista de reactivos |
| /stock/tipo/invalido | GET | Tipo inválido | 400 - Tipo inválido |
| /stock/movimiento | POST | Registro de ingreso | 201 - Movimiento creado |
| /stock/4/historial | GET | Historial de movimientos | 200 - Lista de movimientos (no requiere stock configurado) |
| /stock/1/historial | GET | Historial sin stock | 200 - Lista vacía (solo requiere que recurso exista) |