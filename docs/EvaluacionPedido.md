# Evaluación de Pedidos

## 1. Objetivo

Documentar los endpoints necesarios para evaluar y gestionar el estado de los pedidos desde la página de evaluación, incluyendo verificación de disponibilidad y guardado de cambios por campo.

---

## 2. Resumen de Tareas

| # | Tarea | Descripción | Estado |
|---|-------|-------------|--------|
| 1 | Agregar columna `esMovible` a tabla `equipo` | Define si el equipo puede moverse entre laboratories | ✅ Completado |
| 2 | Agregar columna `requierePreparacion` a tabla `recurso` | Define si el reactivo necesita preparación | ✅ Completado |
| 3 | Agregar columna `unidad` a tabla `recurso` | Unidad de medida del recurso | ✅ Completado |
| 4 | Crear tabla `reserva_laboratorio` | Seguimiento de laboratorios reservados | ⏳ Pendiente |
| 5 | Crear tabla `reserva_equipo` | Seguimiento de equipos reservados | ⏳ Pendiente |
| 6 | Crear tabla `reserva_recurso` | Seguimiento de materiales y reactivos reservados | ⏳ Pendiente |
| 7 | Implementar módulo disponibilidad | Módulo que consume Stock para verificación | ⏳ Pendiente |
| 8 | Implementar endpoints de guardado por campo | Guardar cambios individuales en evaluación | ✅ Completado |
| 9 | Integrar Disponibilidad con Stock | POST /disponibilidad/verificar consume StockService | ⏳ Pendiente |
| 10 | Validar cantidad contra stock | Validar cantidad solicitada contra stock disponible en evaluación | ⏳ Pendiente |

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
Cambiar el estado de un pedido (aprobar, rechazar).

**RequestBody:**
```json
{
  "estado": "Aceptado"
}
```

**Estados válidos:** `Pendiente`, `En curso`, `Aceptado`, `Rechazado`

### Transiciones válidas

| Estado Actual | Nuevo Estado | ¿Permitida? |
|--------------|--------------|-------------|
| Pendiente | En Curso | ✓ Sí |
| En Curso | Aceptado | ✓ Sí |
| En Curso | Rechazado | ✓ Sí |
| Cualquiera | Aceptado directo | ✗ No |
| Cualquiera | Rechazado directo | ✗ No |
| Cualquiera | Pendiente | ✗ No |

### Edición válida por estado

| Estado | ¿Editable? |
|--------|------------|
| Pendiente | ✓ Sí |
| En Curso | ✓ Sí |
| Aceptado | ✗ No |
| Rechazado | ✗ No |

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

## 7. Endpoints de Guardado por Campo

Estos endpoints permiten guardar cambios individualmente en la página de evaluación.

### 7.1 Guardar Laboratorio

**PUT /api/pedidos/:id/evaluacion/laboratorio**

RequestBody:
```json
{
  "laboratorioId": 1
}
```

Response:
```json
{
  "success": true,
  "laboratorio": {
    "id": 1,
    "nombre": "Laboratorio de Química 1",
    "capacidad": 30
  }
}
```

---

### 7.2 Guardar Cantidad de Equipo

**PUT /api/pedidos/:id/evaluacion/equipos/:equipoId**
> **Validación:** Verifica stock disponible y que el recurso sea de tipo "equipo". Lanza 400 si no coincide o excede stock.

RequestBody:
```json
{
  "cantidad": 5
}
```

Response:
```json
{
  "success": true,
  "equipo": {
    "id": "1",
    "nombre": "Microscopio",
    "cantidad": 5
  }
}
```

---

### 7.3 Guardar Cantidad de Material

**PUT /api/pedidos/:id/evaluacion/materiales/:materialId**
> **Validación:** Verifica stock disponible en StockService. Lanza 400 si cantidad > stock disponible.

RequestBody:
```json
{
  "cantidad": 10
}
```

Response:
```json
{
  "success": true,
  "material": {
    "id": "2",
    "nombre": "Tubos de ensayo",
    "cantidad": 10
  }
}
```

---

### 7.4 Guardar Cantidad de Reactivo

**PUT /api/pedidos/:id/evaluacion/reactivos/:reactivoId**
> **Validación:** Verifica stock disponible en StockService. Lanza 400 si cantidad > stock disponible.

RequestBody:
```json
{
  "cantidad": 3
}
```

Response:
```json
{
  "success": true,
  "reactivo": {
    "id": "3",
    "nombre": "Ácido clorhídrico",
    "cantidad": 3
  }
}
```

---

### 7.5 Eliminar Equipo del Pedido

**DELETE /api/pedidos/:id/evaluacion/equipos/:equipoId**
> **Validación:** Verifica que el recurso sea de tipo "equipo". Lanza 400 si no coincide.

Response:
```json
{
  "success": true,
  "message": "Equipo eliminado del pedido"
}
```

---

### 7.6 Eliminar Material del Pedido

**DELETE /api/pedidos/:id/evaluacion/materiales/:materialId**
> **Validación:** Verifica que el recurso sea de tipo "material". Lanza 400 si no coincide.

Response:
```json
{
  "success": true,
  "message": "Material eliminado del pedido"
}
```

---

### 7.7 Eliminar Reactivo del Pedido

**DELETE /api/pedidos/:id/evaluacion/reactivos/:reactivoId**
> **Validación:** Verifica que el recurso sea de tipo "reactivo". Lanza 400 si no coincide.

Response:
```json
{
  "success": true,
  "message": "Reactivo eliminado del pedido"
}
```

---

### 7.8 Guardar Justificación

**PUT /api/pedidos/:id/evaluacion/justificacion**

RequestBody:
```json
{
  "justificacion": "El laboratorio no tiene capacidad suficiente para 30 alumnos"
}
```

Response:
```json
{
  "success": true,
  "justificacion": "El laboratorio no tiene capacidad suficiente para 30 alumnos"
}
```

---

## 8. Endpoints de Disponibilidad (Próximamente)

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

## 9. Cálculos de Disponibilidad

### Laboratorio disponible
```
COUNT(*) = 0 en reserva_laboratorio para fecha + jornada
```

### Equipos disponibles
```
equipos_disponibles = equipo WHERE estado='disponible' MINUS reserva_equipo para fecha + jornada
```

### Stock disponible
**Este cálculo consume el módulo Stock internamente.** Ver stock.md línea 180 para la fórmula completa.

```
stock_disponible = Stock.cantidadActual - SUM(cantidad_reservada)
```

> **Nota:** La verificación de disponibilidad consulta `StockService.getStock()` del módulo stock para obtener el stock actual, y resta las cantidades reservadas en `reserva_recurso` para la fecha y jornada especificadas.

---

## 10. Flujo de Frontend

### 10.1 Cargar Pedido
1. Frontend llama a `GET /api/pedidos/:id`
2. Muestra información general del pedido (DetallesGenerales)
3. Muestra verificación de disponibilidad (PanelDisponibilidad)

### 10.2 Modificar Laboratorio
1. Usuario selecciona un laboratorio del dropdown
2. Se marca como "sin guardar" (estado local)
3. Usuario presiona "Guardar cambio"
4. Frontend llama a `PUT /api/pedidos/:id/evaluacion/laboratorio`
5. Se recalcula la verificación de disponibilidad

### 10.3 Modificar Recursos (Equipos/Materiales/Reactivos)
1. Usuario modifica cantidad de un recurso
2. Se marca como "sin guardar" (Set interno por recurso)
3. Usuario presiona "Guardar cambio" en ese recurso específico
4. Frontend llama a `PUT /api/pedidos/:id/evaluacion/equipos/:equipoId` (según corresponda)
5. Se recalcula la verificación de disponibilidad

### 10.4 Eliminar Recurso
1. Usuario presiona "Eliminar" en un recurso
2. Se elimina del estado local y se marca como "sin guardar"
3. Frontend llama a `DELETE /api/pedidos/:id/evaluacion/equipos/:equipoId`
4. Se recalcula la verificación de disponibilidad

### 10.5 Aprobar Pedido
1. Solo se habilita si:
   - No hay errores de disponibilidad (`esAprobable = true`)
   - No hay cambios sin guardar
2. Usuario presiona "Aprobar Pedido"
3. Frontend muestra diálogo de confirmación
4. Usuario confirma
5. Frontend llama a `PATCH /api/pedidos/:id/estado` con `estado: "Aceptado"`
6. Se redirige al detalle del pedido

### 10.6 Rechazar Pedido
1. Se habilita si no hay cambios sin guardar (puede rechazar aunque haya errores)
2. Usuario presiona "Rechazar Pedido"
3. Frontend muestra diálogo de confirmación (puede pedir justificación al confirmar)
4. Usuario confirma
5. Frontend llama a `PATCH /api/pedidos/:id/estado` con `estado: "Rechazado"`
6. Se redirige al detalle del pedido

### 10.7 Control de Cambios Sin Guardar
- Cada campo (laboratorio, cada recurso) tiene su propio estado de "sin guardar"
- Mientras haya algún campo sin guardar, los botones de aprobar/rechazar están deshabilitados
- El botón de rechazar siempre está habilitado para aprobar aunque haya errores de disponibilidad

---

## 11. Orden de Implementación

### Fase 1: Alteración de tablas
1. Agregar `es_movible` a tabla `equipo` ✅
2. Agregar `requiere_preparacion` y `unidad` a tabla `recurso` ✅

### Fase 2: Middlewares de Evaluación

**Archivo:** `backend/src/modules/pedido/pedido.middlewares.ts`

| Middleware | Propósito |
|----------|----------|
| `ValidatePedidoExistsMiddleware` | Verifica existencia del pedido |
| `ValidatePedidoEditableMiddleware` | Valida edición según estado |
| `ValidateTransicionEstadoMiddleware` | Valida transiciones de estado |
| `ValidateRecursosMiddleware` | Valida recursos existen |

**Registro en PedidoModule:**
```typescript
// pedido.module.ts
.apply(ValidatePedidoExistsMiddleware)   // GET, PUT, PATCH, DELETE /pedidos/:id
.apply(ValidatePedidoEditableMiddleware)   // PUT /pedidos/:id
.apply(ValidateTransicionEstadoMiddleware)   // PATCH /pedidos/:id/estado
```

### Fase 3: Endpoints de guardado
3. Implementar `PUT /pedidos/:id/evaluacion/laboratorio`
4. Implementar `PUT /pedidos/:id/evaluacion/equipos/:equipoId`
5. Implementar `PUT /pedidos/:id/evaluacion/materiales/:materialId`
6. Implementar `PUT /pedidos/:id/evaluacion/reactivos/:reactivoId`
7. Implementar `DELETE /pedidos/:id/evaluacion/equipos/:equipoId`
8. Implementar `DELETE /pedidos/:id/evaluacion/materiales/:materialId`
9. Implementar `DELETE /pedidos/:id/evaluacion/reactivos/:reactivoId`
10. Implementar `PUT /pedidos/:id/evaluacion/justificacion`

### Fase 4: Endpoints de disponibilidad
11. Implementar `POST /disponibilidad/verificar` (consume StockService)
12. Implementar `GET /disponibilidad/laboratorio/:id`
13. Implementar `GET /disponibilidad/equipos`
14. Crear tablas de reserva: `reserva_laboratorio`, `reserva_equipo`, `reserva_recurso`

### Fase 3: Endpoints de guardado
6. Implementar `PUT /pedidos/:id/evaluacion/laboratorio`
7. Implementar `PUT /pedidos/:id/evaluacion/equipos/:equipoId`
8. Implementar `PUT /pedidos/:id/evaluacion/materiales/:materialId`
9. Implementar `PUT /pedidos/:id/evaluacion/reactivos/:reactivoId`
10. Implementar `DELETE /pedidos/:id/evaluacion/equipos/:equipoId`
11. Implementar `DELETE /pedidos/:id/evaluacion/materiales/:materialId`
12. Implementar `DELETE /pedidos/:id/evaluacion/reactivos/:reactivoId`
13. Implementar `PUT /pedidos/:id/evaluacion/justificacion`

### Fase 4: Endpoints de disponibilidad
14. Implementar `POST /disponibilidad/verificar` (consume StockService)
15. Implementar `GET /disponibilidad/laboratorio/:id`
16. Implementar `GET /disponibilidad/equipos`
17. Crear tablas de reserva: `reserva_laboratorio`, `reserva_equipo`, `reserva_recurso`

---

## 12. Middlewares Existentes

El backend ya cuenta con middlewares de validación:

| Middleware | Ubicación | Función |
|------------|-----------|--------|
| ValidateEntityExistsMiddleware | common/middlewares | Valida que una entidad exista por ID |
| ValidateForeignKeyMiddleware | common/middlewares | Valida FK en POST/PUT |
| ValidatePedidoRelationsMiddleware | modules/pedido | Valida relaciones al crear pedido |

### Middlewares a Desarrollar

Para los endpoints de evaluación:

| Middleware | Ruta | Función |
|-----------|------|---------|
| ValidateLaboratorioReservaMiddleware | disponibilidad/* | Valida laboratorio para reserva |
| ValidateRecursoExistsMiddleware | recursos/* | Valida que recurso exista |
| ValidateStockMiddleware | stock/* | Valida stock suficiente |
| ValidateEvaluacionCambiosMiddleware | evaluacion/* | Valida cambios en evaluación |

---

## 13. Estados del Frontend

### EvaluacionPedido.tsx (useState)
| Estado | Tipo | Descripción |
|--------|------|-------------|
| loading | boolean | Indicador de carga |
| pedido | PedidoResponse | Datos del pedido |
| laboratorios | Laboratorio[] | Lista de laboratorios disponibles |
| laboratorio | string | Laboratorio seleccionado |
| justificacion | string | Texto de justificación |
| equiposEditados | RecursoItem[] | Equipos con ediciones locales |
| materialesEditados | RecursoItem[] | Materiales con ediciones locales |
| reactivosEditados | RecursoItem[] | Reactivos con ediciones locales |
| hayCambiosSinGuardar | boolean | Indica si hay cambios sin guardar |
| dialogAbierto | boolean | Control del diálogo de confirmación |
| accionPendiente | "aprobado" \| "rechazado" \| null | Acción seleccionada |
| mensajeGuardado | string | Mensaje de éxito/error |

### RecursosEditables.tsx (useState internos)
| Estado | Tipo | Descripción |
|--------|------|-------------|
| equipos | RecursoItem[] | Equipos con cambios locales |
| materiales | RecursoItem[] | Materiales con cambios locales |
| reactivos | RecursoItem[] | Reactivos con cambios locales |
| guardandoId | string \| null | ID del recurso que se está guardando |
| sinGuardar | Set<string> | Set de recursos con cambios sin guardar |

### SelectorLaboratorio.tsx (useState internos)
| Estado | Tipo | Descripción |
|--------|------|-------------|
| laboratorio | string | Laboratorio seleccionado |
| sinGuardar | boolean | Indica si hay cambios sin guardar |
| guardando | boolean | Indicador de guardado |

### JustificacionEvaluacion.tsx (useState internos)
| Estado | Tipo | Descripción |
|--------|------|-------------|
| justificacion | string | Texto de justificación |