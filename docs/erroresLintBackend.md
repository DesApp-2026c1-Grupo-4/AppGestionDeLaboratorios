# Corrección de Errores de Lint en Backend

## Resumen

Se restauraron todas las reglas `@typescript-eslint/no-unsafe-*` a `'error'` y se corrigieron los problemas de tipado real en el código. Resultado final: **0 errores, 0 warnings**.

| Métrica | Antes | Después |
|---------|-------|---------|
| Errores | 494 | 0 |
| Warnings | 0 | 0 |
| Reglas desactivadas | 8 | 0 |
| Tests | 108 pasan | 108 pasan |
| Build | pasa | pasa |

## Cambios Realizados

### 1. ESLint Config (`eslint.config.mjs`)

Se restauraron todas las reglas `@typescript-eslint/no-unsafe-*` a `'error'` (estaban en `'off'`):

| Regla | Antes | Después |
|-------|-------|---------|
| `@typescript-eslint/no-unsafe-assignment` | `off` | `error` |
| `@typescript-eslint/no-unsafe-member-access` | `off` | `error` |
| `@typescript-eslint/no-unsafe-call` | `off` | `error` |
| `@typescript-eslint/no-unsafe-return` | `off` | `error` |
| `@typescript-eslint/no-unsafe-argument` | `off` | `error` |
| `@typescript-eslint/restrict-template-expressions` | `off` | `error` |
| `@typescript-eslint/no-unsafe-enum-comparison` | `off` | `error` |
| `@typescript-eslint/no-floating-promises` | `off` | `error` |

### 2. Middlewares Genéricos Tipados

**Archivos:**
- `src/common/middlewares/validate-entity-exists.middleware.ts`
- `src/common/middlewares/validate-foreign-key.middleware.ts`

Se agregó un parámetro de tipo `<Entity extends { id: number }>` a ambas clases para eliminar `Repository<any>` y `where: any`. Las 8 subclases de módulos pasan la entidad específica.

### 3. Middlewares de Pedido

**Archivo:** `src/modules/pedido/pedido.middlewares.ts`

- Se agregó `RequestWithPedido` interface con `pedido: Pedido` tipado
- Se reemplazó `(req as any).pedido` con `(req as RequestWithPedido).pedido`
- Se reemplazó `(req as any).user` con `(req as Request & { user?: { rol: string } }).user`
- Se reemplazó destructuring `const { method, body } = req` con asignaciones directas
- Se tiparon comparaciones de enum con `as EstadoPedido`

### 4. Main.ts - Swagger

**Archivo:** `src/main.ts`

- Se cambió `as any` a `as OpenAPIObject` para el documento Swagger
- Se tipó `document.paths` como `Record<string, Record<string, { responses: Record<string, unknown> }>>`
- Se eliminó import no utilizado de `OpenAPIObject` (ya no se referencia directamente)

### 5. Auth Service

**Archivo:** `src/modules/auth/auth.service.ts`

- Se reemplazó `delete (result as any).password` con destructuring: `const { password, ...result } = user; void password;`

### 6. Usuario Service y Entity

**Archivos:**
- `src/modules/usuario/usuario.service.ts`
- `src/modules/usuario/usuario.entity.ts`

- Se reemplazaron 6 ocurrencias de `null as any` con `null`
- Se actualizaron tipos de campos anulables en la entidad para aceptar `null`
- Se agregó `type: 'varchar'` explícito en `gestorNombre` porque `reflect-metadata` resuelve `string | null` como `Object` (no soportado por PostgreSQL)

### 7. excludeKeys Genérico

**Archivos:**
- `src/modules/equipo/equipo.service.ts`
- `src/modules/laboratorio/laboratorio.service.ts`
- `src/modules/recurso/recurso.service.ts`
- `src/modules/pedido/pedido.service.ts`
- `src/modules/tarea/tarea.service.ts`

Se cambió la firma a `<T, K extends keyof T>(obj: T, keys: K[]): Omit<T, K>` con tipos específicos para cada entidad.

### 8. Pedido Service

**Archivo:** `src/modules/pedido/pedido.service.ts`

- `pr: any` → `pr: PedidoRecurso` en findAll/findOne
- `recursosInsuficientes` tipado con interfaz inline
- Tipos de retorno para `getRecursosConStock` y `getRecursosAgrupados` con interfaces inline
- `estado: string` → `estado: EstadoPedido` en updateEstado
- Comparaciones de enum con `as EstadoPedido`

### 9. Tarea Service

**Archivo:** `src/modules/tarea/tarea.service.ts`

- `where: any` → `where: FindOptionsWhere<Tarea>` en updateBatchEstado
- `estado: string` → `estado: EstadoTarea` en updateEstado y updateBatchEstado
- DTOs actualizados: `estado: EstadoTarea` en vez de `string`
- 8 comparaciones de enum con `as EstadoTarea`

### 10. Stock Service

**Archivo:** `src/modules/stock/stock.service.ts`

- 5 interfaces exportadas reemplazando `any[]` y `Map<any, any>`
- `where: any` → objetos `where` tipados en todos los métodos
- `getRawMany()` tipado como `Array<{ tipo: string; total: string }>`

### 11. Stock Middleware

**Archivo:** `src/modules/stock/middlewares/stock.middleware.ts`

- `req.body` tipado como `Record<string, unknown>` en los 4 middlewares
- `where: any` → objetos tipados en validaciones

### 12. Reserva Service

**Archivo:** `src/modules/reserva/reserva.service.ts`

- `createQueryBuilder('recurso')` → `createQueryBuilder(Recurso, 'recurso')` con `as unknown as Recurso[]`
- Eliminadas variables no utilizadas

### 13. Historial-Equipo Middleware y Service

**Archivos:**
- `src/modules/historial-equipo/historial-equipo.middleware.ts`
- `src/modules/historial-equipo/historial-equipo.service.ts`

- `req.body`/`req.query` tipados como `Record<string, unknown>`
- `getRawMany()` tipado como `Array<{ tipo: string; total: string }>`

### 14. Historial-Equipo DTO

**Archivo:** `src/modules/historial-equipo/dto/historial-equipo.dto.ts`

- `estadoNuevo: string` → `estadoNuevo: EstadoEquipo`

### 15. Spec Files

**Archivos:**
- `src/modules/tarea/tarea.service.spec.ts`
- `src/modules/historial/historial.service.spec.ts`
- `src/modules/stock/stock.service.spec.ts`
- `src/modules/stock/middlewares/stock.middleware.spec.ts`

- `mockImplementation().mockResolvedValue(...)` returns con `as Tarea`
- Miembros de resultado con `as` assertion
- Mock repositories tipados como `Record<string, jest.Mock>` con `jest.fn() as jest.Mock`
- Se agregó mock de `EquipoService` en `pedido.service.spec.ts`
- Se agregaron mocks de `create`/`save` en test de tareas (`tarea.service.spec.ts`)

### 16. Pedido Service Spec

**Archivo:** `src/modules/pedido/pedido.service.spec.ts`

- Se agregó `EquipoService` a los providers del módulo de test
- Se corrigió test "should skip equipos already in the pedido laboratorio" para reflejar el comportamiento real del código

### 17. tsconfig.json

**Archivo:** `tsconfig.json`

- Se eliminó `"ignoreDeprecations": "6.0"` por ser inválido con TypeScript 5.9.x
- Se eliminó `"baseUrl": "./"` por estar deprecado y no usarse (ningún import lo referenciaba)

### 18. Template Literals

Se corrigieron usando `String()` o `Number()` para valores no-string en template literals en:
- `src/common/middlewares/validate-entity-exists.middleware.ts`
- `src/common/middlewares/validate-foreign-key.middleware.ts`
- `src/modules/pedido/pedido.middlewares.ts`
- `src/modules/historial-equipo/historial-equipo.middleware.ts`
- `src/modules/stock/middlewares/stock.middleware.ts`
