# Correcciones de la sección Actividades

## Archivos involucrados

- `frontend/src/pages/ListaActividades.tsx` — Listado de actividades
- `frontend/src/pages/FormActividad.tsx` — Formulario de creación/edición
- `frontend/src/components/SeccionRecursosActividad.tsx` — Componente de selección de recursos

## Archivos de referencia

- `frontend/src/components/GestionRecursos/RecursosTabla.tsx`
- `frontend/src/components/GestionRecursos/EquiposTabla.tsx`
- `frontend/src/components/GestionRecursos/LaboratoriosTabla.tsx`
- `frontend/src/components/GestionRecursos/EdificiosTabla.tsx`
- `frontend/src/components/GestionRecursos/PaginationControls.tsx`
- `frontend/src/pages/FormPedido/FormPedido.tsx`
- `frontend/src/components/FormPedidoYEditarPedido/SeccionRecursosForm.tsx`

---

## 1. Inconsistencias en el CSS de la tabla (vs GestionRecursos) ✅ CORREGIDO

### a) TableHead — `borderBottom` vs `borderColor`

**ListaActividades.tsx (línea 222) — CORREGIDO:**
```tsx
'& th': { borderBottom: '1px solid', borderBottomColor: 'grey.300' }
```
Se reemplazó `borderColor` por `borderBottomColor` para coincidir con GestionRecursos.

---

### b) TableBody — `& td` vs `& .MuiTableCell-root`

**ListaActividades.tsx (línea 235) — CORREGIDO:**
```tsx
'& .MuiTableCell-root': { borderColor: 'grey.100', py: 2 }
```
Se reemplazó `'& td'` por `'& .MuiTableCell-root'`.

---

### c) Botón "Nueva Actividad" — faltan estilos de hover y color

**ListaActividades.tsx (líneas 165-172) — CORREGIDO:**
```tsx
sx={{ textTransform: "none", fontWeight: 700, bgcolor: "white", borderColor: "grey.300", color: "primary.main", borderRadius: 1.5, "&:hover": { bgcolor: "white", borderColor: "grey.400" }, width: { xs: "100%", sm: "auto" } }}
```
Se agregaron `color: 'primary.main'`, hover con `bgcolor: 'white', borderColor: 'grey.400'`, y responsive `width`.

---

### d) Botones de filtro y orden — mismos estilos faltantes

**ListaActividades.tsx — CORREGIDO:**
- Botón "Filtrar" (línea 153): se agregaron `color: 'primary.main'`, hover, y responsive width.
- Botón "Ordenar" (línea 161): se agregaron hover y responsive width.

---

## 2. Inconsistencias en diseño responsive de la tabla ✅ CORREGIDO

### a) Breakpoint incorrecto (`md` vs `sm`) — CORREGIDO

Se reemplazó el `display: { xs: "none", md: "block" }` por el patrón `useMediaQuery(useTheme().breakpoints.down("sm"))` con variable `isMobile`. La tabla se renderiza condicionalmente con `{!isMobile && (...)}` y las mobile cards con `{isMobile && (...)}`, igual que en GestionRecursos.

---

### b) Diseño de mobile cards — CORREGIDO

Las mobile cards ahora usan el mismo patrón que GestionRecursos:
- `Paper variant="outlined"` con `boxShadow: "none"` y `borderColor: "grey.300"`
- Header con nombre + acciones (IconButtons con Tooltips)
- Grid de `Paper` anidados con `bgcolor: "grey.50"` mostrando cada campo como label + value (Descripción, Laboratorio, Recursos con Chip)

---

## 3. Chips sólidos en lugar de border-only ✅ CORREGIDO

### a) Chip de sección en `SeccionRecursosActividad.tsx` — CORREGIDO

Se agregó `variant="outlined"` y `borderRadius: 1.5` al Chip de título. Ahora se renderiza con solo borde y texto de color, sin relleno sólido, consistente con el resto del sistema.

---

## 4. Mensajes de error faltantes en FormActividad ✅ CORREGIDO

### a) Botones sin estilos consistentes con FormPedido — CORREGIDO

- Botón "Cancelar": ahora tiene `variant="outlined"`, `color: 'error.main'`, hover con `bgcolor: 'white', borderColor: 'grey.400'`.
- Botón de submit: ahora es `variant="outlined"` (no `contained`), con `color: 'primary.main'`, `startIcon` con `CircularProgress`/`SaveOutlined`, y hover styles. Coincide con el patrón de FormPedido.

---

### b) Mensaje de error global tipo `recursoGlobalError` — CORREGIDO

Se agregó estado `recursoGlobalError` y un `Alert severity="error"` condicional en el JSX. Se setea durante la validación en `onSubmit` junto con el Snackbar, y se limpia al re-intentar.

---

### c) Botón "+ Agregar" en `SeccionRecursosActividad.tsx` — CORREGIDO

El sx del botón ahora es:
```tsx
sx={{ fontWeight: 700, fontSize: "0.75rem", textTransform: "none", bgcolor: "white", borderColor: "grey.300", color: "success.main", "&:hover": { bgcolor: "white", borderColor: "grey.400" } }}
```
Coincide con el patrón de `SeccionRecursosForm`.

---


## 5. Controles de paginación inconsistentes ✅ CORREGIDO

### a) Componente de paginación — CORREGIDO

Se reemplazó `TablePagination` de MUI por el componente `PaginationControls` (importado de `GestionRecursos/PaginationControls`), que incluye:
- Selector de filas por página (5, 10, 25, 50)
- Texto "X–Y de Z"
- Botones `<ChevronLeft />` / `<ChevronRight />` con indicador de página "1 / N"
- Todo envuelto en `Paper variant="outlined"` con `borderRadius: 2`

Se cambió el estado de página a 1-based y se actualizó la fórmula de `pageData.slice()`.

### b) Persistencia de estado — CORREGIDO

Se agregaron `useEffect` para persistir `page` y `rowsPerPage` en `localStorage` con key `"listaActividades_page"` / `"listaActividades_rowsPerPage"`. Además se agregó el reset automático de página cuando los filtros reducen los resultados por debajo de la página actual.

---

## 6. Inconsistencias adicionales detectadas ✅ CORREGIDO

### a) Filtros y ordenamiento mediante Dialog vs. FiltrosBuscador ✅ CORREGIDO

**ListaActividades.tsx — CORREGIDO:**

Se migró del `Dialog` de filtro al componente `FiltrosBuscador` (importado de `GestionRecursos/FiltrosBuscador`):
- Se agregó estado `busqueda` (string) para búsqueda por nombre.
- Se eliminó `filterOpen`, `filtroLabTmp` y el `Dialog` de filtro.
- `FiltrosBuscador` renderiza un search field + botón "Filtrar" con grupos de laboratorios.
- Se agregó chip de búsqueda activa en la sección de chips.
- `handleClearAll` también limpia `busqueda`.
- El botón "Ordenar" (con `Dialog` de sort) y "Nueva Actividad" se mantienen junto a `FiltrosBuscador` en un layout responsive flex row.

---

### b) Loading state con Alert + CircularProgress ✅ CORREGIDO

**FormActividad.tsx — CORREGIDO:**

Se reemplazaron los dos `Alert severity="info" icon={<CircularProgress />}` por `Box` con `CircularProgress` + `Typography`, siguiendo el patrón del resto del sistema:
```tsx
<Box sx={{ display: "flex", alignItems: "center", gap: 1.5, py: 2, px: 2, bgcolor: "grey.50", borderRadius: 1.5, mt: 2 }}>
  <CircularProgress size={16} />
  <Typography variant="body2" color="text.secondary">Cargando recursos del edificio...</Typography>
</Box>
```

---

## 7. Ajustes post-corrección ✅ CORREGIDO

### a) Descripción debajo del título

**ListaActividades.tsx — CORREGIDO:**

Se agregó un `Typography variant="body2" color="text.secondary"` debajo del título "Actividades", siguiendo el mismo patrón que GestionRecursos y GestionUsuarios:

```tsx
<Box sx={{ mb: 3 }}>
  <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 0.5 }}>
    <BiotechOutlined color="primary" sx={{ fontSize: 28 }} />
    <Box>
      <Typography variant="h5" sx={{ fontWeight: 700, lineHeight: 1.2 }}>Actividades</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
        Gestioná las actividades de laboratorio disponibles en el sistema.
      </Typography>
    </Box>
    {!loading && <Chip label={`${actividades.length} total`} ... />}
  </Box>
</Box>
```

El total chip se mantiene al mismo nivel que el título, alineado arriba (`alignSelf: "flex-start"`).

---

### b) Toolbar (búsqueda + botones) debajo de la descripción

**ListaActividades.tsx — CORREGIDO:**

Se separó el header en dos bloques: (1) título + descripción, (2) barra de herramientas. Ahora el layout coincide con GestionUsuarios:

- **Izquierda**: `TextField` con `SearchOutlined` adornment para búsqueda por nombre.
- **Derecha**: botones en orden `Nueva Actividad` → `Filtrar` → `Ordenar` (mismo orden que GestionUsuarios: Crear, Filtrar, Ordenar).
- Se eliminó `FiltrosBuscador` (ya que agrupaba búsqueda + filtro en un mismo componente, impidiendo separarlos).
- Se re-agregó el `Dialog` de filtro por laboratorio con botones con CSS consistente (`variant="outlined"`, colores `primary.main`/`error.main`, responsive).

```
┌─────────────────────────────────────────┐
│  Icon  Título                  [total]  │
│        Descripción                      │
├─────────────────────────────────────────┤
│  [Buscar...]  [Nva] [Filtrar] [Ordenar] │
├─────────────────────────────────────────┤
│  Chips de filtros activos               │
├─────────────────────────────────────────┤
│  Tabla / Mobile Cards                   │
│  Paginación                             │
└─────────────────────────────────────────┘
```

---

### c) CSS de botones en modales de ordenar y filtrar

**ListaActividades.tsx — CORREGIDO:**

Se actualizaron los botones de ambos `Dialog` (ordenar y filtrar) para que coincidan con el patrón de `FiltrosBuscador`:

- Ambos botones ahora usan `variant="outlined"` (antes `Cancelar` era texto, `Aplicar` era `contained`).
- Estilos consistentes: `bgcolor: 'white'`, `borderColor: 'grey.300'`, hover con `bgcolor: 'white', borderColor: 'grey.400'`.
- Cancelar usa `color: 'error.main'`, Aplicar usa `color: 'primary.main'`.
- Layout responsive: `flexDirection: { xs: "column", sm: "row" }`, botones con `width: { xs: '100%' }` y `flex: { sm: 1 }`.
