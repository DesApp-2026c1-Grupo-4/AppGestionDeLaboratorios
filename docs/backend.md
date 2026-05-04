# Documentación Técnica - Backend NestJS

## Estructura del Proyecto

```
backend/src/
├── main.ts                      # Punto de entrada
├── app.module.ts                 # Módulo principal
├── modules/                     # Módulos por entidad
│   ├── docente/
│   │   ├── docente.entity.ts    # Entidad TypeORM
│   │   ├── docente.service.ts   # Lógica de negocio
│   │   ├── docente.controller.ts # Endpoints REST
│   │   └── docente.module.ts    # Registro del módulo
│   ├── edificio/
│   ├── laboratorio/
│   ├── tipo-recurso/
│   ├── recurso/
│   ├── pedido/
│   │   ├── pedido.entity.ts
│   │   ├── pedido.service.ts
│   │   ├── pedido.controller.ts
│   │   ├── pedido.module.ts
│   │   └── dto/
│   │       └── pedido.dto.ts    # DTOs de validación
│   └── pedido-recurso/
└── common/                       # (pendiente) interceptors, guards
```

---

## Entidades TypeORM

### Docente
```typescript
@Entity('docente')
export class Docente {
  @PrimaryGeneratedColumn() id!: number;
  @Column({ length: 255 }) nombre!: string;
  @OneToMany(() => Pedido, (pedido) => pedido.docente) pedidos!: Pedido[];
}
```

### Edificio
```typescript
@Entity('edificio')
export class Edificio {
  @PrimaryGeneratedColumn() id!: number;
  @Column({ length: 255 }) nombre!: string;
  @Column({ length: 255, nullable: true }) ubicacion?: string;
  @OneToMany(() => Laboratorio, (laboratorio) => laboratorio.edificio) ...
}
```

### Laboratorio
```typescript
@Entity('laboratorio')
export class Laboratorio {
  @PrimaryGeneratedColumn() id!: number;
  @Column({ length: 255 }) nombre!: number;
  @Column({ default: 30 }) capacidad!: number;
  @Column({ nullable: true }) descripcion?: string;
  @Column({ nullable: true }) edificioId?: number;
  @ManyToOne(() => Edificio) @JoinColumn({ name: 'edificioId' }) edificio!: Edificio;
}
```

### TipoRecurso
```typescript
@Entity('tipo_recurso')
export class TipoRecurso {
  @PrimaryGeneratedColumn() id!: number;
  @Column({ length: 50 }) nombre!: string;
  @OneToMany(() => Recurso, (recurso) => recurso.tipo) recursos!: Recurso[];
}
```

### Recurso
```typescript
@Entity('recurso')
export class Recurso {
  @PrimaryGeneratedColumn() id!: number;
  @Column({ length: 255 }) nombre!: string;
  @Column() tipoId!: number;
  @Column({ nullable: true }) edificioId?: number;
  @Column({ default: false }) requierePreparacion!: boolean;
  @Column({ default: 'unidades' }) unidad!: string;
  @ManyToOne(() => TipoRecurso) @JoinColumn({ name: 'tipoId' }) tipo!: TipoRecurso;
}
```

### Equipo
```typescript
@Entity('equipo')
export class Equipo {
  @PrimaryGeneratedColumn() id!: number;
  @Column() recursoId!: number;
  @Column({ length: 20, default: 'disponible' }) estado!: string;
  @Column({ nullable: true }) laboratorioId?: number;
  @Column({ default: true }) esMovible!: boolean;
  @ManyToOne(() => Recurso) @JoinColumn({ name: 'recursoId' }) recurso!: Recurso;
}
```

### Pedido
```typescript
@Entity('pedido')
export class Pedido {
  @PrimaryGeneratedColumn() id!: number;
  @Column({ type: 'date' }) fecha!: string;
  @Column({ length: 20 }) jornada!: string;
  @Column({ length: 20, default: 'Pendiente' }) estado!: string;
  @Column({ type: 'text' }) actividad!: string;
  @Column() cantidadAlumnos!: number;
  @Column({ type: 'text', nullable: true }) comentarios?: string;
  @Column() docenteId!: number;
  @Column({ nullable: true }) laboratorioId?: number;
  @CreateDateColumn() creadoEn!: Date;
  @ManyToOne(() => Docente) @JoinColumn({ name: 'docenteId' }) docente!: Docente;
  @ManyToOne(() => Laboratorio) @JoinColumn({ name: 'laboratorioId' }) ...
}
```

### PedidoRecurso
```typescript
@Entity('pedido_recurso')
export class PedidoRecurso {
  @PrimaryGeneratedColumn() id!: number;
  @Column() pedidoId!: number;
  @Column() recursoId!: number;
  @Column() cantidad!: number;
}
```

---

## Servicios (Service Layer)

Cada servicio contiene la lógica de negocio. Todos verifican existencia de registros.

### DocenteService
| Método | Descripción | Retorna |
|--------|--------------|---------|
| `findAll()` | Lista todos los docentes | `Docente[]` |
| `findOne(id)` | Busca por ID, lanza 404 si no existe | `Docente` |
| `create(data)` | Crea nuevo docente | `Docente` |
| `update(id, data)` | Actualiza, lanza 404 si no existe | `Docente` |
| `delete(id)` | Elimina, lanza 404 si no existe | `void` |

### EdificioService
| Método | Descripción | Retorna |
|--------|--------------|---------|
| `findAll()` | Lista con relaciones | `Edificio[]` |
| `findOne(id)` | Busca por ID, lanza 404 | `Edificio` |
| `create(data)` | Crea edificio | `Edificio` |
| `update(id, data)` | Actualiza, lanza 404 | `Edificio` |
| `delete(id)` | Elimina, lanza 404 | `void` |

### LaboratorioService
| Método | Descripción | Retorna |
|--------|--------------|---------|
| `findAll()` | Lista con edificio | `Laboratorio[]` |
| `findOne(id)` | Busca con relaciones, lanza 404 | `Laboratorio` |
| `create(data)` | Crea laboratorio | `Laboratorio` |
| `update(id, data)` | Actualiza, lanza 404 | `Laboratorio` |
| `delete(id)` | Elimina, lanza 404 | `void` |

### TipoRecursoService
| Método | Descripción | Retorna |
|--------|--------------|---------|
| `findAll()` | Lista todos | `TipoRecurso[]` |
| `findOne(id)` | Busca por ID, lanza 404 | `TipoRecurso` |
| `create(data)` | Crea tipo | `TipoRecurso` |
| `update(id, data)` | Actualiza, lanza 404 | `TipoRecurso` |
| `delete(id)` | Elimina, lanza 404 | `void` |

### RecursoService
| Método | Descripción | Retorna |
|--------|--------------|---------|
| `findAll()` | Lista con tipo | `Recurso[]` |
| `findOne(id)` | Busca con tipo, lanza 404 | `Recurso` |
| `create(data)` | Crea recurso | `Recurso` |
| `update(id, data)` | Actualiza, lanza 404 | `Recurso` |
| `delete(id)` | Elimina, lanza 404 | `void` |

### PedidoService
| Método | Descripción | Retorna |
|--------|--------------|---------|
| `findAll(query)` | Lista con paginación y filtros | `{ data, meta }` |
| `findOne(id)` | Busca con relaciones, lanza 404 | `Pedido` |
| `create(dto)` | Crea pedido + recursos, valida recursos | `Pedido` |
| `update(id, dto)` | Actualiza pedido + recursos | `Pedido` |
| `delete(id)` | Elimina, lanza 404 | `void` |
| `updateEstado(id, estado)` | Cambia estado | `Pedido` |

---

## Controladores (REST API)

### Endpoints REST

| Entity | GET | GET :id | POST | PUT :id | DELETE :id |
|--------|-----|--------|------|---------|------------|
| **Docentes** | /docentes | /docentes/:id | /docentes | /docentes/:id | /docentes/:id |
| **Edificios** | /edificios | /edificios/:id | /edificios | /edificios/:id | /edificios/:id |
| **Laboratorios** | /laboratorios | /laboratorios/:id | /laboratorios | /laboratorios/:id | /laboratorios/:id |
| **TiposRecurso** | /tipos-recurso | /tipos-recurso/:id | /tipos-recurso | /tipos-recurso/:id | /tipos-recurso/:id |
| **Recursos** | /recursos | /recursos/:id | /recursos | /recursos/:id | /recursos/:id |
| **Pedidos** | /pedidos | /pedidos/:id | /pedidos | /pedidos/:id | /pedidos/:id |

### Endpoints Especiales

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `PATCH` | `/pedidos/:id/estado` | Cambia estado del pedido |

---

## DTOs (Data Transfer Objects)

### CreatePedidoDto
```typescript
export class CreatePedidoDto {
  @IsDateString() fecha!: string;
  @IsString() jornada!: string;
  @IsString() actividad!: number!: string;
  @IsNumber() cantidadAlumnos!: number;
  @IsOptional() @IsString() comentarios?: string;
  @IsNumber() docenteId!: number;
  @IsOptional() @IsNumber() laboratorioId?: number;
  @IsArray() @ValidateNested() recursos!: RecursoPedidoDto[];
}
```

### RecursoPedidoDto
```typescript
export class RecursoPedidoDto {
  @IsNumber() recursoId!: number;
  @IsNumber() cantidad!: number;
}
```

### UpdatePedidoDto
Igual que CreatePedidoDto pero todos los campos son opcionales.

### QueryPedidoDto
```typescript
export class QueryPedidoDto {
  @IsOptional() @IsNumber() page?: number;
  @IsOptional() @IsNumber() limit?: number;
  @IsOptional() @IsString() estado?: string;
  @IsOptional() @IsDateString() fecha?: string;
}
```

---

## Validaciones

- **ValidationPipe**: `whitelist: true, transform: true` en main.ts
- Todos los campos requeridos tienen `@Is*` decorators
- Campos opcionales tienen `@IsOptional()`

---

## Errores

### Formato de respuesta 404
```json
{
  "statusCode": 404,
  "message": "Entidad con ID {id} no encontrado",
  "error": "Not Found"
}
```

---

## Swagger

- URL: `http://localhost:3000/api`
- configuración en `main.ts`
- Decoradores: `@ApiTags`, `@ApiOperation`, `@ApiResponse`, `@ApiBody`
- Ejemplos en cada endpoint POST/PUT

---

## Pendiente

- [x] Implementar módulo stock (ya consume módulo disponibilidad)
- Implementar módulo disponibilidad (consume Stock internamente)
- LoggingInterceptor para registrar requests