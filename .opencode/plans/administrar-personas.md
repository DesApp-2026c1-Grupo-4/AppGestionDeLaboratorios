# Plan — Administrar Personas

## Objetivo

Agregar sección **Administrar Personas** para que un **Gestor** pueda crear, listar, buscar, editar y activar/desactivar usuarios, minimizando cambios en backend, frontend y BD.

---

## 1. Backend — Entidad `Usuario`

### Solo agregar 3 columnas a `usuario.entity.ts`

```typescript
@Column({ length: 255 })
nombre!: string;

@Column({ length: 255 })
apellido!: string;

@Column({ default: true })
activo!: boolean;
```

Sin cambios en: `email`, `password`, `rol`, `docenteId`, `personalMantenimientoId`, `gestorNombre`, `creadoEn`.  
Sin `updatedAt`. Sin migraciones.

### Seed

**Sin cambios.** El seed corre con `dropSchema: true`. Los usuarios seed existentes se crean vía `repository.save()` (no vía DTO/service). Al agregar columnas con `default` o `nullable`, TypeORM las maneja.  
Los usuarios seed legacy tendrán `nombre=''`, `apellido=''`, `activo=true`.

---

## 2. Backend — DTOs

### `create-usuario.dto.ts` (reemplazar)

```typescript
export class CreateUsuarioDto {
  @IsString() @IsNotEmpty()        nombre!: string;
  @IsString() @IsNotEmpty()        apellido!: string;
  @IsEmail() @IsNotEmpty()         email!: string;
  @IsString() @MinLength(6)        password!: string;
  @IsIn(['Docente','Mantenimiento','Gestor']) rol!: UsuarioRol;
}
```

### `update-usuario.dto.ts` (nuevo)

```typescript
export class UpdateUsuarioDto {
  @IsString() @IsOptional()        nombre?: string;
  @IsString() @IsOptional()        apellido?: string;
  @IsEmail() @IsOptional()         email?: string;
  @IsIn(['Docente','Mantenimiento','Gestor']) @IsOptional() rol?: string;
  @IsBoolean() @IsOptional()       activo?: boolean;
}
```

---

## 3. Backend — `UsuarioService`

Ya existen: `findAll()`, `findOne()`, `findByEmail()`, `create()`, `update()`, `delete()`.

Solo agregar:

```typescript
async updateStatus(id: number, activo: boolean): Promise<Usuario> {
  const user = await this.findOne(id);
  if (!user) throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
  await this.usuarioRepository.update(id, { activo });
  return (await this.findOne(id))!;
}
```

Ajustar `create()` para nuevo DTO (solo cambia el tipado, la lógica de bcrypt se mantiene).

---

## 4. Backend — `UsuarioController` (nuevo)

| Método | Ruta | Body | Respuesta |
|--------|------|------|-----------|
| `GET` | `/usuarios` | — | `Usuario[]` |
| `GET` | `/usuarios/:id` | — | `Usuario` |
| `POST` | `/usuarios` | `CreateUsuarioDto` | `Usuario` (sin password) |
| `PUT` | `/usuarios/:id` | `UpdateUsuarioDto` | `Usuario` |
| `PATCH` | `/usuarios/:id/status` | `{ activo: boolean }` | `Usuario` |

**Protección:** Validar `req.user.rol === 'Gestor'` en cada handler (sin role guard).

---

## 5. Backend — `UsuarioModule`

Agregar `controllers: [UsuarioController]`.

---

## 6. Frontend — API (`api.ts`)

```typescript
export const apiUsuarios = {
  getAll:    ()                          => api.get<UsuarioAdmin[]>('/usuarios').then(r => r.data),
  create:    (data: CreateUsuarioPayload) => api.post<UsuarioAdmin>('/usuarios', data).then(r => r.data),
  update:    (id: number, data)           => api.put<UsuarioAdmin>(`/usuarios/${id}`, data).then(r => r.data),
  updateStatus: (id: number, activo: boolean) =>
               api.patch<UsuarioAdmin>(`/usuarios/${id}/status`, { activo }).then(r => r.data),
};
```

Interfaces nuevas en `types.ts`:

```typescript
export interface UsuarioAdmin {
  id: number; nombre: string; apellido: string; email: string;
  rol: string; activo: boolean; creadoEn: string;
}

export interface CreateUsuarioPayload {
  nombre: string; apellido: string; email: string; password: string; rol: string;
}
```

---

## 7. Frontend — Página `pages/GestionUsuarios.tsx`

Estructura:

```
- BackButton + título
- Botón "+ Crear Usuario"
- TextField de búsqueda
- UserTable (componente)
- UserFormDialog (componente, crear/editar)
```

Estados: `usuarios[]`, `loading`, `search`, `formOpen`, `editUser`.

---

## 8. Frontend — `components/UserManagement/UserTable.tsx`

```tsx
<TableContainer component={Paper} variant="outlined">
  <Table size="small">
    <TableHead bgcolor="grey.50">
      Nombre | Apellido | Email | Rol | Estado | Acciones
    </TableHead>
    <TableBody>
      {filtered.map(u => (
        <TableRow hover>
          <td>{u.nombre}</td>
          <td>{u.apellido}</td>
          <td>{u.email}</td>
          <td><Chip label={u.rol} size="small" color="primary" variant="outlined" /></td>
          <td><Chip label={u.activo ? "Activo" : "Inactivo"} color={u.activo ? "success" : "error"} size="small" /></td>
          <td>
            <Tooltip title="Editar"><IconButton onClick={() => onEdit(u)}><EditIcon /></IconButton></Tooltip>
            <Tooltip title={u.activo ? "Desactivar" : "Activar"}>
              <IconButton onClick={() => onToggleStatus(u)}>
                {u.activo ? <VisibilityOffIcon /> : <VisibilityIcon />}
              </IconButton>
            </Tooltip>
          </td>
        </TableRow>
      ))}
    </TableBody>
  </Table>
</TableContainer>
```

Sin componente UserDetailsDialog separado. Sin UserStatusDialog separado — la activación/desactivación se maneja con confirmación directa vía Snackbar o confirm dialog inline.

---

## 9. Frontend — `components/UserManagement/UserFormDialog.tsx`

Sigue el patrón de `LaboratorioDialog.tsx`:

```
Props: { open, user (null=crear), onClose, onSave }

- wasOpen ref + setTimeout reset
- Estados: form (nombre, apellido, email, password, rol), errors, touched

Campos:
  [nombre         | apellido       ]
  [email]
  [password (solo creación)]
  [rol: Select (Docente/Mantenimiento)]
  [activo: Switch (solo edición, default true)]

Validaciones:
  - Todos requeridos (password solo en creación)
  - Email formato
  - Password min 6 chars (solo creación)
  - Confirm password match (solo creación)

Botones: [Cancelar] [Crear / Guardar cambios]
```

En creación: `password` + `confirmPassword` visibles.  
En edición: `password` oculto, `activo` visible.

---

## 10. Frontend — Routing (`App.tsx`)

```typescript
<Route
  path="/gestion-usuarios"
  element={
    <ProtectedRoute allowedRoles="Gestor">
      <GestionUsuarios />
    </ProtectedRoute>
  }
/>
```

---

## 11. Frontend — Navbar (`Navbar.tsx`)

Agregar item al bloque `Gestor`, después de "Gestión de Recursos":

```typescript
{ text: 'Administrar Personas', href: '/gestion-usuarios' }
```

---

## 12. Archivos finales

### Backend (6)

| Archivo | Acción |
|---------|--------|
| `usuario.entity.ts` | +3 columnas: `nombre`, `apellido`, `activo` |
| `create-usuario.dto.ts` | Reemplazar: solo `nombre,apellido,email,password,rol` |
| `update-usuario.dto.ts` | **Crear**: `nombre,apellido,email,rol,activo` (opcionales) |
| `usuario.service.ts` | +`updateStatus()`, ajustar `create()` al nuevo DTO |
| `usuario.controller.ts` | **Crear**: 5 endpoints |
| `usuario.module.ts` | +`controllers` |

### Frontend (6)

| Archivo | Acción |
|---------|--------|
| `pages/GestionUsuarios.tsx` | **Crear** |
| `components/UserManagement/UserTable.tsx` | **Crear** |
| `components/UserManagement/UserFormDialog.tsx` | **Crear** |
| `services/api.ts` | +`apiUsuarios` namespace |
| `types.ts` | +`UsuarioAdmin`, `CreateUsuarioPayload` |
| `App.tsx` | +ruta `/gestion-usuarios` |
| `Navbar.tsx` | +item "Administrar Personas" |

**Total: 12 archivos** (6 backend + 6 frontend).

---

## 13. Lo que NO se toca

- AuthService / JWT / login
- Docente entity / PersonalMantenimiento entity
- Seed
- Roles existentes
- Tablas existentes (solo se agregan columnas)
- `AppUser` / `AppUserRole` en `auth.ts`
- `create()` NO auto-crea registros Docente/Mantenimiento (queda `docenteId`/`personalMantenimientoId` como null)

---

## 14. Orden de implementación

1. `usuario.entity.ts` — agregar `nombre`, `apellido`, `activo`
2. `create-usuario.dto.ts` — reemplazar
3. `update-usuario.dto.ts` — crear
4. `usuario.service.ts` — +`updateStatus()`, ajustar creates
5. `usuario.controller.ts` — 5 endpoints
6. `usuario.module.ts` — registrar controller
7. `types.ts` — interfaces
8. `api.ts` — `apiUsuarios`
9. `UserTable.tsx` — tabla
10. `UserFormDialog.tsx` — formulario
11. `GestionUsuarios.tsx` — página
12. `Navbar.tsx` — item menú
13. `App.tsx` — ruta
