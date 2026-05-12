# Validación de Disponibilidad de Equipos por Edificio

## Descripción
Esta funcionalidad verifica que los equipos físicos solicitados estén disponibles en el edificio correspondiente al laboratorio seleccionado. La validación se realiza al momento de crear un pedido, cuando el docente agrega un equipo.

## Ubicación
- **Backend**:
  - Servicio: `backend/src/modules/equipo/equipo.service.ts`
  - Controller: `backend/src/modules/equipo/equipo.controller.ts`

## Lógica de Implementación - Backend

### Endpoint
```
GET /equipos/disponibilidad?laboratorioId={id}&recursoId={id}&cantidad={n}
```

### Respuesta
```json
{
  "disponible": true,
  "mensaje": "string (opcional, si no está disponible)",
  "edificios": ["Edificio A", "Edificio B"]
}
```

### Método en `equipo.service.ts`
```typescript
async verificarDisponibilidadPorEdificio(
  laboratorioId: number,
  recursoId: number,
  cantidadSolicitada: number
): Promise<{ disponible: boolean; mensaje?: string; edificios?: string[] }>
```

**Pasos:**
1. Obtener el edificio del laboratorio:
   ```typescript
   const laboratorio = await laboratorioRepository.findOne({ 
     where: { id: laboratorioId }, 
     relations: ['edificio'] 
   });
   ```

2. Obtener todos los equipos físicos del recurso:
   ```typescript
   const equipos = await equipoRepository.find({
     where: { recursoId },
     relations: ['recurso', 'recurso.edificio'],
   });
   ```

3. Filtrar equipos disponibles (estado = 'disponible')

4. Filtrar equipos en el mismo edificio O con esMovible = true:
   ```typescript
   const equiposEnEdificio = equiposDisponibles.filter(
     e => e.recurso.edificioId === laboratorio.edificioId || e.esMovible
   );
   ```

5. Comparar cantidad disponible vs solicitada:
   - Si `equiposEnEdificio.length >= cantidadSolicitada` → disponible = true
   - Si no → disponible = false y obtener lista de edificios donde hay equipos

## Mensajes de Error
- **No existen equipos físicos**: "No existen equipos físicos para el recurso solicitado"
- **No hay disponibles**: "No hay equipos disponibles del recurso solicitado"
- **No suficientes en edificio**: "No hay suficientes equipos disponibles en el edificio (X) para la cantidad solicitada (Y). Disponible en: Edificio A, Edificio B"

## Estados
- Si disponible = true: El frontend permite agregar el equipo
- Si disponible = false: El frontend muestra error y no permite agregar el equipo

## Consideraciones
- La validación solo aplica para recursos de tipo "equipo"
- Los equipos con esMovible = true se consideran disponibles para cualquier edificio
- El mensaje de error incluye la lista de edificios donde existe el recurso