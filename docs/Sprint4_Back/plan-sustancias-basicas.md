# Plan: Sustancias Básicas como Tipo de Recurso

> ✅ **IMPLEMENTADO**

## Resumen
Agregar "sustancia_basica" como un nuevo `TipoRecurso` (junto a equipo, material y reactivo). Los recursos de este tipo se manejan con los mismos endpoints existentes de `/recursos`, `/stock`, etc. Sin necesidad de nuevas entidades ni endpoints.

---

## Archivos a modificar (✅ implementados)

### 1. `backend/src/modules/recurso/recurso.service.ts`

**Cambio:** Actualizar `getAgrupadosPorTipo()` para devolver un cuarto grupo `sustanciasBasicas`.

```typescript
async getAgrupadosPorTipo(): Promise<{
  equipos: Recurso[];
  materiales: Recurso[];
  reactivos: Recurso[];
  sustanciasBasicas: Recurso[];
}> {
  const recursos = await this.recursoRepository.find({
    relations: ['tipo'],
    order: { nombre: 'ASC' },
  });

  const equipos: Recurso[] = [];
  const materiales: Recurso[] = [];
  const reactivos: Recurso[] = [];
  const sustanciasBasicas: Recurso[] = [];

  for (const recurso of recursos) {
    const mapped = this.excludeKeys(recurso, ['tipoId']);
    const tipoNombre = recurso.tipo?.nombre;
    if (tipoNombre === 'equipo') {
      equipos.push(mapped);
    } else if (tipoNombre === 'material') {
      materiales.push(mapped);
    } else if (tipoNombre === 'reactivo') {
      reactivos.push(mapped);
    } else if (tipoNombre === 'sustancia_basica') {
      sustanciasBasicas.push(mapped);
    }
  }

  equipos.sort((a, b) => a.nombre.localeCompare(b.nombre));
  materiales.sort((a, b) => a.nombre.localeCompare(b.nombre));
  reactivos.sort((a, b) => a.nombre.localeCompare(b.nombre));
  sustanciasBasicas.sort((a, b) => a.nombre.localeCompare(b.nombre));

  return { equipos, materiales, reactivos, sustanciasBasicas };
}
```

### 2. `backend/src/modules/recurso/recurso.controller.ts`

**Cambio:** Actualizar el decorador `@ApiResponse` de `getAgrupadosPorTipo()` para incluir el nuevo grupo en el ejemplo.

Agregar `sustanciasBasicas` en el `schema.example`:

```typescript
@Get('agrupados')
@ApiOperation({ summary: 'Obtener recursos agrupados por tipo (equipos, materiales, reactivos, sustancias_basicas)' })
@ApiResponse({
  status: 200,
  description: 'Recursos agrupados por tipo',
  schema: {
    type: 'object',
    example: {
      equipos: [{ id: 1, nombre: 'Microscopio', tipo: { id: 1, nombre: 'equipo' } }],
      materiales: [{ id: 3, nombre: 'Tubos de ensayo', tipo: { id: 2, nombre: 'material' } }],
      reactivos: [{ id: 5, nombre: 'Cloruro de sodio', tipo: { id: 3, nombre: 'reactivo' } }],
      sustanciasBasicas: [{ id: 15, nombre: 'Agua destilada', tipo: { id: 4, nombre: 'sustancia_basica' } }]
    }
  }
})
getAgrupadosPorTipo() {
  return this.recursoService.getAgrupadosPorTipo();
}
```

### 3. `backend/src/main.ts`

**Cambio:** El endpoint `/recursos/agrupados` ahora devuelve 4 grupos. El response example se puede actualizar en la sección de recursos.

### 4. `backend/src/swagger-config.ts`

**Cambio:** Actualizar `recursos.one` y `recursos.list` para mostrar un ejemplo con `tipo.nombre = 'sustancia_basica'` (opcional, mejora cosmética).

### 5. `backend/seed.ts`

**Cambios:**

**a) Importar** (ninguno nuevo, ya importa `TipoRecurso` y `Recurso`).

**b) Agregar `'sustancia_basica'` a la seed de `tipoRecursoRepo`:**

```typescript
const tipos = await tipoRecursoRepo.save([
  { nombre: 'equipo' },
  { nombre: 'material' },
  { nombre: 'reactivo' },
  { nombre: 'sustancia_basica' },  // <-- nuevo
]);
```

**c) Agregar recursos de ejemplo con ese tipo:**

```typescript
const { tipos } = ...; // tipos[3] = sustancia_basica

// Después de los recursos existentes
const sustanciasBasicas = await recursoRepo.save([
  { nombre: 'Agua destilada', tipoId: tipos[3].id, unidad: 'litros', esReutilizable: false },
  { nombre: 'Solución buffer pH 7', tipoId: tipos[3].id, unidad: 'litros', esReutilizable: false },
  { nombre: 'Solución salina', tipoId: tipos[3].id, unidad: 'litros', esReutilizable: false },
  { nombre: 'Alcohol 70%', tipoId: tipos[3].id, unidad: 'litros', esReutilizable: false },
]);
```

**d)** Opcionalmente agregar stock inicial para estas sustancias.

---

## Resumen de cambios ✅

| Archivo | Tipo de cambio | Estado |
|---------|---------------|--------|
| `recurso.service.ts` | Modificar `getAgrupadosPorTipo` → 4 grupos | ✅ |
| `recurso.controller.ts` | Actualizar Swagger docs del endpoint `agrupados` | ✅ |
| `swagger-config.ts` | (Opcional) actualizar ejemplos | ✅ |
| `seed.ts` | Agregar tipo + recursos de ejemplo | ✅ |

---

# Plan: Reactivos preparados a partir de Sustancias Básicas

> ✅ **IMPLEMENTADO**

## Resumen
Nueva tabla `reactivo_sustancia` que relaciona un `Recurso` de tipo `reactivo` con uno o más `Recurso` de tipo `sustancia_basica`, cada uno con una `cantidad`. El campo `requierePreparacion` se mantiene manual (lo setea el usuario) y el backend valida consistencia.

---

## Nuevo módulo: `reactivo-sustancia`

### 1. Entidad `ReactivoSustancia` (`backend/src/modules/reactivo-sustancia/reactivo-sustancia.entity.ts`) ✅

Tabla: `reactivo_sustancia`

| Columna | Tipo | Descripción |
|---------|------|-------------|
| `id` | PK auto | |
| `reactivoId` | FK → `recurso.id` | El reactivo que se prepara (onDelete: CASCADE) |
| `sustanciaId` | FK → `recurso.id` | La sustancia básica usada (onDelete: CASCADE) |
| `cantidad` | decimal(10,3) | Cantidad necesaria (ej: 0.25, 1.5) |

Sin soft-delete (tabla de relación pura, como `pedido_recurso`).

### 2. DTO (`backend/src/modules/reactivo-sustancia/dto/reactivo-sustancia.dto.ts`) ✅

```typescript
export class CreateReactivoSustanciaDto {
  reactivoId: number;   // @IsNumber, @IsNotEmpty
  sustanciaId: number;  // @IsNumber, @IsNotEmpty
  cantidad: number;     // @IsNumber, @Min(0.01)
}
```

Solo Create, no hay Update (se elimina y recrea si es necesario).

### 3. Service (`backend/src/modules/reactivo-sustancia/reactivo-sustancia.service.ts`) ✅

Métodos:

| Método | Descripción |
|--------|-------------|
| `create(dto)` | Crea vínculo. Valida que `reactivoId` sea tipo `'reactivo'` y `sustanciaId` sea tipo `'sustancia_basica'` |
| `findAll()` | Todos los vínculos con relaciones |
| `findByReactivo(reactivoId)` | Sustancias de un reactivo específico |
| `findOne(id)` | Vínculo por ID |
| `delete(id)` | Elimina vínculo |

**Validaciones importantes:**
- `reactivoId` debe referenciar un `Recurso` cuyo `tipo.nombre === 'reactivo'`
- `sustanciaId` debe referenciar un `Recurso` cuyo `tipo.nombre === 'sustancia_basica'`
- No permitir duplicados (mismo `reactivoId` + `sustanciaId`)

### 4. Controller (`backend/src/modules/reactivo-sustancia/reactivo-sustancia.controller.ts`) ✅

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/reactivos-sustancias` | Todos los vínculos |
| `GET` | `/reactivos-sustancias/reactivo/:reactivoId` | Sustancias de un reactivo |
| `POST` | `/reactivos-sustancias` | Crear vínculo |
| `DELETE` | `/reactivos-sustancias/:id` | Eliminar vínculo |

### 5. Module (`backend/src/modules/reactivo-sustancia/reactivo-sustancia.module.ts`) ✅

Middlewares (inline, siguiendo patrón de `recurso.module.ts`):
- `ReactivoSustanciaExistsMiddleware` → valida existencia por `:id` (GET, DELETE)
- `ReactivoSustanciaReactivoFKMiddleware` → valida FK `reactivoId` en POST
- `ReactivoSustanciaSustanciaFKMiddleware` → valida FK `sustanciaId` en POST

Importa `TypeOrmModule.forFeature([ReactivoSustancia, Recurso])`.

---

## Cambio a decimal en Stock ✅

Para que el stock de sustancias básicas pueda manejar fracciones (ej: 2.5 litros), se cambian las columnas `cantidadActual` y `cantidad` de `int` a `decimal(10,3)`:

| Archivo | Columna | Tipo actual | Nuevo tipo |
|---------|---------|-------------|------------|
| `stock.entity.ts` | `cantidadActual` | `int` (default: 0) | `decimal(10,3)` (default: 0) |
| `movimiento-stock.entity.ts` | `cantidad` | `int` | `decimal(10,3)` |

Los valores enteros existentes (ej: `20`, `100`) siguen siendo válidos en columnas decimales sin necesidad de migración.

---

## Modificaciones a archivos existentes ✅

### 6. `recurso.entity.ts`

Agregar dos relaciones `@OneToMany` a `ReactivoSustancia`:

```typescript
@OneToMany(() => ReactivoSustancia, (rs) => rs.reactivo)
reactivoSustancias!: ReactivoSustancia[];

@OneToMany(() => ReactivoSustancia, (rs) => rs.sustancia)
sustanciaReactivos!: ReactivoSustancia[];
```

### 7. `recurso.service.ts`

En `create()` y `update()`:
- Si `requierePreparacion = true` y el `tipoId` corresponde a `'reactivo'`, verificar que exista al menos un `ReactivoSustancia` vinculado. Si no hay, lanzar error de validación.
- Si `requierePreparacion = false`, no se requiere validación.

### 8. `app.module.ts`

Importar `ReactivoSustanciaModule`.

### 9. `swagger-config.ts`

Agregar tag `'Reactivos-Sustancias'` en `swaggerConfig` y `responseExamples.reactivosSustancias`.

### 10. `main.ts`

Agregar sección de Swagger para `/reactivos-sustancias` endpoints.

### 11. `seed.ts`

Vincular algunos reactivos con sustancias básicas (usando `decimal` en lugar de `int`) y setear `requierePreparacion = true` en esos reactivos. Ejemplo:

- `'Ácido sulfúrico'` (reactivo) ← `'Agua destilada'` (0.25) + `'Solución buffer pH 7'` (0.10)
- `'Hidróxido de sodio'` (reactivo) ← `'Agua destilada'` (0.50)

---

## Validación de `requierePreparacion`

| Escenario | Comportamiento |
|-----------|---------------|
| Usuario crea reactivo con `requierePreparacion = true` sin vínculos | Error en save |
| Usuario crea reactivo con `requierePreparacion = true` y ya tiene vínculos | OK |
| Usuario crea reactivo con `requierePreparacion = false` | OK, sin vínculos |
| Usuario elimina el último vínculo de un reactivo con `requierePreparacion = true` | Se permite (no se auto-cambia el flag) |
| Usuario edita reactivo cambiando `requierePreparacion` de `true` a `false` | Se permite, los vínculos existentes se ignoran |

---

## Resumen de archivos ✅

### Nuevos (5 + 1 dto)

| Archivo | Propósito | Estado |
|---------|-----------|--------|
| `reactivo-sustancia.entity.ts` | Entidad TypeORM | ✅ |
| `dto/reactivo-sustancia.dto.ts` | CreateDTO | ✅ |
| `reactivo-sustancia.service.ts` | Lógica CRUD | ✅ |
| `reactivo-sustancia.controller.ts` | Endpoints REST | ✅ |
| `reactivo-sustancia.module.ts` | Module con middlewares | ✅ |

### Modificados (8)

| Archivo | Cambio | Estado |
|---------|--------|--------|
| `recurso.entity.ts` | +2 relaciones OneToMany | ✅ |
| `recurso.service.ts` | Validación de `requierePreparacion` en create/update | ✅ |
| `app.module.ts` | Importar nuevo módulo | ✅ |
| `swagger-config.ts` | Tag + response examples | ✅ |
| `main.ts` | Swagger docs | ✅ |
| `seed.ts` | Vincular reactivos con sustancias (con decimales) | ✅ |
| `stock.entity.ts` | `cantidadActual` de `int` → `decimal(10,3)` | ✅ |
| `movimiento-stock.entity.ts` | `cantidad` de `int` → `decimal(10,3)` | ✅ |

---

# Plan: Stock derivado de sustancias básicas para reactivos con preparación

> ✅ **IMPLEMENTADO**

## Resumen
Para reactivos con `requierePreparacion = true`, el stock no se guarda en la tabla `stock` sino que se **deriva dinámicamente** de las sustancias básicas vinculadas. No se permite hacer movimientos de INGRESO directos sobre estos reactivos.

## Reglas de negocio

| Escenario | Comportamiento |
|-----------|---------------|
| Consultar stock de reactivo con preparación | Se calcula como `min(stockSustanciaᵢ / cantidadᵢ)` sobre todos los vínculos |
| Hacer INGRESO de stock a un reactivo con preparación | ❌ Rechazado (400) |
| Aprobar pedido con reactivo que requiere preparación | No se descuenta del reactivo; se descuenta de las sustancias básicas |
| Reactivo con preparación sin vínculos | Stock derivado = 0 |
| Seed de base de datos | No se crea stock directo para estos reactivos |

## Archivos modificados

### 1. `stock.service.ts`

- **Inyectar** `ReactivoSustancia` repository
- **Nuevo helper** `getCantidadDerivadaReactivo()`: calcula stock derivado
- **Modificar** `getCantidadDisponible()`: deriva si es reactivo con preparación
- **Modificar** `createMovimiento()`: rechazar INGRESO para reactivos con preparación
- **Modificar** `getStockConDetalles()`: devolver info derivada con `esDerivado: true`

### 2. `stock.middleware.ts`

`ValidateStockRecursoMiddleware`: rechazar `ingreso` para reactivos con `requierePreparacion = true`.

### 3. `stock.module.ts`

Agregar `ReactivoSustancia` a `TypeOrmModule.forFeature()`.

### 4. `pedido.service.ts`

En `aprobar()`: para reactivos con `requierePreparacion = true`, no crear movimiento propio; en su lugar crear movimientos `'desecho'` para cada sustancia básica vinculada.

### 5. `pedido.module.ts`

Agregar `ReactivoSustancia` a `TypeOrmModule.forFeature()`.

### 6. `seed.ts`

Eliminar entradas de stock y movimientos para Ácido sulfúrico e Hidróxido de sodio (su stock ahora se deriva).

---

### 7. `stock.service.ts` — Helper `getDerivedStockData()` + enriquecimiento en 3 listings

**Problema:** Los métodos `findAll()`, `getStockWithRelations()` y `getAgrupadosPorTipo()` consultaban la tabla `stock` directamente. Para reactivos con `requierePreparacion = true` (sin entrada en tabla), devolvían `cantidadActual = 0`.

**Solución:** Helper centralizado `getDerivedStockData()` que:
1. Consulta todos los recursos con `requierePreparacion = true`
2. Para cada uno con tipo `'reactivo'`, deriva el stock vía `getCantidadDerivadaReactivo()`
3. Retorna un `Map<recursoId, cantidad>` + metadatos de recurso

Cada método de listing usa el helper al final para:
- **Sobrescribir** `cantidadActual` si el reactivo ya existe en el grouped map (tenía entrada en tabla stock)
- **Agregar** entrada nueva si no existe (reactivo nuevo sin stock en tabla)

**Métodos modificados:**
- `findAll()` — post-procesa grouped map con datos derivados
- `getStockWithRelations()` — mismo patrón
- `getAgrupadosPorTipo()` — mismo patrón (usado por frontend `GestionRecursos.tsx`)

### 8. `pedido.service.ts` — `getStockRecursos()` refactorizado

Reemplazada la consulta directa `this.stockRepository.find()` por `this.stockService.getCantidadDisponible()` por cada recursoId del pedido. Antes devolvía 0 para reactivos con preparación.

---

# Plan: Stock devuelto como enteros (floor) en API

> ✅ **IMPLEMENTADO**

## Resumen
Todos los valores de stock que se devuelven en endpoints deben ser enteros redondeados hacia abajo (`Math.floor()`). Los decimales se siguen manejando internamente en la DB y en cálculos, pero al exponerse en la API se truncan.

## Archivos modificados

### 1. `stock.service.ts` — 6 métodos

| Método | Cambio |
|--------|--------|
| `getCantidadDisponible()` | `Math.floor()` en el return |
| `getCantidadDerivadaReactivo()` | `Math.floor(minStock * 1000) / 1000` → `Math.floor(minStock)` |
| `findAll()` | `Math.floor()` en cada `cantidadActual` del grouped Map |
| `getStockWithRelations()` | `Math.floor()` en cada `cantidadActual` del grouped Map |
| `getStockConDetalles()` | `Math.floor()` en `cantidadActual` y `stockActual` |
| `getAgrupadosPorTipo()` | `Math.floor()` en cada `cantidadActual` |

### 2. `pedido.service.ts` — 1 método

| Método | Cambio |
|--------|--------|
| `getStockRecursos()` | `Math.floor()` en valores del `stockMap` al armar response |

### 3. `reserva.service.ts` — 3 métodos

| Método | Cambio |
|--------|--------|
| `getMaterialesDisponibles()` | `Math.floor()` en `stockActual` y `s.cantidadActual` acumulado |
| `getReactivosDisponibles()` | `Math.floor()` en `stockActual` y `s.cantidadActual` acumulado |
| `getEquiposDisponibles()` | `Math.floor()` en `cantidadTotal`, `cantidadComprometida`, `cantidadDisponible` |

---

## Fixes posteriores a implementación

### 1. Case-sensitivity en comparaciones de `tipo.nombre`

**Problema:** 7 comparaciones usaban `=== 'reactivo'` (case-sensitive) en vez de `?.toLowerCase() === 'reactivo'`. Si la DB almacenaba `'Reactivo'` (mayúscula), fallaban.

**Archivos fixeados:**
| Archivo | Líneas | Cambio |
|---------|--------|--------|
| `stock.service.ts` | 71, 117, 186 | `=== 'reactivo'` → `?.toLowerCase() === 'reactivo'` |
| `stock.middleware.ts` | 59, 149 | igual |
| `recurso.service.ts` | 56 | igual |
| `reserva.service.ts` | 356, 437 | `=== 'material' \|\| === 'reactivo'` → extraer `tipoNombreReserva` con `.toLowerCase()` |

### 2. `reserva.service.ts` — `getReactivosDisponibles()` usaba tabla raw

**Problema:** El método consultaba `stockRepository.find()` directamente para calcular stock de reactivos. No detectaba reactivos con `requierePreparacion = true`.

**Solución:** Inyectar `StockService` en `ReservaService`. Agregar `.addSelect('recurso.requierePreparacion')` a la query. Para reactivos con preparación, usar `stockService.getCantidadDisponible()`.

**Archivos modificados:**
- `reserva.module.ts` — agregar `StockModule` a imports
- `reserva.service.ts` — inyección de `StockService`, lógica condicional en `getReactivosDisponibles()`

### 3. Métodos de listing que bypassaban `getCantidadDisponible()`

**Problema:** `findAll()`, `getStockWithRelations()`, `getAgrupadosPorTipo()` (stock.service) y `getStockRecursos()` (pedido.service) consultaban la tabla `stock` directamente, devolviendo 0 para reactivos con preparación.

**Solución:** Helper `getDerivedStockData()` en stock.service que deriva stock para todos los reactivos con `requierePreparacion`. Los métodos de listing lo usan para sobreescribir/agregar entradas. `getStockRecursos()` migró a usar `stockService.getCantidadDisponible()` por cada recurso del pedido.

| Método | Archivo | Fix |
|--------|---------|-----|
| `findAll()` | `stock.service.ts` | Post-procesa grouped map con `getDerivedStockData()` |
| `getStockWithRelations()` | `stock.service.ts` | Post-procesa grouped map con `getDerivedStockData()` |
| `getAgrupadosPorTipo()` | `stock.service.ts` | Post-procesa grouped map con `getDerivedStockData()` |
| `getStockRecursos()` | `pedido.service.ts` | Reemplaza raw query por `stockService.getCantidadDisponible()` |

---

# Plan: Sub-items de sustancias en tareas de preparación

> ✅ **IMPLEMENTADO**

## Resumen
Al crear tareas para reactivos con `requierePreparacion`, la descripción muestra "Preparar Reactivo (cantidad unidad)". Debajo deben aparecer sub-items con las sustancias básicas necesarias y sus cantidades.

## Backend ✅

### Archivos modificados

| Archivo | Cambio | Estado |
|---------|--------|--------|
| `dto/tarea.dto.ts` | Agregar `recursoId?: number` opcional en `TareaDescripcionDto` | ✅ |
| `tarea.service.ts` — `createFromPedido()` | Para reactivos: setear `recursoId = recurso.id` | ✅ |
| `tarea.service.ts` — `createBatch()` | Pasar `recursoId` del DTO a `tareaRepository.create()` | ✅ |
| `tarea.service.ts` — `updateEstado()` | Solo llamar `decrementarEquiposPorTarea` si el recurso es tipo `'equipo'` | ✅ |
| `tarea.service.ts` — `findByPedido()` | Agregar `relations: ['recurso', 'recurso.tipo']` | ✅ |

## Frontend ✅

### Archivos modificados

| Archivo | Cambio | Estado |
|---------|--------|--------|
| `types.ts` | Agregar `recursoId` a `Tarea` + interfaz `ReactivoSustancia` | ✅ |
| `api.ts` | Agregar `apiReactivosSustancias.getByReactivo()` | ✅ |
| `TareaItem.tsx` | Aceptar `sustancias` prop y renderizar sub-items indentados | ✅ |
| `TareasPedido.tsx` | Por cada tarea con `recursoId`, fetch sustancias, pasar a TareaItem | ✅ |


