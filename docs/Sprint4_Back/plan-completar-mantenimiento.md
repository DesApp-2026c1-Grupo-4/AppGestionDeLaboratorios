# Plan: Endpoint para completar mantenimiento de equipos

> ✅ **IMPLEMENTADO**

## Resumen
Nuevo endpoint `PATCH /equipos/:id/completar-mantenimiento` que, al ser llamado, cambia un equipo del estado `"mantenimiento"` a `"disponible"` y restablece `usosRestantes` al valor de `cantidadUsos`. También registra el cambio en el historial del equipo.

---

## Archivos a modificar

### 1. `backend/src/modules/equipo/equipo.service.ts`

**Nuevo método `completarMantenimiento()`:**

```typescript
async completarMantenimiento(equipoId: number): Promise<Equipo> {
  const equipo = await this.equipoRepository.findOne({
    where: { id: equipoId },
    relations: ['recurso', 'laboratorio'],
  });
  if (!equipo) throw new NotFoundException(`Equipo con ID ${equipoId} no encontrado`);
  if (equipo.estado !== EstadoEquipo.MANTENIMIENTO) {
    throw new BadRequestException('El equipo no está en estado mantenimiento');
  }

  equipo.estado = EstadoEquipo.DISPONIBLE;
  equipo.usosRestantes = equipo.cantidadUsos;
  const saved = await this.equipoRepository.save(equipo);

  await this.historialEquipoService.create({
    equipoId,
    estadoNuevo: EstadoEquipo.DISPONIBLE,
    comentario: 'Mantenimiento completado',
  });

  return this.excludeKeys(saved, ['recursoId', 'laboratorioId']);
}
```

**Validaciones:**
- El equipo debe existir → 404 si no
- El equipo debe estar en estado `"mantenimiento"` → 400 si no

**Efectos:**
- Cambia `estado` a `"disponible"`
- Resetea `usosRestantes = cantidadUsos`
- Crea un registro en `historial_equipos` con estado `"disponible"` y comentario `"Mantenimiento completado"`

---

### 2. `backend/src/modules/equipo/equipo.controller.ts`

**Nuevo endpoint:**

```typescript
@Patch(':id/completar-mantenimiento')
@ApiOperation({ summary: 'Completar mantenimiento de un equipo: pasa a disponible y restablece usos' })
@ApiParam({ name: 'id', description: 'ID del equipo', type: Number })
@ApiResponse({ status: 200, description: 'Mantenimiento completado', type: Equipo })
@ApiResponse({ status: 404, description: 'Equipo no encontrado' })
@ApiResponse({ status: 400, description: 'El equipo no está en estado mantenimiento' })
completarMantenimiento(@Param('id') id: string) {
  return this.equipoService.completarMantenimiento(+id);
}
```

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `PATCH` | `/equipos/:id/completar-mantenimiento` | Completar mantenimiento de un equipo |

Se usa `PATCH` porque es una acción parcial sobre el recurso (solo se modifican `estado` y `usosRestantes`).

---

## Resumen

| Archivo | Cambio | Estado |
|---------|--------|--------|
| `equipo.service.ts` | Nuevo método `completarMantenimiento()` | ✅ |
| `equipo.controller.ts` | Nuevo endpoint `PATCH :id/completar-mantenimiento` | ✅ |
