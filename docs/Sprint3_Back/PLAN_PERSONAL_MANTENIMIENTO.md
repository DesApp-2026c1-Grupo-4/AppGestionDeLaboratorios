# Plan: Entidad PersonalMantenimiento

## Descripción
Creación de la entidad `PersonalMantenimiento` con campos `id` (numérico, PK) y `nombre` (string, obligatorio).

---

## Archivos a crear

### 1. `backend/src/modules/personal-mantenimiento/personal-mantenimiento.entity.ts`
Entidad TypeORM con:
- `@PrimaryGeneratedColumn() id!: number`
- `@Column({ length: 255 }) nombre!: string` (NOT NULL por defecto)

### 2. `backend/src/modules/personal-mantenimiento/dto/personal-mantenimiento.dto.ts`
DTOs con class-validator:
- `CreatePersonalMantenimientoDto`: `@IsString()` `@IsNotEmpty()` nombre
- `UpdatePersonalMantenimientoDto`: `@IsOptional()` `@IsString()` `@IsNotEmpty()` nombre (si se envía, no vacío)

### 3. `backend/src/modules/personal-mantenimiento/personal-mantenimiento.service.ts`
CRUD estándar:
- `findAll()` → `this.repository.find()`
- `findOne(id)` → `this.repository.findOneBy({ id })`
- `create(data)` → `this.repository.create()` + `save()`
- `update(id, data)` → `this.repository.update()` + retorno
- `delete(id)` → `this.repository.delete()`

### 4. `backend/src/modules/personal-mantenimiento/personal-mantenimiento.controller.ts`
Controlador con:
- `@Controller('personal-mantenimiento')`
- `@ApiTags('Personal-Mantenimiento')`
- Endpoints: GET /, GET /:id, POST /, PUT /:id, DELETE /:id
- Swagger decorators en cada endpoint

### 5. `backend/src/modules/personal-mantenimiento/personal-mantenimiento.module.ts`
Module con:
- `TypeOrmModule.forFeature([PersonalMantenimiento])`
- Service y Controller en providers/controllers
- Export del Service
- Middleware `ValidateEntityExistsMiddleware` para GET/:id, PUT/:id, DELETE/:id

---

## Archivos a modificar

### 6. `backend/src/app.module.ts`
Agregar `PersonalMantenimientoModule` al array de imports.

### 7. `backend/src/seed.ts` (si existe)
Agregar datos de seed para `PersonalMantenimiento`.

---

## Detalles técnicos

| Aspecto | Decisión |
|---------|----------|
| Ruta base | `/personal-mantenimiento` |
| Nombre tabla | `personal_mantenimiento` (por convención TypeORM) |
| Relaciones | Sin relaciones por ahora (se definen en un próximo paso) |
| Middleware | `ValidateEntityExistsMiddleware` para validar existencia por ID |
| Validación | Global `ValidationPipe` con `whitelist: true`, `transform: true` |
| Auto-load | `autoLoadEntities: true` ya configurado en AppModule |

---

## Resumen de cambios

- **Archivos a crear:** 5
- **Archivos a modificar:** 1–2
