# Plan: Estadísticas de movimientos de stock ✅ IMPLEMENTADO

## Endpoints (3 GET, solo lectura)

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/stock/movimientos/estadisticas/tipos` | Suma de cantidad por tipo (global) |
| GET | `/stock/movimientos/estadisticas/recursos?tipo=` | Suma por recurso, filtrable por tipo |
| GET | `/stock/movimientos/estadisticas/recursos-edificio?tipo=` | Suma por recurso + edificio, filtrable por tipo |

## Query param opcional `?tipo=`

- Sin `tipo` → devuelve los 5 tipos pivoteados en columnas (ingreso, en_uso, desecho, rotura, expirado)
- Con `?tipo=ingreso` (o cualquier valor válido) → solo devuelve ese tipo. Si el valor no es válido, error 400.

Ruta base: `/stock/movimientos/` para evitar colisiones con rutas existentes como `/stock/:recursoId`.

## Respuestas de ejemplo

```
GET /stock/movimientos/estadisticas/tipos
→ { "ingreso": 1500, "en_uso": 340, "desecho": 120, "rotura": 15, "expirado": 8 }

GET /stock/movimientos/estadisticas/recursos
→ [{ "recursoId": 1, "recurso": "Tubos de ensayo", "ingreso": 500, "en_uso": 100, "desecho": 30, "rotura": 5, "expirado": 0 }, ...]

GET /stock/movimientos/estadisticas/recursos?tipo=desecho
→ [{ "recursoId": 1, "recurso": "Tubos de ensayo", "desecho": 30 }, ...]

GET /stock/movimientos/estadisticas/recursos-edificio
→ [{ "recursoId": 1, "recurso": "Tubos de ensayo", "edificioId": 1, "edificio": "Edificio de Ciencias", "ingreso": 300, "en_uso": 60, ... }, ...]
```

## Archivos a modificar

| Archivo | Cambio |
|---------|--------|
| `dto/stock.dto.ts` | Agregar DTOs de respuesta + `FiltroTipoDto` |
| `stock.service.ts` | 3 métodos con QueryBuilder + CASE WHEN pivot |
| `stock.controller.ts` | 3 endpoints GET con @Query opcional + swagger |

**Sin cambios en:** entities, middlewares, seed, frontend, module config.

## Estrategia SQL

- `getEstadisticasPorTipo()` → `SELECT tipo, SUM(cantidad) FROM movimiento_stock GROUP BY tipo`
- `getEstadisticasPorRecurso(tipo?)` → `SELECT ms.recursoId, r.nombre, SUM(CASE WHEN ms.tipo='ingreso' THEN ms.cantidad ELSE 0 END) ... GROUP BY ms.recursoId, r.nombre` + `WHERE ms.tipo = ?` opcional
- `getEstadisticasPorRecursoEdificio(tipo?)` → igual + JOIN a `r.edificio` + GROUP BY con `edificioId, edificio`

Para el servicio, como `TipoMovimiento` tiene 5 valores fijos, se mapean siempre las 5 columnas en el CASE WHEN, y si viene `tipo` se filtra antes y se devuelve solo ese campo más recursoId/nombre.
