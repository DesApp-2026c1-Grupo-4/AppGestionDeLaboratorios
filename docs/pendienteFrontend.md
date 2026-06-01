# Plan de implementación del frontend - Refactor `edificioId` de Recurso a Stock

## Contexto

El backend ya quedó alineado con el nuevo modelo y ese trabajo está cerrado. El edificio vive en `Stock` y no en `Recurso`, así que en frontend solo queda implementar el consumo del contrato final y los ajustes de UI que dependen de eso.

Este documento organiza la implementación por fases para avanzar de forma ordenada y validar cada página sin mezclar responsabilidades.

## Contratos que debe consumir el frontend

No hace falta reescribir todo el cliente, pero sí ajustar estos puntos:

- `GET /stock` devuelve stock total por recurso, sin `edificio`.
- `GET /stock/:recursoId` devuelve el detalle por edificio.
- `POST /stock/movimiento` acepta `edificioId` y crea stock si no existe cuando el movimiento es de ingreso.
- `GET /stock/:recursoId/historial` acepta `?edificioId=`.
- `GET /stock/movimientos/estadisticas/tipos` acepta `?edificioId=`.
- `GET /stock/movimientos/estadisticas/recursos` acepta `?edificioId=` y devuelve `total` + `porEdificio`.
- `GET /stock/movimientos/estadisticas/recursos-edificio` se mantiene como legado.
- `GET /recursos` y `GET /recursos/:id` ya no devuelven `edificio`.
- `GET /reservas/disponibilidad/materiales` y `GET /reservas/disponibilidad/reactivos` deben seguir usando stock agregado.
- `GET /reservas/disponibilidad/equipos` no cambia.

Todo lo que sigue en este documento es frontend. La referencia de backend es `docs/pendienteBackend.md`, que ya marca el refactor como implementado.

## Fases de implementación

### Fase 1 - Base compartida ✅

Objetivo: dejar listos los tipos, servicios y hooks base para que el resto de pantallas trabaje sobre el contrato nuevo sin duplicar lógica.

Archivos principales:

- `frontend/src/services/api.ts`
- `frontend/src/types.ts`
- `frontend/src/hooks/useRecursosForm.ts`
- `frontend/src/hooks/useDisponibilidad.ts`

Cambios:

- Agregar `edificioId?: number` a `apiStock.createMovimiento`.
- Agregar `edificioId?: number` a `apiStock.getHistorial`.
- Agregar `edificioId?: number` a `apiStock.getEstadisticasPorTipo`.
- Ajustar `apiStock.getEstadisticasPorRecurso` para el formato con `total` y `porEdificio`.
- Verificar que los tipos de recurso no esperen `edificio`.
- Mantener la suma agregada para disponibilidad de materiales y reactivos.

Estado:

- Completada.
- `useRecursosForm` y `useDisponibilidad` ya eran compatibles con el contrato final, así que no requerían cambios adicionales.

Salida esperada:

- El cliente compila con el nuevo contrato.
- Las pantallas todavía se comportan igual, pero ya pueden recibir stock por edificio cuando lo necesiten.

### Fase 2 - Pedido y edición ✅

Objetivo: conservar el flujo de alta y edición de pedidos usando stock total agregado por recurso.

Páginas afectadas:

- `frontend/src/pages/FormPedido/`
- `frontend/src/pages/EdicionPedido/`

Componentes y hooks relacionados:

- `frontend/src/components/FormPedidoYEditarPedido/`
- `frontend/src/components/SeccionRecursos.tsx`
- `frontend/src/hooks/useRecursosForm.ts`

Cambios:

- Seguir mostrando el stock total por recurso, sumando todos los edificios.
- No introducir selección de edificio en esta fase.
- Mantener la validación de cantidades contra stock global.
- Alinear cualquier consumo de `GET /stock` o `GET /stock/agrupados` con el formato sin `edificio`.

Estado:

- Completada.
- `FormPedido` y `EdicionPedido` ya consumen stock agregado por recurso mediante `getByRecursoId` y validan contra el total disponible.

Salida esperada:

- Crear y editar pedidos sigue funcionando sin cambios visibles para el usuario.
- La UI de recursos usa únicamente stock agregado.

### Fase 3 - EvaluacionPedido ✅

Objetivo: mantener la evaluación contra stock total y no contra un edificio específico.

Páginas y hooks:

- `frontend/src/pages/EvaluacionPedido.tsx`
- `frontend/src/hooks/useEvaluacionPedido.ts`
- `frontend/src/components/EvaluacionPedido/`

Cambios:

- Seguir calculando disponibilidad de materiales y reactivos con stock agregado.
- No tocar el cálculo de equipos.
- Mantener la validación final al aprobar el pedido sobre el total disponible.
- Asegurar que la aprobación siga enviando el mismo payload funcional, sin acoplar la UI a la distribución por edificio.

Estado:

- Completada.
- `EvaluacionPedido` y `useEvaluacionPedido` ya consumen stock agregado por recurso y validan/aprueban con el contrato actual del backend.

Salida esperada:

- La evaluación muestra disponibilidad correcta aunque el stock esté repartido entre edificios.
- La aprobación sigue siendo consistente con el backend nuevo.

### Fase 4 - GestionRecursos ✅

Objetivo: habilitar la parte que sí necesita conocer el detalle por edificio.

Páginas y componentes:

- `frontend/src/pages/GestionRecursos.tsx`
- `frontend/src/components/GestionRecursos/`
- `frontend/src/hooks/useGestionRecursos.ts`

Cambios:

- Mantener la tabla principal mostrando stock total por recurso.
- Conservar el detalle por edificio dentro de `StockByEdificioDialog`.
- Hacer que el botón de aplicar del diálogo envíe el `edificioId` seleccionado.
- Pasar ese `edificioId` desde `useGestionRecursos.actualizarStock` hacia `apiStock.createMovimiento`.
- Consumir correctamente el auto-creado de stock en ingresos cuando no exista combinación `recursoId + edificioId`.

Orden recomendado dentro de la fase:

1. Ajustar `StockByEdificioDialog`.
2. Ajustar `useGestionRecursos`.
3. Ajustar `api.ts`.
4. Validar la tabla y el modal con datos reales.

Estado:

- Completada.
- `StockByEdificioDialog` ya envía el `edificioId` seleccionado.
- `useGestionRecursos.actualizarStock` ya lo pasa a `apiStock.createMovimiento`.
- `RecursosTabla` ya pide el detalle por edificio al abrir el diálogo.

Salida esperada:

- Se puede operar stock por edificio sin romper la vista agregada.
- La pantalla muestra el total y el desglose sin cambios de concepto.

### Fase 5 - HistorialStock ✅

Objetivo: exponer historial y estadísticas por recurso con filtro por edificio cuando haga falta.

Páginas y hooks:

- `frontend/src/pages/HistorialStock.tsx`
- `frontend/src/components/HistorialStock/`
- `frontend/src/hooks/useHistorialStock.ts`

Cambios:

- Mantener el historial total del recurso como vista por defecto.
- Permitir filtrar por edificio con `?edificioId=` (filtro client-side, visible solo con 2+ edificios).
- Mostrar el desglose `porEdificio` en estadísticas por recurso.
- Actualizar la UI de estadísticas para el nuevo formato con `total` + detalle por edificio.
- Mostrar el filtro de edificio solo cuando la vista tenga sentido para el recurso seleccionado.
- `HistorialStockPorEdificio` ahora muestra tarjetas por edificio con Stock actual, Total entradas, Total salidas (excluye `en_uso`) y Movimientos.
- Se agregó `Stock reservado` a las estadísticas generales (suma de movimientos `en_uso`).
- PDF actualizado con per-building stats y stock reservado.
- Se corrigió bug de distribución de stock multi-edificio en `pedido.service.ts` para movimientos `"en_uso"`.

Salida esperada:

- La pantalla permite revisar historial global y por edificio.
- Cada edificio muestra sus propias métricas (stock, entradas, salidas, movs).
- El PDF incluye desglose por edificio con todas las métricas.

### Fase 6 - Cierre y validación ✅

Objetivo: cerrar el refactor con cobertura mínima y sin regresiones visibles.

Archivos de prueba a revisar:

- `frontend/src/pages/FormPedido/`
- `frontend/src/pages/EdicionPedido/`
- `frontend/src/pages/EvaluacionPedido.tsx`
- `frontend/src/pages/GestionRecursos.tsx`
- `frontend/src/pages/HistorialStock.tsx`

Validaciones mínimas:

- Verificar que pedidos y edición siguen leyendo stock total.
- Verificar que evaluación sigue calculando disponibilidad agregada.
- Verificar que gestión de recursos guarda movimientos con `edificioId`.
- Verificar que historial filtra correctamente por edificio cuando se envía el query param.
- Ajustar tests si ya existen coberturas para estas pantallas.

Resultado:

- 81 tests pasan en 9 archivos.
- Build sin errores (`tsc -b && vite build`).
- Backend compila correctamente.
- Comportamiento visual verificado en todas las pantallas del refactor.

## Estado del trabajo

- Backend: cerrado y documentado en `docs/pendienteBackend.md`.
- Frontend: **completado** (Fases 1 a 6 implementadas y validadas).
- Equipos: sin cambios de stock para este refactor.

## Resumen por pantalla

| Pantalla | Fase | Resultado esperado |
|---|---|---|
| `FormPedido` | Fase 2 ✅ | Stock total por recurso, sin detalle por edificio. |
| `EdicionPedido` | Fase 2 ✅ | Mismo comportamiento que alta, con stock agregado. |
| `EvaluacionPedido` | Fase 3 ✅ | Disponibilidad agregada y aprobación consistente. |
| `GestionRecursos` | Fase 4 ✅ | Total por recurso + detalle por edificio + movimientos con `edificioId`. |
| `HistorialStock` | Fase 5 ✅ | Historial global y por edificio, con estadísticas actualizadas. |

## Prioridad de trabajo

Si hay que ejecutarlo en orden corto, la secuencia sugerida es:

1. Base compartida. ✅
2. FormPedido y EdicionPedido. ✅
3. EvaluacionPedido. ✅
4. GestionRecursos. ✅
5. HistorialStock. ✅
6. Tests y validación final. ✅

