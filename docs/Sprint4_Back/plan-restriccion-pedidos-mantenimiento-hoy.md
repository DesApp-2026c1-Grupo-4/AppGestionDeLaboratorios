# Plan: Restringir tareas de mantenimiento solo a pedidos de hoy

## Objetivo
En el listado de pedidos de Mantenimiento, los pedidos que no sean de la fecha de hoy deben mostrarse en gris (opacidad reducida) y sus botones de acción (Ver tareas, Post-Clase) deben estar deshabilitados. Solo los pedidos de la fecha actual son completamente interactivos.

## Cambios

### Único archivo: `frontend/src/pages/ListaPedidos.tsx`

#### 1. Calcular fecha de hoy
Agregar variable `hoyStr` en formato `YYYY-MM-DD` junto a `isMantenimiento`.

#### 2. Desktop — TableRow (estilo condicional)
Si `isMantenimiento && pedido.fecha !== hoyStr` → `opacity: 0.45`

#### 3. Desktop — Botón "Ver tareas"
- Si `isMantenimiento && pedido.fecha !== hoyStr` → `disabled`, color `default`
- Tooltip cambia a "Solo disponible para pedidos de hoy"

#### 4. Desktop — Botón "Reporte post-clase"
- Agregar `pedido.fecha !== hoyStr` a la condición de `disabled`
- Color `default` cuando no es hoy

#### 5. Mobile — Card
- Misma opacidad condicional en el `Paper`
- Mismos disabled/color en botones "Ver tareas" y "Post-Clase"
