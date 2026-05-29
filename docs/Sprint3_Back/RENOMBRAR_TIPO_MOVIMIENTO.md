# Plan: Renombrar valores de `TipoMovimiento` ✅ IMPLEMENTADO

## Problema

Los valores actuales del enum `TipoMovimiento` (`ingreso`, `uso`, `descarte`) no reflejan bien la semántica de los movimientos de stock:

- `uso` → sugiere que se está usando, pero no distingue entre reusable y descartable
- `descarte` → mezcla consumo definitivo con rotura y vencimiento

## Nueva propuesta

```ts
export enum TipoMovimiento {
  INGRESO   = 'ingreso',     // stock que entra al sistema
  EN_USO    = 'en_uso',      // asignado para la clase (reutilizable, vuelve)
  DESECHO   = 'desecho',     // eliminado por uso no reutilizable
  ROTURA    = 'rotura',      // eliminado por daño/ruptura
  EXPIRADO  = 'expirado',    // eliminado por fecha vencida
}
```

**Cambios de valores en DB:**

| Viejo | Nuevo |
|-------|-------|
| `'ingreso'` | `'ingreso'` (sin cambio) |
| `'uso'` | `'en_uso'` |
| `'descarte'` | `'desecho'` |
| — | `'rotura'` (nuevo) |
| — | `'expirado'` (nuevo) |

---

## Archivos a modificar

### Backend (11 archivos)

#### 1. `backend/src/modules/stock/movimiento-stock.entity.ts`

Reemplazar `enum TipoMovimiento` con los 5 nuevos valores y aumentar `length: 20` → `length: 30`.

#### 2. `backend/src/modules/stock/dto/stock.dto.ts`

Actualizar arrays `['ingreso', 'uso', 'descarte']` → `['ingreso', 'en_uso', 'desecho', 'rotura', 'expirado']`.

#### 3. `backend/src/modules/stock/stock.service.ts`

- `case TipoMovimiento.USO:` → `case TipoMovimiento.EN_USO:`
- `case TipoMovimiento.DESCARTE:` → `case TipoMovimiento.DESECHO:`
- Agregar `case TipoMovimiento.ROTURA:` → mismo handler que DESECHO (resta stock)
- Agregar `case TipoMovimiento.EXPIRADO:` → mismo handler que DESECHO (resta stock)

#### 4. `backend/src/modules/stock/middlewares/stock.middleware.ts`

Actualizar mensaje de error y array de tipos válidos.

#### 5. `backend/src/modules/stock/stock.controller.ts`

Actualizar string literal en ejemplo Swagger (`tipo: 'ingreso'` sin cambios, `tipo: 'uso'` si existe).

#### 6. `backend/src/modules/stock/stock.service.spec.ts`

Actualizar strings literales `'uso'` → `'en_uso'`, `'descarte'` → `'desecho'`.

#### 7. `backend/src/modules/stock/middlewares/stock.middleware.spec.ts`

Actualizar strings literales `'uso'` → `'en_uso'`, `'descarte'` → `'desecho'`.

#### 8. `backend/src/modules/pedido/pedido.service.ts`

**Archivo más crítico.** Actualizar strings literales en métodos:

| Método | `'uso'` → `'en_uso'` | `'descarte'` → `'desecho'` | Casteo final |
|---|---|---|---|
| `aprobar()` | 2 ocurrencias | 1 ocurrencia | `'ingreso' \| 'uso' \| 'descarte'` → `'ingreso' \| 'en_uso' \| 'desecho' \| 'rotura' \| 'expirado'` |
| `getRecursosConStock()` | 2 ocurrencias | 1 ocurrencia | — |
| `getPrevistaStock()` | 3 ocurrencias | 3 ocurrencias | — |

#### 9. `backend/src/modules/pedido/pedido.controller.ts`

Actualizar strings literales en ejemplos Swagger (`'descarte'` → `'desecho'`).

#### 10. `backend/seed.ts`

Sin cambios (solo usa `TipoMovimiento.INGRESO` que no cambia). Opcional: agregar movimientos de ejemplo con `EN_USO` y `DESECHO`.

#### 11. `backend/src/swagger-config.ts`

Actualizar `tipo: 'uso'` → `tipo: 'en_uso'` si hubiera referencias.

### Frontend (3 archivos)

#### 12. `frontend/src/types.ts`

```ts
tipo: "ingreso" | "en_uso" | "desecho" | "rotura" | "expirado"
```

#### 13. `frontend/src/services/api.ts`

```ts
tipo: 'ingreso' | 'en_uso' | 'desecho' | 'rotura' | 'expirado'
```

#### 14. `frontend/src/hooks/useGestionRecursos.ts`

`"descarte"` → `"desecho"` cuando se resta stock manualmente.

---

## Regla de negocio al aprobar pedido (`pedido.service.ts`)

| Condición | Viejo | Nuevo |
|---|---|---|
| Tipo = equipo | `'uso'` | `'en_uso'` |
| Material/reactivo + `esReutilizable` | `'uso'` | `'en_uso'` |
| Material/reactivo + `!esReutilizable` | `'descarte'` | `'desecho'` |

`'rotura'` y `'expirado'` son solo para ingreso manual desde gestión de stock, no se asignan automáticamente desde pedidos.

---

## Resumen

| Archivo | Tipo de cambio |
|---|---|
| `movimiento-stock.entity.ts` | 5 enum values + length |
| `dto/stock.dto.ts` | Arrays de strings |
| `stock.service.ts` | 4 case labels |
| `middlewares/stock.middleware.ts` | Error msg + valid array |
| `stock.controller.ts` | 1 string (swagger) |
| `stock.service.spec.ts` | ~8 strings |
| `stock.middleware.spec.ts` | ~15 strings |
| `pedido.service.ts` | ~13 strings (lógica negocio) |
| `pedido.controller.ts` | 2 strings (swagger) |
| `seed.ts` | Sin cambios |
| `swagger-config.ts` | 1 string |
| `frontend/src/types.ts` | Union type |
| `frontend/services/api.ts` | Union type payload |
| `frontend/hooks/useGestionRecursos.ts` | 1 string |

**Total: 14 archivos, ~50 cambios de strings.**
