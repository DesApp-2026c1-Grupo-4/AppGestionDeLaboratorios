# Evaluación de Pedidos

## 1. Objetivo

Documentar los endpoints necesarios para evaluar y gestionar el estado de los pedidos desde la página de evaluación, incluyendo verificación de disponibilidad.

---

## 2. Resumen de Tareas

| # | Tarea | Descripción |
|---|-------|-------------|
| 1 | Agregar columna `esMovible` a tabla `equipo` | Define si el equipo puede moverse entre laboratorios |
| 2 | Agregar columna `requierePreparacion` a tabla `recurso` | Define si el reactivo necesita preparación |
| 3 | Agregar columna `unidad` a tabla `recurso` | Unidad de medida del recurso |
| 4 | Crear tabla `reserva_laboratorio` | Seguimiento de laboratorios reservados |
| 5 | Crear tabla `reserva_equipo` | Seguimiento de equipos reservados |
| 6 | Crear tabla `reserva_recurso` | Seguimiento de materiales y reactivos reservados |
| 7 | Implementar endpoints de disponibilidad | Endpoints para consultar disponibilidad |

---

## 3. Interfaces del Frontend

### 3.1 VerificacionLaboratorio
```typescript
interface VerificacionLaboratorio {
  disponible: boolean;
  nombre: string;
  capacidadMaxima: number;
  capacidadSuficiente: boolean;
}
```

### 3.2 VerificacionEquipo
```typescript
interface VerificacionEquipo {
  id: string;
  nombre: string;
  solicitado: number;
  disponible: number;
  suficiente: boolean;
  estado: string;
  edificio: string;
  esMovible: boolean;
}
```

### 3.3 VerificacionMaterial
```typescript
interface VerificacionMaterial {
  id: string;
  nombre: string;
  solicitado: number;
  stockActual: number;
  suficiente: boolean;
}
```

### 3.4 VerificacionReactivo
```typescript
interface VerificacionReactivo {
  id: string;
  nombre: string;
  solicitado: number;
  stockActual: number;
  suficiente: boolean;
  requierePreparacion: boolean;
  unidad: string;
}
```

### 3.5 VerificacionDisponibilidad
```typescript
interface VerificacionDisponibilidad {
  laboratorio: VerificacionLaboratorio;
  equipos: VerificacionEquipo[];
  materiales: VerificacionMaterial[];
  reactivos: VerificacionReactivo[];
  esAprobable: boolean;
  erroresCriticos: string[];
  advertencias: string[];
}
```

---

## 4. Cambios en Tablas Existentes

### Tabla `equipo`
| Campo | Tipo | Default | Descripción |
|-------|------|---------|-----------|
| es_movible | boolean | true | Indica si el equipo puede transferirse a otro laboratorio |

### Tabla `recurso`
| Campo | Tipo | Default | Descripción |
|-------|------|---------|-----------|
| requiere_preparacion | boolean | false | Indica si requiere preparación previa |
| unidad | varchar(20) | 'unidades' | Unidad de medida (ml, g, unidades, piezas) |

---

## 5. Tablas de Reserva

### reserva_laboratorio
| Campo | Tipo | Descripción |
|------|------|------------|
| id | PK | Identificador único |
| pedido_id | FK | Relación con Pedido |
| laboratorio_id | FK | Relación con Laboratorio |
| fecha | date | Fecha de la reserva |
| hora_inicio | time | Hora de inicio |
| hora_fin | time | Hora de fin |

### reserva_equipo
| Campo | Tipo | Descripción |
|------|------|------------|
| id | PK | Identificador único |
| pedido_id | FK | Relación con Pedido |
| equipo_id | FK | Relación con Equipo |

### reserva_recurso
| Campo | Tipo | Descripción |
|------|------|------------|
| id | PK | Identificador único |
| pedido_id | FK | Relación con Pedido |
| recurso_id | FK | Relación con Recurso |
| cantidad | int | Cantidad reservada |

---

## 6. Endpoints Existentes

### GET /api/pedidos/:id
Obtener detalle de un pedido para evaluar.

**Response:**
```json
{
  "id": 1,
  "fecha": "2026-05-15",
  "jornada": "Mañana",
  "actividad": "Práctica de Química Orgánica",
  "cantidadAlumnos": 30,
  "comentarios": "Necesito materiales para experimentos",
  "estado": "Pendiente",
  "docente": { "id": 1, "nombre": "Dr. Juan Pérez" },
  "laboratorio": {
    "id": 1,
    "nombre": "Laboratorio de Química 1",
    "capacidad": 30,
    "edificio": { "id": 1, "nombre": "Edificio de Ciencias", "ubicacion": "Campus Principal" }
  },
  "pedidoRecursos": [
    { "id": 1, "cantidad": 5, "recurso": { "id": 1, "nombre": "Microscopio", "tipo": { "id": 1, "nombre": "equipo" } } }
  ]
}
```

---

### PATCH /api/pedidos/:id/estado
Cambiar el estado de un pedido (aprobar, rechazar, modificar).

**RequestBody:**
```json
{
  "estado": "Aceptado"
}
```

** Estados válidos:** `Pendiente`, `En curso`, `Aceptado`, `Rechazado`

**Response:**
```json
{
  "id": 1,
  "estado": "Aceptado",
  ...
}
```

| Código | Descripción |
|--------|-------------|
| 200 | Estado actualizado |
| 400 | Estado inválido |
| 404 | Pedido no encontrado |

---

## 7. Endpoints de Disponibilidad (Próximamente)

### POST /api/disponibilidad/verificar
Verifica la disponibilidad completa para aprobar un pedido.

**Tablas consultadas:** reserva_laboratorio, reserva_equipo, reserva_recurso, stock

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

**Response:**
```json
{
  "laboratorio": { "disponible": true, "nombre": "Laboratorio de Química 1", "capacidadMaxima": 30, "capacidadSuficiente": true },
  "equipos": [ { "id": "1", "nombre": "Microscopio", "solicitado": 5, "disponible": 8, "suficiente": true, "estado": "disponible", "edificio": "Edificio de Ciencias", "esMovible": true } ],
  "materiales": [ { "id": "2", "nombre": "Tubos de ensayo", "solicitado": 10, "stockActual": 50, "suficiente": true } ],
  "reactivos": [],
  "esAprobable": true,
  "erroresCriticos": [],
  "advertencias": []
}
```

---

### GET /api/disponibilidad/laboratorio/:id
Verifica disponibilidad de laboratorio.

**Query params:** fecha, jornada

**Response:**
```json
{ "disponible": true, "nombre": "Laboratorio de Química 1", "capacidadMaxima": 30, "capacidadSuficiente": true, "motivo": null }
```

---

### GET /api/disponibilidad/equipos
Lista equipos disponibles.

**Query params:** fecha, jornada

**Response:**
```json
{ "equipos": [ { "id": 1, "nombre": "Microscopio", "estado": "disponible", "edificio": "Edificio de Ciencias", "esMovible": true, "disponible": true } ] }
```

---

### GET /api/disponibilidad/stock
Lista stock de recursos.

**Query params:** tipo, fecha, jornada

**Response:**
```json
{ "recursos": [ { "id": 1, "nombre": "Tubos de ensayo", "stockActual": 50, "reservado": 10, "disponible": 40, "suficiente": true } ] }
```

---

## 8. Cálculos de Disponibilidad

### Laboratorio disponible
```
COUNT(*) = 0 en reserva_laboratorio para fecha + jornada
```

### Equipos disponibles
```
equipos_disponibles = equipo WHERE estado='disponible' MINUS reserva_equipo para fecha + jornada
```

### Stock disponible
```
stock_disponible = cantidad_actual - SUM(cantidad_reservada)
donde cantidad_reservada viene de reserva_recurso
```

---

## 9. Flujo de Evaluación

### 9.1 Cargar Pedido
1. Frontend llama a `GET /api/pedidos/:id`
2. Muestra información del pedido

### 9.2 Verificar Disponibilidad
1. Frontend muestra recursos solicitados
2. (Próximamente) Llama a `POST /api/disponibilidad/verificar`

### 9.3 Cambiar Estado
1. Usuario selecciona acción (Aceptar/Rechazar/Modificar)
2. Frontend llama a `PATCH /api/pedidos/:id/estado`
3. Backend actualiza estado
4. Frontend muestra feedback y redirige

---

## 10. Orden de Implementación

### Fase 1: Alteración de tablas
1. Agregar `es_movible` a tabla `equipo`
2. Agregar `requiere_preparacion` y `unidad` a tabla `recurso`

### Fase 2: Creación de tablas
3. Crear `reserva_laboratorio`
4. Crear `reserva_equipo`
5. Crear `reserva_recurso`

### Fase 3: Endpoints
6. Implementar `POST /disponibilidad/verificar`
7. Implementar `GET /disponibilidad/laboratorio/:id`
8. Implementar `GET /disponibilidad/equipos`
9. Implementar `GET /disponibilidad/stock`

---

## 11. Middlewares Existentes

El backend ya cuenta con middlewares de validación:

| Middleware | Ubicación | Función |
|------------|-----------|--------|
| ValidateEntityExistsMiddleware | common/middlewares | Valida que una entidad exista por ID |
| ValidateForeignKeyMiddleware | common/middlewares | Valida FK en POST/PUT |
| ValidatePedidoRelationsMiddleware | modules/pedido | Valida relaciones al crear pedido |

### Middlewares a Desarrollar

Para los endpoints de disponibilidad:

| Middleware | Ruta | Función |
|-----------|------|---------|
| ValidateLaboratorioReservaMiddleware | disponibilidad/* | Valida laboratorio para reserva |
| ValidateRecursoExistsMiddleware | recursos/* | Valida que recurso exista |
| ValidateStockMiddleware | stock/* | Valida stock suficiente |