# Validación de Stock al Crear Pedido

## Descripción
Esta funcionalidad valida que exista stock suficiente de equipos, materiales y reactivos al momento de crear un nuevo pedido. Si no hay stock disponible, el sistema bloquea la creación del pedido y retorna un error 400.

## Ubicación
- **Servicio**: `backend/src/modules/pedido/pedido.service.ts`
- **Métodos afectados**: `create()`, `update()`

## Lógica de Implementación

### En método `create()`:
1. Por cada recurso en equipos, materiales y reactivos:
   - Obtener la cantidad disponible mediante `stockService.getCantidadDisponible(recursoId)`
   - Comparar con la cantidad solicitada
2. Si cantidad solicitada > stock disponible:
   - Lanzar `BadRequestException` con el mensaje: `"Stock insuficiente para el recurso [nombre]. Disponible: [cantidad], Solicitado: [solicitado]"`

### En método `update()`:
- Misma lógica que `create()` para los recursos que se actualizan

## Validaciones
- La validación se ejecuta al crear el pedido (antes de guardarlo en DB)
- Solo afecta a recursos de tipo: equipo, material, reactivo
- El mensaje de error incluye el nombre del recurso y las cantidades

## Estados
- Si pasa: Se crea el pedido normalmente
- Si falla: Se lanza excepción y NO se crea el pedido

## Cambios en DTOs
No requiere cambios en los DTOs existentes.

## Consideraciones
- Esta validación es adicional a la que ya existe en evaluación de pedido
- Permite dar feedback temprano al docente antes de enviar el pedido