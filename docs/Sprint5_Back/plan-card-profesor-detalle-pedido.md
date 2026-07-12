# Card "Información del profesor a cargo" en DetallePedido

## Objetivo

Agregar una nueva card en la página `DetallePedido` (ruta `/pedidos/:id`) que muestre los datos del docente a cargo del pedido. Esta card solo se renderiza cuando el usuario logueado es **Gestor**. Al mismo tiempo, se oculta el campo "Profesor a cargo" de la card "Información del pedido" para la vista del Gestor. Docente y Mantenimiento no ven cambios.

Los datos se obtienen desde la tabla `usuarios`, que ya almacena el email del docente vinculado mediante `docenteId`.

---

## Backend

### 1. `pedido.module.ts`

- Importar `Usuario` entity desde `../usuario/usuario.entity`
- Agregar `TypeOrmModule.forFeature([Usuario])` a la lista de `imports`

### 2. `pedido.service.ts`

- Inyectar `Repository<Usuario>` con `@InjectRepository(Usuario) private usuarioRepository: Repository<Usuario>`
- En `findOne()`, después de cargar el pedido y excluir claves foráneas, buscar el email:

```ts
const usuario = pedido.docente?.id
  ? await this.usuarioRepository.findOne({ where: { docenteId: pedido.docente.id } })
  : null;
```

- Agregar `docenteEmail` al objeto retornado: `return { ...cleaned, docenteEmail: usuario?.email } as Pedido`

---

## Frontend

### 3. `types.ts`

- Agregar `docenteEmail?: string` a la interface `PedidoResponse`

### 4. `DetallesGenerales.tsx`

- Agregar prop opcional `ocultarProfesor?: boolean` (default `false`)
- Cuando `ocultarProfesor` es `true`, no renderizar el `InfoField` de "Profesor a cargo"

### 5. Nuevo componente `InformacionProfesorCard.tsx`

Crear en `frontend/src/components/InformacionProfesorCard.tsx`:

- Mismo diseño que `DetallesGenerales`: `Paper variant="outlined"`, cabecera con ícono + título, body con grilla de campos, mismos bordes, padding y tipografía
- Cabecera: ícono `PersonOutlined` + título **"Información del profesor a cargo"**
- Grilla de 2 columnas con dos `InfoField`:
  1. **Nombre completo** → `docente.nombre`
  2. **Email de contacto** → `docenteEmail`

### 6. `DetallePedido.tsx`

- Obtener `currentUser` con `getCurrentUser()`
- Evaluar `const esGestion = currentUser?.role === "Gestor"`
- Pasar `ocultarProfesor={esGestion}` al `<DetallesGenerales>`
- Cuando `esGestion` es `true`, renderizar `<InformacionProfesorCard pedido={pedido} />` entre `DetallesGenerales` y la sección de Personal de Mantenimiento

---

## Árbol de cambios visuales

```
Gestor:                         Docente / Mantenimiento:
┌─────────────────────┐        ┌─────────────────────────┐
│ Información pedido  │        │ Información pedido      │
│ (sin prof. a cargo) │        │ (con prof. a cargo)     │
├─────────────────────┤        ├─────────────────────────┤
│ Información prof.   │        │                         │
│ (NUEVA card)        │        │   Sin cambios           │
├─────────────────────┤        │                         │
│ Personal Manto.     │        │ Personal Manto.         │
│ ...resto igual      │        │ ...resto igual          │
└─────────────────────┘        └─────────────────────────┘
```

---

## Lo que no cambia

- Docente y Mantenimiento ven exactamente lo mismo que antes
- Página de evaluación (`DetallePedidoEvaluacion`) no se modifica
- No se altera la entidad `Docente` ni su tabla en la DB
- No se modifica el seed
