# Endpoint: Cantidad de Pedidos por Fecha, Jornada y Personal ✅ IMPLEMENTADO

## Endpoint

```
GET /pedidos/cantidad?fecha=2026-05-15&jornada=Mañana&personalMantenimientoId=2
Response: { "cantidad": 3 }
```

Cuenta pedidos activos (no borrados lógicamente) asignados a un personal de mantenimiento para una fecha y jornada específicas.

## Query params

| Parámetro | Tipo | Obligatorio | Valores |
|-----------|------|-------------|---------|
| `fecha` | string (date) | Sí | `YYYY-MM-DD` |
| `jornada` | string | Sí | `Mañana`, `Tarde`, `Noche` |
| `personalMantenimientoId` | number | No | ID del personal de mantenimiento |

Si no se envía `personalMantenimientoId`, devuelve el total de pedidos para esa fecha/jornada sin filtrar por persona.

## Archivos modificados (3)

| Archivo | Cambio |
|---------|--------|
| `pedido.dto.ts` | Nuevo DTO `CantidadPedidosQueryDto` con `personalMantenimientoId` opcional |
| `pedido.service.ts` | Nuevo método `contarPorFechaYJornada()` con filtro condicional |
| `pedido.controller.ts` | Nuevo endpoint `GET cantidad` con Swagger + `@ApiQuery` para los 3 parámetros |

## Detalle

- El endpoint se registra **antes** de `GET /pedidos/:id` para evitar conflicto de ruta
- Usa `repository.count()` con `where` dinámico que respeta automáticamente el filtro `deletedAt IS NULL`
- Documentado con Swagger (`@ApiTags`, `@ApiOperation`, `@ApiResponse`, `@ApiQuery`)
