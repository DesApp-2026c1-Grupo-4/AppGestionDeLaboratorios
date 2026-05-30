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


Tipos: `ingreso`, `en_uso`, `desecho`, `rotura`, `expirado`.


## Personal de Mantenimiento - Asignación al aprobar pedido

El backend ahora:
- `POST /pedidos/:id/aprobar` recibe `{ personalMantenimientoId: number }` en el body
- `GET /personal-mantenimiento` devuelve el listado de personal disponible
- `GET /pedidos` acepta query param `personalMantenimientoId` para filtrar
- `PedidoResponse` incluye `personalMantenimiento` anidado

### Flujo esperado
1. Evaluador abre la página de evaluación de un pedido
2. En el modal de confirmación de aprobación, aparece un selector de personal de mantenimiento (obligatorio)
3. El evaluador selecciona la persona responsable y confirma
4. Se envía `POST /pedidos/:id/aprobar` con `{ personalMantenimientoId }`
5. El backend asigna el personal, cambia estado a Aceptado y responde con el pedido actualizado
