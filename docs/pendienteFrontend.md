# Pendiente Frontend - Refactor `edificioId` de Recurso a Stock

## Resumen

El backend pasó a asociar el edificio al `Stock` en lugar del `Recurso`. Eso permite tener stock de un mismo recurso en múltiples edificios y obliga a actualizar tipos, hooks, componentes y tests del frontend.

## Cambios de API esperados

### `GET /stock`

```diff
// ANTES
{
  recursoId: 1,
  cantidadActual: 50,
  recurso: {
    id: 1,
    nombre: 'Tubos de ensayo',
    tipo: { id: 2, nombre: 'material' },
    edificio: { id: 1, nombre: 'Edificio de Ciencias' }
  }
}

// DESPUÉS
{
  recursoId: 1,
  cantidadActual: 50,
  edificio: { id: 1, nombre: 'Edificio de Ciencias' },
  recurso: {
    id: 1,
    nombre: 'Tubos de ensayo',
    tipo: { id: 2, nombre: 'material' }
  }
}
```

### `GET /recursos`

```diff
// ANTES
{
  id: 1,
  nombre: 'Microscopio',
  tipo: { id: 1, nombre: 'equipo' },
  edificio: { id: 1, nombre: 'Edificio A', ubicacion: 'Campus Central' }
}

// DESPUÉS
{
  id: 1,
  nombre: 'Microscopio',
  tipo: { id: 1, nombre: 'equipo' }
}
```

## Etapas

### Etapa 1 - Tipos y mappers

Estado: COMPLETADA.

Implementado:
- `frontend/src/types.ts`
  - `Recurso` ya no tiene `edificio`.
  - `StockRecurso` mueve `edificio` al nivel raíz.
  - `RecursoInput` ya no contiene `edificioId`.
- `frontend/src/utils/transformaciones.ts`
  - `Recurso` local ya no tiene `edificio_id`.
  - `toLocalRecurso()` ya no mapea `edificio_id`.

### Etapa 2 - Servicios y hooks

Estado: COMPLETADA.

Implementado:
- `frontend/src/services/api.ts`
  - `apiStock.getByRecursoId()` ahora retorna `StockRecurso[]`.
- `frontend/src/hooks/useHistorialStock.ts`
  - Suma `cantidadActual` entre registros por edificio.
- `frontend/src/pages/FormPedido/FormPedido.tsx`
  - Suma stock por recurso cuando el endpoint devuelve múltiples registros.
- `frontend/src/pages/EdicionPedido/EdicionPedido.tsx`
  - Suma stock por recurso cuando el endpoint devuelve múltiples registros.
- `frontend/src/hooks/useInformacionPedido.ts`
  - Elimina equipos no disponibles al cambiar de laboratorio.
  - Normaliza ids para evitar problemas de comparación.
- `frontend/src/hooks/useRecursosForm.ts`
  - Valida stock contra el nuevo mapa por recurso.

Verificado adicionalmente:
- `frontend/src/hooks/useDisponibilidad.ts` no necesitó cambios inmediatos porque consume `apiDisponibilidad` y no `apiStock.getByRecursoId()` directamente.

Tests actualizados en esta etapa:
- `frontend/src/test/pages/FormPedido.test.tsx`
- `frontend/src/test/pages/HistorialStock.test.tsx`

### Etapa 3 - Componentes y formularios

Estado: COMPLETADA.

Implementado:
- `frontend/src/components/GestionRecursos/RecursoDialog.tsx`
  - Se eliminó el formulario de edificio.
- `frontend/src/components/GestionRecursos/RecursosTabla.tsx`
  - Se eliminó la columna y el filtro de edificio.
- `frontend/src/hooks/useGestionRecursos.ts`
  - Ya no se envía `edificioId` al crear o editar recursos.
  - El flujo que crea recurso + equipo crea primero el recurso y luego el equipo.
- `frontend/src/components/GestionRecursos/EquiposTabla.tsx`
  - Se corrigió la visualización de edificio usando fallback local.
- `frontend/src/pages/GestionRecursos.tsx`
  - Se pasa `edificios` a `EquiposTabla` para resolver nombres de edificio.

### Etapa 4 - Historial, PDF y tests

Estado: COMPLETADA.

Implementado:
- `frontend/src/hooks/useHistorialStock.ts`
  - Expone el stock del recurso y, cuando hay una ubicacion unica, la entrega al historial.
- `frontend/src/pages/HistorialStock.tsx`
  - Pasa el edificio derivado al encabezado y al PDF.
- `frontend/src/components/HistorialStock/HistorialStockView.tsx`
  - Muestra el edificio cuando esta disponible.
- `frontend/src/utils/historialStock.ts`
  - Incluye el edificio en la exportacion PDF y mantiene el encabezado centrado verticalmente.
- `frontend/src/test/pages/HistorialStock.test.tsx`
  - Cubre el encabezado con edificio y la exportacion PDF.

Verificado adicionalmente:
- El encabezado del PDF ahora usa el recuadro de recurso centrado verticalmente.
- La exportacion del historial sigue pasando con el test focalizado.

### Etapa 5 - Integración y QA

Estado: PENDIENTE.

Pendiente:
- Ejecutar la aplicación completa y correr la suite de tests frontend.
- Buscar referencias residuales a `edificio`, `edificio_id` y `recurso.edificio` en todo `frontend/src/`.
- Revisar el flujo de asignación de stock por edificio y definir si hace falta una UI adicional o creación automática de `Stock`.

## Etapas de implementación

1. `types.ts` - actualizar interfaces primero.
2. `transformaciones.ts` - actualizar mappers.
3. Servicios y hooks - ajustar llamadas y agregaciones.
4. Componentes y formularios - eliminar referencias visibles.
5. Tests - actualizar mocks al final.

## Estado de implementación

- Etapa 1: COMPLETADA.
- Etapa 2: COMPLETADA.
- Etapa 3: COMPLETADA.
- Etapa 4: COMPLETADA.
- Etapa 5: PENDIENTE.

## Estado actual por archivo

| Archivo | Estado |
|---|---|
| `frontend/src/types.ts` | Implementado |
| `frontend/src/utils/transformaciones.ts` | Implementado |
| `frontend/src/services/api.ts` | Implementado |
| `frontend/src/hooks/useHistorialStock.ts` | Implementado |
| `frontend/src/pages/FormPedido/FormPedido.tsx` | Implementado |
| `frontend/src/pages/EdicionPedido/EdicionPedido.tsx` | Implementado |
| `frontend/src/hooks/useInformacionPedido.ts` | Implementado |
| `frontend/src/hooks/useRecursosForm.ts` | Implementado |
| `frontend/src/components/GestionRecursos/RecursoDialog.tsx` | Implementado |
| `frontend/src/components/GestionRecursos/RecursosTabla.tsx` | Implementado |
| `frontend/src/components/GestionRecursos/EquiposTabla.tsx` | Implementado |
| `frontend/src/pages/GestionRecursos.tsx` | Implementado |
| `frontend/src/hooks/useDisponibilidad.ts` | Verificado, sin cambios necesarios |
| `frontend/src/test/pages/FormPedido.test.tsx` | Implementado |
| `frontend/src/test/pages/HistorialStock.test.tsx` | Implementado |

## Pendientes fuera del alcance de estas etapas

- Ejecutar la suite completa de frontend cuando sea necesario.
- Validar en UI los flujos combinados de gestión de equipos, historial y pedidos.

## Checklist ampliado de revisión

Archivos críticos que se revisaron o quedaron asociados al refactor:
- `frontend/src/types.ts`
- `frontend/src/utils/transformaciones.ts`
- `frontend/src/services/api.ts`
- `frontend/src/hooks/useGestionRecursos.ts`
- `frontend/src/hooks/useDisponibilidad.ts`
- `frontend/src/components/GestionRecursos/RecursoDialog.tsx`
- `frontend/src/components/GestionRecursos/RecursosTabla.tsx`
- `frontend/src/components/GestionRecursos/LaboratorioDialog.tsx`
- `frontend/src/components/GestionRecursos/LaboratoriosTabla.tsx`
- `frontend/src/components/GestionRecursos/EquiposTabla.tsx`
- `frontend/src/components/HistorialStock/HistorialStockView.tsx`
- `frontend/src/utils/historialStock.ts`
- `frontend/src/test/**` para mocks y fixtures con `edificio` o `edificio_id`

## Hallazgos adicionales

Durante la revisión se detectaron referencias extra que debían entrar en el alcance:
- Mappers y tipos con `edificioId` / `edificio_id`.
- Hooks y lógica que aún enviaban `edificioId` en payloads.
- Servicios y callers que asumían una sola respuesta de stock por recurso.
- Componentes de gestión y tests que mockeaban `Recurso` con `edificio`.

## Nota backend

Además de los cambios frontend, se corrigió el backend en `/equipos/edificio/:edificioId` para devolver:
- todos los equipos cuyo laboratorio pertenece al edificio solicitado,
- más los equipos movibles de otros edificios cuando `incluirMovibles=true`.
