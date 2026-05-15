# Validación de Superposición Horaria

## Descripción
Esta funcionalidad controla que no existan dos pedidos que ocupen el mismo laboratorio en la misma fecha y jornada.

## Enfoque
- **Backend**: Provee endpoint HTTP para consultar disponibilidad
- **Frontend**: Implementa la validación (mismo patrón que validación de stock)

---

## Plan Backend

### Objetivo
Exponer un endpoint HTTP para que el frontend pueda consultar si un laboratorio está disponible en una fecha y jornada específica.

### Endpoint

```
GET /reservas/laboratorio/disponibilidad?laboratorioId={id}&fecha={fecha}&jornada={jornada}
```

**Parámetros:**
- `laboratorioId` (number): ID del laboratorio
- `fecha` (string): Fecha en formato YYYY-MM-DD
- `jornada` (string): "Mañana", "Tarde" o "Noche"

**Respuesta:**
```json
{
  "disponible": false
}
```

---

## Estado Backend

| Paso | Estado |
|------|--------|
| método `verificarDisponibilidadLaboratorio` en `reserva.service.ts` | ✅ Completado |
| Endpoint HTTP en `reserva.controller.ts` | ✅ Completado |
| Tests | ✅ Completado (96 tests pasan) |

---

## Pendientes Frontend

La implementación del frontend se documenta en `docs/pendienteFrontend.md`.