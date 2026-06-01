# Pendiente Frontend - Refactor `edificioId` de Recurso a Stock

## Resumen

El backend pasó a asociar el edificio al `Stock` en lugar del `Recurso`. Eso permite tener stock de un mismo recurso en múltiples edificios y obliga a actualizar tipos, hooks, componentes y tests del frontend.

**Importante:** los cambios de este refactor solo aplican a **materiales y reactivos**. Los equipos no usan stock (se gestionan mediante reservas), por lo que no se ven afectados. Los endpoints de disponibilidad de equipos se listan solo como referencia.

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

// DESPUÉS — total por recurso (suma de todos los edificios), sin `edificio`
{
  recursoId: 1,
  cantidadActual: 50,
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

### Ajustes del frontend que dependen del backend

Estos son los comportamientos que deben mantenerse o ajustarse ahora que el backend expone el nuevo contrato de stock por edificio:

- `FormPedido` y `EdicionPedido`
  - Seguir sumando el stock de todos los edificios para cada recurso.
  - Mantener la suma total como valor de referencia para la carga y edición de recursos.

- `EvaluacionPedido`
  - Continuar calculando la disponibilidad con el total agregado por recurso.
  - Las APIs de disponibilidad de materiales/reactivos deben consultar stock total sumando todos los edificios.
  - `GET /reservas/disponibilidad/equipos` no requiere cambios.

- `GestionRecursos`
  - La tabla muestra stock **total** por recurso → `getAgrupados()` ahora devuelve total sin `edificio` ✓
  - `StockByEdificioDialog` ya recibe `stockEntries` por props desde `RecursosTabla` (vía `getStockEntries`) y muestra el detalle por edificio correctamente. Lo pendiente es que el botón "Aplicar" envíe el `edificioId` seleccionado a `onGuardar`, y que `actualizarStock` lo pase a `createMovimiento`.
  - Conectar `apiStock.createMovimiento()` con `edificioId` para operar sobre stock por edificio.
  - `apiStock.createMovimiento()` auto-crea stock si no existe para `(recursoId, edificioId)` en ingresos.

- `HistorialStock`
  - Mantener el historial total del recurso.
  - Los endpoints de estadísticas ahora devuelven `total` + `porEdificio` y aceptan `?edificioId=` para filtrar.
  - `getEstadisticasPorRecurso` ahora incluye `porEdificio` (desglose).
  - `getHistorial(recursoId, edificioId?)` acepta `?edificioId=` opcional.

- `EvaluacionPedido` / Aprobación
  - `pedidos.aprobar()` — al aprobar, el backend descuenta stock priorizando edificio del laboratorio.

### Implementaciones frontend que podrían quedar pendientes si el backend cambia el contrato final

- Enviar `edificioId` en `apiStock.createMovimiento()` en `useGestionRecursos.actualizarStock`.
- Añadir selección de edificio al crear stock inicial o transferencias entre edificios.
- `StockByEdificioDialog` — enviar `selectedEdificio` en `onGuardar` y que `actualizarStock` pase `edificioId` a `createMovimiento`.
- Actualizar `apiStock.getEstadisticasPorRecurso()` para consumir el nuevo formato con `porEdificio`.
- Ampliar tests de `GestionRecursos`, `HistorialStock`, `FormPedido`, `EdicionPedido` y `EvaluacionPedido` si el contrato del backend cambia en forma adicional.

### Bodies y respuestas del frontend

Estos son los payloads y shapes que el frontend usa, agrupados por servicio para que queden juntos con su endpoint.

- `apiStock.getByRecursoId(recursoId)`
  - No envía body.
  - Respuesta esperada:
    ```json
    [
      {
        "recursoId": 1,
        "cantidadActual": 20,
        "edificio": { "id": 1, "nombre": "Edificio A" },
        "recurso": {
          "id": 1,
          "nombre": "Tubos de ensayo",
          "tipo": { "id": 2, "nombre": "material" }
        }
      },
      {
        "recursoId": 1,
        "cantidadActual": 30,
        "edificio": { "id": 2, "nombre": "Edificio B" },
        "recurso": {
          "id": 1,
          "nombre": "Tubos de ensayo",
          "tipo": { "id": 2, "nombre": "material" }
        }
      },
      {
        "recursoId": 1,
        "cantidadActual": 12,
        "edificio": { "id": 3, "nombre": "Edificio Norte" },
        "recurso": {
          "id": 1,
          "nombre": "Tubos de ensayo",
          "tipo": { "id": 2, "nombre": "material" }
        }
      }
    ]
    ```

- `apiStock.getAgrupados()`
  - No envía body.
  - Devuelve stock **total** por recurso (suma de todos los edificios), sin `edificio`.
  - Respuesta esperada:
    ```json
    {
      "materiales": [
        {
          "recursoId": 1,
          "cantidadActual": 50,
          "recurso": {
            "id": 1,
            "nombre": "Tubos de ensayo",
            "tipo": { "id": 2, "nombre": "material" }
          }
        },
        {
          "recursoId": 2,
          "cantidadActual": 18,
          "recurso": {
            "id": 2,
            "nombre": "Pipetas",
            "tipo": { "id": 2, "nombre": "material" }
          }
        }
      ],
      "reactivos": []
    }
    ```

- `apiStock.createMovimiento()`
  - Ruta existente `POST /stock/movimiento`, se actualiza para aceptar `edificioId`.
  - Según `tipo`: suma stock (`ingreso`) o resta (`desecho`, `rotura`, `expirado`).
  - Si no existe stock para `(recursoId, edificioId)`, se crea automáticamente al hacer ingreso.
  - En egresos valida que haya stock suficiente.
  - Request body:
    ```json
    {
      "recursoId": 1,
      "edificioId": 2,
      "cantidad": 10,
      "tipo": "ingreso"
    }
    ```
  - Response esperada:
    ```json
    {
      "id": 55,
      "recursoId": 1,
      "edificioId": 2,
      "cantidad": 10,
      "tipo": "ingreso",
      "fecha": "2026-05-31T12:00:00.000Z",
      "nuevoStock": 60
    }
    ```

- `apiStock.getHistorial(recursoId, edificioId?)`
  - Por defecto devuelve todos los movimientos del recurso (todos los edificios).
  - Si se pasa `edificioId`, filtra solo los movimientos de ese edificio.
  - Respuesta esperada:
    ```json
    [
      {
        "id": 55,
        "recursoId": 1,
        "edificioId": 2,
        "cantidad": 10,
        "tipo": "ingreso",
        "fecha": "2026-05-31T12:00:00.000Z"
      },
      {
        "id": 56,
        "recursoId": 1,
        "edificioId": 2,
        "cantidad": 5,
        "tipo": "desecho",
        "fecha": "2026-05-31T13:00:00.000Z"
      }
    ]
    ```

- `apiStock.getEstadisticasPorTipo(edificioId?)`
  - Acepta `?edificioId=` opcional para filtrar por edificio.
  - Respuesta esperada (global):
    ```json
    {
      "ingreso": 100,
      "desecho": 12,
      "rotura": 3,
      "expirado": 1
    }
    ```
  - Con `?edificioId=2`:
    ```json
    {
      "ingreso": 45,
      "desecho": 5,
      "rotura": 1,
      "expirado": 0
    }
    ```

- `apiStock.getEstadisticasPorRecurso(edificioId?)`
  - Acepta `?edificioId=` opcional para filtrar por edificio.
  - Devuelve total global + desglose por edificio.
  - Respuesta esperada:
    ```json
    [
      {
        "recursoId": 1,
        "nombre": "Tubos de ensayo",
        "tipo": "material",
        "total": 50,
        "porEdificio": [
          { "edificioId": 2, "edificio": "Edificio de Ciencias", "total": 30 },
          { "edificioId": 3, "edificio": "Edificio Norte", "total": 20 }
        ]
      },
      {
        "recursoId": 2,
        "nombre": "Pipetas",
        "tipo": "material",
        "total": 18,
        "porEdificio": [
          { "edificioId": 4, "edificio": "Edificio Química", "total": 18 }
        ]
      }
    ]
    ```

- `apiStock.getEstadisticasPorRecursoEdificio(edificioId?)`
  - Endpoint legacy, se mantiene por compatibilidad.
  - Acepta `?edificioId=` opcional para filtrar por edificio.
  - Respuesta esperada:
    ```json
    [
      {
        "recursoId": 1,
        "nombre": "Tubos de ensayo",
        "edificio": { "id": 2, "nombre": "Edificio de Ciencias" },
        "tipo": "material",
        "total": 30
      },
      {
        "recursoId": 1,
        "nombre": "Tubos de ensayo",
        "edificio": { "id": 3, "nombre": "Edificio Norte" },
        "tipo": "material",
        "total": 20
      }
    ]
    ```

- `apiRecursos.getAll()`
  - No envía body.
  - Respuesta esperada:
    ```json
    [
      {
        "id": 1,
        "nombre": "Microscopio",
        "tipo": { "id": 1, "nombre": "equipo" },
        "unidad": "unidades",
        "requierePreparacion": false,
        "esReutilizable": true
      },
      {
        "id": 2,
        "nombre": "Centrifuga",
        "tipo": { "id": 1, "nombre": "equipo" },
        "unidad": "unidades",
        "requierePreparacion": false,
        "esReutilizable": true
      }
    ]
    ```

- `apiRecursos.getById()`
  - No envía body.
  - Respuesta esperada:
    ```json
    {
      "id": 1,
      "nombre": "Microscopio",
      "tipo": { "id": 1, "nombre": "equipo" },
      "unidad": "unidades",
      "requierePreparacion": false,
      "esReutilizable": true
    }
    ```

- `apiRecursos.create()`
  - Request body:
    ```json
    {
      "nombre": "Microscopio",
      "tipoId": 1,
      "unidad": "unidades",
      "requierePreparacion": false,
      "esReutilizable": true
    }
    ```
  - Response esperada:
    ```json
    {
      "id": 1,
      "nombre": "Microscopio",
      "tipo": { "id": 1, "nombre": "equipo" },
      "unidad": "unidades",
      "requierePreparacion": false,
      "esReutilizable": true
    }
    ```

- `apiRecursos.update()`
  - Request body:
    ```json
    {
      "nombre": "Microscopio digital",
      "tipoId": 1,
      "unidad": "unidades",
      "requierePreparacion": false,
      "esReutilizable": true
    }
    ```
  - Response esperada:
    ```json
    {
      "id": 1,
      "nombre": "Microscopio digital",
      "tipo": { "id": 1, "nombre": "equipo" },
      "unidad": "unidades",
      "requierePreparacion": false,
      "esReutilizable": true
    }
    ```

- `apiPedidos.getAll()`
  - No envía body; usa query params.
  - Respuesta esperada:
    ```json
    {
      "data": [],
      "meta": {
        "total": 0,
        "page": 1,
        "limit": 10,
        "totalPages": 0
      }
    }
    ```

- `apiPedidos.getRecursosAgrupadosPedido(id)`
  - No envía body.
  - Usado por `useEvaluacionPedido` para obtener los recursos del pedido agrupados por tipo.
  - Respuesta esperada:
    ```json
    {
      "id": 1,
      "estado": "En Curso",
      "equipos": [
        { "recursoId": 1, "nombre": "Microscopio", "cantidad": 3 }
      ],
      "materiales": [
        { "recursoId": 5, "nombre": "Tubos de ensayo", "cantidad": 50 }
      ],
      "reactivos": []
    }
    ```

- `apiPedidos.getStockRecursosPedido(id)`
  - No envía body.
  - Usado por `useEvaluacionPedido` para obtener el stock actual de cada recurso del pedido.
  - Respuesta esperada (stock total por recurso, sumando todos los edificios):
    ```json
    {
      "pedidoId": 1,
      "stockPorRecurso": [
        { "recursoId": 1, "cantidadActual": 10 },
        { "recursoId": 5, "cantidadActual": 50 }
      ]
    }
    ```

- `apiDisponibilidad.getLaboratorios(fecha, jornada)`
  - Query params: `fecha`, `jornada`.
  - Respuesta esperada:
    ```json
    {
      "fecha": "2026-06-15",
      "jornada": "manana",
      "laboratorios": [
        { "id": 1, "nombre": "Lab A", "capacidad": 30, "edificio": { "id": 2, "nombre": "Edificio de Ciencias" }, "disponible": true },
        { "id": 2, "nombre": "Lab B", "capacidad": 25, "edificio": { "id": 2, "nombre": "Edificio de Ciencias" }, "disponible": false }
      ]
    }
    ```

- `apiDisponibilidad.getEquipos(fecha, jornada)`
  - **Sin cambios** para este refactor (equipos no usan stock).
  - Query params: `fecha`, `jornada`.
  - Respuesta esperada:
    ```json
    {
      "fecha": "2026-06-15",
      "jornada": "manana",
      "equipos": [
        { "recursoId": 1, "nombre": "Microscopio", "cantidadTotal": 10, "cantidadComprometida": 3, "cantidadDisponible": 7 }
      ]
    }
    ```

- `apiDisponibilidad.getMateriales(fecha, jornada)`
  - Consulta stock total sumando todos los edificios del recurso.
  - Query params: `fecha`, `jornada`.
  - Respuesta esperada:
    ```json
    {
      "fecha": "2026-06-15",
      "jornada": "manana",
      "materiales": [
        { "recursoId": 1, "nombre": "Tubos de ensayo", "stockActual": 50, "comprometido": 10, "disponible": 40 }
      ]
    }
    ```

- `apiDisponibilidad.getReactivos(fecha, jornada)`
  - Consulta stock total sumando todos los edificios del recurso.
  - Query params: `fecha`, `jornada`.
  - Respuesta esperada:
    ```json
    {
      "fecha": "2026-06-15",
      "jornada": "manana",
      "reactivos": [
        { "recursoId": 1, "nombre": "Acido sulfurico", "stockActual": 20, "comprometido": 5, "disponible": 15, "requierePreparacion": true }
      ]
    }
    ```

- `pedidos.validarDisponibilidad(id, payload)`
  - Validación final al aprobar un pedido.
  - Request body (`POST /pedidos/:id/validar-disponibilidad`):
    ```json
    {
      "laboratorioId": 1,
      "fecha": "2026-06-15",
      "jornada": "manana"
    }
    ```
  - Respuesta esperada:
    ```json
    {
      "valido": false,
      "conflictos": ["El laboratorio no está disponible"],
      "recursosInsuficientes": [
        { "recursoId": 1, "nombre": "Tubos de ensayo", "tipo": "material", "solicitado": 50, "disponible": 40 }
      ]
    }
    ```

- `pedidos.aprobar(id, payload)`
  - Aprueba el pedido y descuenta stock de recursos no reutilizables.
  - El backend descuenta primero del edificio del laboratorio asignado, y si no alcanza del resto.
  - Request body (`POST /pedidos/:id/aprobar`):
    ```json
    {
      "personalMantenimientoId": 1
    }
    ```
  - Respuesta esperada:
    ```json
    {
      "id": 1,
      "estado": "Aceptado",
      "laboratorio": { "id": 2, "nombre": "Lab A", "edificio": { "id": 2, "nombre": "Edificio de Ciencias" } }
    }
    ```

---

## Impacto en frontend luego del refactor backend

Una vez que los endpoints del backend estén actualizados, el frontend debe seguir consumiendo:

- `FormPedido` y `EdicionPedido`: stock **total** por recurso (suma de todos los edificios).
- `EvaluacionPedido`: disponibilidad agregada por todos los edificios.
- `GestionRecursos`: tabla con total + detalle por edificio y acciones sobre stock por edificio.
- `HistorialStock`: historial y estadísticas por recurso y por edificio.

El frontend ya tiene la estructura preparada para estos casos; lo pendiente es que el backend entregue el contrato final y que se ajusten los payloads de stock con `edificioId` donde corresponda.

### Resumen de cambios puntuales requeridos

| Archivo | Cambio |
|---------|--------|
| `services/api.ts` — `apiStock.createMovimiento` | Agregar `edificioId?: number` al parámetro `data` |
| `services/api.ts` — `apiStock.getHistorial` | Agregar `edificioId?: number` |
| `services/api.ts` — `apiStock.getEstadisticasPorTipo` | Agregar `edificioId?: number` |
| `services/api.ts` — `apiStock.getEstadisticasPorRecurso` | Agregar `edificioId?: number`, ajustar tipo de respuesta para nuevo formato con `total` + `porEdificio[]` |
| `hooks/useGestionRecursos.ts` — `actualizarStock` | Pasar `edificioId` a `createMovimiento` |
| `components/GestionRecursos/StockByEdificioDialog.tsx` | Propagar `edificioId` seleccionado en `onGuardar` |
| `hooks/useHistorialStock.ts` | Pasar `edificioId` opcional a `getHistorial` |
| `components/HistorialStock/HistorialStockView.tsx` | Mostrar filtro de edificio si hay múltiples |

