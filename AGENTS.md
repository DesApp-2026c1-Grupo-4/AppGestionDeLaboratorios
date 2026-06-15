# AGENTS.md

## Project
Full-stack application with:
- **Frontend**: React + Vite + TypeScript + MUI v9 for laboratory booking management
- **Backend**: NestJS + Express + TypeScript + TypeORM + PostgreSQL

---

## Commands

### Frontend
```bash
cd frontend
npm install      # instalar dependencias
npm run dev      # vite dev server (http://localhost:5173)
npm run build   # tsc -b && vite build
npm run lint    # eslint
```

### Backend
```bash
cd backend
npm install     # instalar dependencias
npm run dev      # nodemon (auto-recarga, http://localhost:3000)
npm run start    # ts-node normal
npm run build    # compilar a dist
npm run start:prod # producción (node dist/main)
npm run seed    # ejecutar seed de base de datos
npm run test     # tests unitarios
npm run test:watch # tests con watch
npm run test:cov # coverage
npm run test:e2e # tests e2e
```

---

## Architecture

### Frontend
```
frontend/src/
├── components/           # Componentes reutilizables
│   ├── Navbar.tsx
│   ├── PanelDisponibilidad.tsx
│   ├── SeccionRecursos.tsx
│   ├── SeccionRecursosForm.tsx
│   ├── FormInformacionGeneral.tsx
│   ├── DetallesGenerales.tsx
│   ├── HistorialCambios.tsx
│   ├── FormPedidoYEditarPedido/   # Componentes compartido entre crear/editar
│   │   ├── InformacionPedido.tsx
│   │   └── SeccionRecursosForm.tsx
│   └── EvaluacionPedido/         # Sub-componentes de evaluación
│       ├── SelectorLaboratorio.tsx
│       ├── RecursosEditables.tsx
│       ├── JustificacionEvaluacion.tsx
│       └── AccionesEvaluacion.tsx
├── hooks/                # Custom hooks
│   ├── useRecursosForm.ts     # Manejo de arrays de recursos
│   └── useDisponibilidad.ts # Verificación de disponibilidad
├── pages/                # Páginas
│   ├── FormPedido/
│   │   ├── FormPedido.tsx
│   │   └── formPedidoConfig.ts
│   ├── EdicionPedido/
│   │   └── EdicionPedido.tsx
│   ├── EvaluacionPedido.tsx
│   ├── DetallePedido.tsx
│   ├── ListaPedidos.tsx
│   ├── CalendarioReservas.tsx
│   └── Inicio/
│       └── Inicio.tsx
├── mocks/                 # Funciones locales de verificación
│   └── disponibilidad.ts
├── services/
│   └── api.ts             # Endpoints del backend
├── types.ts               # Interfaces compartidas
├── theme.ts               # Configuración MUI
└── css.ts                # Estilos globales
```

### Backend
```
backend/src/
├── main.ts                    # Punto de entrada
├── database-init.ts          # Inicialización de base de datos
├── swagger-config.ts         # Configuración Swagger
├── seed.ts                  # Seed de datos iniciales
├── modules/
│   ├── docente/             # Docentes
│   ├── edificio/           # Edificios
│   ├── laboratorio/        # Laboratorios
│   ├── tipo-recurso/       # Tipos de recurso (equipo, material, reactivo)
│   ├── recurso/            # Recursos (inventario)
│   ├── equipo/            # Equipos (instancias de recursos)
│   ├── pedido/            # Pedidos de reserva
│   ├── pedido-recurso/    # Relación pedido-recursos
│   ├── historial/         # Historial de cambios de pedidos
│   ├── tarea/             # Tareas asociadas a pedidos
│   ├── stock/             # Gestión de stock
│   │   ├── stock.entity.ts
│   │   ├── stock.service.ts
│   │   ├── stock.controller.ts
│   │   ├── stock.module.ts
│   │   ├── movimiento-stock.entity.ts
│   │   ├── dto/stock.dto.ts
│   │   └── middlewares/stock.middleware.ts
│   └── reserva/           # Sistema de reservas
│       ├── entities/
│       ���   ├── reserva-laboratorio.entity.ts
│       │   ├── reserva-equipo.entity.ts
│       │   └── reserva-recurso.entity.ts
│       ├── reserva.service.ts
│       ├── reserva.controller.ts
│       └── reserva.module.ts
├── common/
│   └── middlewares/
│       ├── validate-entity-exists.middleware.ts
│       └── validate-foreign-key.middleware.ts
```

---

## Frontend Patterns

### Formularios
- **react-hook-form** con `useForm` y `Controller` para componentes MUI
- **Estructura**: `FormPedido.tsx` orquesta sub-componentes
- **Config**: `formPedidoConfig.ts` exporta tipos, valores por defecto y definiciones
- **Custom hooks**: Lógica separada en hooks (ej. `useRecursosForm`)
- **Reutilización**: `FormPedidoYEditarPedido/` contiene componentes compartidos entre crear y editar pedidos

### Validación de Formularios
- Errores de validación se muestran mediante **Snackbar** (no Dialog)
- Mensajes de error siguen formato: "No se pudo [crear/guardar]. [Motivo]"
- Validaciones obligatorias en `onSubmit`: docente, jornada, cantidadAlumnos, laboratorioId, recursos obligatorios por sección

### Botones de Acción en EvaluacionPedido
- **Aprobar**: Solo habilitado cuando estado = "En Curso", sin conflictos de disponibilidad y sin cambios sin guardar
- **Rechazar**: Siempre habilitado cuando estado = "En Curso"

### Botones en ListaPedidos
- **Ver detalle**: Disponible para todos los pedidos
- **Editar**: Solo disponible para pedidos en estado "Pendiente"
- **Evaluar**: Solo disponible para pedidos en estado "Pendiente" o "En Curso"
- **Ver tareas**: Solo disponible para pedidos en estado "Aceptado"

### Validación de Formularios (useRecursosForm)
- **Mock**: `mocks/disponibilidad.ts` - funciones de verificación local (en desuso)
- **Hook**: `useDisponibilidad.ts` - integración con backend
- **Panel**: `PanelDisponibilidad.tsx` - muestra resultados

---

## Endpoints del Backend

### Endpoints Existentes
| Entity | GET | GET :id | POST | PUT | DELETE | PATCH |
|--------|:---|:--------|:----|:----|:-------|:------|
| Docentes | /docentes | /docentes/:id | /docentes | /docentes/:id | /docentes/:id | - |
| Edificios | /edificios | /edificios/:id | /edificios | /edificios/:id | /edificios/:id | - |
| Laboratorios | /laboratorios | /laboratorios/:id | /laboratorios | /laboratorios/:id | /laboratorios/:id | - |
| TiposRecurso | /tipos-recurso | /tipos-recurso/:id | /tipos-recurso | /tipos-recurso/:id | /tipos-recurso/:id | - |
| Recursos | /recursos | /recursos/:id | /recursos | /recursos/:id | /recursos/:id | - |
| Equipos | /equipos | /equipos/:id | /equipos | /equipos/:id | /equipos/:id | - |
| Pedidos | /pedidos | /pedidos/:id | /pedidos | /pedidos/:id | /pedidos/:id | /pedidos/:id/estado |
| Historial | /historial | /historial/:id | /historial | - | - | - |
| Tareas | /tareas | /tareas/:id | /tareas | /tareas/:id | /tareas/:id | /tareas/:id/estado |
| Stock | /stock | /stock/:recursoId | /stock/movimiento | - | - | - |
| | /stock/movimientos/estadisticas/tipos | - | - | - | - | - |
| | /stock/movimientos/estadisticas/recursos | - | - | - | - | - |
| | /stock/movimientos/estadisticas/recursos-edificio | - | - | - | - | - |
| Reservas | /reservas/laboratorio | /reservas/laboratorio/:id | /reservas/laboratorio | /reservas/laboratorio/:id | /reservas/laboratorio/:id | - |
| | /reservas/recurso | - | /reservas/recurso | - | - | - |
| | /reservas/equipo | - | /reservas/equipo | - | - | - |

### Endpoints de Evaluación de Pedidos
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| PUT | `/pedidos/:id/evaluacion/laboratorio` | Actualizar laboratorio asignado |
| PUT | `/pedidos/:id/evaluacion/equipos/:recursoId` | Actualizar cantidad de equipo |
| PUT | `/pedidos/:id/evaluacion/materiales/:recursoId` | Actualizar cantidad de material |
| PUT | `/pedidos/:id/evaluacion/reactivos/:recursoId` | Actualizar cantidad de reactivo |
| DELETE | `/pedidos/:id/evaluacion/equipos/:recursoId` | Eliminar equipo del pedido |
| DELETE | `/pedidos/:id/evaluacion/materiales/:recursoId` | Eliminar material del pedido |
| DELETE | `/pedidos/:id/evaluacion/reactivos/:recursoId` | Eliminar reactivo del pedido |
| PUT | `/pedidos/:id/evaluacion/justificacion` | Guardar justificación |
| GET | `/stock/:recursoId/historial` | Historial de movimientos |

### Endpoints de Estadísticas de Movimientos
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/stock/movimientos/estadisticas/tipos` | Suma total de cantidad por tipo de movimiento |
| GET | `/stock/movimientos/estadisticas/recursos?tipo=` | Suma por recurso, filtrable por tipo |
| GET | `/stock/movimientos/estadisticas/recursos-edificio?tipo=` | Suma por recurso + edificio, filtrable por tipo |

---

## Build Order

- **Frontend**: `npm run build` → typecheck primero (`tsc -b`)
- **Backend**: `npm run build` → compilación TypeScript

---

## Validaciones del Frontend (useRecursosForm)

El hook `useRecursosForm` valida:
1. Recurso seleccionado antes de agregar
2. Cantidad >= 1
3. **No hay recursos duplicados** (mismo recursoId)
4. Recursos obligatorios por sección

---

## Theme Setup (Frontend)

- **Theme**: `src/theme.ts`
- **Componentes MUI**: `ThemeProvider` + `CssBaseline`
- **Tokens**: `equipos`, `materiales`, `reactivos`
- **Componentes custom**: `MuiTableHead`, `MuiTableRow`, `MuiPaper`

---

## Estados de Pedido

Los estados definidos en el backend son:
- **Pendiente** - Pedido nuevo awaiting evaluación
- **En Curso** - Pedido en evaluación
- **Aceptado** - Pedido aprobado en evaluación
- **Rechazado** - Pedido rechazado en evaluación
- **Completado** - Pedido concretado (posterior a la fecha/hora de reserva)

Transiciones válidas:
- Pendiente → En Curso
- En Curso → Aceptado
- En Curso → Rechazado
- Pendiente → Rechazado (no permitido - debe pasar por En Curso)
- Aceptado → Completado (al pasar la fecha/hora de reserva)

---

## Estados de Tarea

- **pendiente** - Tarea creada
- **en_progreso** - Tarea en ejecución
- **completada** - Tarea finalizada
- **cancelada** - Tarea cancelada

---

## Tipos de Cambio en Historial

- `creacion` - Pedido creado
- `cambio_estado` - Cambio de estado del pedido
- `cambio_laboratorio` - Cambio de laboratorio asignado
- `creacion_tarea` - Nueva tarea creada
- `cambio_estado_tarea` - Cambio de estado de tarea
- `asignacion_recursos` - Recursos asignados (equipos, materiales, reactivos)
- `reserva_confirmada` - Reserva confirmada

---

## Middlewares del Backend

### Validación de Entidades
- `validate-entity-exists.middleware.ts` - Verifica que la entidad existe antes de procesar
- `validate-foreign-key.middleware.ts` - Valida claves foráneas en operaciones

### Stock Middleware
- Controla el flujo de stock al crear/actualizar pedidos
- Verifica disponibilidad antes de asignar recursos

---

## Tests

### Backend
- Tests unitarios en cada módulo (`*.spec.ts`)
- Tests de servicio (`*.service.spec.ts`)
- Coverage disponible con `npm run test:cov`
- Tests e2e disponibles con `npm run test:e2e`

### Ejecución de Tests
```bash
npm run test           # tests unitarios
npm run test:watch    # tests con watch mode
npm run test:cov      # coverage
npm run test:e2e      # tests end-to-end
```

---

## Pendientes

### Frontend
- [x] Agregar flecha "Volver al inicio" en `ListaPedidos.tsx` para docente, mantenimiento y gestión
- [x] Navegación del `ArrowBack` en `EdicionPedido.tsx` según rol (docente → `/docente/mis-pedidos`, gestor → `/pedidos`)
- [x] Agregar flecha "Volver al inicio" en `CalendarioReservas.tsx` para gestor
- [x] Reemplazar Breadcrumbs por flecha "Volver al inicio" en `GestionRecursos.tsx` para gestor
- [x] Eliminar Breadcrumbs redundantes en `DetallePedido.tsx
- [x] Corregir `tareasVolverUrl` y eliminar Breadcrumbs en `TareasPedido.tsx`
- [x] Ocultar botón "Evaluar" en `ListaPedidos.tsx` para pedidos Aceptado/Rechazado