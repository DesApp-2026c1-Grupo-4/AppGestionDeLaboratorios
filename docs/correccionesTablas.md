# Correcciones de Consistencia en Tablas

**Enfoque general:** Se implementará un único componente `<TablaHeader>` que encapsule buscador, botones de acción y chips de indicación, recibiendo props para personalizar su comportamiento en cada tabla (campos de búsqueda, si aplica filtrar/ordenar/botón crear, estado de filtros activos, etc.). Esto evita duplicación de código y garantiza consistencia entre todas las tablas del sistema.

**Accesibilidad:** Toda implementación debe garantizar que no existan errores de `aria-hidden` en ningún estado (vista normal ni responsive). Los elementos decorativos (como iconos en `InputAdornment` o títulos de modal) deben aplicar `aria-hidden="true"`, y ningún elemento interactivo (botones, inputs, iconos con `onClick`) debe quedar dentro de un contenedor con `aria-hidden`. Verificar especialmente en transiciones responsive donde elementos se ocultan/muestran condicionalmente — usar renderizado condicional de React (`{cond && <Componente>}`) en lugar de `display: none` CSS para evitar elementos ocultos en el DOM que puedan heredar `aria-hidden`.

## 1. Distribución de elementos en el header de las tablas ✅ (Implementado)

**Regla:** buscador a la izquierda, botones a la derecha.

### Tablas afectadas y cambios necesarios

| Archivo | Problema | Cambio | Estado |
|---------|----------|--------|--------|
| `components/GestionRecursos/RecursosTabla.tsx` | El botón "Nuevo Recurso" está en una fila separada arriba del buscador | Migrar a `<TablaHeader>` con `mostrarFiltrar=true`, `mostrarOrdenar=true`, `mostrarCrear=true` | ✅ |
| `components/GestionRecursos/EquiposTabla.tsx` | El botón "Nuevo Equipo" está en una fila separada arriba del buscador | Migrar a `<TablaHeader>` con `mostrarFiltrar=true`, `mostrarOrdenar=true`, `mostrarCrear=true` | ✅ |
| `components/GestionRecursos/LaboratoriosTabla.tsx` | El botón "Nuevo Laboratorio" está en una fila separada arriba del buscador | Migrar a `<TablaHeader>` con `mostrarFiltrar=true`, `mostrarOrdenar=true`, `mostrarCrear=true` | ✅ |
| `components/GestionRecursos/EdificiosTabla.tsx` | El botón "Nuevo Edificio" está en una fila separada arriba del buscador | Migrar a `<TablaHeader>` con `mostrarFiltrar=false`, `mostrarOrdenar=false`, `mostrarCrear=true` | ✅ |
| `pages/ListaPedidos.tsx` | No tiene buscador | Migrar a `<TablaHeader>` con `mostrarFiltrar=true`, `mostrarOrdenar=true`, `mostrarCrear=false` | ✅ |
| `pages/HistorialStock.tsx` | No tiene buscador ni botones filtrar/ordenar. Usa un `Select` aislado para filtrar por edificio | Migrar a `<TablaHeader>` con `mostrarFiltrar=true`, `mostrarOrdenar=false`, `mostrarCrear=false` y modal de filtro por edificio | ✅ |
| `pages/HistorialEquipo.tsx` | No tiene buscador. Usa un `Select` aislado para filtrar por tipo de movimiento | Migrar a `<TablaHeader>` con `mostrarFiltrar=true`, `mostrarOrdenar=false`, `mostrarCrear=false` y modal de filtro por tipo de movimiento | ✅ |
| `components/PostClase/EquiposEstadoTable.tsx` | No tiene buscador ni botones de filtro/orden | Migrar a `<TablaHeader>` con `mostrarFiltrar=false`, `mostrarOrdenar=false`, `mostrarCrear=false` (solo buscador) | ✅ |
| `components/PostClase/MaterialesDescarteTable.tsx` | No tiene buscador ni botones de filtro/orden | Migrar a `<TablaHeader>` con `mostrarFiltrar=false`, `mostrarOrdenar=false`, `mostrarCrear=false` (solo buscador) | ✅ |
| `pages/EquiposMantenimiento.tsx` | No tiene buscador ni botones de filtro/orden | Migrar a `<TablaHeader>` con `mostrarFiltrar=false`, `mostrarOrdenar=false`, `mostrarCrear=false` (solo buscador) | ✅ |

### Componente unificado `<TablaHeader>` ✅ (Implementado en `frontend/src/components/TablaHeader.tsx`)

Se implementa un único componente `TablaHeader` que recibe props para personalizar su comportamiento. La siguiente interfaz define sus props:

```tsx
interface TablaHeaderProps {
  busqueda: string;
  onBusquedaChange: (value: string) => void;
  placeholder?: string;
  mostrarBusqueda?: boolean;
  hayFiltrosActivos: boolean;
  haySortActivo: boolean;
  cantidadFiltros?: number;
  mostrarFiltrar: boolean;
  mostrarOrdenar: boolean;
  mostrarCrear: boolean;
  crearLabel?: string;
  onCreateClick?: () => void;
  onAbrirFiltros?: () => void;
  onAbrirSort?: () => void;
  filtrosChips?: { label: string; onDelete: () => void }[];
  sortChip?: { label: string; onDelete: () => void } | null;
  onLimpiarTodo: () => void;
}
```

Render interno del componente:

```tsx
<>
  <Box sx={{ display: "flex", gap: 2, mb: 2, flexWrap: "wrap", alignItems: "center", justifyContent: "space-between" }}>
    {/* Izquierda: buscador */}
    {mostrarBusqueda && (
      <TextField
        size="small"
        placeholder={placeholder ?? "Buscar..."}
        value={busqueda}
        onChange={(e) => onBusquedaChange(e.target.value)}
        sx={{
          flex: { xs: "1 1 100%", sm: "0 1 320px" },
          '& .MuiOutlinedInput-root fieldset': { borderColor: 'grey.300' },
          '& .MuiOutlinedInput-root:hover fieldset': { borderColor: 'grey.400' },
          '& .MuiOutlinedInput-root.Mui-focused fieldset': { borderColor: 'primary.main' },
          '& .MuiOutlinedInput-input': { color: 'grey.700' }
        }}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchOutlined fontSize="small" color="action" aria-hidden="true" />
              </InputAdornment>
            ),
          },
        }}
      />
    )}

    {/* Derecha: botones condicionales */}
    <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", width: { xs: '100%', sm: 'auto' } }}>
      {mostrarFiltrar && (
        <Button variant="outlined" size="small" startIcon={<FilterListOutlined />} onClick={onAbrirFiltros!}
          sx={{ flex: { xs: 1, sm: '0 0 auto' }, fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: hayFiltrosActivos ? 'primary.main' : 'grey.700', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' }, textTransform: "none" }}>
          Filtrar {hayFiltrosActivos ? `(${cantidadFiltros})` : ""}
        </Button>
      )}
      {mostrarOrdenar && (
        <Button variant="outlined" size="small" startIcon={<SortOutlined />} onClick={onAbrirSort!}
          sx={{ flex: { xs: 1, sm: '0 0 auto' }, fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: haySortActivo ? 'primary.main' : 'grey.700', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' }, textTransform: "none" }}>
          Ordenar
        </Button>
      )}
      {mostrarCrear && (
        <Button variant="outlined" size="small" startIcon={<AddOutlined />} onClick={onCreateClick!}
          sx={{ width: { xs: '100%', sm: 'auto' }, fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'primary.main', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' }, textTransform: "none" }}>
          {crearLabel || "Nuevo"}
        </Button>
      )}
    </Box>
  </Box>

  {/* Chips de filtros activos */}
  {(filtrosChips?.length || sortChip) && (
    <Box sx={{ mb: 2, display: "flex", gap: 1, flexWrap: "wrap" }}>
      {filtrosChips?.map((chip, i) => (
        <Chip key={i} label={chip.label} color="primary" variant="outlined" onDelete={chip.onDelete}
          size="small" sx={{ fontWeight: 600, borderRadius: 1.5 }} />
      ))}
      {sortChip && (
        <Chip label={sortChip.label} color="secondary" variant="outlined" onDelete={sortChip.onDelete}
          size="small" sx={{ fontWeight: 600, borderRadius: 1.5 }} />
      )}
      <Chip label="Limpiar todo" onClick={onLimpiarTodo}
        size="small" sx={{ fontWeight: 600, borderRadius: 1.5 }} />
    </Box>
  )}
</>
```

> **Nota de accesibilidad:** El icono `SearchOutlined` dentro de `InputAdornment` tiene `aria-hidden="true"` por ser decorativo. Los botones se renderizan condicionalmente (`{mostrarX && <Button>}`) en lugar de usar `display: none`, lo que evita que queden elementos ocultos con `aria-hidden` en el DOM. En mobile el buscador usa `flex: "1 1 100%"` y el TextField se oculta con render condicional (`{mostrarBusqueda && <TextField>}`) — al ser un `TextField` nativo no genera conflictos de accesibilidad. ✅

### Campos de búsqueda por tabla ✅

Cada buscador debe filtrar datos localmente por los siguientes campos:

| Archivo | Campos de búsqueda | Implementación actual |
|---------|-------------------|-----------------------|
| `components/GestionRecursos/RecursosTabla.tsx` | `nombre` del recurso | Ya existe (filtra por `r.nombre`) |
| `components/GestionRecursos/EquiposTabla.tsx` | `recurso.nombre` | Ya existe (filtra por `eq.recurso?.nombre`) |
| `components/GestionRecursos/LaboratoriosTabla.tsx` | `nombre` | Ya existe (filtra por `l.nombre`) |
| `components/GestionRecursos/EdificiosTabla.tsx` | `nombre`, `ubicacion` | Ya existe (filtra por `e.nombre` y `e.ubicacion`) |
| `pages/ListaPedidos.tsx` | `docente.nombre`, `laboratorio.nombre`, `actividad` | Ya existe (filtra por `p.docente?.nombre`, `p.laboratorio?.nombre`, `p.actividad`) |
| `pages/GestionUsuarios.tsx` | `nombre`, `apellido`, `email` | Ya existe (filtra por concatenación de los 3 campos) |
| `pages/ListaActividades.tsx` | `nombre` | Ya existe (filtra por `a.nombre`) |
| `pages/HistorialEquipo.tsx` | `comentario` | Ya existe (filtra por `h.comentario`) |
| `components/HistorialStock/HistorialStockView.tsx` | — (no aplica búsqueda textual, solo filtros por edificio) | No aplica (solo filtro por edificio) |
| `pages/EquiposMantenimiento.tsx` | `recurso.nombre`, `comentario`, `laboratorio.nombre` | Agregado (filtra por los 3 campos) |

**Nota:** `TablaHeader` provee el valor de búsqueda mediante la prop `onBusquedaChange`. Cada tabla implementa su propia lógica de filtrado local usando ese valor. Las tablas con "Ya existe" en la columna anterior ya tienen la lógica de filtrado; solo deben migrar el header visual a `<TablaHeader>`. Las tablas marcadas como "No tiene" deben agregar la lógica de filtrado local.

### Aplicación de botones Filtrar y Ordenar por tabla ✅

No todas las tablas necesitan botones de filtrar y ordenar. La siguiente tabla define qué aplica en cada caso:

| Archivo | Filtrar | Ordenar | Motivo |
|---------|:-------:|:-------:|--------|
| `components/GestionRecursos/RecursosTabla.tsx` | ✅ Sí | ✅ Sí | Múltiples tipos de recurso (material/reactivo/sustancia) con atributos distintos (preparación, reutilizable, stock) |
| `components/GestionRecursos/EquiposTabla.tsx` | ✅ Sí | ✅ Sí | Varios estados, laboratorios y edificios; ordenar por tipo/estado/ubicación |
| `components/GestionRecursos/LaboratoriosTabla.tsx` | ✅ Sí | ✅ Sí | Filtrar por edificio; ordenar por nombre, edificio o capacidad |
| `components/GestionRecursos/EdificiosTabla.tsx` | ❌ No | ❌ No | Solo 2 columnas (nombre, ubicación). El buscador por texto es suficiente |
| `pages/ListaPedidos.tsx` | ✅ Sí | ✅ Sí | Múltiples estados, fechas, docentes. Ordenar por docente/fecha/creación/lab |
| `pages/GestionUsuarios.tsx` | ✅ Sí | ✅ Sí | Filtrar por rol y estado. Ordenar por nombre/apellido/rol/estado/creación |
| `pages/ListaActividades.tsx` | ✅ Sí | ✅ Sí | Filtrar por laboratorio. Ordenar por nombre/laboratorio/cant. recursos |
| `pages/HistorialEquipo.tsx` | ✅ Sí | ❌ Opcional | Filtrar por tipo de movimiento. Orden no crítico (la fecha es el orden natural) |
| `components/HistorialStock/HistorialStockView.tsx` | ✅ Sí | ❌ Opcional | Filtrar por edificio. Orden no crítico |
| `components/PostClase/EquiposEstadoTable.tsx` | ❌ No | ❌ No | Vista contextual dentro de un pedido específico. No aplica búsqueda general |
| `components/PostClase/MaterialesDescarteTable.tsx` | ❌ No | ❌ No | Vista contextual dentro de un pedido específico. No aplica búsqueda general |
| `pages/EquiposMantenimiento.tsx` | ❌ No | ❌ No | Solo equipos fuera de servicio; búsqueda textual suficiente |

**Conclusión:** Los botones de "Filtrar" y "Ordenar" deben implementarse solo donde la tabla lo requiera. Las tablas marcadas con ❌ deben omitir esos botones y mostrar únicamente el buscador (si aplica).

---

## 2. CSS de modales de filtro y ordenar ✅

**Regla:** Todos los modales de filtro y ordenar deben usar el mismo estilo CSS que los de gestión de recursos (`FiltrosBuscador.tsx` para filtros, y los modales inline en `EquiposTabla.tsx` / `RecursosTabla.tsx` / `LaboratoriosTabla.tsx` para ordenar).

### Estilo de referencia unificado (aplica tanto a filtros como a ordenar)

- `DialogTitle`: `display: "flex"`, `alignItems: "center"`, `justifyContent: "space-between"`, con icono (`FilterListOutlined` o `SortOutlined`) + título + `IconButton` de cerrar (`CloseOutlined` con `aria-label="Cerrar"`)
- `Divider` entre título y contenido, y entre contenido y acciones
- `DialogContent`: opciones en `Paper` variant="outlined" con `borderRadius: 1.5`, `border: "1px solid"`, `cursor: "pointer"`, efecto hover
- `DialogActions`: botones `variant="outlined" size="small"` con `fontWeight: 700`, `bgcolor: 'white'`, `borderColor: 'grey.300'`, layout responsive (`flexDirection: { xs: "column", sm: "row" }`)
- `borderRadius: 2` en el `Paper` del dialog (`slotProps={{ paper: { sx: { borderRadius: 2 } } }}`)
- Colores de botones: "Limpiar todo" → `grey.700`, "Cancelar"/"Cerrar" → `error.main`, "Filtrar"/"Ordenar" → `primary.main`
- Icono decorativo con `aria-hidden="true"`

### Cambios necesarios

| Archivo | Problema | Cambio |
|---------|----------|--------|
| `components/FiltroPedidosDialog.tsx` | Usa `color="inherit"` en Cancelar/Limpiar y `variant="contained"` en Aplicar; no tiene close button en título; no tiene icono en título | Actualizar al estilo unificado: título con icono + close button, Divider, todos los botones `variant="outlined" size="small"` con sx unificado, `borderRadius: 2` en Paper | ✅ |
| `components/OrdenarPedidosDialog.tsx` | Usa `color="inherit"` en Cancelar/Limpiar y `variant="contained"` en Ordenar; no tiene close button en título; no tiene icono en título | Actualizar al estilo unificado: título con `SortOutlined` + close button, Divider, todos los botones `variant="outlined" size="small"` con sx unificado, `borderRadius: 2` en Paper | ✅ |
| `components/UserManagement/FiltroUsuariosDialog.tsx` | No tiene close button en título; no tiene icono en título; botones sin `size` | Agregar icono `FilterListOutlined` + close button en DialogTitle; agregar `size="small"` en botones | ✅ |
| `components/UserManagement/OrdenarUsuariosDialog.tsx` | No tiene close button en título; no tiene icono en título; botones sin `size` | Agregar icono `SortOutlined` + close button en DialogTitle; agregar `size="small"` en botones | ✅ |
| `pages/ListaActividades.tsx` (modal filtro) | No tiene icono ni close button en título; botones sin `size` | Agregar icono `FilterListOutlined` + close button en DialogTitle; aplicar `borderRadius: 2` en Paper; agregar `size="small"` en botones | ✅ |
| `pages/ListaActividades.tsx` (modal ordenar) | No tiene icono ni close button en título; botones sin `size` | Agregar icono `SortOutlined` + close button en DialogTitle; aplicar `borderRadius: 2` en Paper; agregar `size="small"` en botones | ✅ |

### Componente unificado `<FiltroDialog>` ✅

Se creó el componente `components/FiltroDialog.tsx` que encapsula el shell completo del diálogo (Dialog, DialogTitle con icono + close button, divisores, DialogActions responsive con botones estilizados y restauración de foco). Cada modal de filtro/orden ahora inyecta solo su contenido (`children`) y lógica específica. Interfaz:

```tsx
interface FiltroDialogProps {
  open: boolean;
  onClose: () => void;
  titulo: string;
  icono: ReactNode;
  children: ReactNode;
  onAplicar: () => void;
  onLimpiar?: () => void;
  textoAplicar?: string;
  aplicarDeshabilitado?: boolean;
  lastActiveElementRef?: RefObject<HTMLElement | null>;
  maxWidth?: "xs" | "sm" | "md" | "lg" | "xl";
}
```

**Archivos que ahora usan `FiltroDialog`:**
- `FiltroPedidosDialog.tsx` → thin wrapper (solo form content + lógica)
- `UserManagement/FiltroUsuariosDialog.tsx` → thin wrapper
- `pages/ListaActividades.tsx` → modal de filtro reemplazado por `<FiltroDialog>` directo

**Archivos que ahora usan `SortDialog`:**
- `OrdenarPedidosDialog.tsx` → thin wrapper (solo configura las opciones)
- `UserManagement/OrdenarUsuariosDialog.tsx` → thin wrapper
- `pages/ListaActividades.tsx` → modal de ordenar reemplazado por `<SortDialog>` directo

### Estructura unificada del DialogTitle

```tsx
<DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", pb: 1 }}>
  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
    <FilterListOutlined color="primary" aria-hidden="true" /> {/* o SortOutlined para ordenar */}
    <Typography variant="h6" sx={{ fontWeight: 600 }}>Filtros</Typography> {/* o "Ordenar" */}
  </Box>
  <IconButton size="small" onClick={onClose} aria-label="Cerrar">
    <CloseOutlined fontSize="small" />
  </IconButton>
</DialogTitle>
```

> **Nota de accesibilidad:** El icono decorativo (`FilterListOutlined` / `SortOutlined`) debe tener `aria-hidden="true"`. El `IconButton` de cerrar requiere `aria-label="Cerrar"` para lectores de pantalla. Verificar que el `Dialog` no aplique `aria-hidden` a su contenido interno — MUI maneja esto correctamente con `aria-modal="true"` y `role="dialog"`.

### Estructura unificada de DialogActions

```tsx
<DialogActions sx={{ px: 3, py: 2, flexDirection: { xs: "column", sm: "row" }, gap: 1, justifyContent: "center", '& > :not(:first-of-type)': { ml: 0 } }}>
  <Button onClick={handleLimpiar} variant="outlined" size="small"
    sx={{ flex: { sm: 1 }, width: { xs: '100%' }, fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'grey.700', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' } }}>
    Limpiar todo
  </Button>
  <Button onClick={onClose} variant="outlined" size="small"
    sx={{ flex: { sm: 1 }, width: { xs: '100%' }, fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'error.main', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' } }}>
    Cancelar
  </Button>
  <Button onClick={handleAplicar} variant="outlined" size="small"
    sx={{ flex: { sm: 1 }, width: { xs: '100%' }, fontWeight: 700, bgcolor: 'white', borderColor: 'grey.300', color: 'primary.main', '&:hover': { bgcolor: 'white', borderColor: 'grey.400' } }}>
    Filtrar
  </Button>
</DialogActions>
```

---

## 3. CSS de botones ✅

**Regla:** Todos los botones de acción en headers de tabla deben usar el mismo estilo.

### Estilo unificado (aplicado dentro de `<TablaHeader>`)

```tsx
sx={{
  fontWeight: 700,
  bgcolor: 'white',
  borderColor: 'grey.300',
  textTransform: "none",
  '&:hover': { bgcolor: 'white', borderColor: 'grey.400' }
}}
```

Variantes por color:
- **Botón de crear/nuevo**: `color: 'primary.main'`
- **Botón de filtrar** (inactivo): `color: 'grey.700'`
- **Botón de filtrar** (activo): `color: 'primary.main'`
- **Botón de ordenar** (inactivo): `color: 'grey.700'`
- **Botón de ordenar** (activo): `color: 'primary.main'`

### Cambios necesarios

Los estilos de botones del header se aplican centralizadamente dentro del componente `<TablaHeader>`. Los archivos que migren a este componente heredarán automáticamente el estilo correcto.

Para modales (no cubiertos por TablaHeader):

| Archivo | Problema | Cambio |
|---------|----------|--------|
| `components/FiltroPedidosDialog.tsx` | Botón "Aplicar" usa `variant="contained"` | Cambiar a `variant="outlined"` con sx unificado (ahora manejado por `FiltroDialog`) | ✅ |
| `components/OrdenarPedidosDialog.tsx` | Botón "Ordenar" usa `variant="contained"` | Cambiar a `variant="outlined"` con sx unificado (ahora manejado por `SortDialog`) | ✅ |

---

## 4. Altura uniforme de botones y buscador ✅

**Regla:** El buscador (`TextField size="small"`) y todos los botones del header deben tener la misma altura.

### Problema detectado

MUI `TextField size="small"` tiene altura `40px` (estándar de MUI small). MUI `Button` sin prop `size` usa `size="medium"` que mide `36px`. Esto genera una diferencia de altura visible cuando están en la misma fila.

En varios archivos el `TextField` usa `size="small"` pero los botones omiten el `size`, resultando en alturas distintas.

### Solución

Todos los botones en el header deben usar `size="small"` para igualar la altura del `TextField size="small"`:

```tsx
<Button variant="outlined" size="small" ... />
<TextField size="small" ... />
```

### Cambios necesarios

El tamaño `size="small"` en botones del header se aplica centralizadamente dentro del componente `<TablaHeader>`. Los archivos que migren heredarán el tamaño correcto.

Para botones fuera del header (no cubiertos por TablaHeader):

| Archivo | Problema | Cambio |
|---------|----------|--------|
| `pages/HistorialEquipo.tsx` | Botón "Descargar PDF" sin `size` | Agregar `size="small"` | ✅ |
| `components/HistorialStock/HistorialStockView.tsx` | Botón "Descargar PDF" sin `size` | Agregar `size="small"` | ✅ |

---

## 5. Diseño responsive de modales de filtro y ordenar ✅

**Regla:** En mobile, los botones de acción del modal (DialogActions) deben apilarse uno por fila (verticalmente).

### Problema detectado

- `FiltrosBuscador.tsx` ya implementa `flexDirection: { xs: "column", sm: "row" }` en DialogActions — correcto
- `FiltroPedidosDialog.tsx` — No tiene responsive, los botones quedan en fila en mobile
- `OrdenarPedidosDialog.tsx` — No tiene responsive, los botones quedan en fila en mobile
- `FiltroUsuariosDialog.tsx` — No tiene responsive, los botones quedan en fila en mobile
- `OrdenarUsuariosDialog.tsx` — No tiene responsive, los botones quedan en fila en mobile

### Solución unificada para DialogActions

```tsx
<DialogActions sx={{
  px: 3,
  py: 2,
  flexDirection: { xs: "column", sm: "row" },
  gap: 1,
  justifyContent: "center",
  '& > :not(:first-of-type)': { ml: { sm: 1 } },  // resetear ml en mobile, mantener en desktop
}}>
  <Button
    variant="outlined"
    size="small"                               // ← mismo size que buscador
    onClick={handleLimpiar}
    sx={{ width: { xs: '100%', sm: 'auto' }, flex: { sm: 1 }, ... }}
  >
    Limpiar todo
  </Button>
  <Button
    variant="outlined"
    size="small"                               // ← mismo size que buscador
    onClick={onClose}
    sx={{ width: { xs: '100%', sm: 'auto' }, flex: { sm: 1 }, ... }}
  >
    Cancelar
  </Button>
  <Button
    variant="outlined"
    size="small"                               // ← mismo size que buscador
    onClick={handleAplicar}
    sx={{ width: { xs: '100%', sm: 'auto' }, flex: { sm: 1 }, ... }}
  >
    Filtrar
  </Button>
</DialogActions>
```

> **Nota de accesibilidad:** El `Dialog` de MUI maneja automáticamente `aria-modal="true"` y gestiona el foco. No debe aplicarse `aria-hidden` manualmente en ningún contenedor del modal. El cambio de layout (`flexDirection: { xs: "column", sm: "row" }`) es puramente visual mediante CSS y no afecta la accesibilidad del DOM.

### Cambios necesarios

| Archivo | Problema | Cambio |
|---------|----------|--------|
| `components/FiltroPedidosDialog.tsx` | DialogActions sin responsive; botones sin `size` | Ahora manejado por `FiltroDialog` (responsive + `size="small"`) | ✅ |
| `components/OrdenarPedidosDialog.tsx` | DialogActions sin responsive; botones sin `size` | Ahora manejado por `SortDialog` (responsive + `size="small"`) | ✅ |
| `components/UserManagement/FiltroUsuariosDialog.tsx` | DialogActions sin responsive; botones sin `size` | Ahora manejado por `FiltroDialog` (responsive + `size="small"`) | ✅ |
| `components/UserManagement/OrdenarUsuariosDialog.tsx` | DialogActions sin responsive; botones sin `size` | Ahora manejado por `SortDialog` (responsive + `size="small"`) | ✅ |
| `pages/ListaActividades.tsx` (modal filtro) | Botones sin `size` | Ahora manejado por `FiltroDialog` | ✅ |
| `pages/ListaActividades.tsx` (modal ordenar) | Botones sin `size` | Ahora manejado por `SortDialog` | ✅ |

NOTA: `FiltrosBuscador.tsx` ya tenía el layout responsive; se le agregó `size="small"` en botones, `aria-hidden` en iconos y `aria-label="Cerrar"` en close button para alinearlo con el estándar unificado.
NOTA: `ListaActividades.tsx` ya tenía `flexDirection: { xs: "column", sm: "row" }` en ambos modales — refactorizado a `FiltroDialog`/`SortDialog` que manejan todo.

---

## 6. Diseño responsive del header de tabla ✅

**Regla:** En mobile (breakpoint `sm`), los elementos deben apilarse en 3 filas:
1. **Buscador** — 100% de ancho
2. **Filtrar + Ordenar** — 50% cada uno en la misma fila
3. **Crear** (si existe) — 100% de ancho

### Implementación (incluida en `<TablaHeader>`)

El layout responsive con `flexWrap: "wrap"` se implementa dentro del componente `TablaHeader` (ver render en sección 1). En mobile:
- Buscador: `flex: "1 1 100%"`
- Botones Filtrar/Ordenar: `flex: { xs: 1 }` → cada uno ocupa el 50% de la fila
- Botón Crear: `width: { xs: '100%' }` → fila aparte debajo
El orden en JSX es: Filtrar, Ordenar, Crear.

> **Nota de accesibilidad:** En mobile los botones usan `flex: { xs: 1 }` y `width: { xs: '100%' }` — esto es un cambio puramente visual/CSS que no afecta el orden del DOM ni introduce contenedores con `aria-hidden`. Los botones se renderizan condicionalmente (`{mostrarX && <Button>}`) en React, no con `display: none`, por lo que no existen elementos ocultos en el DOM que puedan generar errores de `aria-hidden`.

### Cambios necesarios

El diseño responsive forma parte del componente `<TablaHeader>`. Ver sección 1 para la configuración de props por tabla.

---

## 7. Indicadores de filtro/orden aplicados y botón "Limpiar todo" ✅

**Regla:** Todas las tablas deben mostrar chips con los filtros y ordenamiento activos debajo del header, seguidos de un botón "Limpiar todo" que resetee ambos.

### Estado final (post-migración)

| Archivo | ¿Tiene chips de filtro activo? | ¿Tiene chips de sort activo? | ¿Tiene "Limpiar todo"? |
|---------|:-----------------------------:|:---------------------------:|:----------------------:|
| `pages/ListaPedidos.tsx` | ✅ vía `TablaHeader` | ✅ vía `TablaHeader` | ✅ vía `TablaHeader` |
| `pages/GestionUsuarios.tsx` | ✅ vía `TablaHeader` | ✅ vía `TablaHeader` | ✅ vía `TablaHeader` |
| `components/GestionRecursos/RecursosTabla.tsx` | ✅ vía `TablaHeader` | ✅ vía `TablaHeader` | ✅ vía `TablaHeader` |
| `components/GestionRecursos/EquiposTabla.tsx` | ✅ vía `TablaHeader` | ✅ vía `TablaHeader` | ✅ vía `TablaHeader` |
| `components/GestionRecursos/LaboratoriosTabla.tsx` | ✅ vía `TablaHeader` | ✅ vía `TablaHeader` | ✅ vía `TablaHeader` |
| `components/GestionRecursos/EdificiosTabla.tsx` | ❌ No aplica | ❌ No aplica | ❌ No aplica |
| `pages/ListaActividades.tsx` | ✅ vía `TablaHeader` | ✅ vía `TablaHeader` | ✅ vía `TablaHeader` |
| `pages/HistorialEquipo.tsx` | ✅ vía `TablaHeader` | ❌ No aplica | ✅ vía `TablaHeader` |
| `components/HistorialStock/HistorialStockView.tsx` | ✅ vía `TablaHeader` | ❌ No aplica | ✅ vía `TablaHeader` |
| `pages/EquiposMantenimiento.tsx` | ❌ No aplica | ❌ No aplica | ❌ No aplica |

### Implementación (incluida en `<TablaHeader>`)

Los chips se renderizan dentro del componente `TablaHeader` mediante las props `filtrosChips`, `sortChip` y `onLimpiarTodo` (ver render en sección 1).

### Comportamiento de "Limpiar todo"

Debe resetear:
- Búsqueda (vaciar `searchValue`)
- Todos los filtros activos
- Orden a valores por defecto
- Paginación a página 1

### Cambios necesarios

La sección de chips se incluye dentro del componente `<TablaHeader>`, manejada mediante las props `filtrosChips`, `sortChip` y `onLimpiarTodo`. No requiere cambios individuales por archivo más allá de migrar al componente.

---

## 8. Resumen de cambios

### Nuevos componentes ✅
- `components/TablaHeader.tsx` — componente reutilizable que encapsula buscador, botones (Filtrar/Ordenar/Crear) y chips de indicación, según la interfaz y render definidos en la sección 1, cumpliendo con los requisitos de accesibilidad (`aria-hidden` en elementos decorativos, render condicional en lugar de `display: none`, `aria-label` en botones de icono).
- `components/FiltroDialog.tsx` — componente reutilizable que encapsula el shell completo de diálogos de filtro (Dialog, título con icono + close button, divisores, DialogActions responsive con botones estilizados y restauración de foco), recibiendo el contenido del formulario como `children`. Los componentes `FiltroPedidosDialog`, `FiltroUsuariosDialog` se refactorizaron como thin wrappers, y el modal de filtro de `ListaActividades.tsx` se reemplazó por uso directo.
- `components/SortDialog.tsx` — componente reutilizable para diálogos de ordenar con Paper cards cliqueables (estilo GestionRecursos): click para seleccionar campo, re-click para togglear dirección (↑/↓), botones "Limpiar todo" + "Cerrar" (sin "Aplicar"). `OrdenarPedidosDialog`, `OrdenarUsuariosDialog` se refactorizaron como thin wrappers, y el modal de ordenar de `ListaActividades.tsx` se reemplazó por uso directo.

### Tablas que migran a `<TablaHeader>` ✅
- `components/GestionRecursos/RecursosTabla.tsx` — reemplazar header manual por `<TablaHeader>` con props correspondientes ✅
- `components/GestionRecursos/EquiposTabla.tsx` — idem ✅
- `components/GestionRecursos/LaboratoriosTabla.tsx` — idem ✅
- `components/GestionRecursos/EdificiosTabla.tsx` — idem (sin filtrar/ordenar, solo buscador + botón crear) ✅
- `pages/ListaPedidos.tsx` — agregar `<TablaHeader>` con buscador, filtrar y ordenar; eliminar header manual ✅
- `pages/GestionUsuarios.tsx` — migrar a `<TablaHeader>` con todas las opciones ✅
- `pages/ListaActividades.tsx` — migrar a `<TablaHeader>`; modales refactorizados a `FiltroDialog`/`SortDialog` ✅
- `pages/HistorialEquipo.tsx` — migrar a `<TablaHeader>` reemplazando el Select de filtro ✅
- `components/HistorialStock/HistorialStockView.tsx` — migrar a `<TablaHeader>` reemplazando el Select de edificio ✅
- `pages/EquiposMantenimiento.tsx` — migrar a `<TablaHeader>` con buscador y filtrado local sin botones de filtro/orden ✅

---

## 9. Migración por tabla — código a eliminar

Al migrar cada tabla a `<TablaHeader>`, debe eliminarse el código existente que el componente reemplaza:

| Archivo | Código a eliminar | Estado |
|---------|------------------|--------|
| `components/GestionRecursos/RecursosTabla.tsx` | Fila superior con botón "Nuevo Recurso" y su contenedor. El estado de búsqueda/filtros/sort **se conserva en el padre** y se pasa como props al componente. No eliminar variables de estado ni lógica de filtrado. | ✅ |
| `components/GestionRecursos/EquiposTabla.tsx` | Idem RecursosTabla. | ✅ |
| `components/GestionRecursos/LaboratoriosTabla.tsx` | Idem RecursosTabla. | ✅ |
| `components/GestionRecursos/EdificiosTabla.tsx` | Fila superior con botón "Nuevo Edificio" y su contenedor. El estado de búsqueda **se conserva en el padre**. | ✅ |
| `pages/ListaPedidos.tsx` | Fila actual de botones "Filtrar" y "Ordenar". Agregar estado `busqueda` y filtrado local por `docente.nombre`, `laboratorio.nombre`, `actividad`. | ✅ |
| `pages/GestionUsuarios.tsx` | Header actual con buscador + botones "Crear Usuario", "Filtrar", "Ordenar". | ✅ |
| `pages/ListaActividades.tsx` | Header actual con buscador + botones. | ✅ |
| `pages/HistorialEquipo.tsx` | Componente `Select` de tipo de movimiento y su estado asociado. | ✅ |
| `components/HistorialStock/HistorialStockView.tsx` | Componente `Select` de edificio y su estado asociado. | ✅ |
| `pages/EquiposMantenimiento.tsx` | Header manual sin buscador ni filtros. Agregar estado `busqueda` y filtrado local por `recurso.nombre`, `comentario`, `laboratorio.nombre`. | ✅ |

> **Nota:** La lógica de filtrado (búsqueda local por campos) permanece en cada tabla, no en el componente. `TablaHeader` solo provee el valor de búsqueda mediante `onBusquedaChange`. Cada tabla debe implementar su propio filtro sobre los datos según los campos definidos en la sección 1 (tabla "Campos de búsqueda por tabla").

---

## 10. Resumen general de implementación

| # | Etapa | Descripción | Estado |
|---|-------|-------------|--------|
| 1 | **Header de tablas** | Componente `<TablaHeader>` unificado con buscador (ocultable vía `mostrarBusqueda`), botones (Filtrar/Ordenar/Crear) y chips de indicación. Migradas 10 tablas. | ✅ |
| 2 | **CSS de modales** | Componente `<FiltroDialog>` (shell de diálogo con título, divisores, acciones responsive). Componente `<SortDialog>` (Paper cards cliqueables con toggle de dirección). Todos los modales de filtro/orden ahora usan Paper cards con Checkbox/↑↓ (estilo GestionRecursos). | ✅ |
| 3 | **CSS de botones** | Botones en modales pasados a `variant="outlined"` con sx unificado (`fontWeight: 700`, `bgcolor: 'white'`, `borderColor: 'grey.300'`). Manejado por `FiltroDialog`/`SortDialog`. | ✅ |
| 4 | **Altura uniforme** | Todos los botones en header (vía `TablaHeader`), modales (vía `FiltroDialog`/`SortDialog`) y botones sueltos (Descargar PDF en HistorialEquipo/HistorialStock) usan `size="small"`. | ✅ |
| 5 | **Responsive modales** | `DialogActions` con `flexDirection: { xs: "column", sm: "row" }` en todos los modales. Manejado por `FiltroDialog`/`SortDialog`. | ✅ |
| 6 | **Responsive header** | Layout responsive con `flexWrap: "wrap"`, buscador `flex: "1 1 100%"`, Filtrar+Ordenar 50/50, Crear 100% abajo en mobile. Buscador ocultable vía `mostrarBusqueda`. Manejado por `TablaHeader`. | ✅ |
| 7 | **Indicadores activos** | Chips de filtro/sort activos + botón "Limpiar todo" debajo del header. Manejado por `TablaHeader`. | ✅ |
| 8 | **Accesibilidad** | `aria-hidden="true"` en iconos decorativos, `aria-label="Cerrar"` en close buttons, render condicional (`{cond && <Componente>}`) en lugar de `display: none`. Aplicado en `TablaHeader`, `FiltroDialog`, `SortDialog` y `FiltrosBuscador`. | ✅ |
| 9 | **`FiltrosBuscador.tsx`** | Actualizado con `size="small"` en botones, `aria-hidden` en iconos decorativos y `aria-label="Cerrar"` en close button para alinearlo con el estándar unificado. | ✅ |
