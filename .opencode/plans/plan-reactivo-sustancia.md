# Plan: Reactivos preparados a partir de Sustancias Básicas

## Resumen
Nueva tabla `reactivo_sustancia` que relaciona un `Recurso` de tipo `reactivo` con uno o más `Recurso` de tipo `sustancia_basica`, cada uno con una `cantidad`. El campo `requierePreparacion` se mantiene manual (lo setea el usuario) y el backend valida consistencia.

---

## Nuevo módulo: `reactivo-sustancia`

### 1. Entidad `ReactivoSustancia` (`backend/src/modules/reactivo-sustancia/reactivo-sustancia.entity.ts`)

Tabla: `reactivo_sustancia`

| Columna | Tipo | Descripción |
|---------|------|-------------|
| `id` | PK auto | |
| `reactivoId` | FK → `recurso.id` | El reactivo que se prepara (onDelete: CASCADE) |
| `sustanciaId` | FK → `recurso.id` | La sustancia básica usada (onDelete: CASCADE) |
| `cantidad` | decimal(10,3) | Cantidad necesaria (ej: 0.25, 1.5) |

Sin soft-delete (tabla de relación pura, como `pedido_recurso`).

### 2. DTO (`backend/src/modules/reactivo-sustancia/dto/reactivo-sustancia.dto.ts`)

```typescript
export class CreateReactivoSustanciaDto {
  reactivoId: number;   // @IsNumber, @IsNotEmpty
  sustanciaId: number;  // @IsNumber, @IsNotEmpty
  cantidad: number;     // @IsNumber, @Min(0.01)
}
```

Solo Create, no hay Update (se elimina y recrea si es necesario).

### 3. Service (`backend/src/modules/reactivo-sustancia/reactivo-sustancia.service.ts`)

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

### 4. Controller (`backend/src/modules/reactivo-sustancia/reactivo-sustancia.controller.ts`)

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/reactivos-sustancias` | Todos los vínculos |
| `GET` | `/reactivos-sustancias/reactivo/:reactivoId` | Sustancias de un reactivo |
| `POST` | `/reactivos-sustancias` | Crear vínculo |
| `DELETE` | `/reactivos-sustancias/:id` | Eliminar vínculo |

### 5. Module (`backend/src/modules/reactivo-sustancia/reactivo-sustancia.module.ts`)

Middlewares (inline, siguiendo patrón de `recurso.module.ts`):
- `ReactivoSustanciaExistsMiddleware` → valida existencia por `:id` (GET, DELETE)
- `ReactivoSustanciaReactivoFKMiddleware` → valida FK `reactivoId` en POST
- `ReactivoSustanciaSustanciaFKMiddleware` → valida FK `sustanciaId` en POST

Importa `TypeOrmModule.forFeature([ReactivoSustancia, Recurso])`.

---

## Cambio a decimal en Stock

Para que el stock de sustancias básicas pueda manejar fracciones (ej: 2.5 litros), se cambian las columnas `cantidadActual` y `cantidad` de `int` a `decimal(10,3)`:

| Archivo | Columna | Tipo actual | Nuevo tipo |
|---------|---------|-------------|------------|
| `stock.entity.ts` | `cantidadActual` | `int` (default: 0) | `decimal(10,3)` (default: 0) |
| `movimiento-stock.entity.ts` | `cantidad` | `int` | `decimal(10,3)` |

---

## Modificaciones a archivos existentes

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

Vincular algunos reactivos con sustancias básicas (con decimales) y setear `requierePreparacion = true` en esos reactivos. Ejemplo:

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

## Resumen de archivos

### Nuevos (5 + 1 dto)

| Archivo | Propósito |
|---------|-----------|
| `reactivo-sustancia.entity.ts` | Entidad TypeORM |
| `dto/reactivo-sustancia.dto.ts` | CreateDTO |
| `reactivo-sustancia.service.ts` | Lógica CRUD |
| `reactivo-sustancia.controller.ts` | Endpoints REST |
| `reactivo-sustancia.module.ts` | Module con middlewares |

### Modificados (7)

| Archivo | Cambio |
|---------|--------|
| `recurso.entity.ts` | +2 relaciones OneToMany |
| `recurso.service.ts` | Validación de `requierePreparacion` en create/update |
| `app.module.ts` | Importar nuevo módulo |
| `swagger-config.ts` | Tag + response examples |
| `main.ts` | Swagger docs |
| `seed.ts` | Vincular reactivos con sustancias (con decimales) |
| `stock.entity.ts` | `cantidadActual` de `int` → `decimal(10,3)` |
| `movimiento-stock.entity.ts` | `cantidad` de `int` → `decimal(10,3)` |
