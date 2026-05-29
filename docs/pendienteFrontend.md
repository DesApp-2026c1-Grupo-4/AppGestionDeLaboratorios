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


## Personal de Mantenimiento - Asignación al aprobar pedido

El backend ahora:
- `POST /pedidos/:id/aprobar` recibe `{ personalMantenimientoId: number }` en el body
- `GET /personal-mantenimiento` devuelve el listado de personal disponible
- `GET /pedidos` acepta query param `personalMantenimientoId` para filtrar
- `PedidoResponse` incluye `personalMantenimiento` anidado

### Cambios necesarios

#### 1. `src/types.ts`
Agregar interfaz:
```ts
export interface PersonalMantenimiento {
  id: number;
  nombre: string;
}
```

#### 2. `src/services/api.ts`
Agregar API de personal mantenimiento:
```ts
export const apiPersonalMantenimiento = {
  getAll: () => fetchJson<PersonalMantenimiento[]>('/personal-mantenimiento'),
  getById: (id: number) => fetchJson<PersonalMantenimiento>(`/personal-mantenimiento/${id}`),
};
```

Modificar `apiPedidos.aprobar` para recibir `personalMantenimientoId`:
```ts
aprobar: (id: number, personalMantenimientoId: number) =>
  fetchJson<PedidoResponse>(`/pedidos/${id}/aprobar`, {
    method: 'POST',
    body: JSON.stringify({ personalMantenimientoId }),
  }),
```

#### 3. `src/hooks/useEvaluacionPedido.ts`
- Agregar `personalMantenimientoList: PersonalMantenimiento[]` al state
- Agregar `personalMantenimientoId: number | null` al state
- En el fetchData inicial, también cargar `apiPersonalMantenimiento.getAll()`
- Modificar `aceptarPedido` para recibir `personalMantenimientoId` y pasarlo a `apiPedidos.aprobar`:
  ```ts
  const pedidoAprobado = await apiPedidos.aprobar(pedidoId, personalMantenimientoId);
  ```
- Actualizar la firma de `aceptarPedido` en `EvaluacionPedidoActions`

#### 4. `src/pages/EvaluacionPedido.tsx`
- Importar `apiPersonalMantenimiento` y el tipo `PersonalMantenimiento`
- Agregar state `personalMantenimientoList` y `personalMantenimientoSeleccionadoId`
- Fetch inicial de la lista de personal
- Pasar `personalMantenimientoList` y `personalMantenimientoSeleccionadoId` al contenido
- Pasar handler `onPersonalMantenimientoChange`
- En `handleConfirmarAccion`, pasar `personalMantenimientoSeleccionadoId` a `actions.aceptarPedido()`
- Bloquear aprobar si no hay personal seleccionado

#### 5. `src/components/EvaluacionPedido/EvaluacionPedidoContenido.tsx`
- Agregar props: `personalMantenimientoList`, `personalMantenimientoSeleccionadoId`, `onPersonalMantenimientoChange`
- Pasar al `ModalConfirmacionAccion`

#### 6. `src/components/EvaluacionPedido/ModalConfirmacionAccion.tsx`
- Agregar props: `personalMantenimientoList`, `personalMantenimientoSeleccionadoId`, `onPersonalMantenimientoChange`
- Cuando `accionPendiente === "aprobado"`, mostrar un `<Autocomplete>` o `<Select>` con la lista de personal de mantenimiento
- El select debe ser obligatorio (mostrar error si no se selecciona)

#### 7. `src/components/EvaluacionPedido/AccionesEvaluacion.tsx`
- No requiere cambios, pero considerar agregar texto indicando que aprobar requiere seleccionar personal

### Flujo esperado
1. Evaluador abre la página de evaluación de un pedido
2. En el modal de confirmación de aprobación, aparece un selector de personal de mantenimiento (obligatorio)
3. El evaluador selecciona la persona responsable y confirma
4. Se envía `POST /pedidos/:id/aprobar` con `{ personalMantenimientoId }`
5. El backend asigna el personal, cambia estado a Aceptado y responde con el pedido actualizado

### Archivos a modificar
- `frontend/src/types.ts` (agregar interfaz)
- `frontend/src/services/api.ts` (nueva api + modificar aprobar)
- `frontend/src/hooks/useEvaluacionPedido.ts` (state + fetch + aceptarPedido)
- `frontend/src/pages/EvaluacionPedido.tsx` (state + handlers)
- `frontend/src/components/EvaluacionPedido/EvaluacionPedidoContenido.tsx` (props)
- `frontend/src/components/EvaluacionPedido/ModalConfirmacionAccion.tsx` (select personal)


## Cantidad de pedidos por fecha, jornada y personal

Endpoint para contar cuántos pedidos tiene asignados un personal de mantenimiento en una fecha/jornada específica.

### Endpoint

```
GET /pedidos/cantidad?fecha=2026-05-15&jornada=Mañana&personalMantenimientoId=2
```

### Query params

| Parámetro | Obligatorio | Descripción |
|-----------|-------------|-------------|
| `fecha` | Sí | Formato YYYY-MM-DD |
| `jornada` | Sí | Mañana, Tarde o Noche |
| `personalMantenimientoId` | No | ID del personal de mantenimiento |

### Response

```ts
{ cantidad: 3 }   // number
```

Si no se envía `personalMantenimientoId`, devuelve el total de pedidos para esa fecha/jornada.

### Implementación

#### 1. `src/services/api.ts`

Agregar en `apiPedidos`:

```ts
contarPorFechaJornada: (
  fecha: string,
  jornada: string,
  personalMantenimientoId?: number,
) => {
  const params = new URLSearchParams({ fecha, jornada });
  if (personalMantenimientoId !== undefined) {
    params.append('personalMantenimientoId', String(personalMantenimientoId));
  }
  return fetchJson<{ cantidad: number }>(`/pedidos/cantidad?${params}`);
},
```

#### 2. Uso en un hook o componente

```ts
const { cantidad } = await apiPedidos.contarPorFechaJornada(
  '2026-05-15',
  'Mañana',
  2
);
console.log(cantidad); // 3
```

#### 3. Aplicaciones posibles

- Dashboard de personal de mantenimiento: mostrar cuántos pedidos tiene cada persona en el día
- Calendario: badge con cantidad de pedidos asignados por día
- Validación antes de asignar personal: evitar sobrecargar a una persona



