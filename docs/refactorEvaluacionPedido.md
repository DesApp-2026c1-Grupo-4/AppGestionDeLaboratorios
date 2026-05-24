# Refactor de EvaluacionPedido

## Objetivo

Separar la pagina `EvaluacionPedido` en componentes mas chicos y dejar la pagina principal solo como orquestadora del flujo. Hoy la vista concentra demasiada logica de estado, validacion, aprobacion, mensajes y renderizado, lo que dificulta mantenerla y extenderla.

## Problemas actuales

- La pagina mezcla logica de negocio, validaciones, manejo de modales y renderizado.
- Hay mucho estado local en el mismo archivo.
- El flujo de aprobar/rechazar pedido esta acoplado al UI.
- La vista de recursos, la verificacion de disponibilidad y los modales comparten demasiada responsabilidad.
- El archivo principal termina siendo dificil de leer y de probar.

## Propuesta de separacion

### Componentes ya existentes

En la carpeta `frontend/src/components/EvaluacionPedido/` ya existen estos componentes:

- `AccionesEvaluacion.tsx`
- `JustificacionEvaluacion.tsx`
- `SelectorLaboratorio.tsx`
- `RecursosEditables.tsx`
- `PanelDisponibilidad.tsx`

Estos componentes ya cubren parte importante del render de la pagina, por lo que el refactor debe enfocarse en extraer lo que todavia sigue junto dentro de `EvaluacionPedido.tsx`, especialmente los modales y el armado general de la pagina.

### Componentes pendientes de crear

Estos componentes todavia no existen en la carpeta de evaluacion y deberian extraerse desde `EvaluacionPedido.tsx` si se quiere completar la separacion:

- `EncabezadoEvaluacionPedido.tsx`
- `DetallePedidoEvaluacion.tsx`
- `SeccionDisponibilidadPedido.tsx`
- `SeccionLaboratorioEvaluacion.tsx`
- `SeccionRecursosEvaluacion.tsx`
- `SeccionJustificacionEvaluacion.tsx`
- `AccionesEvaluacionPedido.tsx`
- `ModalErrorAprobacion.tsx`
- `ModalRestriccionAccion.tsx`
- `ModalConfirmacionAccion.tsx`

### 1. `pages/EvaluacionPedido.tsx`
Debe quedar como pagina contenedora.

Responsabilidades:
- Obtener el `pedidoId` desde la ruta.
- Invocar el hook principal de evaluacion.
- Orquestar los componentes hijos.
- Manejar navegacion general.
- Centralizar el estado de apertura de modales de confirmacion y error.

### 2. `hooks/useEvaluacionPedido.ts`
Debe concentrar la logica de negocio y estado.

Responsabilidades:
- Cargar pedido, laboratorios y recursos agrupados.
- Mantener el estado de laboratorio, justificacion y recursos editados.
- Ejecutar guardados de laboratorio, cantidades y justificacion.
- Ejecutar validacion previa a aprobar.
- Exponer acciones y estado ya preparados para la UI.

### 3. Componentes a extraer desde la pagina

Cuando se avance con el refactor, el orden mas util es este:

1. Extraer el modal de errores de aprobacion.
2. Extraer el modal de restriccion por estado.
3. Extraer el modal de confirmacion.
4. Extraer el encabezado de la pagina.
5. Extraer el bloque de detalle general.
6. Extraer las secciones que hoy ya usan componentes internos pero siguen embebidas en la pagina.

## Estructura sugerida

```text
frontend/src/
├── pages/
│   └── EvaluacionPedido.tsx
├── hooks/
│   └── useEvaluacionPedido.ts
└── components/
    └── EvaluacionPedido/
        ├── AccionesEvaluacion.tsx
        ├── JustificacionEvaluacion.tsx
        ├── PanelDisponibilidad.tsx
        ├── RecursosEditables.tsx
        ├── SelectorLaboratorio.tsx
        ├── EncabezadoEvaluacionPedido.tsx
        ├── DetallePedidoEvaluacion.tsx
        ├── SeccionDisponibilidadPedido.tsx
        ├── SeccionLaboratorioEvaluacion.tsx
        ├── SeccionRecursosEvaluacion.tsx
        ├── SeccionJustificacionEvaluacion.tsx
        ├── AccionesEvaluacionPedido.tsx
        ├── ModalErrorAprobacion.tsx
        ├── ModalRestriccionAccion.tsx
        └── ModalConfirmacionAccion.tsx
```

## Flujo propuesto

1. La pagina carga el pedido y arma el estado inicial con el hook.
2. La verificacion de disponibilidad se calcula en el hook o en un hook auxiliar.
3. El render se divide en secciones independientes.
4. Al aprobar, se valida disponibilidad antes de ejecutar el guardado.
5. Si hay conflictos, se abre el modal de error con la lista enviada por el backend.
6. Si no hay conflictos, se usa el snackbar para el resultado normal de la accion.

## Separacion de responsabilidades

### Pagina
- Orquesta componentes.
- Maneja navegacion.
- No contiene logica pesada.

### Hook
- Administra el estado.
- Ejecuta llamadas a la API.
- Resuelve validaciones y respuestas.

### Componentes
- Cada uno renderiza una sola parte de la interfaz.
- No conocen el flujo completo del pedido.
- Reciben datos y callbacks por props.

## Orden de refactor recomendado

1. Mantener y reutilizar los componentes ya existentes.
2. Extraer los modales que siguen dentro de `EvaluacionPedido.tsx`.
3. Separar el encabezado y los bloques de informacion que aun estan en la pagina.
4. Mantener el hook como unico punto de estado.
5. Revisar y simplificar la pagina principal.

## Resultado esperado

- Un archivo de pagina mucho mas corto.
- Componentes reutilizables y faciles de probar.
- Menos acoplamiento entre UI y logica de negocio.
- Un flujo de aprobacion mas claro y mantenible.
