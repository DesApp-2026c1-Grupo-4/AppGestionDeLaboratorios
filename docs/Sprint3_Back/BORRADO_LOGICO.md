# Borrado Lógico (Soft Delete) ✅ IMPLEMENTADO

## Enfoque

Usar `@DeleteDateColumn` de TypeORM + `softDelete()`.
Las tablas junction/audit mantienen borrado físico.
Sin endpoints de restauración por ahora.

---

## Entidades

### Con borrado lógico (10)

| Entidad | Archivo |
|---------|---------|
| Docente | `docente.entity.ts` |
| Edificio | `edificio.entity.ts` |
| Laboratorio | `laboratorio.entity.ts` |
| TipoRecurso | `tipo-recurso.entity.ts` |
| Recurso | `recurso.entity.ts` |
| Equipo | `equipo.entity.ts` |
| Pedido | `pedido.entity.ts` |
| Tarea | `tarea.entity.ts` |
| PersonalMantenimiento | `personal-mantenimiento.entity.ts` |
| Stock | `stock.entity.ts` |

### Sin cambios (borrado físico se mantiene)

| Entidad | Motivo |
|---------|--------|
| PedidoRecurso | Junction, se bulk-deletea al actualizar pedido |
| HistorialPedido | Auditoría, solo append |
| MovimientoStock | Auditoría, solo append |
| ReservaLaboratorio | Junction |
| ReservaEquipo | Junction |
| ReservaRecurso | Junction |

---

## Cambios por archivo

### Fase 1: Entities — Agregar columna

En cada una de las 10 entidades, agregar:

```typescript
import { DeleteDateColumn } from 'typeorm';

@DeleteDateColumn({ nullable: true })
deletedAt?: Date;
```

`@DeleteDateColumn` crea una columna `deletedAt` de tipo `timestamp` (nullable).
Como `synchronize: true`, se crea automáticamente al iniciar la app.

### Fase 2: Services — Reemplazar `delete()` por `softDelete()`

En los 9 services con método `delete()` (Docente, Edificio, Laboratorio, TipoRecurso, Recurso, Equipo, Pedido, Tarea, PersonalMantenimiento) y en StockService:

**Antes:**
```typescript
async delete(id: number): Promise<void> {
    await this.repository.delete(id);
}
```

**Después:**
```typescript
async delete(id: number): Promise<void> {
    const result = await this.repository.softDelete(id);
    if (result.affected === 0) {
        throw new NotFoundException(`Entidad con ID ${id} no encontrada`);
    }
}
```

Comportamiento de `softDelete(id)`: ejecuta `UPDATE SET deletedAt = NOW() WHERE id = ?`.

No requiere cambios en `find()`/`findOne()`/`findOneBy()` — TypeORM agrega automáticamente `WHERE deletedAt IS NULL`.

### Fase 3: Services — Actualizar `createQueryBuilder`

TypeORM **NO** filtra automáticamente en QueryBuilder. Hay que agregar manualmente:

| Service | Método | Condición |
|---------|--------|-----------|
| `LaboratorioService` | `getDisponiblesPorCapacidad` | `.andWhere('laboratorio.deletedAt IS NULL')` |
| `PedidoService` | `findAll` | `.andWhere('pedido.deletedAt IS NULL')` |
| `StockService` | `findByTipo` | `.andWhere('recurso.deletedAt IS NULL')` (join) |
| `StockService` | `getEstadisticasPorRecurso` | `.andWhere('recurso.deletedAt IS NULL')` (join) |
| `StockService` | `getEstadisticasPorRecursoEdificio` | `.andWhere('recurso.deletedAt IS NULL')` (join) |
| `ReservaService` | `findByRango` | `.andWhere('pedido.deletedAt IS NULL')` (join) |
| `ReservaService` | `create` (QBuilder en pedido) | `.andWhere('pedido.deletedAt IS NULL')` |
| `ReservaService` | `getAgenda` | `.andWhere('pedido.deletedAt IS NULL')` |
| `ReservaService` | `getEquiposDisponibles` | `.andWhere('recurso.deletedAt IS NULL')` |
| `ReservaService` | `getMaterialesDisponibles` | `.andWhere('recurso.deletedAt IS NULL')` |
| `ReservaService` | `getReactivosDisponibles` | `.andWhere('recurso.deletedAt IS NULL')` |
| `ReservaService` | `getLaboratoriosDisponibles` | `.andWhere('pedido.deletedAt IS NULL')` (join) |

### Fase 4: Controllers — Sin cambios estructurales

Los controllers mantienen `DELETE /:id` con `@HttpCode(HttpStatus.NO_CONTENT)`. Se reemplaza la lógica del service por debajo. No se agregan endpoints nuevos.

### Fase 5: Services — Proteger `update()` contra registros borrados

Los methods `update(id, data)` de 7 services hacían `repository.update(id, data)` sin verificar existencia, permitiendo modificar registros con `deletedAt` seteado.

Agregar verificación con `findOne()` al inicio de cada `update()`:

| Service | Patrón |
|---------|--------|
| `DocenteService` | `findOne(id)` → 404 si no existe, luego `update` |
| `EdificioService` | ídem |
| `LaboratorioService` | ídem |
| `TipoRecursoService` | ídem |
| `RecursoService` | ídem |
| `EquipoService` | ídem |
| `PersonalMantenimientoService` | ídem |

`findOne()` ya filtra por `deletedAt IS NULL` (TypeORM automático), por lo que cualquier registro borrado lógicamente dispara 404.

**Antes:**
```typescript
async update(id: number, data: Partial<Docente>): Promise<Docente> {
    await this.docenteRepository.update(id, data);
    return (await this.findOne(id))!;
}
```

**Después:**
```typescript
async update(id: number, data: Partial<Docente>): Promise<Docente> {
    const entity = await this.findOne(id);
    if (!entity) {
        throw new NotFoundException(`Docente con ID ${id} no encontrado`);
    }
    await this.docenteRepository.update(id, data);
    return (await this.findOne(id))!;
}
```

### Fase 6: Frontend — Sin cambios

Los llamados `DELETE` y las listas funcionan igual. Los registros borrados no aparecen porque el backend los filtra automáticamente.

---

## Seed

El seed usa `TRUNCATE ... CASCADE` que elimina físicamente todos los datos (incluyendo soft-deleted). No requiere cambios.

---

## Orden de implementación sugerido

1. Entities (agregar `@DeleteDateColumn`)
2. Services (`delete` → `softDelete`)
3. Services (QueryBuilder filters)
4. Probar build: `cd backend && npm run build`
5. Probar que al eliminar un registro:
   - No se lance error
   - No aparezca en GET /entidad
   - La fila en DB tenga `deletedAt` con timestamp
