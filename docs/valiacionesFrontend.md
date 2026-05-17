# Validaciones Frontend - Endpoints a Implementar

## Estado: Backend Completado, Frontend Pendiente

Este documento lista las validaciones y cambios necesarios en el frontend, basándose en los endpoints marcados como ✅ IMPLEMENTADO en `pendienteBackend.md`.

---

## Resumen de Endpoints Backend Implementados

| # | Endpoint | Descripción | Ref. pendienteBackend.md |
|---|----------|-------------|--------------------------|
| 1 | POST /pedidos/:id/aprobar | Aprobar pedido con actualización automática de stock | Endpoint 1 ✅ |
| 2 | POST /pedidos/:id/rechazar | Rechazar pedido con justificación | Endpoint 2 ✅ |
| 3 | GET /pedidos/:id/recursos-stock | Recursos del pedido con información de stock | Endpoint 3 ✅ |
| 4 | GET /pedidos/:id/prevista-stock | Vista previa de movimientos de stock | Endpoint 4 ✅ |
| 8 | GET /reservas/disponibilidad/laboratorios | Laboratorios disponibles por fecha y jornada | Endpoint 8 ✅ |
| 17 | GET /equipos/edificio/:edificioId | Equipos por edificio del laboratorio | Endpoint 17 ✅ |

**Nota:** La validación de superposición horaria se realiza mediante el Endpoint 8, verificando si el laboratorio seleccionado está en la lista de disponibles.

### Endpoints de Disponibilidad (Fecha + Jornada) - A FUTURO

| # | Endpoint | Descripción | Ref. pendienteBackend.md |
|---|----------|-------------|--------------------------|
| 5 | GET /reservas/disponibilidad/equipos | Equipos disponibles por fecha y jornada | Endpoint 5 ✅ IMPLEMENTADO (no priorizado) |
| 6 | GET /reservas/disponibilidad/materiales | Materiales disponibles por fecha y jornada | Endpoint 6 ✅ IMPLEMENTADO (no priorizado) |
| 7 | GET /reservas/disponibilidad/reactivos | Reactivos disponibles por fecha y jornada | Endpoint 7 ✅ IMPLEMENTADO (no priorizado) |

> **Nota:** Estos endpoints están implementados en el backend pero no son prioridad para el frontend ahora.

---

## Patrón de Revalidación

Para mantener la consistencia de datos, se debe implementar un patrón de **revalidación dinámica** cada vez que el usuario cambia un campo dependiente:

### Revalidación de Laboratorio (al cambiar fecha o jornada)
1. Si hay un laboratorio seleccionado, llamar a `apiReservas.verificarDisponibilidadLaboratorio`
2. Si `disponible: false`, mostrar error y limpiar la selección
3. Mensaje: "El laboratorio seleccionado ya no está disponible para la nueva fecha/jornada"

### Revalidación de Equipos (al cambiar laboratorio)
1. Obtener el `edificioId` del nuevo laboratorio seleccionado
2. Llamar a `apiEquipos.getByEdificio(edificioId)` para obtener los equipos disponibles
3. Si hay equipos seleccionados previamente, verificar si siguen disponibles (mismo edificio o movibles)
4. Si un equipo seleccionado ya no está disponible, removerlo y mostrar error
5. Mensaje: "El equipo [nombre] ya no está disponible en este laboratorio. Ha sido removido de la selección."

**Archivos afectados:**
- `InformacionPedido.tsx` (creación)
- `EdicionPedido.tsx` (edición)
- `FormPedido.tsx` (creación)
- `EdicionPedido.tsx` (edición)

---

## Grupo 1: Evaluación de Pedidos (Endpoints 1, 2, 3, 4)

### Estado Actual

**Archivo:** `frontend/src/services/api.ts`

- ❌ No existen los métodos: `aprobar`, `rechazar`, `getRecursosStock`, `getPrevistaStock`
- ✅ Existen métodos de evaluación: `updateLaboratorioEvaluacion`, `updateCantidadRecurso`, `eliminarRecursoEvaluacion`, `updateJustificacionEvaluacion`

**Archivo:** `frontend/src/hooks/useEvaluacionPedido.ts`

- **aceptarPedido** (línea 306-365): Actualmente hace un loop por cada recurso y llama a `apiStock.createMovimiento` individualmente, luego llama a `apiPedidos.updateEstado(id, "Aceptado")`. **No usa el endpoint de aprobar**.
- **rechazarPedido** (línea 367-387): Usa `apiPedidos.updateEstado(id, "Rechazado")` sin enviar justificación. **No usa el endpoint de rechazar**.
- **Carga de stock** (línea 113-124): Hace un loop con `apiStock.getByRecursoId()` por cada recurso. **Debería usar `getRecursosStock` o `getStockRecursos`**.

### Cambios Requeridos

#### 1.1 Agregar métodos en api.ts

```typescript
// En apiPedidos agregar:
aprobar: (id: number) =>
  fetchJson<PedidoResponse>(`/pedidos/${id}/aprobar`, { method: 'POST' }),

rechazar: (id: number, justificacion: string) =>
  fetchJson<PedidoResponse>(`/pedidos/${id}/rechazar`, {
    method: 'POST',
    body: JSON.stringify({ justificacion }),
  }),

getRecursosStock: (id: number) =>
  fetchJson<{ pedidoId: number; recursos: RecursoStock[] }>(`/pedidos/${id}/recursos-stock`),

getPrevistaStock: (id: number) =>
  fetchJson<{ pedidoId: number; movimientos: Movimiento[]; resumen: Resumen }>(`/pedidos/${id}/prevista-stock`),
```

#### 1.2 Modificar useEvaluacionPedido.ts

**aceptarPedido:**
- Reemplazar el loop de `apiStock.createMovimiento` + `apiPedidos.updateEstado` por una sola llamada a `apiPedidos.aprobar(id)`

**rechazarPedido:**
- Reemplazar `apiPedidos.updateEstado(id, "Rechazado")` por `apiPedidos.rechazar(id, justificacion)`
- Incluir la justificación del estado actual

**Carga de stock:**
- Reemplazar el loop de `apiStock.getByRecursoId` por una llamada a `apiPedidos.getRecursosStock(id)` o `apiPedidos.getStockRecursos(id)`

#### 1.3 (Opcional) Vista previa de stock

- Agregar funcionalidad para mostrar预览 de movimientos antes de aprobar usando `getPrevistaStock`

---

## Grupo 2: Disponibilidad de Laboratorios por Fecha + Jornada (Endpoint 8)

### Estado Actual

**Archivo:** `frontend/src/components/FormPedidoYEditarPedido/InformacionPedido.tsx`

- Usa todos los laboratorios sin filtrar por disponibilidad
- No considera fecha ni jornada para la disponibilidad

### Cambios Requeridos

#### 2.1 Agregar métodos en api.ts

```typescript
export const apiDisponibilidad = {
  // Endpoint 8: Laboratorios disponibles por fecha y jornada
  getLaboratorios: (fecha: string, jornada: string) =>
    fetchJson<{ fecha: string; jornada: string; laboratorios: DisponibilidadLaboratorio[] }>(
      `/reservas/disponibilidad/laboratorios?fecha=${fecha}&jornada=${jornada}`
    ),
};

// Agregar también en apiReservas para validación de superposición
export const apiReservas = {
  // ...existing methods...
  verificarDisponibilidadLaboratorio: (laboratorioId: number, fecha: string, jornada: string) =>
    fetchJson<{ disponible: boolean }>(
      `/reservas/laboratorio/disponibilidad?laboratorioId=${laboratorioId}&fecha=${fecha}&jornada=${jornada}`
    ),
};
```

#### 2.2 Modificar InformacionPedido.tsx

**Cambios de UX:**
1. **Campo laboratorio bloqueado**: El campo de selección de laboratorio debe estar deshabilitado hasta que se seleccione fecha y jornada
2. **Mensaje explicativo**: Mostrar un mensaje debajo del campo cuando esté bloqueado: "Seleccione fecha y jornada para ver laboratorios disponibles"
3. **Carga de laboratorios**: Al tener fecha + jornada, llamar a `apiDisponibilidad.getLaboratorios(fecha, jornada)` y mostrar solo los disponibles

**Estados del campo laboratorio:**
- ❌ Sin fecha/jornada → Bloqueado, mostrar mensaje
- ✅ Con fecha/jornada → Habilitado, mostrar solo disponibles

#### 2.3 Validación de Superposición Horaria ✅ IMPLEMENTADA EN BACKEND

Agregar validación para evitar que un laboratorio ya reservado en la misma fecha/jornada sea seleccionado:

1. Al seleccionar un laboratorio, llamar a `apiDisponibilidad.getLaboratorios(fecha, jornada)`
2. Verificar si el laboratorio seleccionado está en la lista de disponibles (`laboratorio.disponible === true`)
3. Si no está disponible, mostrar error y no permitir la selección
4. Mensaje de error: "El laboratorio ya está reservado para el [fecha] en la jornada [jornada]. Seleccione otro laboratorio u horario."

**Endpoint:** `GET /reservas/disponibilidad/laboratorios?fecha={fecha}&jornada={jornada}` (Endpoint 8)

#### 2.4 Revalidación al Cambiar Fecha o Jornada

Cuando el usuario ya tiene un laboratorio seleccionado y luego cambia la fecha o jornada:

1. **Detectar el cambio**: Observar cambios en `fecha` y/o `jornada`
2. **Revalidar disponibilidad**: Llamar a `apiDisponibilidad.getLaboratorios(nuevaFecha, nuevaJornada)`
3. **Verificar si el laboratorio seleccionado sigue disponible**: Buscar en el array de laboratorios devueltos
4. **Mostrar error si corresponde**: Si no está disponible, mostrar mensaje de error y limpiar la selección del laboratorio
5. **Mensaje de error**: "El laboratorio seleccionado ya no está disponible para la nueva fecha/jornada. Seleccione otro laboratorio."

Esta validación debe implementarse tanto en `InformacionPedido.tsx` (creación) como en `EdicionPedido.tsx` (edición).

#### 2.4 Integración con useDisponibilidad (Opcional)

También se puede agregar esta validación al hook `useDisponibilidad.ts` para que sea usada en EvaluacionPedido.tsx:
- Agregar parámetros `laboratorioId` y `laboratorioDisponible`
- En el hook, agregar error crítico si hay conflicto de horario

---

## A Futuro: Disponibilidad de Recursos por Fecha + Jornada (Endpoints 5, 6, 7)

Estos endpoints no se implementarán ahora pero están documentados para referencia futura.

### Estado Actual

**Archivo:** `frontend/src/services/api.ts`

- ❌ No existen los métodos de disponibilidad: `getEquipos`, `getMateriales`, `getReactivos`
- Los dropdowns de recursos en `FormPedido.tsx` filtran en memoria (líneas 96-98)

**Archivo:** `frontend/src/pages/FormPedido/FormPedido.tsx`

- Línea 96-98: Filtra recursos en memoria: `recursosData.filter(r => r.tipo.nombre === "equipo")`
- No considera fecha ni jornada para la disponibilidad

### Cambios a Futuro

#### Agregar servicio de disponibilidad en api.ts

```typescript
export const apiDisponibilidad = {
  // ... (getLaboratorios ya implementado en Grupo 2)

  getEquipos: (fecha: string, jornada: string) =>
    fetchJson<{ fecha: string; jornada: string; equipos: DisponibilidadEquipo[] }>(
      `/reservas/disponibilidad/equipos?fecha=${fecha}&jornada=${jornada}`
    ),

  getMateriales: (fecha: string, jornada: string) =>
    fetchJson<{ fecha: string; jornada: string; materiales: DisponibilidadMaterial[] }>(
      `/reservas/disponibilidad/materiales?fecha=${fecha}&jornada=${jornada}`
    ),

  getReactivos: (fecha: string, jornada: string) =>
    fetchJson<{ fecha: string; jornada: string; reactivos: DisponibilidadReactivo[] }>(
      `/reservas/disponibilidad/reactivos?fecha=${fecha}&jornada=${jornada}`
    ),
};
```

#### Modificar FormPedido.tsx

**Flujo propuesto:**
1. Al seleccionar fecha + jornada → cargar laboratorios disponibles con `apiDisponibilidad.getLaboratorios()`
2. Al seleccionar laboratorio → cargar recursos disponibles con `apiDisponibilidad.getEquipos()`, `getMateriales()`, `getReactivos()`
3. Mostrar solo recursos con disponibilidad > 0

---

## Grupo 3: Equipos por Edificio + Validación de Laboratorio (Endpoint 17)

### Estado Actual

**Archivo:** `frontend/src/services/api.ts`

- ✅ Existe `apiEquipos.getByEdificio(edificioId)` (línea 171)

**Archivos:** 
- `frontend/src/pages/FormPedido/FormPedido.tsx`
- `frontend/src/pages/EdicionPedido/EdicionPedido.tsx`

- Línea 17: Importa `apiEquipos`
- El hook `useRecursosForm` valida equipos por edificio

### Cambios Requeridos

#### 3.1 Validación de equipos por laboratorio

El endpoint `GET /equipos/edificio/:edificioId` requiere el ID del edificio del laboratorio seleccionado para cargar los equipos disponibles.

**Flujo actualizado:**
1. Usuario selecciona fecha + jornada → Se cargan laboratorios disponibles
2. Usuario selecciona laboratorio → Se obtiene el edificio del laboratorio
3. Se cargan equipos con `apiEquipos.getByEdificio(edificioId)` mostrando solo los del mismo edificio + los movibles

#### 3.2 Bloquear campo de equipos hasta tener laboratorio

**Cambios de UX en FormPedido.tsx y EdicionPedido.tsx:**
1. **Campo de agregar equipo bloqueado**: El botón/modal para agregar equipos debe estar deshabilitado hasta que se seleccione un laboratorio
2. **Mensaje explicativo**: Mostrar un mensaje debajo de la sección de equipos cuando esté bloqueado: "Seleccione un laboratorio para agregar equipos"

**Estados del campo agregar equipo:**
- ❌ Sin laboratorio → Bloqueado, mostrar mensaje
- ✅ Con laboratorio → Habilitado, mostrar equipos del edificio

#### 3.3 Revalidación de equipos al cambiar de laboratorio

Cuando el usuario cambia el laboratorio seleccionado:

1. **Obtener el edificio del nuevo laboratorio**: Extraer el `edificioId` del laboratorio seleccionado
2. **Recargar equipos disponibles**: Llamar a `apiEquipos.getByEdificio(edificioId)` con el edificio del nuevo laboratorio
3. **Validar equipos seleccionados**: Verificar si cada equipo seleccionado previamente sigue estando disponible (es del mismo edificio o es movible)
4. **Mostrar error si corresponde**: Si un equipo ya no está disponible, mostrar mensaje de error y removerlo de la selección
5. **Mensaje de error**: "El equipo [nombre] ya no está disponible en este laboratorio. Ha sido removido de la selección."

Esta validación debe implementarse tanto en `FormPedido.tsx` (creación) como en `EdicionPedido.tsx` (edición).

#### 3.4 Análisis

El endpoint 17 ya existe en el frontend pero puede no estar siendo usado correctamente. Verificar:
- Que se llama con el parámetro `incluirMovibles` (si es necesario)
- Que se integra correctamente con `useRecursosForm.ts`

---

## Grupo 4: Validación de Superposición en EvaluacionPedido (Opcional)

Esta validación ya está incluida en el Grupo 2 para FormInformacionGeneral. Opcionalmente, también se puede agregar en EvaluacionPedido.tsx para mostrar el error crítico en el panel de verificación.

### Estado Actual

**Archivo:** `frontend/src/hooks/useDisponibilidad.ts`

- Solo valida capacidad del laboratorio y stock de recursos
- No valida si el laboratorio ya está reservado en la fecha/jornada especificadas

### Cambios opcionales

#### 4.1 Modificar useDisponibilidad.ts

Agregar parámetro `laboratorioId` y `laboratorioDisponible`, y agregar validación de conflicto de horario.

#### 4.2 Modificar EvaluacionPedido.tsx

Llamar al endpoint al cargar el pedido y pasar la disponibilidad al hook:
```typescript
const disponibilidad = await apiReservas.verificarDisponibilidadLaboratorio(
  laboratorioObj.id,
  pedido.fecha,
  pedido.jornada
);
const verificacion = useDisponibilidad({
  // ...existing params...
  laboratorioId: laboratorioObj?.id,
  laboratorioDisponible: disponibilidad.disponible,
});
```

---

## Grupo 5: Optimizaciones Adicionales (Endpoints 10, 11, 12, 13, 14, 16)

Estos endpoints del backend facilitan el procesamiento en frontend pero no son críticos para el funcionamiento.

| Endpoint | Propósito | Estado Frontend |
|----------|-----------|-----------------|
| 10 | Pedidos agrupados por fecha | No implementado |
| 11 | Laboratorios por capacidad | No implementado |
| 12 | Recursos agrupados por tipo | No implementado |
| 13 | Stock agrupado por tipo | No implementado |
| 14 | Equipos con detalle | No implementado |
| 16 | Reservas detalladas por fecha | No implementado |

**Recomendación:** Implementar solo si hay problemas de rendimiento o complejidad en el frontend.

---

## Orden de Implementación Sugerido

1. **Grupo 1** (Evaluación de Pedidos) - Mayor impacto funcional
   - Implementar approve/reject endpoints
   - Reemplazar loop de stock con endpoint agrupado

2. **Grupo 2** (Disponibilidad de Laboratorios + Superposición) - Filtrar y validar laboratorios
   - Agregar apiDisponibilidad.getLaboratorios
   - Modificar InformacionPedido.tsx: campo laboratorio bloqueado hasta tener fecha+jornada
   - Agregar validación de superposición horaria al seleccionar (usando getLaboratorios)
   - Revalidar al cambiar fecha/jornada (verificar si el laboratorio seleccionado sigue disponible)

3. **Grupo 3** (Equipos por Edificio + Bloqueo) - Carga de equipos por edificio
   - Verificar funcionamiento de apiEquipos.getByEdificio
   - Modificar FormPedido.tsx: campo "Agregar equipo" bloqueado hasta tener laboratorio
   - Agregar mensaje explicativo cuando esté bloqueado

### A Futuro

- **Disponibilidad de Recursos** (Endpoints 5, 6, 7) - Equipos, Materiales, Reactivos por fecha/jornada
- **Grupo 4** (Superposición en EvaluacionPedido) - Opcional, solo si se necesita mostrar error en panel

---

## Archivos a Modificar

| Archivo | Cambios |
|---------|---------|
| `frontend/src/services/api.ts` | Agregar: aprobar, rechazar, getRecursosStock, getPrevistaStock, getStockRecursos, apiDisponibilidad.getLaboratorios |
| `frontend/src/hooks/useEvaluacionPedido.ts` | Usar nuevos endpoints de approve/reject/stock |
| `frontend/src/components/FormPedidoYEditarPedido/InformacionPedido.tsx` | - Campo laboratorio bloqueado hasta tener fecha+jornada<br/>- Mensaje: "Seleccione fecha y jornada para ver laboratorios disponibles"<br/>- Validación de superposición horaria al seleccionar (usando getLaboratorios)<br/>- Revalidar laboratorio al cambiar fecha/jornada |
| `frontend/src/pages/FormPedido/FormPedido.tsx` | - Campo "Agregar equipo" bloqueado hasta tener laboratorio<br/>- Mensaje: "Seleccione un laboratorio para agregar equipos"<br/>- Revalidar equipos al cambiar laboratorio |
| `frontend/src/pages/EdicionPedido/EdicionPedido.tsx` | Mismos cambios que FormPedido.tsx |
| `frontend/src/hooks/useDisponibilidad.ts` | (Opcional) Agregar validación de laboratorio disponible |

### A Futuro

| Archivo | Cambios |
|---------|---------|
| `frontend/src/services/api.ts` | Completar apiDisponibilidad: getEquipos, getMateriales, getReactivos |
| `frontend/src/pages/FormPedido/FormPedido.tsx` | Integrar disponibilidad de recursos por fecha/jornada |
| `frontend/src/pages/EdicionPedido/EdicionPedido.tsx` | Integrar disponibilidad de recursos por fecha/jornada |

---

## Interfaces Necesarias en types.ts

Al implementar los cambios, serán necesarias las siguientes interfaces:

### Grupo 1 - Evaluación de Pedidos

```typescript
// Para GET /pedidos/:id/recursos-stock
export interface RecursoStock {
  recursoId: number;
  nombre: string;
  tipo: string; // "equipo", "material", "reactivo"
  cantidadSolicitada: number;
  stockActual: number;
  tipoMovimiento: string; // "uso" o "descarte"
}

// Para GET /pedidos/:id/prevista-stock
export interface MovimientoStockPreview {
  recurso: string;
  cantidad: number;
  tipo: string;
  accion: string;
}

export interface ResumenStock {
  totalEquipos: number;
  totalMateriales: number;
  totalReactivos: number;
}
```

### Grupo 2 - Disponibilidad de Laboratorios

```typescript
// Para GET /reservas/disponibilidad/laboratorios
export interface DisponibilidadLaboratorio {
  id: number;
  nombre: string;
  capacidad: number;
  edificio: string;
  disponible: boolean;
}
```

### Grupo 3 - Equipos por Edificio

No requiere nuevas interfaces (ya existe `Equipo` en types.ts).

---

## Notas

- El archivo `pendienteFrontend.md` está desactualizado; este documento refleja el estado actual del código.
- Antes de implementar, verificar que los endpoints realmente existan en el backend ejecutando el servidor y revisando los logs o Swagger.
- Algunos cambios (Grupo 2) requieren refactoring significativo del flujo del formulario.