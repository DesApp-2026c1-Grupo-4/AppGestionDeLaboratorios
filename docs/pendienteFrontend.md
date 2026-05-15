# Pendiente Frontend - Cambios por Implementar

## Estado: Esperando Backend

Este documento lista todos los cambios necesarios en el frontend una vez que se implementen los endpoints de `pendienteBackend.md`.

---

## Grupo 1: Evaluación de Pedidos (Endpoints 1, 2, 3, 4, 9, 15, 18, 19)

### Archivos a modificar:
- `frontend/src/services/api.ts`
- `frontend/src/pages/EvaluacionPedido.tsx`
- `frontend/src/hooks/useDisponibilidad.ts`

---

### Cambio 1: API - Agregar endpoints de aprobación/rechazo

**Archivo:** `frontend/src/services/api.ts`

```typescript
export const apiPedidos = {
  // ... existing methods ...

  // Endpoint 1: Aprobar pedido (nuevo)
  aprobar: (id: number) =>
    fetchJson<PedidoResponse>(`/pedidos/${id}/aprobar`, { method: 'POST' }),

  // Endpoint 2: Rechazar pedido (nuevo)
  rechazar: (id: number, justificacion: string) =>
    fetchJson<PedidoResponse>(`/pedidos/${id}/rechazar`, {
      method: 'POST',
      body: JSON.stringify({ justificacion }),
    }),

  // Endpoint 3: Recursos con stock (nuevo)
  getRecursosStock: (id: number) =>
    fetchJson<{ pedidoId: number; recursos: RecursoStock[] }>(`/pedidos/${id}/recursos-stock`),

  // Endpoint 4: Prevista stock (nuevo)
  getPrevistaStock: (id: number) =>
    fetchJson<{ pedidoId: number; movimientos: Movimiento[]; resumen: Resumen }>(`/pedidos/${id}/prevista-stock`),

  // Endpoint 9: Validar disponibilidad (nuevo)
  validarDisponibilidad: (id: number, payload: { laboratorioId: number; fecha: string; jornada: string }) =>
    fetchJson<{ valido: boolean; conflictos: string[]; recursosInsuficientes: string[] }>(
      `/pedidos/${id}/validar-disponibilidad`,
      { method: 'POST', body: JSON.stringify(payload) }
    ),

  // Endpoint 15: Recursos agrupados (nuevo)
  getRecursosAgrupados: (id: number) =>
    fetchJson<{ id: number; estado: string; equipos: RecursoItem[]; materiales: RecursoItem[]; reactivos: RecursoItem[] }>(
      `/pedidos/${id}/recursos-agrupados`
    ),

  // Endpoint 19: Stock de recursos del pedido (nuevo)
  getStockRecursos: (id: number) =>
    fetchJson<{ pedidoId: number; stockPorRecurso: { recursoId: number; cantidadActual: number }[] }>(
      `/pedidos/${id}/stock-recursos`
    ),
};
```

---

### Cambio 2: EvaluacionPedido.tsx - Usar nuevos endpoints

**Reemplazos en EvaluacionPedido.tsx:**

| Antes (líneas 77-93) | Después |
|---------------------|---------|
| Loop con `apiStock.getByRecursoId()` por cada recurso | `apiPedidos.getStockRecursos(id)` (Endpoint 19) |

**Funcionalidades a agregar:**

1. **Botón Aprobar** - Reemplazar `apiPedidos.updateEstado()` con `apiPedidos.aprobar()` (Endpoint 1)
2. **Botón Rechazar** - Reemplazar con `apiPedidos.rechazar(id, justificacion)` (Endpoint 2)
3. **Vista previa stock** - Llamar `apiPedidos.getPrevistaStock()` antes de aprobar (Endpoint 4)
4. **Validar disponibilidad** - Llamar `apiPedidos.validarDisponibilidad()` al aprobar (Endpoint 9)
5. **Recursos agrupados** - Usar `apiPedidos.getRecursosAgrupados()` para vista simplificada (Endpoint 15)

---

## Grupo 2: Disponibilidad por Fecha + Jornada (Endpoints 5, 6, 7, 8)

### Archivos a modificar:
- `frontend/src/services/api.ts`
- `frontend/src/pages/FormPedido/FormPedido.tsx`
- `frontend/src/components/FormInformacionGeneral.tsx`

---

### Cambio 3: API - Agregar endpoints de disponibilidad

**Archivo:** `frontend/src/services/api.ts`

```typescript
export const apiDisponibilidad = {
  // Endpoint 5: Equipos disponibles
  getEquipos: (fecha: string, jornada: string) =>
    fetchJson<{ fecha: string; jornada: string; equipos: DisponibilidadEquipo[] }>(
      `/disponibilidad/equipos?fecha=${fecha}&jornada=${jornada}`
    ),

  // Endpoint 6: Materiales disponibles
  getMateriales: (fecha: string, jornada: string) =>
    fetchJson<{ fecha: string; jornada: string; materiales: DisponibilidadMaterial[] }>(
      `/disponibilidad/materiales?fecha=${fecha}&jornada=${jornada}`
    ),

  // Endpoint 7: Reactivos disponibles
  getReactivos: (fecha: string, jornada: string) =>
    fetchJson<{ fecha: string; jornada: string; reactivos: DisponibilidadReactivo[] }>(
      `/disponibilidad/reactivos?fecha=${fecha}&jornada=${jornada}`
    ),

  // Endpoint 8: Laboratorios disponibles
  getLaboratorios: (fecha: string, jornada: string) =>
    fetchJson<{ fecha: string; jornada: string; laboratorios: DisponibilidadLaboratorio[] }>(
      `/disponibilidad/laboratorios?fecha=${fecha}&jornada=${jornada}`
    ),
};
```

---

### Cambio 4: FormPedido.tsx - Usar disponibilidad por fecha/jornada

**Cambios en FormPedido.tsx:**

| Antes | Después |
|-------|---------|
| `apiEquipos.getByEdificio()` | `apiDisponibilidad.getEquipos(fecha, jornada)` |
| Filtro manual por edificio | Filtro por disponibilidad real |
| Dropdown muestra todos los equipos | Dropdown solo muestra disponibles |

**Flujo actualizado:**
1. Seleccionar fecha + jornada → Llamar `apiDisponibilidad.getLaboratorios()`
2. Seleccionar laboratorio → Llamar `apiDisponibilidad.getEquipos()`, `getMateriales()`, `getReactivos()`
3. Dropdowns muestran solo recursos con disponibilidad > 0

---

### Cambio 5: FormInformacionGeneral.tsx - Mostrar solo laboratorios disponibles

**Agregar:**
```typescript
useEffect(() => {
  if (fecha && jornada) {
    apiDisponibilidad.getLaboratorios(fecha, jornada)
      .then(data => setLaboratorios(data.laboratorios.filter(l => l.disponible)));
  }
}, [fecha, jornada]);
```

---

## Grupo 3: Evitar Procesamiento en Frontend (Endpoints 10, 11, 12, 13, 14, 16)

### Archivos a modificar:
- `frontend/src/services/api.ts`
- `frontend/src/pages/ListaPedidos.tsx`
- `frontend/src/pages/FormPedido/FormPedido.tsx`
- `frontend/src/pages/GestionRecursos.tsx`
- `frontend/src/components/GestionRecursos/EquiposTabla.tsx`
- `frontend/src/pages/CalendarioReservas.tsx`

---

### Cambio 6: API - Agregar endpoints agrupados

**Archivo:** `frontend/src/services/api.ts`

```typescript
// Endpoint 11: Laboratorios por capacidad
export const apiLaboratorios = {
  // ... existing ...

  getDisponibles: (cantidadAlumnos: number) =>
    fetchJson<Laboratorio[]>(`/laboratorios/disponibles?cantidadAlumnos=${cantidadAlumnos}`),
};

// Endpoint 12: Recursos agrupados
export const apiRecursos = {
  // ... existing ...

  getAgrupados: () =>
    fetchJson<{ equipos: Recurso[]; materiales: Recurso[]; reactivos: Recurso[] }>('/recursos/agrupados'),
};

// Endpoint 13: Stock agrupado
export const apiStock = {
  // ... existing ...

  getAgrupado: () =>
    fetchJson<{ materiales: StockRecurso[]; reactivos: StockRecurso[] }>('/stock/agrupado'),
};

// Endpoint 14: Equipos detallado
export const apiEquipos = {
  // ... existing ...

  getDetallado: () =>
    fetchJson<EquipoDetallado[]>('/equipos/detallado'),
};

// Endpoint 16: Reservas detalladas por fecha
export const apiReservas = {
  // ... existing ...

  getDetalladaByFecha: (fecha: string) =>
    fetchJson<ReservaDetallada[]>(`/reservas/fecha/${fecha}/detallada`),
};
```

---

### Cambio 7: ListaPedidos.tsx - Usar endpoint agrupado

**Cambio en ListaPedidos.tsx:**

| Antes | Después |
|-------|---------|
| `apiPedidos.getAll({ fecha })` + filter por estado | `apiPedidos.getAgrupadosPorFecha(fecha)` (Endpoint 10) |

```typescript
// Nuevo endpoint en api.ts
export const apiPedidos = {
  // ... existing ...

  getAgrupadosPorFecha: (fecha: string) =>
    fetchJson<{ aceptados: PedidoResponse[]; enCurso: PedidoResponse[]; pendientes: PedidoResponse[]; rechazados: PedidoResponse[] }>(
      `/pedidos/fecha/${fecha}/agrupados`
    ),
};
```

---

### Cambio 8: FormPedido.tsx - Usar endpoints agrupados

**Cambios:**

| Antes | Después |
|-------|---------|
| `apiRecursos.getAll()` + filter por tipo | `apiRecursos.getAgrupados()` (Endpoint 12) |
| `apiLaboratorios.getAll()` + filter por capacidad | `apiLaboratorios.getDisponibles(cantidadAlumnos)` (Endpoint 11) |

---

### Cambio 9: GestionRecursos.tsx - Usar stock agrupado

**Cambio en GestionRecursos.tsx:**

| Antes | Después |
|-------|---------|
| `apiStock.getAll()` + filter por tipo | `apiStock.getAgrupado()` (Endpoint 13) |

---

### Cambio 10: EquiposTabla.tsx - Usar equipos detallado

**Cambio en EquiposTabla.tsx:**

| Antes | Después |
|-------|---------|
| `apiEquipos.getAll()` + múltiples joins | `apiEquipos.getDetallado()` (Endpoint 14) |

---

### Cambio 11: CalendarioReservas.tsx - Usar reservas detalladas

**Cambio en CalendarioReservas.tsx:**

| Antes | Después |
|-------|---------|
| `apiReservas.getByFecha()` + map para agregar datos | `apiReservas.getDetalladaByFecha()` (Endpoint 16) |

---

## Grupo 4: Validación de Equipos (Endpoints 17, 18)

### Archivos a modificar:
- `frontend/src/services/api.ts`
- `frontend/src/hooks/useRecursosForm.ts`
- `frontend/src/pages/FormPedido/FormPedido.tsx`

---

### Cambio 12: API - Agregar validación de equipos

**Archivo:** `frontend/src/services/api.ts`

```typescript
export const apiEquipos = {
  // ... existing ...

  // Endpoint 17: Equipos por edificio
  getByEdificio: (edificioId: number, incluirMovibles: boolean = true) =>
    fetchJson<Equipo[]>(`/equipos/edificio/${edificioId}?incluirMovibles=${incluirMovibles}`),

  // Endpoint 18: Validar equipo
  validar: (payload: { laboratorioId: number; recursoId: number; cantidad: number; fecha: string; jornada: string }) =>
    fetchJson<{ valido: boolean; disponible: number; mensaje: string | null }>('/equipos/validar', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
```

---

### Cambio 13: useRecursosForm.ts - Usar validación por fecha/jornada

**Agregar en useRecursosForm.ts:**

```typescript
const validarEquipo = async (laboratorioId: number, recursoId: number, cantidad: number, fecha: string, jornada: string) => {
  const result = await apiEquipos.validar({ laboratorioId, recursoId, cantidad, fecha, jornada });
  return result;
};
```

**Llamar en `agregarRecurso`:**
- Reemplazar validación por edificio con `validarEquipo()` (Endpoint 18)

---

## Resumen de Archivos a Modificar

| Archivo | Cambios |
|---------|---------|
| `frontend/src/services/api.ts` | 13 nuevos métodos de API |
| `frontend/src/pages/EvaluacionPedido.tsx` | 6 cambios (aprobar, rechazar, preview stock, validar, stock recursos, recursos agrupados) |
| `frontend/src/pages/FormPedido/FormPedido.tsx` | 4 cambios (disponibilidad equipos/materiales/reactivos/laboratorios) |
| `frontend/src/components/FormInformacionGeneral.tsx` | 1 cambio (filtrar laboratorios disponibles) |
| `frontend/src/hooks/useRecursosForm.ts` | 1 cambio (validarEquipo) |
| `frontend/src/pages/ListaPedidos.tsx` | 1 cambio (agrupados por fecha) |
| `frontend/src/pages/GestionRecursos.tsx` | 1 cambio (stock agrupado) |
| `frontend/src/components/GestionRecursos/EquiposTabla.tsx` | 1 cambio (equipos detallado) |
| `frontend/src/pages/CalendarioReservas.tsx` | 1 cambio (reservas detalladas) |

---

## Orden de Implementación Sugerido

1. **Grupo 1** (EvaluacionPedido): Mayor impacto funcional
2. **Grupo 2** (Disponibilidad): Mejor UX en formularios
3. **Grupo 4** (Validación): Completa Grupo 2
4. **Grupo 3** (Agrupados): Optimización de rendimiento