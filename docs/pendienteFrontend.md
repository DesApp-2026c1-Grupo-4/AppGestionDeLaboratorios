# Pendiente Frontend - Cambios por Implementar

## 1. Estadísticas de Ocupación de Laboratorios

### Endpoint
```
GET /reservas/estadisticas/ocupacion?fecha=YYYY-MM-DD
```

### Response
```json
{
  "fecha": "2026-05-15",
  "totalLaboratorios": 8,
  "laboratoriosOcupados": 5,
  "laboratoriosLibres": 3,
  "ocupacion": 62.5,
  "detallePorJornada": [
    { "jornada": "Mañana", "laboratoriosOcupados": 3, "ocupacion": 37.5 },
    { "jornada": "Tarde", "laboratoriosOcupados": 4, "ocupacion": 50 },
    { "jornada": "Noche", "laboratoriosOcupados": 2, "ocupacion": 25 }
  ]
}
```

### Cálculos
- `totalLaboratorios`: cantidad de laboratorios registrados en el sistema (fijo)
- `laboratoriosOcupados`: cantidad de laboratorios **distintos** con al menos una reserva en estado `Aceptado` en el día
- `laboratoriosLibres` = `totalLaboratorios` - `laboratoriosOcupados`
- `ocupacion` = (`laboratoriosOcupados` / `totalLaboratorios`) × 100 (2 decimales)
- `detallePorJornada`: mismo cálculo pero segmentado por cada jornada (Mañana, Tarde, Noche)
- Se usa un `Set<number>` para deduplicar laboratorios: si un mismo laboratorio aparece en Mañana y Tarde, cuenta 1 vez en el total del día

### Lo que debe hacer el frontend
- Pantalla nueva tipo **dashboard** con:
  - Selector de fecha (DatePicker de MUI)
  - **Card de resumen**: total laboratorios, ocupados, libres, % ocupación general
  - **Gráfico**: bar chart o donut con ocupación por jornada (usando Recharts, Chart.js o similar)
  - **Tabla/detalle**: filas por jornada con columnas: Jornada, Laboratorios Ocupados, % Ocupación
- Si la fecha no tiene reservas, el endpoint devuelve 0 en todos los contadores — mostrar estado vacío
- Llamar al endpoint al cambiar la fecha

### Endpoints existentes relacionados (pueden ser útiles)
- `GET /laboratorios` — listar todos los laboratorios
- `GET /reservas/fecha/:fecha` — reservas detalladas de una fecha
- `GET /reservas/agenda` — agenda agrupada por fecha
