# Plan: Registrar cambios del PUT pedido en el historial ✅ IMPLEMENTADO

## Problema

El método `update()` en `pedido.service.ts` actualiza los datos del pedido y sus recursos, pero **no registra ningún cambio en el historial**. Todos los otros métodos mutantes (`create`, `updateEstado`, `updateLaboratorio`, `updateCantidadRecurso`, `eliminarRecurso`, `aprobar`, `rechazar`) sí lo hacen.

Esto ocurre cuando un docente modifica su pedido desde el dashboard docente (ruta `PUT /pedidos/:id`).

## Solución

### 1. Backend — Agregar `EDICION` a `EventoPedido`

**`backend/src/modules/historial/historial-pedido.entity.ts`**

```ts
export enum EventoPedido {
  CREACION = 'creacion',
  CAMBIO_ESTADO = 'cambio_estado',
  CAMBIO_LABORATORIO = 'cambio_laboratorio',
  CAMBIO_RECURSOS = 'cambio_recursos',
  EDICION = 'edicion',
}
```

### 2. Backend — Modificar `update()` en `pedido.service.ts`

**`backend/src/modules/pedido/pedido.service.ts`**

El método actual (líneas 182-208):

```ts
async update(id: number, updatePedidoDto: UpdatePedidoDto): Promise<Pedido> {
    const { equipos, materiales, reactivos, ...pedidoData } = updatePedidoDto;

    if (equipos) {
      for (const r of equipos) {
        const exists = await this.recursoRepository.findOneBy({ id: r.recursoId });
        if (!exists) throw new NotFoundException({...});
      }
    }

    await this.pedidoRepository.update(id, pedidoData);

    if (equipos || materiales || reactivos) {
      await this.pedidoRecursoRepository.delete({ pedidoId: id });
      await this.savePedidoRecursos(id, equipos || []);
      await this.savePedidoRecursos(id, materiales || []);
      await this.savePedidoRecursos(id, reactivos || []);
    }

    return (await this.findOne(id))!;
  }
```

#### Cambios necesarios

1. **Cargar el pedido actual** con relaciones antes de modificar:

```ts
const pedidoActual = await this.pedidoRepository.findOne({
  where: { id },
  relations: [
    'pedidoRecursos',
    'pedidoRecursos.recurso',
    'pedidoRecursos.recurso.tipo',
    'laboratorio',
  ],
});
if (!pedidoActual) throw new NotFoundException({...});
```

2. **Comparar campos** y armar un array `cambios: string[]`:

| Campo | Comparación |
|---|---|
| `fecha` | `pedidoData.fecha` vs `pedidoActual.fecha` |
| `jornada` | `pedidoData.jornada` vs `pedidoActual.jornada` |
| `actividad` | `pedidoData.actividad` vs `pedidoActual.actividad` |
| `cantidadAlumnos` | `pedidoData.cantidadAlumnos` vs `pedidoActual.cantidadAlumnos` |
| `comentarios` | `pedidoData.comentarios` vs `pedidoActual.comentarios` |
| `laboratorioId` | `pedidoData.laboratorioId` vs `pedidoActual.laboratorioId` → resolver nombre del laboratorio anterior y nuevo |

3. **Comparar recursos** (solo si se enviaron `equipos`, `materiales` o `reactivos`):

   - Detectar recursos agregados (están en el nuevo array pero no en el actual)
   - Detectar recursos eliminados (están en el actual pero no en el nuevo)
   - Detectar recursos con cantidad modificada
   - Agregar resumen al array `cambios`

4. **Después de la actualización**, si `cambios.length > 0`:

```ts
await this.historialService.registrarCambio(
  id,
  EventoPedido.EDICION,
  `Pedido editado:\n${cambios.join('\n')}`,
);
```

**Ejemplo de descripción generada:**

```
Pedido editado:
• Fecha: 2026-06-01 → 2026-06-02
• Jornada: mañana → tarde
• Recursos: +Microscopio (x2), -Pipetas (x5), Centrífuga: 3→4
```

Si ningún campo cambió, no se registra historial (evita ruido).

### 3. Frontend — Agregar `"edicion"` al union type

**`frontend/src/types.ts`**

```ts
export type TipoCambio =
  | "creacion"
  | "cambio_estado"
  | "cambio_laboratorio"
  | "cambio_recursos"
  | "edicion"           // <-- nuevo
  | "creacion_tarea"
  | "cambio_estado_tarea"
  | "eliminacion_tarea";
```

### 4. Frontend — Agregar configuración visual en `HistorialCambios.tsx`

**`frontend/src/components/HistorialCambios.tsx`**

Agregar al objeto `tipoCambioConfig`:

```ts
edicion: {
  label: "Edición",
  icon: <EditOutlined fontSize="small" />,
  chipColor: "primary",
  dotColor: "#1565c0",
},
```

Importar `EditOutlined` desde `@mui/icons-material`.

---

## Archivos a modificar (4)

| Archivo | Cambio |
|---|---|
| `backend/src/modules/historial/historial-pedido.entity.ts` | +1 enum value `EDICION` |
| `backend/src/modules/pedido/pedido.service.ts` | Modificar `update()`: cargar pedido actual, comparar, registrar historial |
| `frontend/src/types.ts` | +1 union member `"edicion"` |
| `frontend/src/components/HistorialCambios.tsx` | +1 config entry + import `EditOutlined` |

## Orden de implementación sugerido

1. `historial-pedido.entity.ts` — agregar `EDICION`
2. `pedido.service.ts` — modificar `update()`
3. Ejecutar tests: `npm run test` (backend)
4. Verificar typecheck: `npx tsc --noEmit` (backend)
5. `frontend/src/types.ts` — agregar `"edicion"`
6. `frontend/src/components/HistorialCambios.tsx` — config + import
7. Verificar build: `npm run build` (frontend)
8. Verificar lint: `npm run lint` (frontend)

---

## Notas

- No se modifican DTOs, middlewares ni controladores
- El seed no necesita cambios porque `edicion` es un valor nuevo, no afecta datos existentes
- El método `update()` ya valida existencia de recursos antes de actualizar, eso se mantiene
