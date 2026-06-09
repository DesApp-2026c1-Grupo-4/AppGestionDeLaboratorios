# Frontend - Reactivos preparados a partir de Sustancias Básicas

## Resumen
Al crear/editar un recurso de tipo `reactivo`, el usuario puede indicar si requiere preparación (checkbox) y, de ser así, seleccionar una o más `sustancias_basicas` con sus cantidades.

---

## Cambios necesarios

### 1. ✅ Tareas de preparación — sub-items de sustancias básicas

**Implementado en sesión actual.**

Cuando una tarea de preparación involucra un reactivo con `requierePreparacion`, ahora se muestran sub-items debajo con el desglose de sustancias básicas y sus cantidades.

**Archivos modificados:**
- `types.ts` — `recursoId` en `Tarea`, `CreateTareaBatchPayload`, interfaz `ReactivoSustancia`
- `services/api.ts` — `apiReactivosSustancias.getByReactivo()`
- `components/TareaItem.tsx` — Sub-items indentados con estilo
- `pages/TareasPedido.tsx` — Fetch de sustancias por tarea, cálculo de cantidades derivadas, pass a TareaItem

### 2. ⏳ Gestión de Recursos — Pestaña "Sustancias Básicas" para CRUD

**Pendiente.**

Agregar en la página `GestionRecursos.tsx` una nueva pestaña "Sustancias Básicas" (junto a Materiales, Reactivos, Equipos) que permita crear, editar y eliminar recursos de tipo `sustancia_basica`. Reutilizar el componente `RecursosTabla` existente con `tipoId="sustancia_basica"`. El backend ya soporta esto: `/recursos/agrupados` devuelve `sustanciasBasicas`.

### 3. ⏳ Gestión de Recursos — Vincular sustancias a un reactivo con preparación

**Pendiente.**

En el diálogo de crear/editar un recurso de tipo `reactivo`, cuando el usuario marque `requierePreparacion = true`, mostrar una sección adicional "Sustancias básicas requeridas" con:

- Dropdown para seleccionar una sustancia básica (cargado desde `/recursos/agrupados` → `sustanciasBasicas`)
- Input numérico para la cantidad necesaria por unidad (min 0.01, step 0.01)
- Botón "Agregar" para añadir a la lista
- Lista de sustancias vinculadas con opción a eliminar
- Validar que no se duplique la misma sustancia

**Guardado:** Al crear el recurso:
1. `POST /recursos` con `requierePreparacion = true`
2. Por cada sustancia vinculada, `POST /reactivos-sustancias` con `{ reactivoId, sustanciaId, cantidad }`

Al editar: eliminar vínculos viejos vía `DELETE /reactivos-sustancias/:id` y crear los nuevos.

### 4. ⏳ Detalle de recurso (`DetalleRecurso` o página similar)

Cuando se visualiza un recurso de tipo `reactivo` con `requierePreparacion = true`, mostrar la lista de sustancias básicas que lo componen.

- GET `/reactivos-sustancias/reactivo/:reactivoId` para obtener los ingredientes
- Renderizar tabla: Sustancia, Cantidad

Para sustancias básicas, mostrar en qué reactivos se utilizan (opcional).

### 5. ✅ Tipos (types.ts)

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

| Archivo | Cambio | Estado |
|---------|--------|--------|
| `src/types.ts` | Agregar `ReactivoSustancia` interface + `recursoId` en `Tarea` | ✅ |
| `src/services/api.ts` | Agregar `apiReactivosSustancias.getByReactivo()` | ✅ |
| `src/components/TareaItem.tsx` | Sub-items de sustancias básicas | ✅ |
| `src/pages/TareasPedido.tsx` | Fetch y display de sustancias en tareas | ✅ |
| `src/pages/GestionRecursos.tsx` | Agregar pestaña "Sustancias Básicas" con `RecursosTabla` | ⏳ |
| `src/components/GestionRecursos/RecursosTabla.tsx` | Vincular sustancias a reactivo con `requierePreparacion` | ⏳ |
| `src/components/GestionRecursos/RecursosTabla.tsx` | Sección dinámica "Sustancias básicas requeridas" en diálogo crear/editar reactivo | ⏳ |
| `src/pages/DetalleRecurso.tsx` | Mostrar ingredientes si es reactivo con preparación | ⏳ |

---

## Endpoints del backend a usar

| Método | Endpoint | Uso |
|--------|----------|-----|
| `GET` | `/reactivos-sustancias/reactivo/:reactivoId` | Obtener ingredientes de un reactivo ✅ |
| `POST` | `/reactivos-sustancias` | Crear vínculo reactivo ↔ sustancia |
| `DELETE` | `/reactivos-sustancias/:id` | Eliminar vínculo |
| `GET` | `/recursos/agrupados` | Obtener sustancias básicas disponibles para el dropdown |
