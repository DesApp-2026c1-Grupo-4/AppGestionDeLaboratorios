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