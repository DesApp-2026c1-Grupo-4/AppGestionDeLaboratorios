# Pendiente Frontend - Cambios por Implementar

## Consumir estadísticas de movimientos de stock

Tres endpoints GET (agregar en `api.ts` dentro de `apiStock`):

```ts
// 1. Totales globales por tipo
const tipos = await fetchJson<any>('/stock/movimientos/estadisticas/tipos');
// → { ingreso: 1500, en_uso: 340, desecho: 120, rotura: 15, expirado: 8 }

// 2. Por recurso (?tipo opcional)
const porRecurso = await fetchJson<any[]>('/stock/movimientos/estadisticas/recursos?tipo=desecho');
// → [{ recursoId: 1, recurso: "Tubos", desecho: 30 }]


// 3. Por recurso + edificio (?tipo opcional)
const porRecursoEdificio = await fetchJson<any[]>('/stock/movimientos/estadisticas/recursos-edificio');
// → [{ recursoId: 1, recurso: "Tubos", edificioId: 1, edificio: "Ciencias", ingreso: 300, ... }]

// Si no se agrega el parametro opcional, te trae los 5 tipos por default
```



Tipos: `ingreso`, `en_uso`, `desecho`, `rotura`, `expirado`.
