# Tareas Pre-Clase y Post-Clase - Frontend ✅ IMPLEMENTADO

## Cambios sobre la implementación actual de `TareasPedido.tsx`

Se agregó separación por tipo (`pre-clase` / `post-clase`) sobre el funcionamiento existente. Todo lo que ya funciona (carga, auto-generación, toggle local, filtros, búsqueda, progreso, vista Gestor/Mantenimiento) se mantiene igual, solo que ahora las tareas se agrupan por tipo en pestañas.

---

### ✅ 1. Modelo — `tipo` en `Tarea`

Archivo: `frontend/src/types.ts:241`

```typescript
export interface Tarea {
  id: number;
  pedidoId: number;
  descripcion: string;
  estado: "pendiente" | "completada";
  tipo: "pre-clase" | "post-clase";     // ← agregado
  creadoEn?: string;
  actualizadoEn?: string;
  recursoId?: number;
}
```

También se agregó `tipo` opcional a `CreateTareaPayload` (`types.ts:259`) y `UpdateTareaPayload` (`types.ts:282`). `CreateTareaBatchPayload` ya lo tenía.

---

### ✅ 2. Estado `tipoActivo`

```typescript
const [tipoActivo, setTipoActivo] = useState<"pre-clase" | "post-clase">("pre-clase");
```

---

### ✅ 3. API — métodos con `tipo`

Los métodos existentes en `api.ts` ya soportan el parámetro `tipo` opcional mediante query string. No se crearon métodos separados.

```typescript
// frontend/src/services/api.ts
getByPedido: (pedidoId: number, tipo?: 'pre-clase' | 'post-clase') => {
  const query = tipo ? `?tipo=${tipo}` : '';
  return fetchJson<Tarea[]>(`/tareas/pedido/${pedidoId}${query}`);
},

getProgreso: (pedidoId: number, tipo?: 'pre-clase' | 'post-clase') => {
  const query = tipo ? `?tipo=${tipo}` : '';
  return fetchJson<ProgresoTareas>(`/tareas/pedido/${pedidoId}/progreso${query}`);
},

updateBatchEstado: (pedidoId: number, estado: 'pendiente' | 'completada', tipo?: 'pre-clase' | 'post-clase') => {
  const query = tipo ? `?tipo=${tipo}` : '';
  return fetchJson<{ actualizadas: number }>(`/tareas/pedido/${pedidoId}/batch-estado${query}`, {
    method: 'PATCH',
    body: JSON.stringify({ estado }),
  });
},
```

---

### ✅ 4. Carga inicial (`useEffect`)

- Se cargan **todas** las tareas del pedido sin filtro de tipo (vía `getByPedido(id)`)
- El filtrado por `tipoActivo` se hace **cliente-side** mediante `useMemo`
- La auto-generación de tareas desde recursos se mantiene igual (solo como fallback, el backend vía `createFromPedido` genera ambas)

---

### ✅ 5. Integración PostClase → tareas post-clase

Archivo: `frontend/src/hooks/usePostClase.ts`

#### `handleConfirmarDescarte`

Cuando se registra/actualiza un descarte (rotura/expirado), se actualiza la tarea post-clase. Usa los mapas `newExpirado`/`newRotura` ya actualizados localmente para calcular. La búsqueda de la tarea incluye el nombre del edificio para seleccionar la tarea correcta cuando un mismo recurso viene de varios edificios:

```typescript
// usePostClase.ts
const postClaseTareas = await apiTareas.getByPedido(pedido!.id, 'post-clase');
const totalEnUso = enUsoMovs
  .filter((m) => m.recursoId === recursoId && m.edificioId === edId)
  .reduce((sum, m) => sum + Number(m.cantidad), 0);
const expActual = Number(newExpirado.get(key)?.cantidad ?? 0);
const rotActual = Number(newRotura.get(key)?.cantidad ?? 0);
const totalDescartadoDespues = expActual + rotActual;
const restante = totalEnUso - totalDescartadoDespues;
const edificioNombre = enUsoMovs.find((m) => m.edificioId === edId)?.edificio?.nombre;
const tareaPostClase = postClaseTareas.find(
  (t) => t.recursoId === recursoId && t.tipo === 'post-clase'
    && (!edificioNombre || t.descripcion?.includes(`del deposito de ${edificioNombre}`)),
);
```

#### `handleEliminarDescarte`

Operación inversa: al eliminar un movimiento de descarte se recalcula usando el estado **anterior** (antes del `setDescartes`) para restar `cantidadEliminada`. También filtra la tarea post-clase por `edificioNombre` para actualizar la correcta cuando hay múltiples tareas por edificio:

```typescript
// usePostClase.ts
const totalEnUso = enUsoMovs
  .filter((m) => m.recursoId === recursoIdCapture && m.edificioId === edificioIdCapture)
  .reduce((sum, m) => sum + Number(m.cantidad), 0);
const descarteActual = descartes.get(recursoIdCapture); // estado anterior a la eliminación
const expActual = Number(descarteActual?.expirado.get(key)?.cantidad ?? 0);
const rotActual = Number(descarteActual?.rotura.get(key)?.cantidad ?? 0);
const totalDescartadoActual = expActual + rotActual;
const totalDescartadoDespues = totalDescartadoActual - cantidadEliminada;
const restante = totalEnUso - totalDescartadoDespues;
const edificioNombre = enUsoMovs.find((m) => m.edificioId === edificioIdCapture)?.edificio?.nombre;
const tareaPostClase = postClaseTareas.find(
  (t) => t.recursoId === recursoIdCapture && t.tipo === 'post-clase'
    && (!edificioNombre || t.descripcion?.includes(`del deposito de ${edificioNombre}`)),
);
```

---

### ✅ 6. Pestañas de tipo

Se agregaron antes del `Tabs` de filtros (todas/pendientes/completadas), tanto en vista Mantenimiento/Docente como Gestor:

```tsx
<Tabs value={tipoActivo} onChange={(_, v) => setTipoActivo(v)}>
  <Tab value="pre-clase" label="Pre-Clase" />
  <Tab value="post-clase" label="Post-Clase" disabled={!todasPreClaseCompletadas} />
</Tabs>
```

---

### ✅ 7. Lógica por tipo

- `tareasDelTipoActivo` = `tareasConEstados.filter(t => t.tipo === tipoActivo)`
- `tareasPreClase` = `tareasConEstados.filter(t => t.tipo === "pre-clase")`
- `tareasFiltradas` se filtran primero por `tipoActivo`, luego por estado y búsqueda
- `todasPreClaseCompletadas` se calcula sobre `tareasPreClase`
- Progreso, totales, completadas, pendientes se calculan sobre `tareasDelTipoActivo`

---

### ✅ 8. Guardar cambios

```typescript
const guardarCambios = async () => {
  const tareasTipo = tareasConEstados.filter(t => t.tipo === tipoActivo);
  const todasCompletadasLocal = tareasTipo.every(t => {
    const estado = localEstados[t.id] ?? t.estado;
    return estado === "completada";
  });
  if (!todasCompletadasLocal) {
    mostrarSnackbar("Debe completar todas las tareas antes de guardar.", "error");
    return;
  }
  await apiTareas.updateBatchEstado(Number(id), "completada", tipoActivo);
  setGuardado(true);
  setLocalEstados({});
  // recargar tareas
  const tareasData = await apiTareas.getByPedido(Number(id));
  setTareas(tareasData);
};
```

---

### ✅ 9. Post-clase habilitada solo cuando pre-clase completada

```typescript
const tareasPreClase = tareasConEstados.filter(t => t.tipo === "pre-clase");
const todasPreClaseCompletadas = tareasPreClase.length > 0 && tareasPreClase.every(t => t.estado === "completada");
```

---

### ✅ 10. Títulos dinámicos

Los títulos cambian según `tipoActivo`:
- Título de página: `"Tareas de Pre-Clase"` / `"Tareas de Post-Clase"`
- Progreso: `"Progreso de Pre-Clase"` / `"Progreso de Post-Clase"`
- Checklist: `"Checklist Pre-Clase"` / `"Checklist Post-Clase"`
- Gestor: `"Preparativos Pre-Clase"` / `"Preparativos Post-Clase"`

---

### Tests

- **TareasPedido**: testear que la pestaña post-clase está deshabilitada hasta que todas las pre-clase estén completadas. Testear que `guardarCambios` solo valida las tareas del tipo activo. Testear que al cambiar de pestaña se filtran las tareas por tipo.
- **Integración PostClase → tareas**: testear que al descartar se actualiza la cantidad en la tarea post-clase correspondiente al mismo recurso y edificio (filtra por `edificioNombre` en la descripción). Testear que si se descartan todas, la tarea se elimina. Testear que al eliminar un descarte se revierte la operación.
- **createBatch con tipo**: testear que al crear tareas desde el frontend se envía el campo `tipo` correctamente.

**Resultado**: Build OK, 212 tests pasan.
