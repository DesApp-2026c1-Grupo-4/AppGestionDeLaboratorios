# Pendientes Frontend

## Implementado

- **Rediseño Navbar**: Fondo blanco, borde inferior `primary.main` de 3px (sin sombra), logo con ScienceIcon sobre círculo azul + "GestionLab", links grises con active azul + indicador tipo punto, avatar con iniciales, menú perfil con "Cerrar sesión" en rojo, drawer mobile consistente.

### FormPedido / EdicionPedido
- **Labels de InformacionPedido**: Color normal `grey.400`, disabled `grey.200`.
- **Botones Cancelar / Crear Pedido / Guardar Cambios**: `variant="outlined"`, fondo blanco, borde `grey.300`, bold, rojo/azul.
- **FormPedido**: Título con icono `PostAddOutlined`, `Paper` con `p: 4`, `borderRadius: 2`.
- **SeccionRecursosForm**: Cards `grey.300`/white con `borderRadius: 1.5`, botón "Agregar" outlined verde (`success.main`) con `size="small"` y `fontSize: '0.75rem'`, espaciado reducido.
- **ModalAgregarRecurso**: Botones Cancelar/Agregar outlined `grey.300` (rojo/azul), título `fontWeight: 700`, inputs con borde `grey.300`.
- **"Modo de creación"** en `primary.main`.
- **Mensajes disabled**: "Seleccione fecha y jornada..." y "Seleccione un laboratorio..." como `Alert severity="info"` con `InfoOutlined`, compactos (`width: fit-content`, `py: 0`, `px: 0.75`).
- **"Actividad Predefinida" select**: `value={selectedActividadId || ""}` para que label flote solo al interactuar; "Seleccionar actividad..." en `grey.400`.
- **Botones "Agregar"**: `textTransform: 'none'` para evitar uppercase de MUI.
- **Títulos de secciones** (Equipos Necesarios, Materiales, Reactivos): colores token (`equipos.main`, `materiales.main`, `reactivos.main`).

### Autenticación
- **Login backend**: Agregado `relations: ['personalMantenimiento']` en `findByEmailWithPassword`.
- **Frontend auth**: Agregado `nombre`, `apellido` a `AuthResponse['user']` y `AppUser`. `docenteNombre` mapeado como `"${nombre} ${apellido}"`.

### Navbar
- Fondo blanco, borde inferior `primary.main` de 3px, sin sombra.
- Active indicator: punto azul de 6px absolutamente posicionado (`bottom: 4, left: '50%', transform: 'translateX(-50%)'`).
- Avatar redondo: iniciales del nombre+apellido (Docente/Mantenimiento) o "A" (Gestor), `primary.main`.
- Menú perfil: "ADMIN" para Gestor, "Nombre Apellido" para Docente/Mantenimiento.
- Drawer móvil: perfil + rol + "Cerrar sesión" en rojo.
- `isActive` para `/docente/mis-pedidos`: solo coincide con esa ruta.

### GestionUsuarios
- Tabla con cabecera uppercase `primary.main`, `grey.50` row, stripes pares `grey.50`, bordes `grey.100`.
- Botones Crear/Filtrar/Ordenar outlined con fondo blanco y borde `grey.300`.
- `EditIcon` en `primary.main` (azul, luego cambiado a `secondary.main` violeta).
- `VisibilityOffIcon`/`VisibilityIcon` en `error.main` (rojo).
- `UserFormDialog`: ojos de contraseña en `primary.main` (azul).

### GestionRecursos
- Tablas con cabecera uppercase `primary.main`, stripes `grey.50`, bordes `grey.100`.
- Chips con `borderColor: 'grey.300'`, stock chips `variant="outlined"` transparentes.
- Botones +/- reemplazados por `AddOutlined`/`RemoveOutlined`.
- RecursoDialog: `DeleteOutlined` en `color="error"` (rojo) en sustancias básicas.

### ListaPedidos
- Cabecera con fondo blanco, texto `primary.main`, borde inferior `grey.300`.

### DetallePedido
- Papers con `borderColor: 'grey.300'`, cabeceras fondo blanco/texto `primary.main`/borde `grey.300`.
- Chips `borderRadius: 1.5`.
- Labels de campos en `fontWeight: 600`.
- Chips de ítems/unidades eliminados de cabecera "Recursos solicitados".

### TareasPedido
- Cabeceras fondo blanco/texto `primary.main`/borde `grey.300`.
- Chips `borderRadius: 1.5`/`borderColor: grey.300`.
- Botón Guardar outlined con fondo blanco.
- Progreso Paper con borde `grey.300`.
- Empty states en `grey.300`/`grey.500`.
- "Guardar cambios" habilitado solo cuando **todas** las tareas están completadas.
- Fila "Completar todas" al final de la checklist: checkbox azul, icono `BuildOutlined` azul, texto azul.
- **"Completar todas" desaparece al guardar**: La fila se oculta completamente (`!guardado[tipoActivo]`) luego de guardar.
- **Post-Clase**: Tooltip en Post-Clase deshabilitado solo para Mantenimiento. Gestor siempre ve Post-Clase habilitado.
- **TareaItem**: Chips `borderRadius: 1.5`, `fontWeight: 700`. Icono `BuildOutlined` entre checkbox y descripción. Tacho de basura desaparece al guardar (`!deshabilitado`).

### PostClase dashboard
- Papers con `borderColor: "grey.300"`, cabeceras fondo blanco/texto `primary.main`/borde inferior `grey.300`.
- Tablas con cabecera uppercase color `grey.700` sobre fondo blanco.
- Chips con `borderRadius: 1.5` y `borderColor: "grey.300"`.
- Botones outlined con fondo blanco y borde `grey.300`, `textTransform: 'none'`, `fontWeight: 700`.
- Dialogs con `fontWeight: 700` en títulos.
- **Columnas alineadas entre tablas**: `30%/10%/35%/25%` en `MaterialesDescarteTable` para coincidir con `EquiposEstadoTable`.

### HistorialStock
- Tabla uppercase `primary.main`, stripes `grey.50`.
- Chips `borderRadius: 1.5`/`borderColor: grey.300`.
- Paper `borderColor: grey.300`.
- Botón "Descargar PDF" outlined + bold.
- Filtro input `grey.300`.
- Cards resumen `borderColor: grey.300`.
- Desglose por edificio migrado de cards a tabla con cabecera `primary.main`, stripes `grey.50`.

### HistorialEquipo
- Breadcrumbs eliminados.
- Botón "Descargar PDF" outlined + bold.
- Cards info fondo blanco `grey.300`.
- Filtro `grey.300`.
- Tabla uppercase `primary.main` + stripes + chips.
- Mobile cards chips `borderRadius: 1.5`.

### HistorialCambios
- Paper y borde header `grey.300`.

### DetallesGenerales
- Paper con `borderColor: 'grey.300'`, cabecera fondo blanco/texto `primary.main`.

### ResumenTipos
- `borderColor: grey.300`, chips `borderRadius: 1.5`/`borderColor: grey.300`, título `primary.main`.

### SeccionRecursos
- Sub-cabeceras con `borderRadius: 0`, `fontWeight: 700`.
- Filas con `borderColor: 'grey.100'`.

### EvaluacionPedido
- Todos los sub-componentes con estética unificada:
  - EncabezadoEvaluacionPedido: chip `borderRadius: 1.5`.
  - SeccionDisponibilidadPedido: Paper `grey.300`, título `primary.main`.
  - PanelDisponibilidad: Papers `grey.300`, chips `borderRadius: 1.5`, bordes `grey.300`.
  - SelectorLaboratorio: Paper fondo blanco, input `grey.300`, botón "Guardar cambio" outlined.
  - RecursosEditables: Papers `grey.300`, botones outlined, inputs `grey.300`.
  - JustificacionEvaluacion: Paper/título/input con `grey.300`.
  - AccionesEvaluacion: Paper `grey.300`, "Volver" outlined, `textTransform: 'none'` + bold.
  - Modales: botones outlined `grey.300`, `textTransform: 'none'`.

### EditOutlined violeta global
- Todos los iconos de lápiz (`EditOutlined`/`EditIcon`) usan `secondary.main` (violeta) en: MaterialesDescarteTable, EquiposEstadoTable, DescarteDialog, HistorialCambios, RecursosTabla, EdificiosTabla, LaboratoriosTabla, EquiposTabla, SeccionRecursosForm, GestionUsuarios, UserTable. (ListaPedidos ya estaba en `secondary`.)

