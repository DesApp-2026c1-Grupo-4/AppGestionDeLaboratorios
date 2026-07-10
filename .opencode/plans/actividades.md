# Pantalla de Actividades (Rol: Gestor)

## Objetivo

Crear una nueva pantalla accesible desde el menú de **Gestor** que permita **listar, crear, editar y eliminar (borrado lógico) actividades predefinidas**.

Cada actividad tiene un nombre, un laboratorio asignado, una descripción, y una lista de recursos (equipos, materiales, reactivos) con cantidades por defecto. El laboratorio es obligatorio para poder filtrar los equipos compatibles según el edificio.

---

## Endpoints existentes y faltantes

### Backend — `backend/src/modules/actividad/`

| Método | Endpoint | Estado | Descripción |
|--------|----------|--------|-------------|
| `GET` | `/actividades` | ✅ Existente | Lista todas las actividades con sus recursos |
| `GET` | `/actividades/:id` | ✅ Existente | Obtiene una actividad por ID |
| `POST` | `/actividades` | ❗ Crear | Crear nueva actividad |
| `PUT` | `/actividades/:id` | ❗ Crear | Actualizar actividad existente |
| `DELETE` | `/actividades/:id` | ❗ Crear | Borrado lógico (soft delete) |

### Frontend — `frontend/src/services/api.ts`

| Método | Estado | Descripción |
|--------|--------|-------------|
| `apiActividades.getAll()` | ✅ Existente | `GET /actividades` |
| `apiActividades.getById(id)` | ❗ Crear | `GET /actividades/:id` |
| `apiActividades.create(data)` | ❗ Crear | `POST /actividades` |
| `apiActividades.update(id, data)` | ❗ Crear | `PUT /actividades/:id` |
| `apiActividades.delete(id)` | ❗ Crear | `DELETE /actividades/:id` |

---

## Paso a paso

### 1. Backend — Crear endpoints faltantes

#### 1.1. Agregar DTOs de actividad

Crear `backend/src/modules/actividad/dto/actividad.dto.ts`:

```ts
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsNumber, IsArray, ValidateNested, Min } from 'class-validator';
import { Type } from 'class-transformer';

class ActividadRecursoDto {
  @ApiProperty({ description: 'ID del recurso' })
  @IsNumber()
  recursoId!: number;

  @ApiProperty({ description: 'ID del tipo (1=equipo, 2=material, 3=reactivo)' })
  @IsNumber()
  tipoId!: number;

  @ApiProperty({ description: 'Cantidad por defecto', example: 1 })
  @IsNumber()
  @Min(0.001)
  cantidad!: number;
}

export class CreateActividadDto {
  @ApiProperty({ description: 'Nombre de la actividad', example: 'Microscopía de Células' })
  @IsString()
  nombre!: string;

  @ApiPropertyOptional({ description: 'Descripción opcional' })
  @IsOptional()
  @IsString()
  descripcion?: string;

  @ApiProperty({ description: 'ID del laboratorio' })
  @IsNumber()
  laboratorioId!: number;

  @ApiProperty({ description: 'Recursos asociados', type: [ActividadRecursoDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ActividadRecursoDto)
  recursos!: ActividadRecursoDto[];
}

export class UpdateActividadDto {
  @ApiPropertyOptional({ description: 'Nombre de la actividad' })
  @IsOptional()
  @IsString()
  nombre?: string;

  @ApiPropertyOptional({ description: 'Descripción opcional' })
  @IsOptional()
  @IsString()
  descripcion?: string;

  @ApiProperty({ description: 'ID del laboratorio' })
  @IsNumber()
  laboratorioId!: number;

  @ApiPropertyOptional({ description: 'Recursos asociados (reemplaza los existentes)' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ActividadRecursoDto)
  recursos?: ActividadRecursoDto[];
}
```

> **Nota:** El `laboratorioId` es obligatorio en ambos DTOs — se necesita para poder filtrar los equipos compatibles según el edificio del laboratorio seleccionado.

#### 1.1.1. Middlewares del módulo

Agregar middlewares siguiendo el mismo patrón que `EquipoModule`:

- **`ActividadExistsMiddleware`**: Validar que la actividad existe en `PUT` y `DELETE`.
- **`ActividadLaboratorioIdMiddleware`**: Validar que el `laboratorioId` existe como laboratorio en `POST` y `PUT`.

Actualizar `actividad.module.ts`:

```ts
import {
  Module,
  MiddlewareConsumer,
  RequestMethod,
  Injectable,
} from '@nestjs/common';
import { TypeOrmModule, InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Actividad } from './actividad.entity';
import { ActividadRecurso } from './actividad-recurso.entity';
import { Laboratorio } from '../laboratorio/laboratorio.entity';
import { ActividadService } from './actividad.service';
import { ActividadController } from './actividad.controller';
import { ValidateEntityExistsMiddleware } from '../../common/middlewares/validate-entity-exists.middleware';
import { ValidateForeignKeyMiddleware } from '../../common/middlewares/validate-foreign-key.middleware';

@Injectable()
export class ActividadExistsMiddleware extends ValidateEntityExistsMiddleware<Actividad> {
  constructor(
    @InjectRepository(Actividad) actividadRepository: Repository<Actividad>,
  ) {
    super(actividadRepository, 'Actividad');
  }
}

@Injectable()
export class ActividadLaboratorioIdMiddleware extends ValidateForeignKeyMiddleware<Laboratorio> {
  constructor(
    @InjectRepository(Laboratorio) laboratorioRepository: Repository<Laboratorio>,
  ) {
    super(laboratorioRepository, 'laboratorioId', 'Laboratorio');
  }
}

@Module({
  imports: [
    TypeOrmModule.forFeature([Actividad, ActividadRecurso, Laboratorio]),
  ],
  providers: [
    ActividadService,
    ActividadExistsMiddleware,
    ActividadLaboratorioIdMiddleware,
  ],
  controllers: [ActividadController],
  exports: [ActividadService],
})
export class ActividadModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(ActividadLaboratorioIdMiddleware)
      .forRoutes(
        { path: 'actividades', method: RequestMethod.POST },
        { path: 'actividades/:id', method: RequestMethod.PUT },
      )
      .apply(ActividadExistsMiddleware)
      .forRoutes(
        { path: 'actividades/:id', method: RequestMethod.PUT },
        { path: 'actividades/:id', method: RequestMethod.DELETE },
      );
  }
}
```

#### 1.2. Agregar métodos en `actividad.service.ts`

```ts
async create(data: CreateActividadDto): Promise<Actividad> {
  const actividad = this.actividadRepository.create({
    nombre: data.nombre,
    descripcion: data.descripcion,
    laboratorioId: data.laboratorioId,
    recursos: data.recursos.map(r => ({
      recursoId: r.recursoId,
      tipoId: r.tipoId,
      cantidad: r.cantidad,
    })),
  });
  return this.actividadRepository.save(actividad);
}

async update(id: number, data: UpdateActividadDto): Promise<Actividad> {
  const actividad = await this.findOne(id);
  if (data.nombre !== undefined) actividad.nombre = data.nombre;
  if (data.descripcion !== undefined) actividad.descripcion = data.descripcion;
  // laboratorioId siempre se actualiza (es obligatorio en ambos DTOs)
  actividad.laboratorioId = data.laboratorioId;

  if (data.recursos !== undefined) {
    // Eliminar recursos existentes y reemplazar
    if (actividad.recursos?.length) {
      await this.actividadRecursoRepository.remove(actividad.recursos);
    }
    actividad.recursos = data.recursos.map(r => ({
      recursoId: r.recursoId,
      tipoId: r.tipoId,
      cantidad: r.cantidad,
    })) as ActividadRecurso[];
  }
  return this.actividadRepository.save(actividad);
}

async softDelete(id: number): Promise<void> {
  const actividad = await this.findOne(id);
  await this.actividadRepository.softRemove(actividad);
}
```

> **Nota:** El método `findOne` ya existe, solo hay que asegurarse de que cargue la relación `recursos`.

#### 1.3. Agregar endpoints en `actividad.controller.ts`

> Todos los endpoints nuevos deben incluir decoradores Swagger (`@ApiOperation`, `@ApiResponse`, `@ApiBody`, `@ApiParam` según corresponda) siguiendo el mismo estilo que los endpoints existentes.

```ts
@Post()
@ApiOperation({ summary: 'Crear una nueva actividad predefinida' })
@ApiResponse({ status: 201, description: 'Actividad creada' })
@ApiBody({ type: CreateActividadDto })
async create(@Body() dto: CreateActividadDto): Promise<Actividad> {
  return this.actividadService.create(dto);
}

@Put(':id')
@ApiOperation({ summary: 'Actualizar una actividad existente' })
@ApiResponse({ status: 200, description: 'Actividad actualizada' })
@ApiResponse({ status: 404, description: 'Actividad no encontrada' })
async update(@Param('id') id: string, @Body() dto: UpdateActividadDto): Promise<Actividad> {
  return this.actividadService.update(+id, dto);
}

@Delete(':id')
@HttpCode(HttpStatus.NO_CONTENT)
@ApiOperation({ summary: 'Eliminar una actividad (borrado lógico)' })
@ApiResponse({ status: 204, description: 'Actividad eliminada' })
@ApiResponse({ status: 404, description: 'Actividad no encontrada' })
async delete(@Param('id') id: string): Promise<void> {
  return this.actividadService.softDelete(+id);
}
```

#### 1.4. Actualizar `actividad.service.ts` — `findOne` debe incluir `laboratorio`

```ts
async findOne(id: number): Promise<Actividad> {
  const actividad = await this.actividadRepository.findOne({
    where: { id },
    relations: ['recursos', 'laboratorio'],
  });
  if (!actividad) {
    throw new NotFoundException(`Actividad con ID ${id} no encontrada`);
  }
  return actividad;
}
```

---

### 2. Frontend — Agregar métodos en `api.ts`

```ts
export const apiActividades = {
  getAll: () => api.get<Actividad[]>('/actividades').then(r => r.data),
  getById: (id: number) => api.get<Actividad>(`/actividades/${id}`).then(r => r.data),
  create: (data: CreateActividadPayload) =>
    api.post<Actividad>('/actividades', data).then(r => r.data),
  update: (id: number, data: UpdateActividadPayload) =>
    api.put<Actividad>(`/actividades/${id}`, data).then(r => r.data),
  delete: (id: number) =>
    api.delete<void>(`/actividades/${id}`).then(r => r.data),
};
```

Crear tipos en `types.ts`:

```ts
export interface ActividadRecursoPayload {
  recursoId: number;
  tipoId: number;
  cantidad: number;
}

export interface CreateActividadPayload {
  nombre: string;
  descripcion?: string;
  laboratorioId: number;
  recursos: ActividadRecursoPayload[];
}

export interface UpdateActividadPayload {
  nombre?: string;
  descripcion?: string;
  laboratorioId: number;
  recursos?: ActividadRecursoPayload[];
}
```

---

### 3. Frontend — Crear hook `useActividades`

Crear `frontend/src/hooks/useActividades.ts` con:

- **`inicializar()`**: Carga `apiActividades.getAll()`, más laboratorios y recursos agrupados (para el formulario).
- **`crearActividad(data)`**: Llama a `apiActividades.create(data)`, snackbar de éxito, refresca.
- **`editarActividad(id, data)`**: Llama a `apiActividades.update(id, data)`, snackbar de éxito, refresca.
- **`eliminarActividad(id)`**: Llama a `apiActividades.delete(id)`, snackbar de éxito, refresca.
- Estados: `loading`, `actividades`, `laboratorios`, `recursosAgrupados`.

---

### 4. Frontend — Crear página `ListaActividades`

Crear `frontend/src/pages/ListaActividades.tsx`

Sigue el patrón de `GestionRecursos.tsx`:

- Layout responsive: `maxWidth: 1100`, `px: { xs: 2, sm: 3 }`, `py: 4`.
- Header con `AssignmentOutlined` icon, título "Actividades" y subtítulo.
- Botón "Nueva Actividad" que navega a `/actividades/nueva`.
- **Tabla** con columnas:
  - Nombre
  - Laboratorio asignado (o "Sin laboratorio")
  - Acciones: Editar, Eliminar
- **Mobile**: vista responsive en cards con mismo patrón que `GestionRecursos/EquiposTabla.tsx`.
- **Modal de confirmación** al eliminar: reutilizar `DeleteDialog` de `GestionRecursos`.
- Usar `useSnackbar` para notificaciones.

```tsx
export function ListaActividades() {
  const navigate = useNavigate();
  const { mostrarSnackbar } = useSnackbar();
  const {
    loading, inicializar, actividades, laboratorios, eliminarActividad,
  } = useActividades();

  useEffect(() => { inicializar(); }, [inicializar]);

  const [deleteTarget, setDeleteTarget] = useState<Actividad | null>(null);

  const handleEliminar = async () => {
    if (!deleteTarget) return;
    await eliminarActividad(deleteTarget.id);
    setDeleteTarget(null);
    mostrarSnackbar(`Actividad "${deleteTarget.nombre}" eliminada`, "success");
  };

  // ... (mismo patrón de tabla responsive que GestionRecursos)
}
```

---

### 5. Frontend — Crear página `FormActividad`

Crear `frontend/src/pages/FormActividad.tsx`

#### 5.1. Estructura

- Ruta: `/actividades/nueva` (crear) y `/actividades/:id/editar` (editar).
- Si recibe `id` en URL, precarga los datos de la actividad vía `apiActividades.getById(id)`.
- Layout: `Container maxWidth="md"`, `Paper` con padding, mismo estilo que `FormPedido.tsx`.

#### 5.2. Formulario (reutilizando componentes)

| Campo | Componente | Notas |
|-------|-----------|-------|
| Nombre | `TextField` | Obligatorio |
| Descripción | `TextField` multiline | Opcional |
| Laboratorio | `Select` (reutilizar patrón de `InformacionPedido.tsx`) | Obligatorio. Al seleccionar, validar equipos compatibles con el edificio del laboratorio |
| Equipos | `SeccionRecursosForm` + `ModalAgregarRecurso` | Reutilizar directamente de `FormPedidoYEditarPedido/` |
| Materiales | `SeccionRecursosForm` + `ModalAgregarRecurso` | Reutilizar directamente |
| Reactivos | `SeccionRecursosForm` + `ModalAgregarRecurso` | Reutilizar directamente |

#### 5.3. Hook `useRecursosActividadForm`

Crear o adaptar un hook similar a `useRecursosForm.ts` pero **sin validación de stock** (`validarStock: false`). La lógica de field arrays (append, remove, update) es la misma.

Diferencias clave con `useRecursosForm`:
- No valida stock al agregar recursos.
- No valida stock al editar cantidades.
- Mantiene validación de no duplicados y cantidad >= 1.
- El tipo de formulario es propio (`FormActividadValues`) no el de pedido.

#### 5.4. Validación de compatibilidad de equipos con laboratorio

Cuando se selecciona un laboratorio, se deben filtrar los equipos disponibles para mostrar solo aquellos que pertenecen al mismo edificio que el laboratorio seleccionado.

Usar endpoint existente: `GET /equipos/edificio/:edificioId` (`apiEquipos.getByEdificio(edificioId)`).

En el `SeccionRecursosForm` de equipos, pasar solo los equipos filtrados como `recursosDisponibles`.

**El botón "Agregar equipos" debe estar bloqueado si no hay laboratorio seleccionado**, mostrando el mismo mensaje informativo que en `SeccionRecursosForm` (`agregarDisabled` + `agregarDisabledMessage`), tal como se hace en `FormPedido.tsx` con la sección de equipos:

```tsx
<SeccionRecursosForm
  ...
  agregarDisabled={!laboratorioSeleccionado}
  agregarDisabledMessage="Seleccioná un laboratorio para ver los equipos disponibles"
/>
```

**Importante:** Al cambiar de laboratorio, si ya hay equipos agregados que no pertenecen al nuevo edificio, se deben eliminar automáticamente y mostrar un snackbar informativo, exactamente como se hace en `FormPedido.tsx` con el callback `handleEquiposNoDisponiblesRemovidos`:

```ts
const handleEquiposNoCompatiblesRemovidos = useCallback(() => {
  mostrarSnackbar("Se eliminaron equipos no compatibles con el nuevo laboratorio.", "error");
}, [mostrarSnackbar]);

const handleLaboratorioChange = (nuevoLaboratorioId: number) => {
  setValue("laboratorioId", nuevoLaboratorioId);

  const lab = laboratorios.find(l => l.id === nuevoLaboratorioId);
  if (!lab) return;

  // Filtrar equipos actuales: solo los que pertenecen al edificio del nuevo laboratorio
  const equiposActuales = getValues("equipos");
  const equiposEnEdificio = equiposPorEdificio[lab.edificio_id] ?? [];
  const equiposCompatibles = equiposActuales.filter(eq =>
    equiposEnEdificio.some((e: { recursoId: number }) => e.recursoId === eq.recursoId)
  );

  if (equiposCompatibles.length < equiposActuales.length) {
    setValue("equipos", equiposCompatibles);
    handleEquiposNoCompatiblesRemovidos();
  }
};
```

#### 5.4.1. `laboratorioId` obligatorio en el formulario

El campo laboratorio es obligatorio. Validar en `onSubmit` igual que en `FormPedido`.

```ts
if (!data.laboratorioId || data.laboratorioId === 0) {
  mostrarSnackbar("Debe seleccionar un laboratorio", "error");
  return;
}
```

#### 5.5. Validación de recursos obligatorios

Al menos una sección (equipos, materiales o reactivos) debe tener al menos un item. Validar en `onSubmit`:

```ts
const tieneRecursos =
  data.equipos.length > 0 ||
  data.materiales.length > 0 ||
  data.reactivos.length > 0;

if (!tieneRecursos) {
  mostrarSnackbar("La actividad debe tener al menos un recurso asignado", "error");
  return;
}
```

#### 5.6. Envío

Mapear los recursos al payload esperado por el backend:

```ts
const recursos: ActividadRecursoPayload[] = [
  ...data.equipos.map(e => ({ recursoId: e.recursoId, tipoId: 1, cantidad: e.cantidad })),
  ...data.materiales.map(m => ({ recursoId: m.recursoId, tipoId: 2, cantidad: m.cantidad })),
  ...data.reactivos.map(r => ({ recursoId: r.recursoId, tipoId: 3, cantidad: r.cantidad })),
];
```

---

### 6. Frontend — Agregar rutas en `App.tsx`

```tsx
import { ListaActividades } from "./pages/ListaActividades";
import { FormActividad } from "./pages/FormActividad";

// Dentro de <Route element={<AppLayout />}>
<Route
  path="/actividades"
  element={
    <ProtectedRoute allowedRoles="Gestor">
      <ListaActividades />
    </ProtectedRoute>
  }
/>
<Route
  path="/actividades/nueva"
  element={
    <ProtectedRoute allowedRoles="Gestor">
      <FormActividad />
    </ProtectedRoute>
  }
/>
<Route
  path="/actividades/:id/editar"
  element={
    <ProtectedRoute allowedRoles="Gestor">
      <FormActividad />
    </ProtectedRoute>
  }
/>
```

---

### 7. Frontend — Agregar item en `Navbar.tsx`

En el bloque de `menuItems` para rol `Gestor` (Navbar.tsx), agregar:

```tsx
{ text: 'Actividades', href: '/actividades', icon: <AssignmentOutlinedIcon /> },
```

---

### 8. Resumen de archivos a crear/modificar

| Archivo | Acción |
|---------|--------|
| `backend/src/modules/actividad/dto/actividad.dto.ts` | **Crear** — DTOs `CreateActividadDto`, `UpdateActividadDto` |
| `backend/src/modules/actividad/actividad.service.ts` | **Modificar** — agregar `create()`, `update()`, `softDelete()`. Actualizar `findOne()` con relación `laboratorio`. Inyectar `ActividadRecurso` repository. |
| `backend/src/modules/actividad/actividad.controller.ts` | **Modificar** — agregar `POST`, `PUT`, `DELETE` |
| `backend/src/modules/actividad/actividad.module.ts` | **Modificar** — agregar middlewares, importar `ActividadRecurso` y `Laboratorio` en `TypeOrmModule.forFeature` |
| `frontend/src/types.ts` | **Modificar** — agregar `ActividadRecursoPayload`, `CreateActividadPayload`, `UpdateActividadPayload` |
| `frontend/src/services/api.ts` | **Modificar** — agregar `getById`, `create`, `update`, `delete` a `apiActividades` |
| `frontend/src/hooks/useActividades.ts` | **Crear** — hook con lógica CRUD y estados |
| `frontend/src/hooks/useRecursosActividadForm.ts` | **Crear** — hook para field arrays de recursos sin validación de stock |
| `frontend/src/pages/ListaActividades.tsx` | **Crear** — lista de actividades con tabla responsive + DeleteDialog |
| `frontend/src/pages/FormActividad.tsx` | **Crear** — formulario crear/editar actividad |
| `frontend/src/App.tsx` | **Modificar** — agregar rutas `/actividades`, `/actividades/nueva`, `/actividades/:id/editar` |
| `frontend/src/components/Navbar.tsx` | **Modificar** — agregar item "Actividades" en menú de Gestor |

---

## Componentes reutilizados

| Componente | De dónde | Uso |
|-----------|----------|-----|
| `SeccionRecursosForm` | `FormPedidoYEditarPedido/SeccionRecursosForm.tsx` | Secciones de equipos, materiales, reactivos |
| `ModalAgregarRecurso` | `FormPedidoYEditarPedido/ModalAgregarRecurso.tsx` | Modal para agregar recursos |
| `DeleteDialog` | `GestionRecursos/DeleteDialog.tsx` | Confirmación al eliminar actividad |
| `FiltrosBuscador` | `GestionRecursos/FiltrosBuscador.tsx` | Búsqueda y filtros en la tabla (opcional) |
| `useSnackbar` | `hooks/useSnackbar.ts` | Notificaciones |
| Patrón de tabla responsive | `GestionRecursos/EquiposTabla.tsx` | Tabla desktop + cards mobile |
| Patrón de layout de página | `GestionRecursos.tsx` | Header, maxWidth, espaciados |

---

## Tests

### Backend

| Archivo | Test | Descripción |
|---------|------|-------------|
| `backend/src/modules/actividad/actividad.service.spec.ts` | `create` — éxito | Crea actividad con recursos correctamente |
| | `create` — error si falta laboratorio | Rechaza si no se envía `laboratorioId` |
| | `update` — reemplaza recursos | Elimina recursos viejos y crea los nuevos |
| | `softDelete` — borrado lógico | Marca `deletedAt` sin eliminar físicamente |
| | `softDelete` — error si no existe | 404 si la actividad no existe |
| `backend/src/modules/actividad/actividad.controller.spec.ts` | `POST /actividades` | Responde 201 |
| | `PUT /actividades/:id` | Responde 200 |
| | `DELETE /actividades/:id` | Responde 204 |

### Frontend

| Archivo | Test | Descripción |
|---------|------|-------------|
| `frontend/src/test/pages/ListaActividades.test.tsx` | Renderiza tabla con actividades | Muestra nombre, laboratorio y acciones |
| | Botón eliminar abre modal | `DeleteDialog` se muestra al hacer clic |
| | Confirmar eliminación | Llama a `apiActividades.delete(id)` y refresca |
| | Vista mobile con cards | Muestra cards en lugar de tabla |
| `frontend/src/test/pages/FormActividad.test.tsx` | Renderiza formulario en modo crear | Campos visibles y vacíos |
| | Renderiza formulario en modo editar | Campos precargados con datos de la actividad |
| | Validación de nombre obligatorio | No envía si nombre está vacío |
| | Validación de laboratorio obligatorio | No envía si no hay laboratorio seleccionado |
| | Validación de al menos un recurso | No envía si las 3 secciones están vacías |
| | Bloqueo de botón agregar equipos | Deshabilitado si no hay laboratorio |
| | Cambio de laboratorio elimina equipos no compatibles | Snackbar se muestra y equipos se filtran |
| | Crear actividad exitosa | Llama a `apiActividades.create` con payload correcto |
| | Editar actividad exitosa | Llama a `apiActividades.update` con payload correcto |

---

## Diagrama de rutas

```
GestorHome (/gestor)
  ├── /actividades          →  ListaActividades (NUEVO)
  │     ├── /actividades/nueva     →  FormActividad (NUEVO) — crear
  │     └── /actividades/:id/editar → FormActividad (NUEVO) — editar
  ├── /pedidos              (existente)
  ├── /gestion-recursos     (existente)
  └── ...
```

---

## Notas

- El borrado es lógico (soft delete) — la entidad `Actividad` ya tiene `@DeleteDateColumn`.
- Al editar una actividad, `PUT /actividades/:id` reemplaza completamente los recursos (borra los existentes y crea los nuevos).
- El formulario de actividad NO valida stock. Solo valida:
  - Nombre obligatorio.
  - Laboratorio obligatorio (para filtrar equipos compatibles por edificio).
  - Al menos un recurso en alguna sección.
  - Equipos compatibles con el edificio del laboratorio seleccionado.
- La validación de equipos compatibles se hace con `GET /equipos/edificio/:edificioId` al seleccionar un laboratorio.
