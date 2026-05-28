# Pendiente Frontend - Cambios por Implementar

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
