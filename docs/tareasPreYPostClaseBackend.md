# Tareas Pre-Clase y Post-Clase — ✅ IMPLEMENTADO

## Cambios realizados

Se agregó campo `tipo` a la entidad `Tarea`, endpoints para filtrar por tipo, se modificó `updateBatchEstado` para aceptar `tipo` opcional, y se reescribió `createFromPedido` para generar tareas pre-clase y post-clase con información de ubicación (laboratorio/edificio).

---

### ✅ 1. Entidad — `tipo` column

```typescript
// backend/src/modules/tarea/tarea.entity.ts:41
@Column({ type: 'enum', enum: ['pre-clase', 'post-clase'], default: 'pre-clase' })
tipo: string;
```

---

### ✅ 2. DTOs — `tipo` field

- `CreateTareaDto`: `@IsOptional() @IsString() tipo?: 'pre-clase' | 'post-clase'`
- `TareaDescripcionDto`: `@IsOptional() @IsString() tipo?: 'pre-clase' | 'post-clase'`
- `UpdateTareaDto`: `@IsOptional() @IsString() tipo?: 'pre-clase' | 'post-clase'`
- `UpdateTareasBatchEstadoDto`: `@IsOptional() @IsString() tipo?: 'pre-clase' | 'post-clase'`

Archivo: `backend/src/modules/tarea/dto/tarea.dto.ts`

---

### ✅ 3. Servicio — métodos nuevos

- `findByPedidoAndTipo(pedidoId: number, tipo: string): Promise<Tarea[]>`
- `getProgresoPorTipo(pedidoId: number, tipo: string): Promise<ProgresoTareas>`

`updateBatchEstado` modificado con parámetro `tipo?: string` que filtra el `WHERE` en la consulta:

```typescript
// backend/src/modules/tarea/tarea.service.ts:286
async updateBatchEstado(
  pedidoId: number,
  updateDto: UpdateTareasBatchEstadoDto,
  tipo?: string,
): Promise<{ actualizadas: number }> {
  // ...
  const where: any = { pedidoId };
  if (tipo) where.tipo = tipo;
  // ...
}
```

---

### ✅ 4. Controlador — endpoints modificados

- `GET /tareas/pedido/:pedidoId?tipo=pre-clase` — filtra por tipo si se envía query param
- `GET /tareas/pedido/:pedidoId/progreso?tipo=post-clase` — progreso por tipo
- `PATCH /tareas/pedido/:pedidoId/batch-estado?tipo=pre-clase` — batch update filtrado

Archivo: `backend/src/modules/tarea/tarea.controller.ts`

---

### ✅ 5. `createFromPedido` reescrita

Archivo: `backend/src/modules/tarea/tarea.service.ts`

Genera tareas **pre-clase** y **post-clase** con información de laboratorio/edificio:

#### Pre-clase (tipo: `"pre-clase"`)

| Tipo recurso | Descripción | Fuente |
|---|---|---|
| Equipos | `"Recoger de {lab} ({edif}) {recurso} ({count} unidades)"` | `reserva_equipo → equipo → laboratorio → edificio` (agrupados por **edificio + laboratorio**: mismos (edificio, laboratorio) → 1 tarea con `count` total). Si el equipo ya está en el mismo laboratorio del pedido, se omite. |
| Reactivos (requierePreparacion) | `"Preparar {recurso} ({cantidad} {unidad})"` | `pedidoRecurso.cantidad` |
| Reactivos / Sust. básicas (sin preparación) | `"Recoger {recurso} ({cantidad} {unidad}) del deposito de {edificio}"` | Movimientos stock del pedido |
| Materiales (reutilizables y no) | `"Recoger {recurso} ({cantidad} {unidad}) del deposito de {edificio}"` | Movimientos stock del pedido |

#### Post-clase (tipo: `"post-clase"`)

Solo para **equipos** y **materiales reutilizables** (`esReutilizable === true`).

| Tipo recurso | Descripción |
|---|---|
| Equipos | `"Devolver {recurso} ({count} unidades) a {lab} ({edif})"` |
| Materiales reutilizables | `"Devolver {recurso} ({cantidad} {unidad}) del deposito de {edificio}"` |

---

### ✅ 6. Integración PostClase — descartes actualizan tareas

En `frontend/src/hooks/usePostClase.ts`, dentro de `handleConfirmarDescarte`:

1. Se obtienen las tareas post-clase del pedido vía `apiTareas.getByPedido(id, 'post-clase')`
2. Se busca la tarea con `recursoId` + `edificioNombre` coincidente (para recursos que vienen de varios edificios)
3. Se calcula `restante = totalEnUso - (expActual + rotActual)` usando los movimientos `en_uso` del recurso+edificio y los descartes actualizados localmente
4. Si `restante > 0`: se actualiza la descripción con `apiTareas.update(id, { descripcion })` con formato `"Devolver {recurso} ({restante} {unidad}) del deposito de {edificio}"`
5. Si `restante <= 0`: se elimina la tarea con `apiTareas.delete(id)`

En `handleEliminarDescarte` se hace la operación inversa: se recalcula `restante` tras eliminar el movimiento, usando `totalEnUso - (totalDescartadoActual - cantidadEliminada)`, y se actualiza/elimina/crea la tarea post-clase según corresponda.

> **Bugfix**: ambos métodos ahora filtran la tarea post-clase por `edificioNombre` en la descripción, no solo por `recursoId`. Esto evita seleccionar la tarea equivocada cuando un mismo material viene de varios edificios (ej: 12 unidades de Edif A + 8 de Edif B → cada una tiene su propia tarea post-clase).

---

### ✅ Tests

Archivo: `backend/src/modules/tarea/tarea.service.spec.ts`

| Test | Descripción |
|---|---|
| `createFromPedido` → equipos | Genera pre-clase + post-clase con descripciones de laboratorio/edificio |
| `createFromPedido` → equipos mismo lab | Omite equipos que ya están en el laboratorio del pedido |
| `createFromPedido` → reactivos | Genera solo pre-clase, sin post-clase |
| `createFromPedido` → material reutilizable | Genera pre-clase + post-clase |
| `createFromPedido` → material no reutilizable | Genera solo pre-clase |
| `createFromPedido` → múltiples edificios | Genera una tarea por edificio |
| `createFromPedido` → recurso sin tipo | No genera tareas |
| `findByPedidoAndTipo` | Filtra por `tipo` correctamente |
| `getProgresoPorTipo` | Calcula progreso solo sobre tareas del tipo indicado |
| `updateBatchEstado` con tipo | Actualiza solo tareas del tipo especificado |

**Resultado**: 108 tests pasan (7 nuevos), 6 suites. Builds OK en backend y frontend.

---

### ✅ 7. Seed actualizado

Archivo: `backend/seed.ts`

- Se agregó columna `tipo` a todos los `INSERT INTO tarea`
- Se actualizaron las descripciones de tareas pre-clase para reflejar el formato real (ej: `"Recoger de Laboratorio de Biología Celular (Edificio B) el equipo Microscopio (2 unidades)"`)
- Se agregaron tareas **post-clase** correspondientes (devolución de equipos/materiales reutilizables)
- Total: 7 pedidos, **47 tareas** (entre pre-clase y post-clase)
- Secuencia `tarea_id_seq` actualizada a 47
- Equipos del mismo recurso y **(edificio, laboratorio)** se agrupan en 1 tarea (ej: 2 Microscopios del Edificio B / Lab Biología Celular → 1 tarea: `"Recoger de Laboratorio de Biología Celular (Edificio B) Microscopio (2 unidades)"`)

---

### ✅ 8. Código actual de `createFromPedido`

Archivo: `backend/src/modules/tarea/tarea.service.ts:405`

```typescript
async createFromPedido(pedidoId: number): Promise<Tarea[]> {
  const pedido = await this.pedidoRepository.findOne({
    where: { id: pedidoId },
    relations: [
      'pedidoRecursos',
      'pedidoRecursos.recurso',
      'pedidoRecursos.recurso.tipo',
    ],
  });
  // ... validaciones existentes

  // Cargar reservas de equipos con laboratorio/edificio
  const reservasEquipo = await this.reservaEquipoRepository.find({
    where: { pedidoId },
    relations: ['equipo', 'equipo.laboratorio', 'equipo.laboratorio.edificio'],
  });

  // Cargar movimientos de stock del pedido
  const movimientosPedido = await this.movimientoStockRepository.find({
    where: { pedidoId },
    relations: ['edificio'],
  });

  const tareasData: { descripcion: string; recursoId?: number; tipo: string }[] = [];

  for (const pedidoRecurso of pedido.pedidoRecursos) {
    const recurso = pedidoRecurso.recurso;
    if (!recurso) continue;
    const tipoRecurso = recurso.tipo?.nombre?.toLowerCase() || '';
    if (!tipoRecurso) continue;

    if (tipoRecurso === 'equipo') {
      // Agrupar reservas por (edificio, laboratorio)
      const reservas = reservasEquipo.filter(
        (r) => r.equipo?.recursoId === recurso.id,
      );
      const porLab = new Map<
        string, { lab: string; edif: string; count: number }
      >();
      for (const r of reservas) {
        if (r.equipo?.laboratorioId === pedido.laboratorioId) continue;
        const lab = r.equipo?.laboratorio;
        const edif = lab?.edificio;
        const key = `${edif?.id ?? 0}-${lab?.id ?? 0}`;
        if (!porLab.has(key)) {
          porLab.set(key, {
            lab: lab?.nombre || '',
            edif: edif?.nombre || '',
            count: 0,
          });
        }
        const entry = porLab.get(key)!;
        entry.count++;
      }
      // 1 tarea pre-clase por (edificio, laboratorio)
      for (const [, info] of porLab) {
        tareasData.push({
          descripcion: `Recoger de ${info.lab} (${info.edif}) ${recurso.nombre} (${info.count} unidades)`,
          recursoId: recurso.id,
          tipo: 'pre-clase',
        });
      }
      // 1 tarea post-clase por (edificio, laboratorio)
      for (const [, info] of porLab) {
        tareasData.push({
          descripcion: `Devolver ${recurso.nombre} (${info.count} unidades) a ${info.lab} (${info.edif})`,
          recursoId: recurso.id,
          tipo: 'post-clase',
        });
      }
    } else if (tipoRecurso === 'reactivo' || tipoRecurso === 'sustancia_basica') {
      if (tipoRecurso === 'reactivo' && recurso.requierePreparacion) {
        tareasData.push({
          descripcion: `Preparar ${recurso.nombre} (${pedidoRecurso.cantidad} ${recurso.unidad || 'unidades'})`,
          recursoId: recurso.id,
          tipo: 'pre-clase',
        });
      } else {
        const movs = movimientosPedido.filter(
          (m) => m.recursoId === recurso.id,
        );
        if (movs.length === 0) {
          tareasData.push({
            descripcion: `Recoger ${recurso.nombre} (${pedidoRecurso.cantidad} ${recurso.unidad || 'unidades'})`,
            recursoId: recurso.id,
            tipo: 'pre-clase',
          });
        } else {
          for (const m of movs) {
            tareasData.push({
              descripcion: `Recoger ${recurso.nombre} (${m.cantidad} ${recurso.unidad || 'unidades'}) del deposito de ${m.edificio?.nombre || 'Desconocido'}`,
              recursoId: recurso.id,
              tipo: 'pre-clase',
            });
          }
        }
      }

      // Si es reactivo con preparación, crear tareas para las sustancias básicas vinculadas
      if (tipoRecurso === 'reactivo' && recurso.requierePreparacion) {
        const vinculos = await this.reactivoSustanciaRepository.find({
          where: { reactivoId: recurso.id },
          relations: ['sustancia'],
        });
        for (const v of vinculos) {
          const sustancia = v.sustancia;
          if (!sustancia) continue;
          const cantidadNecesaria =
            Number(pedidoRecurso.cantidad) * Number(v.cantidad);
          const movsSustancia = movimientosPedido.filter(
            (m) => m.recursoId === sustancia.id,
          );
          if (movsSustancia.length === 0) {
            tareasData.push({
              descripcion: `Recoger ${sustancia.nombre} (${cantidadNecesaria} ${sustancia.unidad || 'unidades'})`,
              recursoId: sustancia.id,
              tipo: 'pre-clase',
            });
          } else {
            for (const m of movsSustancia) {
              tareasData.push({
                descripcion: `Recoger ${sustancia.nombre} (${m.cantidad} ${sustancia.unidad || 'unidades'}) del deposito de ${m.edificio?.nombre || 'Desconocido'}`,
                recursoId: sustancia.id,
                tipo: 'pre-clase',
              });
            }
          }
        }
      }
    } else if (tipoRecurso === 'material') {
      const movs = movimientosPedido.filter(
        (m) => m.recursoId === recurso.id,
      );
      if (recurso.esReutilizable) {
        if (movs.length === 0) {
          tareasData.push({
            descripcion: `Recoger ${recurso.nombre} (${pedidoRecurso.cantidad} ${recurso.unidad || 'unidades'})`,
            recursoId: recurso.id,
            tipo: 'pre-clase',
          });
          tareasData.push({
            descripcion: `Devolver ${recurso.nombre} (${pedidoRecurso.cantidad} ${recurso.unidad || 'unidades'})`,
            recursoId: recurso.id,
            tipo: 'post-clase',
          });
        } else {
          for (const m of movs) {
            tareasData.push({
              descripcion: `Recoger ${recurso.nombre} (${m.cantidad} ${recurso.unidad || 'unidades'}) del deposito de ${m.edificio?.nombre || 'Desconocido'}`,
              recursoId: recurso.id,
              tipo: 'pre-clase',
            });
            tareasData.push({
              descripcion: `Devolver ${recurso.nombre} (${m.cantidad} ${recurso.unidad || 'unidades'}) del deposito de ${m.edificio?.nombre || 'Desconocido'}`,
              recursoId: recurso.id,
              tipo: 'post-clase',
            });
          }
        }
      } else {
        if (movs.length === 0) {
          tareasData.push({
            descripcion: `Recoger ${recurso.nombre} (${pedidoRecurso.cantidad} ${recurso.unidad || 'unidades'})`,
            recursoId: recurso.id,
            tipo: 'pre-clase',
          });
        } else {
          for (const m of movs) {
            tareasData.push({
              descripcion: `Recoger ${recurso.nombre} (${m.cantidad} ${recurso.unidad || 'unidades'}) del deposito de ${m.edificio?.nombre || 'Desconocido'}`,
              recursoId: recurso.id,
              tipo: 'pre-clase',
            });
          }
        }
      }
    }
  }

  if (tareasData.length === 0) return [];

  const tareas = tareasData.map((t) =>
    this.tareaRepository.create({
      pedidoId,
      descripcion: t.descripcion,
      estado: EstadoTarea.PENDIENTE,
      recursoId: t.recursoId,
      tipo: t.tipo,
    }),
  );

  return this.tareaRepository.save(tareas);
}
```

---

### ✅ 9. Cambios adicionales

#### `reserva.service.ts` — no se mueve el equipo al reservar
- Se eliminó `equipoRepository.update(equipo.id, { laboratorioId: pedido.laboratorioId })` de los métodos `create` y `createFromPedido`.
- El `laboratorioId` del equipo solo se modifica manualmente desde Gestión de Recursos.

#### `tarea.service.ts` — skip equipos y agrupación
- Al agrupar equipos por `(edificio, laboratorio)`, se omite si `r.equipo?.laboratorioId === pedido.laboratorioId`.
- Si el equipo ya está en el laboratorio donde se dicta la clase, no necesita tarea de recoger/devolver.
- Clave de agrupación: `"${edificio.id}-${laboratorio.id}"` — mismo recurso en distinto laboratorio → tareas separadas.