# Refactor de `EvaluacionPedido`

## Objetivo
Separar la lógica de evaluación de pedidos del renderizado y de los componentes UI, proponiendo la creación de un hook central `useEvaluacionPedido` para orquestar fetches, validaciones y acciones (aceptar/rechazar/ajustar cantidades).

## Problema actual
El módulo de evaluación concentra:
- peticiones al backend (carga/actualizaciones)
- lógica de validación y reglas de negocio (stock, límites por laboratorio)
- manejo de estados de carga y errores
- side-effects (navegación, toasts)
- decisiones UI (qué mostrar según estado)

Esto dificulta pruebas, reutilización y mantenimiento.

## Estrategia general
1. Extraer la lógica de datos y acciones a un hook `useEvaluacionPedido`.
2. Mantener componentes enfocados en la presentación y en recibir callbacks/props.
3. Centralizar la validación y manejo de errores en el hook.
4. Verificar la compatibilidad con los endpoints existentes y mantener la UX.

## Qué incluir en `useEvaluacionPedido`
- Estado: `loading`, `saving`, `error`, `pedido`, `recursosPorTipo`, `laboratorios`, `justificacion`, etc.
- Fetch inicial: obtener `pedido`, `laboratorios` y stock relacionado.
- Acciones: `aceptarPedido()`, `rechazarPedido()`, `asignarLaboratorio()`, `actualizarCantidad(recursoId, cantidad)`, `eliminarRecurso(recursoId)`, `guardarJustificacion(text)`.
- Manejo de cambios: tracking de cambios sin guardar en recursos
- Manejo de estados de carga y errores
- Interfaces/Tipos: definir tipos TS para `EvaluacionPedidoState`, `AccionesEvaluacion`.

**Nota**: El hook NO llama a `useDisponibilidad` internamente. La página sigue siendo quien orquesta el llamado a `useDisponibilidad` con los datos del hook y pasa el resultado a los componentes.

## Estructura de archivos existente
Los componentes para la evaluación de pedidos ya se encuentran implementados en `frontend/src/components/EvaluacionPedido/`:
- `AccionesEvaluacion.tsx` — botones principales (Aceptar/Rechazar/Guardar).
- `JustificacionEvaluacion.tsx` — campo de justificación.
- `RecursosEditables.tsx` — lista editable de recursos.
- `SelectorLaboratorio.tsx` — selector del laboratorio asignado.
- `PanelDisponibilidad.tsx` — panel que muestra disponibilidad de recursos.

**Nota**: No existe un componente `EvaluacionHeader.tsx` separado (el encabezado se maneja en el componente principal).

## Responsabilidades por pieza
- `useEvaluacionPedido`: maneja el fetch inicial (pedido y laboratorios), estado de recursos editados, acciones (guardar laboratorio, cantidad, eliminar recurso, justificación), manejo de carga y errores.
- `useDisponibilidad`: hook auxiliar que verifica disponibilidad basado en fecha, jornada, laboratorio, cantidad de alumnos y recursos (ya implementado y sigue siendo llamado desde la página).
- Página `EvaluacionPedido.tsx`: orquestador que usa `useEvaluacionPedido` (para datos y acciones), llama a `useDisponibilidad` con los datos del hook (para verificación), y pasa todo a los componentes presentacionales.
- Componentes presentacionales: solo presentación, reciben `state`, `actions` y `verificacion` como props.
- `services/api.ts`: utilidades HTTP reutilizadas por el hook.

## Migración paso a paso
1. ✅ Componentes presentacionales ya están implementados en `frontend/src/components/EvaluacionPedido/`
2. ⏳ Crear `useEvaluacionPedido` con las validaciones y transformaciones necesarias.
3. ⏳ Refactorizar el componente principal `EvaluacionPedido.tsx` para usar el hook y pasar `state`/`actions` a los subcomponentes.
4. ⏳ Reemplazar gradualmente la lógica inline por llamadas al hook (primero lectura, luego acciones).
5. ⏳ Verificar flujos: aceptar, rechazar, ajustar cantidades y guardar justificación.

## Criterio de éxito
- ✅ Los componentes presentacionales ya están separados en la carpeta `components/EvaluacionPedido/`
- ✅ Hook `useDisponibilidad` ya existe y verifica disponibilidad
- ⏳ El hook `useEvaluacionPedido` centraliza la lógica de datos, acciones y manejo de cambios de la página
- ⏳ La página principal sigue siendo el orquestador: usa `useEvaluacionPedido` + llama a `useDisponibilidad` + pasa todo a componentes
- ⏳ Los componentes reciben todo via props (estado, acciones, verificación) sin lógica interna
- ⏳ Funcionamiento exacto al actual pero con lógica centralizada en el hook

## Recomendaciones adicionales
- El hook debe exponer una interfaz clara para que la página orquestadora pueda acceder fácilmente a estado, acciones y datos transformados.
- Mantener los side-effects (navegación, toasts) controlables desde la página en lugar del hook para facilitar testing.
- Documentar las funciones públicas del hook en comentarios.
- Considerar usar `useReducer` dentro del hook si el estado y las transiciones crecen en complejidad.
- Añadir tipos TypeScript precisos y evitar `any`.
- **No incluir `useDisponibilidad` dentro del hook**: dejar que la página lo llame con los datos expuestos por el hook.

## Orden sugerido de implementación
1. Definir tipos y API surface del hook (`EvaluacionPedidoState`, acciones, retorno).
2. Implementar el fetch inicial (pedido, laboratorios, stock) y el estado base.
3. Implementar las acciones (asignarLaboratorio, actualizarCantidad, eliminarRecurso, guardarJustificacion, aceptarPedido, rechazarPedido).
4. Refactorizar `EvaluacionPedido.tsx` para usar el hook.
5. Verificar que siga siendo el orquestador: hook para datos/acciones, `useDisponibilidad` en la página, componentes reciben props.

## Estado actual del refactor
✅ **Completado:**
- Los componentes presentacionales ya están implementados en `frontend/src/components/EvaluacionPedido/`
- Hook `useDisponibilidad` ya existe y verifica disponibilidad en `frontend/src/hooks/useDisponibilidad.ts`
- La página principal `EvaluacionPedido.tsx` ya utiliza `useDisponibilidad` y pasa la verificación a los componentes

⏳ **Pendiente:**
- Crear `useEvaluacionPedido` hook que centralice la lógica de pedido, laboratorios, recursos, acciones y cambios sin guardar
- Refactorizar `EvaluacionPedido.tsx` para usar `useEvaluacionPedido` mientras mantiene el llamado a `useDisponibilidad` en la página
- Verificar que componentes siga recibiendo exactamente las mismas props

## Próximos pasos
Para continuar con el refactor:
1. Extraer la lógica actual de `EvaluacionPedido.tsx` (fetch, estado, acciones) en el hook `useEvaluacionPedido`
2. El hook debe:
   - Ejecutar el fetch del pedido, laboratorios y stock (como lo hace la página actualmente)
   - Manejar el estado de recursos editados (equipos, materiales, reactivos)
   - Exponer las acciones: aceptarPedido, rechazarPedido, asignarLaboratorio, actualizarCantidad, eliminarRecurso, guardarJustificacion
   - Manejar estados de loading y errores
   - Retornar el estado completo listo para usar
3. Refactorizar `EvaluacionPedido.tsx` para:
   - Usar `useEvaluacionPedido` para toda la lógica de pedido/recursos
   - Mantener el llamado a `useDisponibilidad` en la página (pasándole los datos del hook)
   - Pasar state/actions/verificacion a los componentes como props
4. Los componentes seguirán siendo presentacionales (RecursosEditables, SelectorLaboratorio, etc.) sin cambios en su interfaz

---

Si quieres, puedo:
- generar `useEvaluacionPedido.ts` con la lógica centralizada, o
- refactorizar la página principal `EvaluacionPedido.tsx` para usar el hook.
