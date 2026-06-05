# Plan: Sustancias Básicas como Tipo de Recurso

## Resumen
Agregar "sustancia_basica" como un nuevo `TipoRecurso` (junto a equipo, material y reactivo). Los recursos de este tipo se manejan con los mismos endpoints existentes de `/recursos`, `/stock`, etc. Sin necesidad de nuevas entidades ni endpoints.

---

## Archivos a modificar

### 1. `backend/src/modules/recurso/recurso.service.ts`

**Cambio:** Actualizar `getAgrupadosPorTipo()` para devolver un cuarto grupo `sustanciasBasicas`.

```typescript
async getAgrupadosPorTipo(): Promise<{
  equipos: Recurso[];
  materiales: Recurso[];
  reactivos: Recurso[];
  sustanciasBasicas: Recurso[];
}> {
  const recursos = await this.recursoRepository.find({
    relations: ['tipo'],
    order: { nombre: 'ASC' },
  });

  const equipos: Recurso[] = [];
  const materiales: Recurso[] = [];
  const reactivos: Recurso[] = [];
  const sustanciasBasicas: Recurso[] = [];

  for (const recurso of recursos) {
    const mapped = this.excludeKeys(recurso, ['tipoId']);
    const tipoNombre = recurso.tipo?.nombre;
    if (tipoNombre === 'equipo') {
      equipos.push(mapped);
    } else if (tipoNombre === 'material') {
      materiales.push(mapped);
    } else if (tipoNombre === 'reactivo') {
      reactivos.push(mapped);
    } else if (tipoNombre === 'sustancia_basica') {
      sustanciasBasicas.push(mapped);
    }
  }

  equipos.sort((a, b) => a.nombre.localeCompare(b.nombre));
  materiales.sort((a, b) => a.nombre.localeCompare(b.nombre));
  reactivos.sort((a, b) => a.nombre.localeCompare(b.nombre));
  sustanciasBasicas.sort((a, b) => a.nombre.localeCompare(b.nombre));

  return { equipos, materiales, reactivos, sustanciasBasicas };
}
```

### 2. `backend/src/modules/recurso/recurso.controller.ts`

**Cambio:** Actualizar el decorador `@ApiResponse` de `getAgrupadosPorTipo()` para incluir el nuevo grupo en el ejemplo.

Agregar `sustanciasBasicas` en el `schema.example`:

```typescript
@Get('agrupados')
@ApiOperation({ summary: 'Obtener recursos agrupados por tipo (equipos, materiales, reactivos, sustancias_basicas)' })
@ApiResponse({
  status: 200,
  description: 'Recursos agrupados por tipo',
  schema: {
    type: 'object',
    example: {
      equipos: [{ id: 1, nombre: 'Microscopio', tipo: { id: 1, nombre: 'equipo' } }],
      materiales: [{ id: 3, nombre: 'Tubos de ensayo', tipo: { id: 2, nombre: 'material' } }],
      reactivos: [{ id: 5, nombre: 'Cloruro de sodio', tipo: { id: 3, nombre: 'reactivo' } }],
      sustanciasBasicas: [{ id: 15, nombre: 'Agua destilada', tipo: { id: 4, nombre: 'sustancia_basica' } }]
    }
  }
})
getAgrupadosPorTipo() {
  return this.recursoService.getAgrupadosPorTipo();
}
```

### 3. `backend/src/main.ts`

**Cambio:** El endpoint `/recursos/agrupados` ahora devuelve 4 grupos. El response example se puede actualizar en la sección de recursos.

### 4. `backend/src/swagger-config.ts`

**Cambio:** Actualizar `recursos.one` y `recursos.list` para mostrar un ejemplo con `tipo.nombre = 'sustancia_basica'` (opcional, mejora cosmética).

### 5. `backend/seed.ts`

**Cambios:**

**a) Importar** (ninguno nuevo, ya importa `TipoRecurso` y `Recurso`).

**b) Agregar `'sustancia_basica'` a la seed de `tipoRecursoRepo`:**

```typescript
const tipos = await tipoRecursoRepo.save([
  { nombre: 'equipo' },
  { nombre: 'material' },
  { nombre: 'reactivo' },
  { nombre: 'sustancia_basica' },  // <-- nuevo
]);
```

**c) Agregar recursos de ejemplo con ese tipo:**

```typescript
const { tipos } = ...; // tipos[3] = sustancia_basica

// Después de los recursos existentes
const sustanciasBasicas = await recursoRepo.save([
  { nombre: 'Agua destilada', tipoId: tipos[3].id, unidad: 'litros', esReutilizable: false },
  { nombre: 'Solución buffer pH 7', tipoId: tipos[3].id, unidad: 'litros', esReutilizable: false },
  { nombre: 'Solución salina', tipoId: tipos[3].id, unidad: 'litros', esReutilizable: false },
  { nombre: 'Alcohol 70%', tipoId: tipos[3].id, unidad: 'litros', esReutilizable: false },
]);
```

**d)** Opcionalmente agregar stock inicial para estas sustancias.

---

## Resumen de cambios

| Archivo | Tipo de cambio |
|---------|---------------|
| `recurso.service.ts` | Modificar `getAgrupadosPorTipo` → 4 grupos |
| `recurso.controller.ts` | Actualizar Swagger docs del endpoint `agrupados` |
| `swagger-config.ts` | (Opcional) actualizar ejemplos |
| `seed.ts` | Agregar tipo + recursos de ejemplo |
