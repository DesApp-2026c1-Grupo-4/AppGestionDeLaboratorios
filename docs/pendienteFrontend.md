# Frontend - Reactivos preparados a partir de Sustancias Básicas

## Resumen
Al crear/editar un recurso de tipo `reactivo`, el usuario puede indicar si requiere preparación (checkbox) y, de ser así, seleccionar una o más `sustancias_basicas` con sus cantidades.

---

## Cambios necesarios

### 1. Formulario de creación/edición de recursos (`useGestionRecursos.ts` / formulario existente)

**Estado actual:** El formulario de recurso ya tiene campos para `nombre`, `tipo`, `unidad`, `requierePreparacion`, `esReutilizable`.

**Cambio:** Cuando `tipo === 'reactivo'` y `requierePreparacion === true`, mostrar una sección adicional "Sustancias básicas" donde el usuario pueda:

- Seleccionar una sustancia básica de un dropdown (cargado desde `/recursos/agrupados` → `sustanciasBasicas`)
- Ingresar la cantidad necesaria (number input, min 0.01, step 0.01)
- Botón "Agregar" para añadir a una lista
- Lista de sustancias agregadas con posibilidad de eliminar
- Validar que no se duplique la misma sustancia

### 2. Guardado de vínculos

Al guardar el recurso:
1. Primero se crea/actualiza el `Recurso` via `POST /recursos` o `PUT /recursos/:id`
2. Luego se envían los vínculos via `POST /reactivos-sustancias` por cada sustancia agregada
3. Si se edita, se pueden eliminar vínculos viejos via `DELETE /reactivos-sustancias/:id` y crear los nuevos

**Alternativa más simple:** Guardar todo en un solo paso. El frontend:
1. Crea el recurso con `requierePreparacion = true`
2. Luego itera sobre las sustancias seleccionadas y hace `POST /reactivos-sustancias` por cada una

### 3. Detalle de recurso (`DetalleRecurso` o página similar)

Cuando se visualiza un recurso de tipo `reactivo` con `requierePreparacion = true`, mostrar la lista de sustancias básicas que lo componen.

- GET `/reactivos-sustancias/reactivo/:reactivoId` para obtener los ingredientes
- Renderizar tabla: Sustancia, Cantidad

Para sustancias básicas, mostrar en qué reactivos se utilizan (opcional).

### 4. Gestión de Recursos (página de listado)

- Agregar `sustancias_basicas` como un tipo visible en los filtros/secciones
- El endpoint `/recursos/agrupados` ya devuelve `sustanciasBasicas`

### 5. Tipos (types.ts)

Agregar interfaz:

```typescript
export interface ReactivoSustancia {
  id: number;
  reactivoId: number;
  sustanciaId: number;
  cantidad: number;
  reactivo?: Recurso;
  sustancia?: Recurso;
}
```

---

## Resumen de archivos a modificar

| Archivo | Cambio |
|---------|--------|
| `src/types.ts` | Agregar `ReactivoSustancia` interface |
| `src/pages/GestionRecursos/` (formulario crear/editar) | Sección de sustancias básicas condicional |
| `src/services/api.ts` | Agregar endpoints `reactivosSustancias` CRUD |
| `src/pages/DetalleRecurso.tsx` | Mostrar ingredientes si es reactivo con preparación |

---

## Endpoints del backend a usar

| Método | Endpoint | Uso |
|--------|----------|-----|
| `GET` | `/reactivos-sustancias/reactivo/:reactivoId` | Obtener ingredientes de un reactivo |
| `POST` | `/reactivos-sustancias` | Crear vínculo reactivo ↔ sustancia |
| `DELETE` | `/reactivos-sustancias/:id` | Eliminar vínculo |
| `GET` | `/recursos/agrupados` | Obtener sustancias básicas disponibles para el dropdown |
