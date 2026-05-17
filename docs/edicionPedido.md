# Edición de Pedido - Especificación

## 1. Restricción de Estado

El pedido **solo puede ser editado** si su estado actual es `"Pendiente"`.

- Al cargar la página, verificar el estado del pedido.
- Si el estado no es `"Pendiente"`, mostrar un mensaje indicando que el pedido no puede ser editado y redirigir a la vista de detalle.
- La verificación debe realizarse tanto al cargar la página como antes de enviar los cambios.

---

## 2. Unificación de UI (Crear/Editar)

Las páginas de creación (`FormPedido`) y edición (`EdicionPedido`) comparten la misma UI y componentes. La única diferencia es que edición tiene datos precargados.

Ambas páginas utilizan:
- Componentes compartidos en `FormPedidoYEditarPedido/`
- Hook `useRecursosForm` para gestión de recursos
- Configuración común en `FormPedido/formPedidoConfig.ts`

### 2.1 Componentes Compartidos

```
frontend/src/components/FormPedidoYEditarPedido/
├── InformacionPedido.tsx       # Formulario de información general (modo crear/editar)
├── SeccionRecursosForm.tsx     # Sección de recursos con modal (para crear/editar)
└── ModalAgregarRecurso.tsx     # Modal para agregar recursos
```

### 2.2 Prop `modo` en InformacionPedido

```typescript
interface InformacionPedidoProps {
  modo: "crear" | "editar";
  // ... otras props
}
```

- **crear**: Campo docente es un Select
- **editar**: Campo docente es texto deshabilitado (solo lectura), se usa prop `nombreDocente`

---

## 3. Componente SeccionRecursosForm (Para Formularios)

**Ubicación:** `frontend/src/components/FormPedidoYEditarPedido/SeccionRecursosForm.tsx`

Para uso en `FormPedido` y `EdicionPedido` (formularios con edición).

### Props

```typescript
interface SeccionRecursosFormProps {
  seccion: { id: SeccionRecurso; titulo: string; obligatorio: boolean };
  titulo: string;
  items: RecursoItem[];
  remove?: (index: number) => void;
  updateCantidad?: (index: number, cantidad: number) => void;
  recursosDisponibles?: Recurso[];
  stockPorRecurso?: Record<number, number>;
  errorLista?: string;
  color: string;
  // Props de modal (opcionales)
  modalOpen?: boolean;
  onOpenModal?: () => void;
  onCloseModal?: () => void;
  onConfirmAdd?: (recurso: Recurso, cantidad: number) => void;
  // Props de styling
  icon?: React.ReactNode;
  bgColor?: string;
  chipColor?: "primary" | "success" | "secondary" | "error" | "info" | "default";
  sx?: SxProps<Theme>;
  cantidadMinima?: number;
}
```

### 3.1 Funcionalidades

| Funcionalidad | Descripción |
|---------------|-------------|
| Agregar recurso | Modal para seleccionar recurso y cantidad |
| Editar cantidad | Botón de editar con validación inline |
| Eliminar recurso | Botón eliminar con validación de mínimo |
| Validación de stock | Verifica que cantidad no exceda stock disponible |
| Validación de duplicados | No permite agregar el mismo recurso dos veces |

### 3.2 Validaciones de Recursos

| Sección | Obligatorio | Validación |
|---------|-------------|------------|
| Equipos | ✅ Sí | Al menos 1 recurso |
| Materiales | ✅ Sí | Al menos 1 recurso |
| Reactivos | ❌ No | Opcional |

---

## 4. Hook useRecursosForm

**Ubicación:** `frontend/src/hooks/useRecursosForm.ts`

Hook compartido por `FormPedido` y `EdicionPedido` para gestión de recursos.

### Parámetros

```typescript
type UseRecursosFormParams = {
  control: Control<FormPedidoFormValues>;
  getValues: UseFormGetValues<FormPedidoFormValues>;
  setValue: UseFormSetValue<FormPedidoFormValues>;
  trigger: UseFormTrigger<FormPedidoFormValues>;
  setError: UseFormSetError<FormPedidoFormValues>;
  clearErrors: UseFormClearErrors<FormPedidoFormValues>;
  errors: FieldErrors<FormPedidoFormValues>;
  touchedFields: FieldNamesMarkedBoolean<FormPedidoFormValues>;
  isSubmitted: boolean;
  stockPorRecurso?: Record<number, number>;  // Stock disponible por recurso
  validarStock?: boolean;                     // Habilitar validación de stock
};
```

### Funcionalidades del Hook

| Funcionalidad | Descripción |
|---------------|-------------|
| Agregar recurso | Valida selección, cantidad >= 1, no duplicados, stock disponible |
| Eliminar recurso | Remueve recurso del array |
| Editar cantidad | Actualiza cantidad de recurso existente |
| Validación de obligatorios | Verifica que secciones obligatorias tengan al menos 1 item |
| Validación de duplicados | Previene agregar mismo recurso dos veces |
| Validación de stock | Si `validarStock=true`, verifica stock disponible |

### Retorno

```typescript
{
  recursosPorSeccion: {
    equipo: { items, append, remove, update };
    material: { items, append, remove, update };
    reactivo: { items, append, remove, update };
  };
  getErrorRecurso: (seccion, campo) => string;
  getMensajeErrorLista: (seccion) => string;
  getValidacionRecurso: (seccion, campo) => (value) => boolean | string;
  validarRecursosObligatorios: () => boolean;
}
```

---

## 5. Componente SeccionRecursos (Solo Lectura)

**Ubicación:** `frontend/src/components/SeccionRecursos.tsx`

Para uso en `DetallePedido` (solo lectura, sin edición).

```typescript
interface SeccionRecursosProps {
  titulo: string;
  items: RecursoItem[];
  color: string;
  icon?: React.ReactNode;
  bgColor?: string;
  chipColor?: "primary" | "success" | "secondary" | "error" | "info" | "default";
}
```

---

## 6. Validación de Stock

Al agregar recursos o editar cantidades, el hook valida que no exceda el stock disponible:

```typescript
// En useRecursosForm.ts
if (validarStock && stockPorRecurso) {
  const stock = stockPorRecurso[nuevo.recursoId];
  if (stock !== undefined && nuevo.cantidad > stock) {
    setError(campoBorrador, { type: "manual", message: `Stock insuficiente. Stock disponible: ${stock}` });
    return false;
  }
}
```

---

## 7. Uso del Modal

### 7.1 Estado del Modal

```typescript
const [modalAbierto, setModalAbierto] = useState<{
  equipos: boolean;
  materiales: boolean;
  reactivos: boolean;
}>({
  equipos: false,
  materiales: false,
  reactivos: false,
});
```

### 7.2 Handlers

```typescript
const handleOpenModal = (tipo: "equipos" | "materiales" | "reactivos") => {
  setModalAbierto({ ...modalAbierto, [tipo]: true });
};

const handleCloseModal = (tipo: "equipos" | "materiales" | "reactivos") => {
  setModalAbierto({ ...modalAbierto, [tipo]: false });
};

const handleAgregarRecurso = async (tipo, recurso, cantidad) => {
  const campoDraft = tipo === "equipos" ? "equipoDraft" : tipo === "materiales" ? "materialDraft" : "reactivoDraft";
  setValue(campoDraft, { recursoId: recurso.id, nombre: recurso.nombre, cantidad: String(cantidad) });
  const appendFn = tipo === "equipos" ? recursosPorSeccion.equipo.append : tipo === "materiales" ? recursosPorSeccion.material.append : recursosPorSeccion.reactivo.append;
  await appendFn();
  handleCloseModal(tipo);
};
```

---

## 8. Endpoint de Actualización

```
PUT /pedidos/:id
```

**Payload:**

```typescript
interface PedidoEdicionPayload {
  fecha: string;
  jornada: string;
  actividad: string;
  cantidadAlumnos: number;
  comentarios?: string;
  laboratorioId: number;
  equipos: RecursoItemPayload[];
  materiales: RecursoItemPayload[];
  reactivos: RecursoItemPayload[];
}
```

**Nota:** No incluir `docenteId` en el payload (no es editable en edición).

---

## 9. Campo Comentarios

- Si el campo comentarios está vacío o solo tiene espacios en blanco, enviar `null` al backend
- Si el campo tiene contenido, enviar el string normal

```typescript
const comentariosValue = data.comentarios?.trim() === "" ? undefined : data.comentarios?.trim();
```

---

## 10. Navegación

- El botón "Volver" debe redirigir a la lista de pedidos (`/pedidos`)

---

## 11. Archivos de Configuración

### formPedidoConfig.ts

**Ubicación:** `frontend/src/pages/FormPedido/formPedidoConfig.ts`

Contiene:
- Tipos compartidos (`FormPedidoFormValues`, `SeccionRecurso`, `NuevoRecurso`, etc.)
- Constantes (`SECCIONES_RECURSOS`, `jornadas`, `CAMPO_ARRAY_POR_SECCION`, `CAMPO_BORRADOR_POR_SECCION`)
- Valores por defecto del formulario

```typescript
export const SECCIONES_RECURSOS = [
  { id: "equipo" as SeccionRecurso, titulo: "Equipos", obligatorio: true },
  { id: "material" as SeccionRecurso, titulo: "Materiales", obligatorio: true },
  { id: "reactivo" as SeccionRecurso, titulo: "Reactivos", obligatorio: false },
];

export const CAMPO_ARRAY_POR_SECCION = {
  equipo: "equipos",
  material: "materiales",
  reactivo: "reactivos",
} as const;

export const CAMPO_BORRADOR_POR_SECCION = {
  equipo: "equipoDraft",
  material: "materialDraft",
  reactivo: "reactivoDraft",
} as const;
```