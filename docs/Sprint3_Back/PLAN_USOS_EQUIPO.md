# Plan: Sistema de Usos de Equipos ✅ IMPLEMENTADO

## Objetivo

Agregar a la entidad `Equipo` los campos `cantidadUsos` y `usosRestantes` para limitar la vida útil de un equipo antes de requerir mantenimiento. El decremento de `usosRestantes` se dispara al completar una tarea pre-clase de tipo equipo.

---

## Flujo General

```
Crear Equipo(cantidadUsos = X)
  └─ cantidadUsos = X, usosRestantes = X

Pedido → Aceptado
  ├─ reservaService.createFromPedido()
  │    └─ 1 ReservaEquipo por cada instancia de equipo
  └─ tareaService.createFromPedido()
       └─ 1 tarea por línea de recurso equipo
            └─ "Preparar 3 Microscopio" { pedidoId, recursoId }

Tarea → "completada"
  ├─ ¿tiene recursoId?
  │    └─ No → comportamiento actual (solo historial)
  └─ ¿tiene recursoId?
       └─ Sí → buscar ReservaEquipo del pedido
                 donde equipo.recursoId = tarea.recursoId
            └─ Por cada equipo: decrementarUsos(equipoId)
                 ├─ usosRestantes -= 1
                 └─ si usosRestantes = 0 → estado = mantenimiento
```

---

## Archivos a Modificar

### 1. `backend/src/modules/equipo/equipo.entity.ts`

Agregar dos columnas:

```typescript
@Column()
cantidadUsos!: number;

@Column()
usosRestantes!: number;
```

### 2. `backend/src/modules/equipo/dto/equipo.dto.ts`

En `CreateEquipoDto`, `cantidadUsos` pasa a ser **requerido**:

```typescript
@ApiProperty({ description: 'Cantidad de usos del equipo', example: 10 })
@IsNumber()
@IsNotEmpty()
cantidadUsos!: number;
```

`UpdateEquipoDto` sin cambios (no se editan manualmente).

### 3. `backend/src/modules/equipo/equipo.service.ts`

En `create()`: `usosRestantes` arranca igual a `cantidadUsos`:

```typescript
async create(data: Partial<Equipo>): Promise<Equipo> {
  const equipo = this.equipoRepository.create({
    ...data,
    usosRestantes: data.cantidadUsos,
  });
  const saved = await this.equipoRepository.save(equipo);
  return this.excludeKeys(saved, ['recursoId', 'laboratorioId']);
}
```

Nuevo método `decrementarUsos()`:

```typescript
async decrementarUsos(equipoId: number): Promise<void> {
  const equipo = await this.equipoRepository.findOneBy({ id: equipoId });
  if (!equipo || equipo.usosRestantes <= 0) return;
  equipo.usosRestantes -= 1;
  if (equipo.usosRestantes === 0) {
    equipo.estado = EstadoEquipo.MANTENIMIENTO;
  }
  await this.equipoRepository.save(equipo);
}
```

### 4. `backend/src/modules/tarea/tarea.entity.ts`

Agregar columna `recursoId` nullable + relación:

```typescript
@Column({ nullable: true })
recursoId?: number;

@ManyToOne(() => Recurso, { nullable: true })
@JoinColumn({ name: 'recursoId' })
recurso?: Recurso;
```

Importar `Recurso` desde `../recurso/recurso.entity`.

### 5. `backend/src/modules/tarea/dto/tarea.dto.ts`

En `CreateTareaDto`:

```typescript
@ApiPropertyOptional({ description: 'ID del recurso equipo asociado' })
@IsOptional()
@IsNumber()
recursoId?: number;
```

### 6. `backend/src/modules/tarea/tarea.service.ts`

**Importar dependencias nuevas:**

```typescript
import { EquipoService } from '../equipo/equipo.service';
import { ReservaEquipo } from '../reserva/entities/reserva-equipo.entity';
import { Recurso } from '../recurso/recurso.entity';
```

**Inyectar nuevas dependencias:**

```typescript
constructor(
  // ... existentes ...
  @InjectRepository(ReservaEquipo)
  private reservaEquipoRepository: Repository<ReservaEquipo>,
  private equipoService: EquipoService,
) {}
```

**Modificar `createFromPedido()`:**

- Agregar `reservasEquipo` y `reservasEquipo.equipo` a las relaciones del pedido
- Agregar condición para `tipoRecurso === 'equipo'`:

```typescript
if (tipoRecurso === 'equipo') {
  tareasData.push({
    descripcion: `Preparar ${pedidoRecurso.cantidad} ${recurso.nombre}`,
    recursoId: recurso.id,
  });
}
```

**Modificar método `update()`** (cuando cambia descripción y/o estado):

Almacenar el valor anterior de `estado` antes de actualizar. Si el nuevo estado es `'completada'`, el anterior no lo era, y la tarea tiene `recursoId`, ejecutar el decremento:

```typescript
const estadoAnterior = tarea.estado;

// ... actualizar tarea ...

if (
  updateDto.estado === EstadoTarea.COMPLETADA &&
  estadoAnterior !== EstadoTarea.COMPLETADA &&
  tarea.recursoId
) {
  await this.decrementarEquiposPorTarea(tarea);
}
```

**Modificar `updateEstado()`:**

Similar, después de actualizar el estado, si pasa a `'completada'` y tiene `recursoId`:

```typescript
if (
  dto.estado === EstadoTarea.COMPLETADA &&
  tarea.estado !== EstadoTarea.COMPLETADA &&
  tarea.recursoId
) {
  await this.decrementarEquiposPorTarea(tarea);
}
```

**Nuevo método privado:**

```typescript
private async decrementarEquiposPorTarea(tarea: Tarea): Promise<void> {
  const reservas = await this.reservaEquipoRepository.find({
    where: { pedidoId: tarea.pedidoId },
    relations: ['equipo'],
  });

  const equiposAfectados = reservas.filter(
    r => r.equipo?.recursoId === tarea.recursoId
  );

  for (const reserva of equiposAfectados) {
    await this.equipoService.decrementarUsos(reserva.equipoId);
  }
}
```

### 7. `backend/src/modules/tarea/tarea.module.ts`

```typescript
imports: [
  TypeOrmModule.forFeature([Tarea, Pedido, Recurso, TipoRecurso, ReservaEquipo, Equipo]),
  forwardRef(() => HistorialModule),
  forwardRef(() => EquipoModule),
],
providers: [TareaService],
exports: [TareaService],
```

Agregar imports faltantes:

```typescript
import { EquipoModule } from '../equipo/equipo.module';
import { ReservaEquipo } from '../reserva/entities/reserva-equipo.entity';
import { Equipo } from '../equipo/equipo.entity';
```

### 8. `backend/seed.ts`

Agregar `cantidadUsos: 10, usosRestantes: 10` a todos los objetos de equipo en el seed.

---

## Swagger / Documentación

No se crean endpoints nuevos. Solo se agregan anotaciones `@ApiProperty` en DTOs:

| DTO | Campo | Anotación |
|-----|-------|-----------|
| `CreateEquipoDto` | `cantidadUsos` | `@ApiProperty({ description: 'Cantidad de usos del equipo', example: 10 })` |
| `CreateTareaDto` | `recursoId` | `@ApiPropertyOptional({ description: 'ID del recurso equipo asociado' })` |

---

## Lo que NO entra en esta sesion

- **Post-class tareas de mantenimiento**: en el futuro, cuando se diseñe el sistema de tareas post-clase, al completar una tarea de mantenimiento se reseteará `estado = disponible` y `usosRestantes = cantidadUsos`.
- **Frontend**: solo backend.

---

## Resumen de cambios por archivo

| Archivo | Tipo de cambio |
|---------|---------------|
| `equipo.entity.ts` | +2 columnas |
| `dto/equipo.dto.ts` | +1 campo requerido |
| `equipo.service.ts` | Modificar create + nuevo método |
| `tarea.entity.ts` | +1 columna nullable + relación |
| `dto/tarea.dto.ts` | +1 campo opcional |
| `tarea.service.ts` | Generar tareas equipo + decremento al completar |
| `tarea.module.ts` | Importar módulos y repositorios |
| `seed.ts` | Agregar campos a equipos |
