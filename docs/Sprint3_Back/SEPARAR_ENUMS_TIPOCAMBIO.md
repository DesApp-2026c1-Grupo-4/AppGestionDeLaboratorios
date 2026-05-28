# Plan: Separar `TipoCambio` en dos enums ✅ IMPLEMENTADO

## Problema

Actualmente `TipoCambio` es un solo enum que mezcla eventos de pedido y de tarea, además de contener valores nunca usados (`inicio_evaluacion`, `evaluacion`, `rechazo`, `comentario`).

```ts
export enum TipoCambio {
  CREACION = 'creacion',
  INICIO_EVALUACION = 'inicio_evaluacion',  // ✗ no usado
  CAMBIO_ESTADO = 'cambio_estado',
  CAMBIO_LABORATORIO = 'cambio_laboratorio',
  CAMBIO_RECURSOS = 'cambio_recursos',
  EVALUACION = 'evaluacion',                // ✗ no usado
  RECHAZO = 'rechazo',                      // ✗ no usado
  COMENTARIO = 'comentario',                // ✗ no usado
  CREACION_TAREA = 'creacion_tarea',
  CAMBIO_ESTADO_TAREA = 'cambio_estado_tarea',
  ELIMINACION_TAREA = 'eliminacion_tarea',
}
```

## Solución propuesta

Separar en dos enums semánticos + union type para compatibilidad y eliminar los valores no usados.

---

## 1. Enums propuestos

**`backend/src/modules/historial/historial-pedido.entity.ts`**

```ts
export enum EventoPedido {
  CREACION = 'creacion',
  CAMBIO_ESTADO = 'cambio_estado',
  CAMBIO_LABORATORIO = 'cambio_laboratorio',
  CAMBIO_RECURSOS = 'cambio_recursos',
  EDICION = 'edicion',
}

export enum EventoTarea {
  CREACION = 'creacion_tarea',
  CAMBIO_ESTADO = 'cambio_estado_tarea',
  ELIMINACION = 'eliminacion_tarea',
}

export type TipoCambio = EventoPedido | EventoTarea;
```

### Notas sobre los valores string

Los valores almacenados en DB **no cambian** respecto a los actuales (`'creacion'`, `'cambio_estado'`, etc.), por lo que no se necesita migración de datos. Seed existente sigue funcionando.

---

## 2. Archivos a modificar

### Backend (6 archivos)

| Archivo | Cambio |
|---|---|
| `backend/src/modules/historial/historial-pedido.entity.ts` | Reemplazar `enum TipoCambio` por `enum EventoPedido` + `enum EventoTarea` + `type TipoCambio`. Actualizar `@ApiProperty({ enum: ... })` para usar array con todos los valores. |
| `backend/src/modules/historial/historial.service.ts` | El parámetro `tipoCambio: TipoCambio` ahora recibe la union type → **no requiere cambio de firma**. La importación cambia a `import { HistorialPedido, EventoPedido, EventoTarea, TipoCambio } from './historial-pedido.entity'`. |
| `backend/src/modules/historial/historial.service.spec.ts` | Actualizar imports y referencias: `TipoCambio.CREACION` → `EventoPedido.CREACION`, etc. |
| `backend/src/modules/pedido/pedido.service.ts` | Cambiar import: `TipoCambio` → `EventoPedido`. Actualizar referencias: `TipoCambio.CREACION` → `EventoPedido.CREACION`, etc. |
| `backend/src/modules/tarea/tarea.service.ts` | Cambiar import: `TipoCambio` → `EventoTarea`. Actualizar referencias: `TipoCambio.CREACION_TAREA` → `EventoTarea.CREACION`, `TipoCambio.CAMBIO_ESTADO_TAREA` → `EventoTarea.CAMBIO_ESTADO`, `TipoCambio.ELIMINACION_TAREA` → `EventoTarea.ELIMINACION`. |
| `backend/seed.ts` | No requiere cambios (usa strings literales). |

### Frontend (2 archivos)

| Archivo | Cambio |
|---|---|
| `frontend/src/types.ts` | Actualizar union type `TipoCambio`: eliminar `"inicio_evaluacion"`, `"evaluacion"`, `"rechazo"`, `"comentario"`. Agregar `"edicion"`. |
| `frontend/src/components/HistorialCambios.tsx` | Eliminar config entries de los 4 valores eliminados. Agregar config entry para `"edicion"`. |

### Documentación (1 archivo)

| Archivo | Cambio |
|---|---|
| `docs/seeder.md` | No requiere cambios (usa strings literales, igual que seed.ts). |

---

## 3. Mapeo detallado: viejo → nuevo

### En pedido.service.ts

| Viejo | Nuevo |
|---|---|
| `TipoCambio.CREACION` | `EventoPedido.CREACION` |
| `TipoCambio.CAMBIO_ESTADO` | `EventoPedido.CAMBIO_ESTADO` |
| `TipoCambio.CAMBIO_LABORATORIO` | `EventoPedido.CAMBIO_LABORATORIO` |
| `TipoCambio.CAMBIO_RECURSOS` | `EventoPedido.CAMBIO_RECURSOS` |

### En tarea.service.ts

| Viejo | Nuevo |
|---|---|
| `TipoCambio.CREACION_TAREA` | `EventoTarea.CREACION` |
| `TipoCambio.CAMBIO_ESTADO_TAREA` | `EventoTarea.CAMBIO_ESTADO` |
| `TipoCambio.ELIMINACION_TAREA` | `EventoTarea.ELIMINACION` |

### En historial.service.spec.ts

| Viejo | Nuevo |
|---|---|
| `TipoCambio.CREACION` | `EventoPedido.CREACION` |
| `TipoCambio.CAMBIO_ESTADO` | `EventoPedido.CAMBIO_ESTADO` |
| `TipoCambio.CAMBIO_LABORATORIO` | `EventoPedido.CAMBIO_LABORATORIO` |
| `TipoCambio.CAMBIO_RECURSOS` | `EventoPedido.CAMBIO_RECURSOS` |

---

## 4. Frontend `tipoCambioConfig` actualizado

**`frontend/src/components/HistorialCambios.tsx`**

Se eliminan las entradas:
- `inicio_evaluacion` (no usado)
- `evaluacion` (no usado)
- `rechazo` (no usado)
- `comentario` (no usado)

Se agrega entrada:
```ts
edicion: {
  label: "Edición",
  icon: <EditOutlined fontSize="small" />,
  chipColor: "primary",
  dotColor: "#1565c0",
},
```

**`frontend/src/types.ts`** — nuevo type:
```ts
export type TipoCambio =
  | "creacion"
  | "cambio_estado"
  | "cambio_laboratorio"
  | "cambio_recursos"
  | "edicion"
  | "creacion_tarea"
  | "cambio_estado_tarea"
  | "eliminacion_tarea";
```

---

## 5. Swagger — `@ApiProperty`

Actualmente:
```ts
@ApiProperty({ description: 'Tipo de cambio realizado', enum: TipoCambio, example: 'creacion' })
```

Como `TipoCambio` pasa a ser un type (no enum), Swagger necesita un array de strings:

```ts
@ApiProperty({
  description: 'Tipo de cambio realizado',
  enum: [
    ...Object.values(EventoPedido),
    ...Object.values(EventoTarea),
  ] as const,
  example: 'creacion',
})
```

---

## 6. Orden de implementación sugerido

1. Modificar `historial-pedido.entity.ts` (definir enums + type + ApiProperty)
2. Modificar `historial.service.ts` (actualizar import)
3. Modificar `pedido.service.ts` (cambiar import y referencias)
4. Modificar `tarea.service.ts` (cambiar import y referencias)
5. Modificar `historial.service.spec.ts` (actualizar import y referencias)
6. Ejecutar tests: `npm run test` (backend)
7. Modificar `frontend/src/types.ts`
8. Modificar `frontend/src/components/HistorialCambios.tsx`
9. Verificar build frontend: `npm run build` (frontend)
10. Verificar build backend: `npm run build` (backend)
11. Verificar lint: `npm run lint` (frontend)

---

## 7. Resumen de cambios

| Archivo | Líneas aprox. |
|---|---|
| `backend/.../historial-pedido.entity.ts` | ~10 modificadas |
| `backend/.../historial.service.ts` | 1 línea (import) |
| `backend/.../historial.service.spec.ts` | ~15 líneas (import + referencias) |
| `backend/.../pedido.service.ts` | ~9 líneas (1 import + 8 referencias) |
| `backend/.../tarea.service.ts` | ~9 líneas (1 import + 8 referencias) |
| `frontend/src/types.ts` | ~12 líneas (type union) |
| `frontend/src/components/HistorialCambios.tsx` | ~20 líneas (config entries) |

**Total: ~8 archivos modificados, ~75 líneas, 0 archivos nuevos.**
