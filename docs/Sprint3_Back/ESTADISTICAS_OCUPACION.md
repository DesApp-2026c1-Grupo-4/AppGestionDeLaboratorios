# Estadísticas de ocupación de laboratorios en el calendario ✅ IMPLEMENTADO

## Problema actual

El cálculo de ocupación se realiza **exclusivamente en el frontend** (`PanelMetricasDia.tsx`) mediante la fórmula:

```
ocupacion = (pedidos_aceptados / (total_pedidos_del_dia - rechazados)) * 100
```

**Problema**: esta fórmula calcula la proporción de pedidos aceptados sobre el total de pedidos activos, **no** la ocupación real de los laboratorios. No considera cuántos laboratorios existen en total ni cuántos están efectivamente reservados.

## Solución propuesta

Nuevo endpoint backend que calcule la ocupación real para una fecha específica:

```
ocupacion = (laboratorios_ocupados / total_laboratorios) * 100
```

Donde:
- `total_laboratorios`: cantidad total de laboratorios registrados en el sistema
- `laboratorios_ocupados`: cantidad de laboratorios con al menos una reserva en estado `Aceptado` para una `fecha` y `jornada` dada

### Flujo actual del frontend

1. `useCalendarioReservas.ts` fetches pedidos por cada día de la semana vía `apiPedidos.getAll({ limit: 100, fecha: fechaStr })`
2. `CalendarioReservas.tsx` pasa `pedidosDelDia` a `AgendaDetalle`
3. `AgendaDetalle.tsx` pasa `pedidosDelDia` a `PanelMetricasDia`
4. `PanelMetricasDia.tsx` calcula ocupación localmente (incorrecto)

El nuevo endpoint reemplazará solo el cálculo de ocupación en `PanelMetricasDia`. Los contadores de estados (CONFIRMADOS, EN CURSO, PENDIENTES, RECHAZADOS) se mantienen calculados desde `pedidosDelDia`.

---

## Backend

### Endpoint

| Método | Ruta | Descripción |
|--------|------|-------------|
| `GET` | `/reservas/estadisticas/ocupacion` | Obtener estadísticas de ocupación para una fecha específica |

### Parámetros de consulta

| Parámetro | Tipo | Obligatorio | Descripción |
|-----------|------|-------------|-------------|
| `fecha` | `string` (YYYY-MM-DD) | Sí | Fecha para calcular la ocupación |

### Respuesta

```json
GET /reservas/estadisticas/ocupacion?fecha=2026-05-15

{
  "fecha": "2026-05-15",
  "totalLaboratorios": 3,
  "laboratoriosOcupados": 2,
  "laboratoriosLibres": 1,
  "ocupacion": 66.67,
  "detallePorJornada": [
    { "jornada": "Mañana", "laboratoriosOcupados": 2, "ocupacion": 66.67 },
    { "jornada": "Tarde", "laboratoriosOcupados": 0, "ocupacion": 0 },
    { "jornada": "Noche", "laboratoriosOcupados": 1, "ocupacion": 33.33 }
  ]
}
```

### Archivos a modificar

#### 1. `backend/src/modules/reserva/dto/reserva.dto.ts` — DTOs

Agregar:

```typescript
export class OcupacionJornadaDto {
  @ApiProperty({ description: 'Jornada (Mañana/Tarde/Noche)' })
  jornada: string;

  @ApiProperty({ description: 'Cantidad de laboratorios ocupados en esta jornada' })
  laboratoriosOcupados: number;

  @ApiProperty({ description: 'Porcentaje de ocupación en esta jornada' })
  ocupacion: number;
}

export class OcupacionFechaDto {
  @ApiProperty({ description: 'Fecha consultada' })
  fecha: string;

  @ApiProperty({ description: 'Total de laboratorios en el sistema' })
  totalLaboratorios: number;

  @ApiProperty({ description: 'Laboratorios con al menos una reserva aceptada en el día' })
  laboratoriosOcupados: number;

  @ApiProperty({ description: 'Laboratorios sin reservas en el día' })
  laboratoriosLibres: number;

  @ApiProperty({ description: 'Porcentaje de ocupación general del día' })
  ocupacion: number;

  @ApiProperty({ description: 'Detalle de ocupación por jornada', type: [OcupacionJornadaDto] })
  detallePorJornada: OcupacionJornadaDto[];
}
```

#### 2. `backend/src/modules/reserva/reserva.service.ts` — Servicio

Agregar método:

```typescript
async getOcupacion(fecha: string): Promise<OcupacionFechaDto> {
  const totalLaboratorios = await this.laboratorioRepository.count();

  const jornadas = ['Mañana', 'Tarde', 'Noche'];
  const detallePorJornada: OcupacionJornadaDto[] = [];
  const laboratoriosOcupadosSet = new Set<number>();

  for (const jornada of jornadas) {
    const ocupados = await this.reservaLaboratorioRepo
      .createQueryBuilder('rl')
      .innerJoin('rl.pedido', 'pedido')
      .where('rl.fecha = :fecha', { fecha })
      .andWhere('rl.jornada = :jornada', { jornada })
      .andWhere('pedido.estado = :estado', { estado: 'Aceptado' })
      .select('rl.laboratorioId')
      .getMany();

    const ids = ocupados.map(r => r.laboratorioId);
    ids.forEach(id => laboratoriosOcupadosSet.add(id));

    const ocupadosCount = new Set(ids).size;
    detallePorJornada.push({
      jornada,
      laboratoriosOcupados: ocupadosCount,
      ocupacion: totalLaboratorios > 0
        ? Math.round((ocupadosCount / totalLaboratorios) * 100 * 100) / 100
        : 0,
    });
  }

  const laboratoriosOcupados = laboratoriosOcupadosSet.size;

  return {
    fecha,
    totalLaboratorios,
    laboratoriosOcupados,
    laboratoriosLibres: totalLaboratorios - laboratoriosOcupados,
    ocupacion: totalLaboratorios > 0
      ? Math.round((laboratoriosOcupados / totalLaboratorios) * 100 * 100) / 100
      : 0,
    detallePorJornada,
  };
}
```

#### 3. `backend/src/modules/reserva/reserva.controller.ts` — Controlador

Agregar:

```typescript
@Get('estadisticas/ocupacion')
@ApiOperation({ summary: 'Obtener estadísticas de ocupación de laboratorios para una fecha' })
@ApiQuery({ name: 'fecha', required: true, example: '2026-05-15', description: 'Fecha en formato YYYY-MM-DD' })
async getOcupacion(@Query('fecha') fecha: string) {
  return this.reservaService.getOcupacion(fecha);
}
```

#### 4. `backend/src/modules/reserva/reserva.module.ts` — Módulo

Verificar que `TypeOrmModule.forFeature([Laboratorio])` esté importado (para usar `laboratorioRepository` en el servicio de reservas). Si no está, agregarlo.

---

## Frontend

### Archivos a modificar

#### 1. `frontend/src/types.ts` — Interfaces

Agregar:

```typescript
export interface OcupacionJornada {
  jornada: string;
  laboratoriosOcupados: number;
  ocupacion: number;
}

export interface OcupacionFecha {
  fecha: string;
  totalLaboratorios: number;
  laboratoriosOcupados: number;
  laboratoriosLibres: number;
  ocupacion: number;
  detallePorJornada: OcupacionJornada[];
}
```

#### 2. `frontend/src/services/api.ts` — API service

Agregar dentro de `apiReservas` y exportar `OcupacionFecha`:

```typescript
getOcupacion: (fecha: string) =>
  fetchJson<OcupacionFecha>(`/reservas/estadisticas/ocupacion?fecha=${fecha}`),
```

#### 3. `frontend/src/components/CalendarioReservas/PanelMetricasDia.tsx` — Componente

- Recibir `fecha: string` como prop adicional
- Agregar `useEffect` que llame a `apiReservas.getOcupacion(fecha)` cuando cambie la fecha
- Mostrar `ocupacion`, `laboratoriosOcupados`, `laboratoriosLibres` desde la respuesta del servidor
- Mantener los contadores de estados (CONFIRMADOS, EN CURSO, PENDIENTES, RECHAZADOS) calculados desde `pedidosDelDia`
