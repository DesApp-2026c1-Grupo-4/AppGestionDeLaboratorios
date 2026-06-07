# Pendientes Frontend — PostClase

## 🔴 Correcciones obligatorias

### 1. `apiMovimientosStock` no existe en `api.ts`
- **Archivo**: `PostClase.tsx:40-41`
- **Problema**: Se importa `apiMovimientosStock` desde `../services/api`, pero ese objeto no está exportado en `api.ts`. No existe `apiMovimientosStock`; el objeto existente se llama `apiStock` (con métodos `createMovimiento`, `getHistorial`, etc.).
- **Acción**: Reemplazar `apiMovimientosStock.create` por `apiStock.createMovimiento` y `apiMovimientosStock.update` por un nuevo método a agregar en `apiStock` (PUT a `/stock/movimiento/:id`).

### 2. `apiEquipos.getByRecursoIds` no existe
- **Archivo**: `PostClase.tsx:227`
- **Problema**: Se llama `apiEquipos.getByRecursoIds(recursoIdsEquipo)` pero `apiEquipos` solo tiene `getAll`, `getById`, `getByEdificio`, `getDetallados`, `create`, `update`, `delete`.
- **Acción**: Agregar el método `getByRecursoIds` a `apiEquipos` o implementar la lógica con los endpoints existentes.

### 3. `apiEquipos.updateEstado` no existe
- **Archivo**: `PostClase.tsx:311`
- **Problema**: Se llama `apiEquipos.updateEstado(equipoTarget.id, estadoPendiente)` pero no existe en el objeto.
- **Acción**: Agregar el método `updateEstado` a `apiEquipos`.

### 4. Tipo `EquipoInstancia` no está definido
- **Archivo**: `PostClase.tsx:43`
- **Problema**: Se importa `EquipoInstancia` desde `api.ts` pero ese tipo no existe en `api.ts` ni en `types.ts`.
- **Acción**: Definir el tipo (probablemente `interface EquipoInstancia { id: number; recurso_id: number; estado: 'disponible' | 'mantenimiento' | 'fuera_servicio'; }`) en `types.ts` y exportarlo.

### 5. Tipo `EstadoEquipo` no está definido
- **Archivo**: `PostClase.tsx:44`
- **Problema**: Se importa como type pero no existe en `api.ts` ni `types.ts`.
- **Acción**: Definir `type EstadoEquipo = 'disponible' | 'mantenimiento' | 'fuera_servicio'` en `types.ts`.

### 6. `TipoMovimientoStock` no cubre los valores usados
- **Archivo**: `PostClase.tsx:279,287`
- **Problema**: `TipoMovimientoStock` se define como `"ingreso" | "en_uso" | "desecho" | "rotura" | "expirado"` (de `MovimientoStock.tipo`), pero los `as` cast son inseguros.
- **Acción**: Eliminar los `as TipoMovimientoStock` y usar un union type correcto o validación en runtime.

---

## 🟡 Refactor — División del componente `PostClase.tsx` (604 líneas)

Actualmente el archivo maneja: fetching de datos, estado global, lógica de descartes, lógica de equipos, dos diálogos, y renderizado de dos tablas. Propuesta de división:

```
frontend/src/
├── components/PostClase/
│   ├── PostClaseInfo.tsx            # Cabecera + Paper con datos del pedido
│   ├── MaterialesDescarteTable.tsx  # Tabla de materiales con botones Registrar/Editar
│   ├── EquiposEstadoTable.tsx       # Tabla de equipos con botones Mantenimiento/Fuera de servicio
│   ├── DescarteDialog.tsx           # Diálogo para registrar/editar descarte (ya existe como función local)
│   └── EstadoEquipoDialog.tsx       # Diálogo para confirmar cambio de estado (ya existe como función local)
├── hooks/
│   └── usePostClase.ts              # Hook único con todo el estado y lógica de la página
├── pages/
│   └── PostClase.tsx                # Orquestador reducido (~80 líneas), consume hook y componentes
```

### Responsabilidades de cada pieza

| Pieza | Responsabilidad |
|---|---|
| `usePostClase` | Hook único: fetch inicial, `Map<number, DescartesMaterial>`, handlers de descartes y equipos, estados de loading/error/mensaje |
| `PostClaseInfo` | Header con volver, título, chip de estado + Paper con datos del pedido |
| `PostClaseInfo` | Header con volver, título, chip de estado + Paper con datos del pedido |
| `MaterialesDescarteTable` | Tabla de materiales con columnas expirado/rotura, botones Registrar/Editar |
| `EquiposEstadoTable` | Tabla de equipos con columna Reportar, botones Mantenimiento/Fuera de servicio |
| `DescarteDialog` | Diálogo de cantidad (ya extraíble, recibe props) |
| `EstadoEquipoDialog` | Diálogo de confirmación (ya extraíble, recibe props) |

### Mejoras adicionales durante el refactor

1. **Snackbar en vez de `mensajeOk` + `setTimeout`**: Usar `<Alert severity="success">` local está bien, pero mejor extraerlo a un `Snackbar` global o al menos usar `useEffect` con timer en lugar de `setTimeout` suelto.
2. **Loading por acción**: Los botones deberían mostrar `loading` mientras se ejecuta la creación/actualización de un descarte o cambio de estado, para evitar doble click.
3. **Evitar objeto `Recurso` parcial en `makeTarget`**: En `PostClase.tsx:404` se construye un `Recurso` incompleto con `edificio: { id: 0, nombre: "" }`. Mejor tipar `DescarteTarget` para no requerir el objeto `Recurso` completo, o asegurar que `recursoFull` nunca es undefined.
4. **Manejo de errores por operación**: Actualmente solo hay un `catch` genérico en el fetch inicial. Las operaciones de crear/actualizar descarte y cambiar estado de equipo no tienen try-catch.
