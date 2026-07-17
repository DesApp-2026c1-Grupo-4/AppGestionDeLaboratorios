# Corrección: Desplegable de IDs de Equipos en Tareas

## Problema

En la vista de Tareas (`TareasPedido.tsx`), la función `cargarEquipos` filtraba los equipos reservados únicamente por `pedido.laboratorio.id`. Esto causaba que **todas las tareas** (tanto "Preparar" como "Recoger") mostraran los mismos IDs de equipos, sin distinguir el laboratorio al que pertenece cada tarea.

**Ejemplo concreto:**
- Pedido asignado a **Lab-A** (id=1)
- Se reservan 2 Microscopios del **Lab-A** y 3 Microscopios del **Lab-B**
- Se generan: `Preparar Microscopio (2 unidades)` y `Recoger de Lab-B Microscopio (3 unidades)`
- Antes del fix: **ambas tareas** mostraban los mismos IDs (los del Lab-A)

## Solución Implementada

Se agregó la columna `laboratorioId` a la entidad `Tarea` para que cada tarea conozca a qué laboratorio está asociada, y luego se usa ese dato en el frontend para filtrar correctamente los IDs de equipos.

---

## Cambios Realizados

### Backend

#### 1. Entidad `Tarea` (`backend/src/modules/tarea/tarea.entity.ts`)

Se agregó columna opcional `laboratorioId`:

```typescript
@ApiProperty({
  description: 'ID del laboratorio asociado a la tarea (para filtrar equipos)',
  required: false,
})
@Column({ nullable: true })
laboratorioId?: number;
```

#### 2. DTOs (`backend/src/modules/tarea/dto/tarea.dto.ts`)

Se agregó `laboratorioId` opcional en `TareaDescripcionDto`:

```typescript
@ApiPropertyOptional({
  description: 'ID del laboratorio asociado (para filtrar equipos en tareas de equipo)',
})
@IsOptional()
@IsNumber()
laboratorioId?: number;
```

#### 3. Service - `createFromPedido` (`backend/src/modules/tarea/tarea.service.ts`)

- Se agregó `laboratorioId` al tipo `tareasData`
- Se extrajo `labId` en el Map `porLab` para las tareas de "Recoger"/"Devolver"
- Se setea `laboratorioId` al crear cada tarea:

| Tipo de tarea | `laboratorioId` asignado |
|---------------|--------------------------|
| `Preparar {recurso} (N unidades)` | `pedido.laboratorioId` |
| `Recoger de {lab} ({edif}) {recurso} (N unidades)` | ID del laboratorio fuente |
| `Devolver {recurso} (N unidades) a {lab} ({edif})` | ID del laboratorio destino |

- También se agregó `laboratorioId` en `createBatch` para soportar creación manual.

### Frontend

#### 4. Tipo `Tarea` (`frontend/src/types.ts`)

```typescript
export interface Tarea {
  // ...
  laboratorioId?: number;
}
```

#### 5. `cargarEquipos` en `TareasPedido.tsx`

**Antes:**
```typescript
const matches = reservas.equipos.filter((r) =>
  r.equipo.recurso.id === t.recursoId && r.equipo.laboratorio.id === pedidoLaboratorioId
);
```

**Después:**
```typescript
const matches = reservas.equipos.filter((r) =>
  r.equipo.recurso.id === t.recursoId && r.equipo.laboratorio.id === t.laboratorioId
);
```

Y se eliminó el parámetro `pedidoLaboratorioId` de la función y su llamada.

---

#### 6. Condición de visibilidad en `TareaItem.tsx` y vista Gestor

Se agregó `!!tarea.laboratorioId` a la condición `tieneEquipos` en ambos componentes para asegurar que el desplegable de IDs de equipos solo se muestre si la tarea tiene un laboratorio asociado:

**`TareaItem.tsx`:**
```typescript
const tieneEquipos = equipos && equipos.length > 0 && !completada && !!tarea.laboratorioId;
```

**`TareasPedido.tsx` (vista Gestor):**
```typescript
const tieneEquipos = equipos && equipos.length > 0 && tarea.estado !== "completada" && !!tarea.laboratorioId;
```

---

## Archivos Modificados

| Archivo | Cambio |
|---------|--------|
| `backend/src/modules/tarea/tarea.entity.ts:77-84` | Nueva columna `laboratorioId` |
| `backend/src/modules/tarea/dto/tarea.dto.ts:50-56` | Nuevo campo `laboratorioId` en `TareaDescripcionDto` |
| `backend/src/modules/tarea/tarea.service.ts` | Seteo de `laboratorioId` en `createFromPedido` y `createBatch` |
| `frontend/src/types.ts:254` | Nuevo campo opcional `laboratorioId` en `Tarea` |
| `frontend/src/pages/TareasPedido.tsx:139-153` | Filtro por `tarea.laboratorioId` en `cargarEquipos` |
| `frontend/src/pages/TareasPedido.tsx:580` | Condición `!!tarea.laboratorioId` en vista Gestor |
| `frontend/src/components/TareaItem.tsx:45` | Condición `!!tarea.laboratorioId` en `TareaItem` |

---

## Resumen de Flujo

| Tarea | `laboratorioId` | Equipos mostrados |
|-------|-----------------|-------------------|
| `Preparar Microscopio (2 unidades)` | `pedido.laboratorioId` | IDs de microscopios en el lab del pedido |
| `Recoger de Lab-B Microscopio (3 unidades)` | Lab-B ID | IDs de microscopios en Lab-B |
| `Devolver Microscopio (3 unidades) a Lab-B` | Lab-B ID | IDs de microscopios en Lab-B |

Esto resuelve el caso donde hay múltiples tareas del mismo tipo de equipo (varios "Recoger" de distintos laboratorios, o un "Preparar" junto con uno o más "Recoger").
