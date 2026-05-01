# Plan: Modelo de Pedido y Endpoints (Punto 1)

## Objetivo
Implementar la creación y visualización de pedidos con recursos según FICHA_SPRINT punto 1.

## Entidades a crear

### Backend - TypeORM Entities

| Entidad | Archivo | Descripción |
|--------|---------|-------------|
| Docente | `modules/docente/docente.entity.ts` | Tabla de docentes |
| Edificio | `modules/edificio/edificio.entity.ts` | Edificios del campus |
| Laboratorio | `modules/laboratorio/laboratorio.entity.ts` | Laboratorios físicos |
| TipoRecurso | `modules/tipo-recurso/tipo-recurso.entity.ts` | Catálogo: equipo/material/reactivo |
| Recurso | `modules/recurso/recurso.entity.ts` | Catálogo de recursos |
| Pedido | `modules/pedido/pedido.entity.ts` | Pedido principal |
| PedidoRecurso | `modules/pedido-recurso/pedido-recurso.entity.ts` | Relación many-to-many |

### Estructura de módulos NestJS

```
backend/src/modules/
├── docente/
│   ├── docente.entity.ts
│   ├── docente.controller.ts
│   ├── docente.service.ts
│   ├── docente.module.ts
│   └── dto/
├── edificio/
│   ├── edificio.entity.ts
│   ├── edificio.controller.ts
│   ├── edificio.service.ts
│   ├── edificio.module.ts
│   └── dto/
├── laboratorio/
│   ├── laboratorio.entity.ts
│   ├── laboratorio.controller.ts
│   ├── laboratorio.service.ts
│   ├── laboratorio.module.ts
│   └── dto/
├── tipo-recurso/
│   ├── tipo-recurso.entity.ts
│   ├── tipo-recurso.controller.ts
│   ├── tipo-recurso.service.ts
│   ├── tipo-recurso.module.ts
│   └── dto/
├── recurso/
│   ├── recurso.entity.ts
│   ├── recurso.controller.ts
│   ├── recurso.service.ts
│   ├── recurso.module.ts
│   └── dto/
├── pedido/
│   ├── pedido.entity.ts
│   ├── pedido.controller.ts
│   ├── pedido.service.ts
│   ├── pedido.module.ts
│   └── dto/
├── pedido-recurso/
│   ├── pedido-recurso.entity.ts
│   ├── pedido-recurso.service.ts
│   └── pedido-recurso.module.ts
```

## Endpoints a implementar

### POST /pedidos
Crear nuevo pedido con recursos.

**Request body:**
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

**Response:** 201 Created con el pedido creado.

### GET /pedidos
Listar pedidos con paginación y filtros.

**Query params:**
- `page` (default: 1)
- `limit` (default: 10)
- `estado` (opcional)
- `fecha` (opcional)

**Response:** Lista de pedidos con metadata de paginación.

### GET /pedidos/:id
Obtener detalle de un pedido con todos sus recursos.

**Response:** Pedido completo con:
- Datos del docente
- Laboratorio solicitado
- Lista de recursos (con cantidad y tipo)

## Relaciones según DER

```
Docente 1 ───── N Pedido
Pedido 1 ───── N PedidoRecurso
Recurso 1 ───── N PedidoRecurso
TipoRecurso 1 ───── N Recurso
Laboratorio N ───── 1 Edificio
```

## Pasos de implementación

### 1. Crear entidades base
- docente.entity.ts
- edificio.entity.ts
- laboratorio.entity.ts
- tipo-recurso.entity.ts
- recurso.entity.ts

### 2. Crear entidad Pedido
- Con relaciones a Docente y Laboratorio
- Campos: fecha, jornada, estado, actividad, cantidadAlumnos, comentarios, creadoEn

### 3. Crear entidad PedidoRecurso
- Relación many-to-many con cantidad

### 4. Crear módulo Pedido
- PedidoController con endpoints CRUD
- PedidoService con lógica de creación y lectura
- DTOs para validación

### 5. Registrar en AppModule
- Importar todos los TypeOrmModules

### 6. Documentación Swagger
- Los endpoints se documentan automáticamente en `/api`
- Usar decorators `@ApiTags`, `@ApiOperation`, `@ApiResponse` en el controller
- Incluir ejemplos en `@ApiBody` para todos los POST/PUT

### 7. Validaciones de existencia
Verificar que las entidades relacionadas existan antes de crear/actualizar.

| Servicio | Método | Valida | Error Response |
|----------|--------|-------|--------------|
| DocenteService | update, delete | docenteId | 404 NotFound |
| EdificioService | update, delete | edificioId | 404 NotFound |
| LaboratorioService | create, update | edificioId | 404 NotFound |
| TipoRecursoService | update, delete | tipoRecursoId | 404 NotFound |
| RecursoService | create, update | tipoId | 404 NotFound |
| PedidoService | create, update | docenteId, laboratorioId, equipos[], materiales[], reactivos[] | 404 NotFound |
| PedidoService | findOne, update, delete | pedidoId | 404 NotFound |

### 7b. Estructura de errores
```typescript
// Ejemplo response 404
{ "statusCode": 404, "message": "Laboratorio con ID 5 no encontrado", "error": "Not Found" }

// Ejemplo response 400
{ "statusCode": 400, "message": "Edificio con ID 99 no encontrado", "error": "Bad Request" }
```

### 8. Middlewares e Interceptores
- **LoggingInterceptor**: Registrar requests/responses (sí implementar)
- **AuthGuard**: Pendiente (frontend no implementado)
- **RolesGuard**: Pendiente (frontend no implementado)

### 8a. Estructura de archivos para interceptors
```
backend/src/common/
├── interceptors/
│   └── logging.interceptor.ts
```

### 8b. Aplicación de interceptors

| Endpoint | Middleware |
|----------|------------|
| POST /pedidos | LoggingInterceptor |
| GET /pedidos | LoggingInterceptor |
| GET /pedidos/:id | LoggingInterceptor |
| PUT /pedidos/:id | LoggingInterceptor |
| DELETE /pedidos/:id | LoggingInterceptor |
| PATCH /pedidos/:id/estado | LoggingInterceptor |
| GET/POST docentes | LoggingInterceptor |
| GET/POST edificios | LoggingInterceptor |
| POST tipos-recurso | LoggingInterceptor |
| POST recursos | LoggingInterceptor |

## NestJS Middlewares de Validación

Los middlewares validan que las entidades relacionadas existan antes de procesar el request. Se ejecutan antes del controller.

### Estructura

```typescript
@Injectable()
export class ValidateLaboratorioMiddleware implements NestMiddleware {
  constructor(
    @InjectRepository(Edificio)
    private edificioRepository: Repository<Edificio>,
  ) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const { body } = req;

    if (body.edificioId) {
      const edificio = await this.edificioRepository.findOneBy({ id: body.edificioId });
      if (!edificio) {
        throw new NotFoundException({
          statusCode: 404,
          message: `Edificio con ID ${body.edificioId} no encontrado`,
          error: 'Not Found',
        });
      }
    }

    next();
  }
}
```

### Registro en el Módulo

```typescript
@Module({
  imports: [TypeOrmModule.forFeature([Laboratorio, Edificio])],
  providers: [LaboratorioService, ValidateLaboratorioMiddleware],
  controllers: [LaboratorioController],
})
export class LaboratorioModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(ValidateLaboratorioMiddleware)
      .forRoutes(
        { path: 'laboratorios', method: RequestMethod.POST },
        { path: 'laboratorios/:id', method: RequestMethod.PUT },
      );
  }
}
```

### Middlewares Implementados

| Módulo | Middleware | Valida | Rutas |
|--------|-----------|-------|-------|
| docente | (sin FK externa) | GET `:id` existe | GET, PUT, DELETE `/docentes/:id` |
| edificio | (sin FK externa) | GET `:id` existe | GET, PUT, DELETE `/edificios/:id` |
| laboratorio | `ValidateLaboratorioMiddleware` | `edificioId` + GET `:id` existe | POST, PUT, GET, DELETE `/laboratorios` |
| tipo-recurso | (sin FK externa) | GET `:id` existe | GET, PUT, DELETE `/tipos-recurso/:id` |
| recurso | `ValidateRecursoMiddleware` | `tipoId` + GET `:id` existe | POST, PUT, GET, DELETE `/recursos` |
| pedido | `ValidatePedidoRelationsMiddleware` | `docenteId`, `laboratorioId`, `equipos[]`, `materiales[]`, `reactivos[]` + GET `:id` existe | POST, PUT, GET, DELETE `/pedidos` |

### Validaciones por tipo de endpoint

**POST /resource:** Valida que las FK en el body existan

**PUT /resource/:id:** Valida que:
1. El registro anterior exista (para GET/DELETE/PUT sin body)
2. Las nuevas FK en el body existan (si se envían)

**GET /resource/:id:** Valida que el registro existe

**DELETE /resource/:id:** Valida que el registro existe

### Ejemplo: Middleware con validación de existencia

```typescript
@Injectable()
export class ValidateLaboratorioMiddleware implements NestMiddleware {
  constructor(
    @InjectRepository(Laboratorio)
    private laboratorioRepository: Repository<Laboratorio>,
    @InjectRepository(Edificio)
    private edificioRepository: Repository<Edificio>,
  ) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const { method, body, params } = req;
    const id = params.id;

    // Validar existencia para GET /:id, PUT /:id, DELETE /:id
    if (id && (method === 'GET' || method === 'PUT' || method === 'DELETE')) {
      const exists = await this.laboratorioRepository.findOneBy({ id: +id });
      if (!exists) {
        throw new NotFoundException({
          statusCode: 404,
          message: `Laboratorio con ID ${id} no encontrado`,
          error: 'Not Found',
        });
      }
    }

    // Validar FK para POST y PUT con edificioId
    if (body.edificioId && (method === 'POST' || method === 'PUT')) {
      const edificio = await this.edificioRepository.findOneBy({ id: body.edificioId });
      if (!edificio) {
        throw new NotFoundException({
          statusCode: 404,
          message: `Edificio con ID ${body.edificioId} no encontrado`,
          error: 'Not Found',
        });
      }
    }

    next();
  }
}
```

### Flujo de validación

```
Request → Middleware (valida FK en body) → Controller → Service
```

## DTOs por Módulo

### Archivos a crear/actualizar

| Módulo | Archivo | DTOs |
|--------|---------|------|
| docente | `modules/docente/dto/docente.dto.ts` | `CreateDocenteDto`, `UpdateDocenteDto` |
| edificio | `modules/edificio/dto/edificio.dto.ts` | `CreateEdificioDto`, `UpdateEdificioDto` |
| laboratorio | `modules/laboratorio/dto/laboratorio.dto.ts` | `CreateLaboratorioDto`, `UpdateLaboratorioDto` |
| tipo-recurso | `modules/tipo-recurso/dto/tipo-recurso.dto.ts` | `CreateTipoRecursoDto`, `UpdateTipoRecursoDto` |
| recurso | `modules/recurso/dto/recurso.dto.ts` | `CreateRecursoDto`, `UpdateRecursoDto` |
| pedido | `modules/pedido/dto/pedido.dto.ts` | `CreatePedidoDto`, `UpdatePedidoDto`, `UpdateEstadoPedidoDto` |

### DTOs detallados

**docente.dto.ts:**
- `CreateDocenteDto`: `nombre` @IsString @IsNotEmpty
- `UpdateDocenteDto`: `nombre` @IsOptional @IsString

**edificio.dto.ts:**
- `CreateEdificioDto`: `nombre` @IsString @IsNotEmpty, `ubicacion` @IsOptional @IsString
- `UpdateEdificioDto`: `nombre` @IsOptional @IsString, `ubicacion` @IsOptional @IsString

**laboratorio.dto.ts:**
- `CreateLaboratorioDto`: `nombre` @IsString, `capacidad` @IsOptional @IsNumber, `edificioId` @IsOptional @IsNumber
- `UpdateLaboratorioDto`: `nombre` @IsOptional @IsString, `capacidad` @IsOptional @IsNumber, `edificioId` @IsOptional @IsNumber

**tipo-recurso.dto.ts:**
- `CreateTipoRecursoDto`: `nombre` @IsString, `descripcion` @IsOptional @IsString
- `UpdateTipoRecursoDto`: `nombre` @IsOptional @IsString, `descripcion` @IsOptional @IsString

**recurso.dto.ts:**
- `CreateRecursoDto`: `nombre` @IsString, `tipoId` @IsNumber, `edificioId` @IsOptional @IsNumber
- `UpdateRecursoDto`: `nombre` @IsOptional @IsString, `tipoId` @IsOptional @IsNumber, `edificioId` @IsOptional @IsNumber

**pedido.dto.ts:**
- `CreatePedidoDto`: `fecha`, `jornada`, `actividad`, `cantidadAlumnos`, `docenteId`, `laboratorioId`, `recursos[]`
- `UpdatePedidoDto`: todos opcionales
- `UpdateEstadoPedidoDto`: `estado` @IsEnum(EstadoPedido)

## Pendiente (siguientes sprints)
- Punto 2: Estados y transición