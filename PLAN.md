# Plan: Revertir pedidos aceptados cuando un equipo se pone fuera de servicio

## Objetivo

Cuando un equipo se marca como `fuera_servicio`, todos los pedidos en estado `Aceptado` con fecha >= hoy que tengan una `reserva_equipo` para ese equipo deben revertirse automáticamente a `Pendiente`, siguiendo la misma lógica que `reportarProblema()`.

---

## 1. Backend: Nuevo método en `PedidoService`

### Archivo
`backend/src/modules/pedido/pedido.service.ts`

### Método a agregar

```typescript
async reportarProblemasPorEquipoFueraDeServicio(
  equipoId: number,
): Promise<{ pedidosAfectados: number }>
```

### Lógica

1. Obtener `Equipo` con relación `recurso` para disponer de `recurso.nombre`
2. Consultar `ReservaEquipo` para obtener todos los `pedidoId` asociados al `equipoId`
3. Por cada pedido distinto que esté en estado `Aceptado` y tenga `fecha >= today (YYYY-MM-DD)`:
   - **Revertir stock**: `stockService.getMovimientosByPedido(pedidoId)` → `stockService.deleteMovimiento(mov.id)` por cada uno
   - **Eliminar reservas**: `reservaService.deleteByPedido(pedidoId)`
   - **Eliminar tareas**: `tareaService.hardDeleteByPedido(pedidoId)`
   - **Actualizar pedido**: `estado = Pendiente`, `personalMantenimientoId = null`
   - **Registrar historial**: `tipo = REPORTE_PROBLEMA`, descripción = `"El equipo ${nombreEquipo} se encuentra fuera de servicio."`
4. Retornar `{ pedidosAfectados }`

### Dependencias nuevas para `PedidoService`

- Inyectar `ReservaEquipo` repository: `@InjectRepository(ReservaEquipo)`
- En el constructor, agregar: `private reservaEquipoRepo: Repository<ReservaEquipo>`

### Import nuevo en `PedidoService`

```typescript
import { ReservaEquipo } from '../reserva/entities/reserva-equipo.entity';
```

### Cambios en `PedidoModule`

Agregar al array de imports de TypeOrmModule.forFeature:

```typescript
import { ReservaEquipo } from '../reserva/entities/reserva-equipo.entity';
// ...
TypeOrmModule.forFeature([ReservaEquipo]),
```

---

## 2. Backend: Modificar `EquipoService.update()`

### Archivo
`backend/src/modules/equipo/equipo.service.ts`

### Cambios

1. Inyectar `PedidoService` con `@Inject(forwardRef(() => PedidoService))`
2. Antes del `equipoRepository.update()`, obtener la entidad actual
3. Si `data.estado === 'fuera_servicio'` y `entity.estado !== 'fuera_servicio'`, llamar:

```typescript
await this.pedidoService.reportarProblemasPorEquipoFueraDeServicio(id);
```

### Código modificado

```typescript
async update(id: number, data: Partial<Equipo>): Promise<Equipo> {
  const entity = await this.findOne(id);
  if (!entity) {
    throw new NotFoundException(`Equipo con ID ${id} no encontrado`);
  }
  
  const oldEstado = entity.estado;
  await this.equipoRepository.update(id, data);
  
  if (data.estado === EstadoEquipo.FUERA_SERVICIO && oldEstado !== EstadoEquipo.FUERA_SERVICIO) {
    await this.pedidoService.reportarProblemasPorEquipoFueraDeServicio(id);
  }
  
  return (await this.findOne(id))!;
}
```

### Import nuevo

```typescript
import { Inject, forwardRef } from '@nestjs/common';
import { PedidoService } from '../pedido/pedido.service';
```

---

## 3. Backend: Modificar `HistorialEquipoService.create()`

### Archivo
`backend/src/modules/historial-equipo/historial-equipo.service.ts`

### Cambios

1. Inyectar `PedidoService` con `@Inject(forwardRef(() => PedidoService))`
2. Después de `actualizarEstadoEquipo()` (línea 91), agregar:

```typescript
if (dto.estadoNuevo === EstadoEquipo.FUERA_SERVICIO) {
  await this.pedidoService.reportarProblemasPorEquipoFueraDeServicio(dto.equipoId);
}
```

### Import nuevo

```typescript
import { Inject, forwardRef } from '@nestjs/common';
import { PedidoService } from '../pedido/pedido.service';
```

---

## 4. Backend: Configuración de módulos (forwardRef)

Se requiere `forwardRef` para resolver dependencias circulares entre módulos.

### `PedidoModule` (`pedido.module.ts`)

```typescript
// Cambiar:
EquipoModule,
// A:
forwardRef(() => EquipoModule),
```

Agregar import de `forwardRef` si no está (ya está presente en el archivo).

### `EquipoModule` (`equipo.module.ts`)

```typescript
// Agregar a imports:
forwardRef(() => PedidoModule),
```

```typescript
import { forwardRef } from '@nestjs/common';
```

### `HistorialEquipoModule` (`historial-equipo.module.ts`)

```typescript
// Agregar a imports:
forwardRef(() => PedidoModule),
```

```typescript
import { forwardRef } from '@nestjs/common';
```

---

## 5. Sin cambios en el frontend

La lógica es completamente automática del lado del backend. Cuando el frontend haga cualquiera de estas llamadas:

- `PUT /equipos/:id` con `{ estado: "fuera_servicio" }` (GestionRecursos)
- `POST /equipos/historial` con `{ estadoNuevo: "fuera_servicio" }` (PostClase)

El backend detecta el cambio y dispara la cascada automáticamente.

---

## Resumen de archivos a modificar

| Archivo | Cambio |
|---------|--------|
| `backend/src/modules/pedido/pedido.service.ts` | Nuevo método `reportarProblemasPorEquipoFueraDeServicio()` |
| `backend/src/modules/pedido/pedido.module.ts` | Agregar `ReservaEquipo` a TypeOrm.forFeature, cambiar `EquipoModule` a `forwardRef` |
| `backend/src/modules/equipo/equipo.service.ts` | Inyectar `PedidoService`, agregar chequeo en `update()` |
| `backend/src/modules/equipo/equipo.module.ts` | Agregar `forwardRef(() => PedidoModule)` a imports |
| `backend/src/modules/historial-equipo/historial-equipo.service.ts` | Inyectar `PedidoService`, agregar chequeo en `create()` |
| `backend/src/modules/historial-equipo/historial-equipo.module.ts` | Agregar `forwardRef(() => PedidoModule)` a imports |
