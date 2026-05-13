# Pendiente Frontend - Validación de Equipos por Edificio

## Descripción
Implementar la validación de disponibilidad de equipos por edificio al crear un pedido desde el frontend.

## Ubicación
- **Hook**: `frontend/src/hooks/useRecursosForm.ts`
- **Servicio API**: `frontend/src/services/api.ts`
- **Componente**: `frontend/src/pages/FormPedido/FormPedido.tsx`

## Tareas

### 1. Agregar función en api.ts
Crear una nueva función para llamar al endpoint de disponibilidad:

```typescript
export const apiEquipos = {
  // ...existing methods...
  
  verificarDisponibilidad: (laboratorioId: number, recursoId: number, cantidad: number) =>
    fetchJson<{ disponible: boolean; mensaje?: string; edificios?: string[] }>(
      `/equipos/disponibilidad?laboratorioId=${laboratorioId}&recursoId=${recursoId}&cantidad=${cantidad}`
    ),
};
```

### 2. Modificar useRecursosForm.ts
En el método `appendRecurso`, agregar validación para equipos:

```typescript
const appendRecurso = useCallback(
  async (seccion: SeccionRecurso, appendFn: (value: RecursoItemForm) => void) => {
    // ... validaciones existentes ...
    
    const nuevo = getValues(campoBorrador);

    // Validación de equipos por edificio
    if (seccion === 'equipo' && nuevo.recursoId) {
      const laboratorioId = getValues('laboratorioId');
      if (laboratorioId) {
        const disponibilidad = await apiEquipos.verificarDisponibilidad(
          laboratorioId,
          nuevo.recursoId,
          Number(nuevo.cantidad)
        );
        
        if (!disponibilidad.disponible) {
          setError(campoBorrador, { 
            type: 'manual', 
            message: disponibilidad.mensaje || 'Equipo no disponible en el edificio del laboratorio'
          });
          return;
        }
      }
    }

    // ... resto de la lógica ...
  },
  [clearErrors, getValues, setValue, setError, trigger]
);
```

### 3. Consideraciones adicionales
- El formulario ya tiene el campo `laboratorioId` en el formulario
- La validación solo debe ejecutarse cuando se tiene seleccionado un laboratorio
- Mostrar el mensaje de error de manera clara en el formulario

## Endpoint del Backend
```
GET /equipos/disponibilidad?laboratorioId={id}&recursoId={id}&cantidad={n}
```

## Dependencias
- Backend debe tener implementado el endpoint de disponibilidad (ver `docs/Sprint2_Back/VALIDACION_EQUIPOS_POR_EDIFICIO.md`)

---

# Validación de Stock al Agregar Recurso

## Descripción
Validar stock disponible (equipos, materiales, reactivos) al momento de agregar un recurso en el formulario de pedidos, antes de enviar el pedido.

## Ubicación
- **Hook**: `frontend/src/hooks/useRecursosForm.ts`
- **Servicio API**: `frontend/src/services/api.ts` (ya existe endpoint)

## Tareas

### 1. Modificar useRecursosForm.ts
En el método `appendRecurso`, agregar validación de stock:

```typescript
const appendRecurso = useCallback(
  async (seccion: SeccionRecurso, appendFn: (value: RecursoItemForm) => void) => {
    // ... validaciones existentes ...

    const nuevo = getValues(campoBorrador);

    if (!nuevo.recursoId) {
      setError(campoBorrador, { type: "manual", message: "Debe seleccionar un recurso" });
      return;
    }

    // Validación de stock
    const stock = await apiStock.getByRecursoId(nuevo.recursoId);
    const cantidadDisponible = stock?.cantidadActual ?? 0;
    const cantidadSolicitada = Number(nuevo.cantidad);

    if (cantidadSolicitada > cantidadDisponible) {
      setError(campoBorrador, {
        type: "manual",
        message: `Stock insuficiente. Disponible: ${cantidadDisponible}, Solicitado: ${cantidadSolicitada}`
      });
      return;
    }

    // ... resto de la lógica ...
  },
  // dependencias...
);
```

### 2. Consideraciones adicionales
- El endpoint `GET /stock/:recursoId` ya existe en el frontend (`apiStock.getByRecursoId`)
- La validación aplica a: equipos, materiales y reactivos
- Mostrar mensaje claro con las cantidades disponibles y solicitadas

## Endpoint del Backend
```
GET /stock/:recursoId
```
Retorna: `{ recursoId, cantidadActual }`

## Dependencias
- El backend ya tiene implementado el endpoint de stock (no requiere cambios)