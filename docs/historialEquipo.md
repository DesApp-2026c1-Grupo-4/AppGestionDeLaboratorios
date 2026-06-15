# Historial de Equipo — Página independiente

## Objetivo

Página `/equipos/:id/historial` que muestra el historial de cambios de estado de un equipo con detalles actuales, filtros, estadísticas y exportación PDF.

---

## Layout

```
Breadcrumbs: Inicio > Gestión de recursos > Historial de cambios
Header:      ArrowBack + icono + título + subtítulo + [Descargar PDF]
Detalles:    Grid de 4 cards (Estado, Laboratorio, Usos restantes, Movible)
Resumen:     Chips por tipo de movimiento (solo visual)
Filtro:      Select "Filtrar por tipo:" + contador "X de Y movimientos"
Tabla:       Fecha | Estado nuevo | Tipo | Usos restantes | Pedido | Comentario
```

## Implementación

### Frontend: `pages/HistorialEquipo.tsx`

- Ruta: `/equipos/:id/historial`
- Breadcrumbs navegan a `/` (Inicio) y `/gestion-recursos`
- Header con nombre del recurso, estado actual, y botón **Descargar PDF**
- Detalles del equipo en grid de 4 cards: Estado, Laboratorio, Usos restantes, Movible
- Resumen por tipo con chips (solo visuales, no cliqueables)
- Filtro por tipo de movimiento mediante Select
- Tabla con historial filtrado
- Exportación PDF mediante `buildHistorialEquipoPdf`

### Frontend: `utils/historialEquipo.ts`

- Genera PDF con jsPDF incluyendo:
  - Encabezado con nombre y datos del equipo
  - Resumen por tipo
  - Tabla de historial con todas las columnas
  - Marca de agua con fecha de generación

### Backend

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/equipos/historial/estadisticas/tipos?equipoId=` | Cantidad por tipo para un equipo |
| GET | `/equipos/historial/estadisticas/equipos?tipo=` | Cantidad por equipo (filtrable por tipo) |

---

## Resumen de archivos

### Backend

| Archivo | Cambio |
|---------|--------|
| `historial-equipo.service.ts` | Agregados `getEstadisticasPorTipo` y `getEstadisticasPorEquipo` |
| `historial-equipo.controller.ts` | Agregados endpoints `/historial/estadisticas/tipos` y `/historial/estadisticas/equipos` |
| `dto/historial-equipo.dto.ts` | Agregado `EstadisticasEquipoHistorialPorTipoDto` |

### Frontend

| Archivo | Cambio |
|---------|--------|
| `pages/HistorialEquipo.tsx` | Layout completo: breadcrumbs, header, detalles, resumen, filtro, tabla, PDF |
| `utils/historialEquipo.ts` | **Creado** — generación de PDF con jsPDF |
| `services/api.ts` | Agregado `getHistorialEstadisticasPorTipo` |
| `types.ts` | Agregado `usosRestantes` a interfaz `Equipo` |
