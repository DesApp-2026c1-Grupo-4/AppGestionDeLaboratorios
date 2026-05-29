# Plan: Entidad PersonalMantenimiento ✅ IMPLEMENTADO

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

## Detalles técnicos (ya implementado)

| Aspecto | Decisión |
|---------|----------|
| Ruta base | `/personal-mantenimiento` |
| Nombre tabla | `personal_mantenimiento` (por convención TypeORM) |
| Middleware | `ValidateEntityExistsMiddleware` para validar existencia por ID |
| Validación | Global `ValidationPipe` con `whitelist: true`, `transform: true` |
| Auto-load | `autoLoadEntities: true` ya configurado en AppModule |

---

# Plan: Relación Pedido ↔ PersonalMantenimiento

## Descripción
Agregar columna `personalMantenimientoId` en `pedido` para asignar el personal de mantenimiento responsable al momento de aprobar el pedido. La columna es `nullable` (empieza vacía) y solo se setea al aprobar.

---

## Archivos a modificar

### 1. `backend/src/modules/pedido/pedido.entity.ts`
- Importar `PersonalMantenimiento` desde `../personal-mantenimiento/personal-mantenimiento.entity`
- Agregar columna:
  ```ts
  @ApiProperty({ description: 'ID del personal de mantenimiento asignado', required: false })
  @Column({ nullable: true })
  personalMantenimientoId?: number;
  ```
- Agregar relación:
  ```ts
  @ManyToOne(() => PersonalMantenimiento)
  @JoinColumn({ name: 'personalMantenimientoId' })
  personalMantenimiento?: PersonalMantenimiento;
  ```

### 2. `backend/src/modules/pedido/dto/pedido.dto.ts`
- En `QueryPedidoDto`: agregar campo para filtrar por personal de mantenimiento:
  ```ts
  @ApiProperty({ description: 'Filtrar por ID de personal de mantenimiento', required: false, example: 1 })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  personalMantenimientoId?: number;
  ```
- Nuevo `AprobarPedidoDto`:
  ```ts
  export class AprobarPedidoDto {
    @ApiProperty({ description: 'ID del personal de mantenimiento asignado', example: 1 })
    @IsNumber()
    @IsNotEmpty()
    personalMantenimientoId!: number;
  }
  ```

### 3. `backend/src/modules/pedido/pedido.service.ts`
- En `findAll()`: agregar filtro:
  ```ts
  if (personalMantenimientoId) {
    qb.andWhere('pedido.personalMantenimientoId = :personalMantenimientoId', { personalMantenimientoId });
  }
  ```
- En `aprobar(id, personalMantenimientoId)`: asignar y guardar antes de `updateEstado`:
  ```ts
  await this.pedidoRepository.update(id, { personalMantenimientoId });
  ```
- En `excludePedidoKeys()`: agregar `'personalMantenimientoId'` al array de exclusión (junto a `docenteId`, `laboratorioId`)

### 4. `backend/src/modules/pedido/pedido.controller.ts`
- Endpoint `POST /pedidos/:id/aprobar`: cambiar firma para recibir body:
  ```ts
  aprobar(@Param('id') id: string, @Body() dto: AprobarPedidoDto) {
    return this.pedidoService.aprobar(+id, dto.personalMantenimientoId);
  }
  ```
- Agregar `@ApiBody({ type: AprobarPedidoDto })` en la documentación Swagger

### 5. `backend/src/modules/pedido/pedido.module.ts`
- Agregar import:
  ```ts
  TypeOrmModule.forFeature([PersonalMantenimiento])
  ```

---

## Resumen de cambios (relación)

- **Archivos a modificar:** 5
  - `pedido.entity.ts` + `pedido.dto.ts` + `pedido.service.ts` + `pedido.controller.ts` + `pedido.module.ts`
