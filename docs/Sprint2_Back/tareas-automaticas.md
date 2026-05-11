# Implementación - Punto 1: Asignación automática de tareas al aprobar pedido

## Objetivo
Generar tareas de preparación automáticamente cuando un pedido cambia su estado a "Aceptado".

## Análisis de la Situación Actual

### Estados del sistema:
- **Pedido**: tiene estados `Pendiente` → `En Curso` → `Aceptado` o `Rechazado`
- **Reserva**: se crea automáticamente cuando el pedido pasa a "Aceptado"
- **Tareas**: ya están relacionadas con el Pedido (relación OneToMany)

---

## Archivos Modificados

### 1. `backend/src/modules/tarea/tarea.service.ts`
**Líneas: 239-288**

Nuevo método `createFromPedido(pedidoId: number)`:
- Obtiene el pedido con sus `pedidoRecursos` (equipos, materiales, reactivos)
- Recorre los recursos y genera tareas solo para materiales y reactivos
- Las tareas se crean con estado "pendiente"
- Formato de descripción: "Preparar [nombre] ([cantidad] [unidad])"
- Registra la creación en el historial

### 2. `backend/src/modules/pedido/pedido.service.ts`
**Import (línea 11):**
```typescript
import { TareaService } from '../tarea/tarea.service';
```

**Constructor (línea 31):**
```typescript
@Inject(forwardRef(() => TareaService))
private tareaService: TareaService,
```

**Método updateEstado() (línea 220):**
```typescript
if (estado === EstadoPedido.ACEPTADO && estadoAnterior !== EstadoPedido.ACEPTADO) {
  await this.reservaService.createFromPedido(id);
  await this.tareaService.createFromPedido(id); // <-- NUEVO
}
```

### 3. `backend/src/modules/tarea/tarea.module.ts`
**Líneas: 1-20**

Agregados imports de `Recurso` y `TipoRecurso`:
```typescript
import { Recurso } from '../recurso/recurso.entity';
import { TipoRecurso } from '../tipo-recurso/tipo-recurso.entity';
```

Agregados al TypeOrmModule:
```typescript
TypeOrmModule.forFeature([Tarea, Pedido, Recurso, TipoRecurso]),
```

### 4. `backend/src/modules/tarea/tarea.service.ts` (actualizado)
**Constructor (líneas 24-29):**

Agregado repositorio de Recurso:
```typescript
@InjectRepository(Recurso)
private readonly recursoRepository: Repository<Recurso>,
```

### 5. `backend/src/modules/pedido/pedido.module.ts`
**Líneas: 13, 51**

Agregado import y módulo:
```typescript
import { TareaModule } from '../tarea/tarea.module';

// En imports:
forwardRef(() => TareaModule),
```

---

## Tests Agregados

### `backend/src/modules/tarea/tarea.service.spec.ts`

Agregados 8 nuevos tests para `createFromPedido`:
- throw NotFoundException si pedido no existe
- Retorna array vacío si pedido no tiene recursos
- Retorna array vacío si pedido solo tiene equipos
- Crea tareas para materiales
- Crea tareas para reactivos
- Crea tareas para ambos materiales y reactivos
- No crea tarea cuando recurso no tiene tipo

### `backend/src/modules/pedido/pedido.service.spec.ts`

Agregado mock de `TareaService` para mantener compatibilidad con tests existentes.

---

## Notas
- Las tareas se generan solo cuando el pedido pasa a "Aceptado"
- No se generan tareas para equipos (solo materiales y reactivos requieren preparación)
- Cada cambio de estado de tarea se registra en el historial del pedido
- Todos los tests pasan (96/96)