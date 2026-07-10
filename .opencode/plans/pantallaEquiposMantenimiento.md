# Pantalla de Equipos Fuera de Servicio (Rol: Mantenimiento)

## Objetivo

Crear una nueva pantalla accesible desde el menú de **Mantenimiento** que liste únicamente los equipos con estado `"fuera_servicio"`, permitiendo al personal de mantenimiento **volver a ponerlos disponibles** mediante un botón en la columna de acciones con confirmación modal.

Además, se debe **mover la misma funcionalidad** a la pantalla de **Gestión de Recursos** (rol Gestor), extrayendo el checkbox "Disponible" que actualmente está dentro del `EquipoDialog` y colocándolo como botón directo en la tabla, para que ambos roles tengan la misma UX.

---

## Paso a paso

### 1. Backend — Crear endpoint `PATCH /equipos/:id/arreglar`

El endpoint existente `completar-mantenimiento` solo acepta equipos en estado `"mantenimiento"` y registra el historial con tipo `"mantenimiento"`. Para equipos en estado `"fuera_servicio"` se necesita un endpoint separado.

> **Nota:** Este nuevo endpoint `arreglar` se usará tanto desde la pantalla de **Mantenimiento** (nueva) como desde **Gestión de Recursos** (existente, reemplazando el checkbox dentro del modal de edición).

#### 1.1. Agregar método en `equipo.service.ts`

```ts
async arreglarEquipo(equipoId: number): Promise<Equipo> {
  const equipo = await this.equipoRepository.findOne({
    where: { id: equipoId },
    relations: ['recurso', 'laboratorio'],
  });
  if (!equipo) {
    throw new NotFoundException(`Equipo con ID ${equipoId} no encontrado`);
  }
  if (equipo.estado !== EstadoEquipo.FUERA_SERVICIO) {
    throw new BadRequestException(
      'El equipo no está en estado fuera de servicio',
    );
  }

  equipo.estado = EstadoEquipo.DISPONIBLE;
  equipo.usosRestantes = equipo.cantidadUsos;
  const saved = await this.equipoRepository.save(equipo);

  await this.historialEquipoService.create({
    equipoId,
    estadoNuevo: EstadoEquipo.DISPONIBLE,
    comentario: 'Equipo reparado y vuelto a disponible',
    tipo: 'arreglo',
  });

  return this.excludeKeys(saved, [
    'recursoId',
    'laboratorioId',
  ]) as unknown as Equipo;
}
```

#### 1.2. Agregar endpoint en `equipo.controller.ts`

> Todos los endpoints nuevos deben incluir decoradores Swagger (`@ApiOperation`, `@ApiParam`, `@ApiResponse`, `@ApiBody` según corresponda) siguiendo el mismo estilo que los endpoints existentes en el controlador.

```ts
@Patch(':id/arreglar')
@ApiOperation({
  summary:
    'Arreglar un equipo fuera de servicio: pasa a disponible y restablece usos',
})
@ApiParam({ name: 'id', description: 'ID del equipo', type: Number })
@ApiResponse({
  status: 200,
  description: 'Equipo arreglado',
  schema: {
    type: 'object',
    example: {
      id: 1,
      estado: 'disponible',
      usosRestantes: 10,
      recurso: { id: 1, nombre: 'Microscopio', tipo: { id: 1, nombre: 'equipo' } },
      laboratorio: { id: 1, nombre: 'Laboratorio de Química 1' },
    },
  },
})
@ApiResponse({ status: 404, description: 'Equipo no encontrado' })
@ApiResponse({
  status: 400,
  description: 'El equipo no está en estado fuera de servicio',
})
arreglarEquipo(@Param('id') id: string) {
  return this.equipoService.arreglarEquipo(+id);
}
```

#### 1.3. Agregar método en `api.ts` (frontend)

```ts
arreglarEquipo: (id: number) =>
  api.patch<Equipo>(`/equipos/${id}/arreglar`).then(r => r.data),
```

---

### 2. Frontend — Crear hook `useEquiposMantenimiento`

Crear `frontend/src/hooks/useEquiposMantenimiento.ts` con la lógica:

- **Cargar** `equiposDetallados` filtrados por `estado === "fuera_servicio"` usando `apiEquipos.getDetallados()`.
- **arreglarEquipo(id)**: llama a `apiEquipos.arreglarEquipo(id)` y refresca la lista.
- Mostrar snackbar de éxito/error.

Reutiliza `useSnackbar` para notificaciones.

---

### 3. Frontend — Crear componente `EquiposMantenimientoTable`

Crear `frontend/src/components/GestionRecursos/EquiposMantenimientoTable.tsx`

Reutiliza al máximo componentes existentes:

- **Tabla**: Copiar la estructura de `EquiposTabla.tsx` pero simplificada:
  - No necesita botón "Nuevo Equipo".
  - No necesita filtros de estado (solo se muestran `fuera_servicio`).
  - Mantener filtros de `laboratorio` y `movible` y buscador por nombre (reutilizar `FiltrosBuscador`).
  - Columnas: Tipo, Estado (siempre "Fuera de servicio"), Usos restantes, Laboratorio, Edificio, Movible, **Acciones**.
- **Acciones**: Reemplazar los botones de editar/eliminar por un único botón **"Volver a disponible"** con ícono `BuildCircleOutlined` o `CheckCircleOutline`.
  - El botón solo debe aparecer si `eq.estado === "fuera_servicio"`.
- **Modal de confirmación**: Reutilizar el patrón de `DeleteDialog` pero con texto adaptado. Crear `DisponibleDialog` (o reutilizar `DeleteDialog` con props adaptadas):
  - Título: "Volver a disponible"
  - Mensaje: "¿Seguro que querés volver a poner disponible el equipo **\"{nombre}\" #{id}**?"
  - Botón confirmar: "Confirmar" (color success/primary).
  - Botón cancelar: "Cancelar".
- **Mobile**: Incluir vista responsive en cards (mismo patrón que `EquiposTabla` y `GestionRecursos`). La página completa debe usar el mismo layout responsive que `GestionRecursos.tsx`: `maxWidth: 1100`, `px: { xs: 2, sm: 3 }`, mismas typografías y espaciados.

Props del componente:

```tsx
interface EquiposMantenimientoTableProps {
  equiposDetallados: EquipoDetallado[];
  laboratorios: Laboratorio[];
  edificios: Edificio[];
  onArreglarEquipo: (id: number) => void;
}
```

---

### 4. Frontend — Mover funcionalidad de "Volver a disponible" a Gestión de Recursos

Actualmente en `EquipoDialog.tsx:108-121` hay un checkbox que aparece cuando `isEdit && estadoInicial === "fuera_servicio"` que permite cambiar a "disponible":

```tsx
{isEdit && estadoInicial === "fuera_servicio" && (
  <FormControlLabel
    control={
      <Checkbox
        checked={inst.estado === "disponible"}
        onChange={e => setInst(f => ({ ...f, estado: e.target.checked ? "disponible" : "fuera_servicio" }))}
      />
    }
    label="Disponible"
  />
)}
```

**Cambios requeridos:**

1. **Eliminar** ese bloque del `EquipoDialog.tsx`.
2. **En `EquiposTabla.tsx`**, agregar en la columna de acciones un botón "Volver a disponible" (mismo estilo que en la pantalla de mantenimiento) para equipos con `eq.estado === "fuera_servicio"`, junto al botón de editar/eliminar.
3. Agregar el mismo modal de confirmación `DisponibleDialog`.
4. La función `onArreglarEquipo` debe recibirse como prop en `EquiposTablaProps` y ejecutarse en el padre (`GestionRecursos.tsx` → `useGestionRecursos`).

---

### 5. Frontend — Crear página `EquiposMantenimiento`

Crear `frontend/src/pages/EquiposMantenimiento.tsx`

Sigue el patrón de `MantenimientoPedidos.tsx` (pantalla simple que renderiza un componente):

```tsx
import { useEffect, useState } from "react";
import { Box, CircularProgress, Typography } from "@mui/material";
import { PrecisionManufacturingOutlined } from "@mui/icons-material";
import { EquiposMantenimientoTable } from "../components/GestionRecursos";
import { useEquiposMantenimiento } from "../hooks/useEquiposMantenimiento";

export function EquiposMantenimiento() {
  const {
    loading, equiposFiltrados, laboratorios, edificios, arreglarEquipo, inicializar,
  } = useEquiposMantenimiento();

  useEffect(() => { inicializar(); }, [inicializar]);

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "50vh" }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1100, mx: "auto", px: { xs: 2, sm: 3 }, py: 4 }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 3 }}>
        <PrecisionManufacturingOutlined color="primary" sx={{ fontSize: 28 }} />
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
            Equipos en mantenimiento
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
            Equipos fuera de servicio. Podés volver a ponerlos disponibles cuando el mantenimiento esté completo.
          </Typography>
        </Box>
      </Box>
      <EquiposMantenimientoTable
        equiposDetallados={equiposFiltrados}
        laboratorios={laboratorios}
        edificios={edificios}
        onArreglarEquipo={arreglarEquipo}
      />
    </Box>
  );
}
```

---

### 6. Frontend — Agregar ruta en `App.tsx`

Agregar la nueva ruta protegida para Mantenimiento:

```tsx
import { EquiposMantenimiento } from "./pages/EquiposMantenimiento";

// Dentro de <Route element={<AppLayout />}>
<Route
  path="/mantenimiento/equipos"
  element={
    <ProtectedRoute allowedRoles="Mantenimiento">
      <EquiposMantenimiento />
    </ProtectedRoute>
  }
/>
```

---

### 7. Frontend — Agregar item en `Navbar.tsx`

En el bloque de `menuItems` para rol `Mantenimiento` (Navbar.tsx:76-78), agregar:

```tsx
menuItems.push(
  { text: 'Pedidos', href: '/mantenimiento/pedidos', icon: <AssignmentOutlinedIcon /> },
  { text: 'Equipos', href: '/mantenimiento/equipos', icon: <PrecisionManufacturingOutlinedIcon /> },
);
```

Importar `PrecisionManufacturingOutlined` desde `@mui/icons-material`.

---

### 8. Frontend — Exportar componente desde `index.ts`

En `frontend/src/components/GestionRecursos/index.ts`, agregar:

```tsx
export { EquiposMantenimientoTable } from "./EquiposMantenimientoTable";
```

---

### 9. Frontend — Actualizar `useGestionRecursos.ts`

Agregar función `arreglarEquipo` para ser usada desde la tabla de Gestión de Recursos:

```tsx
const arreglarEquipo = async (id: number) => {
  try {
    await apiEquipos.arreglarEquipo(id);
    await refreshEquiposDetallados();
    mostrarSnackbar("Equipo vuelto a disponible correctamente", "success");
  } catch (error) {
    console.error("Error al arreglar equipo:", error);
    mostrarSnackbar("Error al volver a disponible el equipo", "error");
  }
};
```

Exportarla en el objeto de retorno y pasarla como prop `onArreglarEquipo` a `EquiposTablaComp` en `GestionRecursos.tsx`.

---

### 10. Resumen de archivos a crear/modificar

| Archivo | Acción |
|---------|--------|
| `frontend/src/hooks/useEquiposMantenimiento.ts` | **Crear** — hook con lógica de carga y arreglar equipo |
| `frontend/src/components/GestionRecursos/EquiposMantenimientoTable.tsx` | **Crear** — tabla que lista solo equipos fuera de servicio |
| `frontend/src/components/GestionRecursos/DisponibleDialog.tsx` | **Crear** — modal de confirmación para volver a disponible |
| `frontend/src/pages/EquiposMantenimiento.tsx` | **Crear** — página completa |
| `frontend/src/components/GestionRecursos/index.ts` | **Modificar** — exportar `EquiposMantenimientoTable` |
| `frontend/src/App.tsx` | **Modificar** — agregar ruta `/mantenimiento/equipos` |
| `frontend/src/components/Navbar.tsx` | **Modificar** — agregar item "Equipos" en menú de Mantenimiento |
| `frontend/src/components/GestionRecursos/EquiposTabla.tsx` | **Modificar** — agregar botón "Volver a disponible" + prop `onArreglarEquipo` |
| `frontend/src/components/GestionRecursos/EquipoDialog.tsx` | **Modificar** — eliminar checkbox de "Disponible" (se movió a actions) |
| `frontend/src/hooks/useGestionRecursos.ts` | **Modificar** — agregar `arreglarEquipo` y exportarlo |
| `frontend/src/pages/GestionRecursos.tsx` | **Modificar** — pasar `onArreglarEquipo` a `EquiposTablaComp` |

---

## Diagrama de flujo

```
MantenimientoHome (/mantenimiento)
  ├── /mantenimiento/pedidos  →  MantenimientoPedidos (existente)
  ├── /mantenimiento/equipos  →  EquiposMantenimiento (NUEVO)
  │     └── EquiposMantenimientoTable
  │           └── DisponibleDialog (modal confirmación)
  │
GestorHome (/gestor)
  └── /gestion-recursos  →  GestionRecursos (existente)
        └── EquiposTabla (modificado)
              └── DisponibleDialog (modal confirmación)
```

---

## Tests

### Backend

| Archivo | Test | Descripción |
|---------|------|-------------|
| `backend/src/modules/equipo/equipo.service.spec.ts` | `arreglarEquipo` — éxito | Equipo en `fuera_servicio` → pasa a `disponible` y restablece usos |
| | `arreglarEquipo` — error si no está fuera de servicio | Equipo en `disponible` o `mantenimiento` → rechaza con 400 |
| | `arreglarEquipo` — error si no existe | Equipo inexistente → 404 |
| `backend/src/modules/equipo/equipo.controller.spec.ts` | `PATCH /equipos/:id/arreglar` | Responde 200 con equipo actualizado |

### Frontend

| Archivo | Test | Descripción |
|---------|------|-------------|
| `frontend/src/test/pages/EquiposMantenimiento.test.tsx` | Renderiza solo equipos fuera de servicio | Filtra correctamente los equipos con estado `fuera_servicio` |
| | Botón "Volver a disponible" ejecuta API | Al hacer clik llama a `apiEquipos.arreglarEquipo(id)` |
| | Modal de confirmación se abre/cierra | Verifica que el diálogo aparece con el texto correcto |
| | Vista mobile con cards | Verifica que se muestran los cards en responsive |
| `frontend/src/test/pages/GestionRecursos.test.tsx` | Botón "Volver a disponible" en tabla de equipos | Se muestra solo para equipos con estado `fuera_servicio` |
| | Modal de confirmación funcional | Confirma y rechaza correctamente |

---

## Notas

- El endpoint `completar-mantenimiento` (existente) solo acepta equipos en estado `"mantenimiento"` y registra tipo `"mantenimiento"`.
- El nuevo endpoint `arreglar-equipo` solo acepta equipos en estado `"fuera_servicio"` y registra tipo `"arreglo"` en el historial.
- El modal `DisponibleDialog` se reutiliza tanto en la pantalla de mantenimiento como en gestión de recursos.
- Mantener consistencia visual con el resto de la app: mismos estilos de tabla, cards responsive, botones outline, etc.
