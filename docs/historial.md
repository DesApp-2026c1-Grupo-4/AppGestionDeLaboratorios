# Historial de Cambios de Pedidos

## 1. Objetivo

Documentar los endpoints necesarios para gestionar el historial de cambios de pedidos, permitiendo registrar y visualizar todos los cambios realizados en un pedido a lo largo de su ciclo de vida.

---

## 2. Resumen de Tareas

| # | Tarea | Descripción |
|---|-------|-------------|
| 1 | Crear tabla `historial_pedido` | Almacenar registros de cambios asociados a pedidos |
| 2 | Implementar obtener historial por pedido | Endpoint para obtener el historial de un pedido |
| 3 | Integrar con otros módulos | Registrar automáticamente cambios desde módulos relacionados |

---

## 3. Tablas del DER

### Tabla `historial_pedido`
Registro de cambios de un pedido.

| Campo | Tipo | Descripción |
|------|------|------------|
| id | PK | Identificador único |
| pedido_id | FK | Relación con Pedido |
| fecha | datetime | Fecha del cambio |
| tipo_cambio | varchar(30) | Tipo de cambio realizado |
| descripcion | varchar(500) | Descripción del cambio |

### Tipos de Cambio

| Tipo | Descripción |
|------|-------------|
| creacion | Cuando se crea un nuevo pedido |
| inicio_evaluacion | Cuando el coordinador inicia la evaluación del pedido |
| cambio_estado | Cuando cambia el estado del pedido |
| cambio_laboratorio | Cuando se asigna o cambia el laboratorio |
| cambio_recursos | Cuando se modifican los recursos del pedido |
| evaluacion | Cuando el coordinator completa la revisión del pedido |

---

## 4. Endpoints de Historial

### GET /api/historial/pedido/:pedidoId
Obtener el historial completo de un pedido.

**Response:**
```json
[
  {
    "id": 1,
    "pedidoId": 42,
    "fecha": "2026-05-01T09:00:00Z",
    "tipoCambio": "creacion",
    "descripcion": "Pedido creado por Dr. Carlos Ramírez."
  },
  {
    "id": 2,
    "pedidoId": 42,
    "fecha": "2026-05-02T11:15:00Z",
    "tipoCambio": "cambio_recursos",
    "descripcion": "Recursos actualizados: se agregaron 2 microscopios ópticos y 25 portaobjetos."
  },
  {
    "id": 3,
    "pedidoId": 42,
    "fecha": "2026-05-03T10:15:00Z",
    "tipoCambio": "inicio_evaluacion",
    "descripcion": "El coordinador de laboratorio ha iniciado la evaluación del pedido."
  },
  {
    "id": 4,
    "pedidoId": 42,
    "fecha": "2026-05-03T10:20:00Z",
    "tipoCambio": "evaluacion",
    "descripcion": "Pedido revisado por el coordinador de laboratorio."
  },
  {
    "id": 5,
    "pedidoId": 42,
    "fecha": "2026-05-03T10:24:00Z",
    "tipoCambio": "cambio_laboratorio",
    "descripcion": "Laboratorio asignado: Lab. Química A – Edificio Central."
  },
  {
    "id": 6,
    "pedidoId": 42,
    "fecha": "2026-05-03T10:26:00Z",
    "tipoCambio": "cambio_estado",
    "descripcion": "Estado cambiado de Pendiente → Aceptado."
  }
]
```

| Código | Descripción |
|--------|-------------|
| 200 | Lista de historial |
| 404 | Pedido no encontrado |

---

## 5. Registros Automáticos

El historial debe registrar automáticamente los siguientes eventos:

### 5.1 Desde Módulo Pedidos

| Evento | tipo_cambio | descripcion |
|--------|-------------|-------------|
| Pedido creado | creacion | "Pedido creado por {docente.nombre}." |

**Nota**: Al crear el pedido, los recursos se envían junto con el pedido (en `equipos`, `materiales`, `reactivos`), por lo que no se registra un cambio de recursos adicional. El cambio de recursos solo se registra cuando se modifica un pedido existente.

### 5.2 Desde Módulo Evaluación

| Evento | tipo_cambio | descripcion |
|--------|-------------|-------------|
| Evaluación iniciada | inicio_evaluacion | "El coordinador de laboratorio ha iniciado la evaluación del pedido." |
| Pedido evaluado | evaluacion | "Pedido revisado por el coordinador de laboratorio." |
| Estado cambiado | cambio_estado | "Estado cambiado de {estado_anterior} → {estado_nuevo}." |
| Laboratorio asignado | cambio_laboratorio | "Laboratorio asignado: {laboratorio.nombre} – {edificio.nombre}." |

### 5.3 Desde Módulo PedidoRecurso (Solo evaluaciones)

| Evento | tipo_cambio | descripcion |
|--------|-------------|-------------|
| Recursos modificados en evaluación | cambio_recursos | "Recursos actualizados: {detalle}." |

**Nota**: El módulo PedidoRecurso se usa tanto en el formulario de pedido (creación) como en la evaluación. Solo se debe registrar `cambio_recursos` cuando se modifican recursos de un pedido **ya creado** (típicamente durante la evaluación).

---

## 6. Servicio de Historial

Crear un servicio reutilizable para registrar cambios:

```typescript
// historial.service.ts
@Injectable()
export class HistorialService {
  constructor(
    @InjectRepository(HistorialPedido)
    private readonly historialRepository: Repository<HistorialPedido>,
  ) {}

  async registrarCambio(
    pedidoId: number,
    tipoCambio: TipoCambio,
    descripcion: string,
  ): Promise<HistorialPedido> {
    const historial = this.historialRepository.create({
      pedidoId,
      fecha: new Date(),
      tipoCambio,
      descripcion,
    });

    return this.historialRepository.save(historial);
  }

  async obtenerPorPedido(pedidoId: number): Promise<HistorialPedido[]> {
    return this.historialRepository.find({
      where: { pedidoId },
      order: { fecha: "DESC" },
    });
  }
}
```

---

## 7. Integración con Otros Módulos

### 7.1 En PedidosController
Al crear un pedido:
```typescript
await this.historialService.registrarCambio(
  pedido.id,
  "creacion",
  `Pedido creado por ${docente.nombre}.`,
);
```

### 7.2 En EvaluacionController
Al iniciar la evaluación de un pedido:
```typescript
// Registrar inicio de evaluación
await this.historialService.registrarCambio(
  pedidoId,
  "inicio_evaluacion",
  "El coordinador de laboratorio ha iniciado la evaluación del pedido.",
);
```

Al completar la evaluación de un pedido:
```typescript
// Registrar evaluación completada
await this.historialService.registrarCambio(
  pedidoId,
  "evaluacion",
  "Pedido revisado por el coordinador de laboratorio.",
);

// Registrar cambio de estado
await this.historialService.registrarCambio(
  pedidoId,
  "cambio_estado",
  `Estado cambiado de ${estadoAnterior} → ${estadoNuevo}.`,
);

// Registrar laboratorio asignado
await this.historialService.registrarCambio(
  pedidoId,
  "cambio_laboratorio",
  `Laboratorio asignado: ${laboratorio.nombre} – ${edificio.nombre}.`,
);
```

### 7.3 En PedidoRecursoController (Solo evaluación)
Cuando se modifican recursos de un pedido existente (no al crear):
```typescript
// Solo registrar si el pedido ya existe (evaluación)
if (pedidoExistente) {
  await this.historialService.registrarCambio(
    pedidoId,
    "cambio_recursos",
    `Recursos actualizados: ${detalleCambios}.`,
  );
}
```

**Nota importante**: El endpoint de PedidoRecurso se usa para crear pedidos (POST /pedidos con equipos/materiales/reactivos en el body) y para modificar recursos durante la evaluación. Solo se debe registrar `cambio_recursos` cuando se modifica un pedido que ya existe.

---

## 8. Modelo de Frontend

### interfaces en types.ts

```typescript
export type TipoCambio =
  | "creacion"
  | "inicio_evaluacion"
  | "cambio_estado"
  | "cambio_laboratorio"
  | "cambio_recursos"
  | "evaluacion"
  | "rechazo"
  | "comentario";

export interface HistorialPedido {
  id: number;
  pedidoId: number;
  fecha: string;
  tipoCambio: TipoCambio;
  descripcion: string;
}
```

### Componente Visual

El frontend ya cuenta con el componente `HistorialCambios.tsx` que:
- Muestratimeline de cambios
- Agrupa por tipo de cambio con iconos y colores
- Muestra fecha y descripción
- Ordenado por fecha descendente (más reciente primero)

---

## 9. Swagger

### Tags
```yaml
tags:
  - name: Historial
    description: Endpoints para gestionar el historial de cambios de pedidos
```

### Endpoints a documentar

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | /api/historial/pedido/{pedidoId} | Obtener historial de un pedido |

---

## 10. Estados Pendientes

- [x] Crear entidad HistorialPedido en backend
- [x] Implementar GET /historial/pedido/:pedidoId
- [x] Crear HistorialService
- [x] Integrar con PedidosController (creacion)
- [x] Integrar con EvaluacionController (evaluacion, cambio_estado, cambio_laboratorio)
- [x] Integrar con PedidoRecursoController (cambio_recursos solo en evaluaciones)
- [x] Tests unitarios para HistorialService
- [x] Tests unitarios actualizados para PedidoService
- [x] Corrección: agregar Pedido al TypeOrmModule en HistorialModule

---

## 11. Middlewares

| Middleware | Ubicación | Función |
|------------|-----------|---------|
| ValidateEntityExistsMiddleware | common/middlewares | Valida que una entidad exista por ID |
| ValidateForeignKeyMiddleware | common/middlewares | Valida FK en POST/PUT |

---

## 12. Orden de Implementación

### Fase 1: Base de datos
1. Crear tabla `historial_pedido` en la base de datos
2. Crear entidad HistorialPedido en NestJS

### Fase 2: Endpoints básicos
3. Implementar GET /historial/pedido/:pedidoId
4. Crear HistorialService

### Fase 3: Integración
5. Integrar en PedidosController
6. Integrar en EvaluacionController
7. Integrar en PedidoRecursoController

### Fase 4: Pruebas
8. Pruebas unitarias
9. Pruebas de integración