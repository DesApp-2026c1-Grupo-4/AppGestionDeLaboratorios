# Plan: Mejorar GestionUsuarios — filtros, orden y estilo tipo ListaPedidos

## Objetivo

Llevar `GestionUsuarios` al mismo nivel visual y funcional de `ListaPedidos`:
mismo header (back + título + botones Filtrar/Ordenar), active chips,
diálogos de filtro y orden, y ordenamiento client-side.

---

## 1. Cambios en `GestionUsuarios.tsx`

### a) Header — mismo estilo que ListaPedidos

```
[ ← Volver al inicio ]

[Administrar Personas]              [+ Crear Usuario] [Filtrar] [Ordenar]
```

- Reemplazar el `Box` con `justifyContent: "space-between"` actual por la estructura exacta de ListaPedidos.
- Botón "Filtrar" con `FilterListIcon`, `variant="outlined"`, `textTransform: "none"`
- Botón "Ordenar" con `SortIcon`, `variant="outlined"`, `textTransform: "none"`, `color={haySortActivo ? "primary" : "inherit"}`

### b) Estado nuevo

```typescript
// Filters
const [filtroRol, setFiltroRol] = useState<string>("");
const [filtroEstado, setFiltroEstado] = useState<string>(""); // "activo" | "inactivo" | ""

// Sort
const [sortField, setSortField] = useState<SortField>("creadoEn");
const [sortDirection, setSortDirection] = useState<SortDirection>("asc");

// Modals
const [filterModalOpen, setFilterModalOpen] = useState(false);
const [sortModalOpen, setSortModalOpen] = useState(false);

// Focus restoration
const lastActiveRef = useRef<HTMLElement | null>(null);

// Helpers
const haySortActivo = sortField !== "creadoEn" || sortDirection !== "asc";
const hayFiltrosActivos = !!filtroRol || !!filtroEstado;
```

### c) Filtrado de datos (client-side)

Combinar búsqueda por texto + filtros de rol/estado:

```typescript
const filtrados = useMemo(() => {
  return usuarios.filter(u => {
    // Búsqueda por texto
    const searchMatch = `${u.nombre} ${u.apellido} ${u.email}`
      .toLowerCase().includes(search.toLowerCase());
    // Filtro por rol
    const rolMatch = !filtroRol || u.rol === filtroRol;
    // Filtro por estado
    const estadoMatch = !filtroEstado ||
      (filtroEstado === "activo" && u.activo) ||
      (filtroEstado === "inactivo" && !u.activo);
    return searchMatch && rolMatch && estadoMatch;
  });
}, [usuarios, search, filtroRol, filtroEstado]);
```

### d) Ordenamiento client-side

```typescript
const ordenados = useMemo(() => {
  const sorted = [...filtrados];
  sorted.sort((a, b) => {
    let cmp = 0;
    switch (sortField) {
      case "nombre":
        cmp = `${a.apellido} ${a.nombre}`.localeCompare(`${b.apellido} ${b.nombre}`);
        break;
      case "apellido":
        cmp = a.apellido.localeCompare(b.apellido);
        break;
      case "rol":
        cmp = a.rol.localeCompare(b.rol);
        break;
      case "estado":
        cmp = Number(b.activo) - Number(a.activo);
        break;
      case "creadoEn":
        cmp = a.creadoEn.localeCompare(b.creadoEn);
        break;
    }
    return sortDirection === "asc" ? cmp : -cmp;
  });
  return sorted;
}, [filtrados, sortField, sortDirection]);
```

### e) Active chips row

```tsx
{(hayFiltrosActivos || haySortActivo) && (
  <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
    {filtroRol && (
      <Chip label={`Rol: ${filtroRol}`} color="primary" variant="outlined"
        onDelete={() => setFiltroRol("")} size="small" />
    )}
    {filtroEstado && (
      <Chip label={`Estado: ${filtroEstado === "activo" ? "Activo" : "Inactivo"}`}
        color="primary" variant="outlined"
        onDelete={() => setFiltroEstado("")} size="small" />
    )}
    {haySortActivo && (
      <Chip
        label={`Orden: ${fieldLabels[sortField]} ${sortDirection === "asc" ? "↑" : "↓"}`}
        color="secondary" variant="outlined"
        onDelete={() => { setSortField("creadoEn"); setSortDirection("asc"); }}
        size="small"
      />
    )}
    <Chip label="Limpiar todo" onClick={() => {
      setFiltroRol(""); setFiltroEstado("");
      setSortField("creadoEn"); setSortDirection("asc");
    }} size="small" />
  </Box>
)}
```

### f) Diálogos con key prop + focus restoration

```tsx
<FiltroUsuariosDialog
  key={`${filterModalOpen}-${filtroRol}-${filtroEstado}`}
  open={filterModalOpen}
  onClose={() => setFilterModalOpen(false)}
  onApply={(rol, estado) => { setFiltroRol(rol ?? ""); setFiltroEstado(estado ?? ""); setFilterModalOpen(false); }}
  onClear={() => { setFiltroRol(""); setFiltroEstado(""); }}
  initialRol={filtroRol}
  initialEstado={filtroEstado}
  lastActiveElementRef={lastActiveRef}
/>

<OrdenarUsuariosDialog
  key={`sort-${sortField}-${sortDirection}`}
  open={sortModalOpen}
  onClose={() => setSortModalOpen(false)}
  onApply={(config) => { setSortField(config.field); setSortDirection(config.direction); setSortModalOpen(false); }}
  onClear={() => { setSortField("creadoEn"); setSortDirection("asc"); }}
  initialField={sortField}
  initialDirection={sortDirection}
  lastActiveElementRef={lastActiveRef}
/>
```

### g) Limpiar al abrir modales (focus restoration)

```typescript
const handleAbrirFiltros = () => {
  lastActiveRef.current = document.activeElement as HTMLElement | null;
  setFilterModalOpen(true);
};

const handleAbrirSort = () => {
  lastActiveRef.current = document.activeElement as HTMLElement | null;
  setSortModalOpen(true);
};
```

### h) Pasar datos ordenados a UserTable

```tsx
<UserTable usuarios={ordenados} ... />
```

---

## 2. Nuevo: `components/UserManagement/FiltroUsuariosDialog.tsx`

Sigue el patrón exacto de `FiltroPedidosDialog.tsx`:

```
Props: { open, onClose, onApply(rol?, estado?), onClear?,
         initialRol?, initialEstado?, lastActiveElementRef? }

Estado interno:
  const [rolInput, setRolInput] = useState(initialRol ?? "");
  const [estadoInput, setEstadoInput] = useState(initialEstado ?? "");

UI:
  <Dialog fullWidth maxWidth="xs">
    <DialogTitle>Filtrar usuarios</DialogTitle>
    <Divider />
    <DialogContent>
      <FormControl component="fieldset">
        <FormLabel>Rol</FormLabel>
        <RadioGroup value={rolInput} onChange={e => setRolInput(e.target.value)}>
          <FormControlLabel value="Docente" control={<Radio />} label="Docente" />
          <FormControlLabel value="Mantenimiento" control={<Radio />} label="Mantenimiento" />
          <FormControlLabel value="Gestor" control={<Radio />} label="Gestor" />
        </RadioGroup>
      </FormControl>
      <Divider sx={{ my: 2 }} />
      <FormControl component="fieldset">
        <FormLabel>Estado</FormLabel>
        <RadioGroup value={estadoInput} onChange={e => setEstadoInput(e.target.value)}>
          <FormControlLabel value="activo" control={<Radio />} label="Activo" />
          <FormControlLabel value="inactivo" control={<Radio />} label="Inactivo" />
        </RadioGroup>
      </FormControl>
    </DialogContent>
    <Divider />
    <DialogActions>
      <Button onClick={onClose}>Cancelar</Button>
      <Button onClick={() => { setRolInput(""); setEstadoInput(""); onClear?.(); }}>Limpiar</Button>
      <Button onClick={() => onApply(rolInput || undefined, estadoInput || undefined)}
              variant="contained" disabled={!rolInput && !estadoInput}>
        Aplicar
      </Button>
    </DialogActions>
  </Dialog>
```

---

## 3. Nuevo: `components/UserManagement/OrdenarUsuariosDialog.tsx`

```
Tipos exportados:
  type SortField = "nombre" | "apellido" | "rol" | "estado" | "creadoEn";
  type SortDirection = "asc" | "desc";
  interface SortConfig { field: SortField; direction: SortDirection; }

Props: { open, onClose, onApply(config), onClear?,
         initialField?, initialDirection?, lastActiveElementRef? }

Estado interno: field, direction

fieldLabels = {
  nombre: "Nombre",
  apellido: "Apellido",
  rol: "Rol",
  estado: "Estado",
  creadoEn: "Creación",
};

UI:
  <Dialog fullWidth maxWidth="xs">
    <DialogTitle>Ordenar usuarios</DialogTitle>
    <Divider />
    <DialogContent>
      <FormControl component="fieldset">
        <FormLabel>Ordenar por</FormLabel>
        <RadioGroup value={field} onChange={e => setField(e.target.value as SortField)}>
          {Object.entries(fieldLabels).map(([value, label]) => (
            <FormControlLabel key={value} value={value} control={<Radio />} label={label} />
          ))}
        </RadioGroup>
      </FormControl>
      <Divider sx={{ my: 2 }} />
      <FormControl component="fieldset">
        <FormLabel>Dirección</FormLabel>
        <RadioGroup value={direction} onChange={e => setDirection(e.target.value as SortDirection)}>
          <FormControlLabel value="asc" control={<Radio />} label="Ascendente (A-Z)" />
          <FormControlLabel value="desc" control={<Radio />} label="Descendente (Z-A)" />
        </RadioGroup>
      </FormControl>
    </DialogContent>
    <Divider />
    <DialogActions>
      <Button onClick={onClose}>Cancelar</Button>
      <Button onClick={() => { setField("creadoEn"); setDirection("asc"); onClear?.(); }}>Limpiar</Button>
      <Button onClick={handleAplicar} variant="contained" startIcon={<SortIcon />}>Ordenar</Button>
    </DialogActions>
  </Dialog>
```

---

## 4. Actualizar barrel: `components/UserManagement/index.ts`

Exportar los dos nuevos componentes:

```typescript
export { UserTable } from "./UserTable";
export { UserFormDialog } from "./UserFormDialog";
export { FiltroUsuariosDialog } from "./FiltroUsuariosDialog";
export { OrdenarUsuariosDialog } from "./OrdenarUsuariosDialog";
```

---

## 5. Consideraciones de estilo (ListaPedidos)

| Elemento | GestionUsuarios actual | ListaPedidos style |
|----------|----------------------|-------------------|
| Back button | ✅ `startIcon={<ArrowBack />}` | ✅ Same |
| Título | `variant="h5"` | `variant="h4"` → **cambiar a h4** |
| Botón Crear | `variant="contained" startIcon={<AddIcon />}` | **Mover** a la derecha del título |
| Botones acción | Solo Crear | Crear + Filtrar + Ordenar |
| Active chips | ❌ No existe | **Agregar** chips row |
| Responsive | Solo desktop | **Copiar** patrón md-block / xs-none |
| TableHead bg | `grey.50` | `primary.main` con texto blanco (**opcional**, discutir) |

**Decisión:** Adoptar el estilo de `ListaPedidos` donde sea coherente. La tabla puede mantener `grey.50` o adoptar `primary.main` como ListaPedidos. Sugiero mantener `grey.50` (más suave) a menos que el usuario pida explícitamente el primary.main.

---

## 6. Archivos afectados

| Archivo | Acción |
|---------|--------|
| `pages/GestionUsuarios.tsx` | **Modificar**: header, estado, filtros, sort, chips, responsive layout |
| `components/UserManagement/FiltroUsuariosDialog.tsx` | **Crear** |
| `components/UserManagement/OrdenarUsuariosDialog.tsx` | **Crear** |
| `components/UserManagement/index.ts` | **Modificar**: exportar nuevos componentes |

---

## 7. Resumen del flujo

```
[ ← Volver al inicio ]

[Administrar Personas]              [+ Crear] [Filtrar] [Ordenar]

[Rol: Docente] [Estado: Activo] [Orden: Nombre ↑] [Limpiar todo]

[Buscar...]

UserTable (ordenada por sortField/sortDirection)
```

- `search` + `filtroRol` + `filtroEstado` → `useMemo` filtrado
- `filtrados` + `sortField` + `sortDirection` → `useMemo` ordenado
- `ordenados` → `UserTable`
- Cada chip se borra individualmente o con "Limpiar todo"
