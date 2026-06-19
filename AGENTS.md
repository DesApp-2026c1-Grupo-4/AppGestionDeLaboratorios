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
npm install         # install dependencies
npm run dev         # vite dev server (http://localhost:5173)
npm run build       # tsc -b && vite build
npm run lint        # eslint
npm run preview     # vite preview
npm run test        # vitest run --reporter=verbose
npm run test:watch  # vitest --reporter=verbose
npm run test:coverage # vitest run --coverage --reporter=verbose
```

### Backend
```bash
cd backend
npm install         # install dependencies
npm run dev         # nodemon (http://localhost:3000)
npm run start       # nest start
npm run start:prod  # node dist/main
npm run start:debug # nest start --debug --watch
npm run build       # nest build (output: dist/)
npm run seed        # run database seed
npm run lint        # eslint --fix
npm run format      # prettier --write
npm run test        # jest (unit tests)
npm run test:watch  # jest --watch
npm run test:cov    # jest --coverage
npm run test:debug  # debug tests
npm run test:e2e    # jest --config ./test/jest-e2e.json
```

---

## Authentication & Roles

- Login via `Login.tsx` using localStorage
- 3 roles: `Docente`, `Mantenimiento`, `Gestor`
- `ProtectedRoute` component controls access by role
- `auth.ts` utils: `getCurrentUser()`, `getRoleHome()`
- `SnackbarGlobal.tsx` provides app-wide Snackbar via `SnackbarProvider` context

---

## Architecture

### Frontend
```
frontend/src/
├── App.tsx                    # Router + ThemeProvider + SnackbarProvider
├── main.tsx                   # Entry point
├── theme.ts                   # MUI theme config (tokens: equipos, materiales, reactivos)
├── types.ts                   # Shared TypeScript interfaces
├── css.ts                     # Global styles
│
├── components/
│   ├── CalendarioReservas/
│   │   ├── AgendaDetalle.tsx
│   │   ├── CalendarioHeader.tsx
│   │   ├── DetalleReservaDialog.tsx
│   │   ├── DiaCalendarioCard.tsx
│   │   ├── ListaReservasDia.tsx
│   │   ├── PanelMetricasDia.tsx
│   │   ├── PedidoResumenChip.tsx
│   │   ├── SeccionPedidosEstado.tsx
│   │   └── types.ts
│   │
│   ├── EvaluacionPedido/
│   │   ├── AccionesEvaluacion.tsx
│   │   ├── AccionesEvaluacionPedido.tsx
│   │   ├── DetallePedidoEvaluacion.tsx
│   │   ├── EncabezadoEvaluacionPedido.tsx
│   │   ├── EvaluacionPedidoContenido.tsx
│   │   ├── JustificacionEvaluacion.tsx
│   │   ├── ModalConfirmacionAccion.tsx
│   │   ├── ModalErrorAprobacion.tsx
│   │   ├── ModalRestriccionAccion.tsx
│   │   ├── PanelDisponibilidad.tsx
│   │   ├── RecursosEditables.tsx
│   │   ├── SeccionDisponibilidadPedido.tsx
│   │   ├── SeccionJustificacionEvaluacion.tsx
│   │   ├── SeccionLaboratorioEvaluacion.tsx
│   │   ├── SeccionRecursosEvaluacion.tsx
│   │   └── SelectorLaboratorio.tsx
│   │
│   ├── FormPedidoYEditarPedido/
│   │   ├── InformacionPedido.tsx
│   │   ├── ModalAgregarRecurso.tsx
│   │   └── SeccionRecursosForm.tsx
│   │
│   ├── GestionRecursos/
│   │   ├── DeleteDialog.tsx
│   │   ├── EdificioDialog.tsx
│   │   ├── EdificiosTabla.tsx
│   │   ├── EquipoDialog.tsx
│   │   ├── EquiposTabla.tsx
│   │   ├── FiltrosBuscador.tsx
│   │   ├── index.ts
│   │   ├── LaboratorioDialog.tsx
│   │   ├── LaboratoriosTabla.tsx
│   │   ├── RecursoDialog.tsx
│   │   ├── RecursosTabla.tsx
│   │   ├── StockByEdificioDialog.tsx
│   │   └── StockDialog.tsx
│   │
│   ├── HistorialStock/
│   │   └── HistorialStockView.tsx
│   │
│   ├── PostClase/
│   │   ├── ConfirmarMantenimientoDialog.tsx
│   │   ├── DescarteDialog.tsx
│   │   ├── EquiposEstadoTable.tsx
│   │   ├── EstadoEquipoDialog.tsx
│   │   └── MaterialesDescarteTable.tsx
│   │
│   ├── DetallesGenerales.tsx
│   ├── FiltroPedidosDialog.tsx
│   ├── HistorialCambios.tsx
│   ├── Navbar.tsx
│   ├── OrdenarPedidosDialog.tsx
│   ├── ProtectedRoute.tsx
│   ├── ResumenTipos.tsx
│   ├── SeccionRecursos.tsx
│   ├── SnackbarGlobal.tsx
│   └── TareaItem.tsx
│
├── hooks/
│   ├── useCalendarioReservas.ts
│   ├── useDisponibilidad.ts
│   ├── useEvaluacionPedido.ts
│   ├── useGestionRecursos.ts
│   ├── useHistorialStock.ts
│   ├── useInformacionPedido.ts
│   ├── usePostClase.ts
│   ├── useRecursosForm.ts
│   └── useSnackbar.ts
│
├── pages/
│   ├── EdicionPedido/
│   │   ├── EdicionPedido.tsx
│   │   └── index.ts
│   ├── FormPedido/
│   │   ├── FormPedido.tsx
│   │   └── formPedidoConfig.ts
│   ├── Inicio/
│   │   └── Inicio.tsx
│   ├── CalendarioReservas.tsx
│   ├── DetallePedido.tsx
│   ├── DetalleRecurso.tsx
│   ├── DocenteHome.tsx
│   ├── EvaluacionPedido.tsx
│   ├── GestionRecursos.tsx
│   ├── GestorHome.tsx
│   ├── HistorialEquipo.tsx
│   ├── HistorialStock.tsx
│   ├── ListaPedidos.tsx
│   ├── Login.tsx
│   ├── MantenimientoHome.tsx
│   ├── MantenimientoPedidos.tsx
│   ├── MisPedidos.tsx
│   ├── PostClase.tsx
│   └── TareasPedido.tsx
│
├── services/
│   └── api.ts                  # API client (fetch-based)
│
├── test/                       # Frontend tests (Vitest)
│   ├── setup.ts
│   ├── pages/
│   └── utils/
│
└── utils/
    ├── auth.ts                 # Auth helpers (localStorage)
    ├── formatearCantidad.ts
    ├── historialEquipo.ts
    ├── historialStock.ts
    ├── jornadaHorario.ts
    └── transformaciones.ts
```

### Backend
```
backend/src/
├── main.ts                    # Entry point
├── app.module.ts              # Root module (16 feature modules)
├── database-init.ts           # DB initialization
├── swagger-config.ts          # Swagger / OpenAPI
├── seed.ts                    # Database seed
│
├── common/
│   ├── middlewares/
│   │   ├── validate-entity-exists.middleware.ts
│   │   └── validate-foreign-key.middleware.ts
│   └── validators/
│       └── is-multiplo-de-025.validator.ts
│
├── modules/
│   ├── docente/               # Teachers
│   ├── edificio/              # Buildings
│   ├── laboratorio/           # Laboratories
│   ├── tipo-recurso/          # Resource types (equipo, material, reactivo, sustancia_basica)
│   ├── recurso/               # Inventory items
│   ├── equipo/                # Equipment instances
│   ├── pedido/                # Booking requests
│   ├── pedido-recurso/        # Pedido ↔ Recurso link entity
│   ├── historial/             # Change history for orders
│   ├── historial-equipo/      # Equipment state change history
│   ├── tarea/                 # Tasks attached to orders
│   ├── stock/                 # Stock management (with middleware)
│   │   ├── stock.entity.ts
│   │   ├── movimiento-stock.entity.ts
│   │   ├── stock.service.ts
│   │   ├── stock.controller.ts
│   │   ├── stock.module.ts
│   │   ├── dto/stock.dto.ts
│   │   └── middlewares/stock.middleware.ts
│   ├── reserva/               # Reservation system
│   │   ├── entities/
│   │   │   ├── reserva-laboratorio.entity.ts
│   │   │   ├── reserva-equipo.entity.ts
│   │   │   └── reserva-recurso.entity.ts
│   │   ├── reserva.service.ts
│   │   ├── reserva.controller.ts
│   │   └── reserva.module.ts
│   ├── personal-mantenimiento/ # Maintenance staff
│   └── reactivo-sustancia/    # Reagent ↔ substance binding
│
├── test/                      # E2E tests
│   └── app.e2e-spec.ts
```

---

## Frontend Patterns

### Routing
- `BrowserRouter` with `Routes` in `App.tsx`
- Public: `/`, `/login`
- Docente: `/docente`, `/docente/nuevo`, `/docente/mis-pedidos`
- Mantenimiento: `/mantenimiento`, `/mantenimiento/pedidos`, `/mantenimiento/tareas`
- Gestor: `/gestor`, `/nuevo-pedido`, `/pedidos`, `/pedidos/:id`, `/pedidos/:id/evaluacion`, `/pedidos/:id/editar`, `/pedidos/:id/tareas`, `/pedidos/:id/post-clase`, `/reservas`, `/gestion-recursos`, `/recurso/:id`, `/historial/:id`, `/equipos/:id/historial`

### Formularios
- **react-hook-form** con `useForm` y `Controller` para componentes MUI
- **Estructura**: `FormPedido.tsx` orquesta sub-componentes
- **Config**: `formPedidoConfig.ts` exporta tipos, valores por defecto y definiciones
- **Custom hooks**: Lógica separada en hooks (ej. `useRecursosForm`, `useInformacionPedido`)
- **Reutilización**: `FormPedidoYEditarPedido/` contiene componentes compartidos entre crear y editar pedidos

### Validación de Formularios
- Errores de validación se muestran mediante **Snackbar** (no Dialog) via `SnackbarGlobal`
- Mensajes de error siguen formato: "No se pudo [crear/guardar]. [Motivo]"
- Validaciones obligatorias en `onSubmit`: docente, jornada, cantidadAlumnos, laboratorioId, recursos obligatorios por sección

### Botones de Acción en EvaluacionPedido
- **Aprobar**: Solo habilitado cuando estado = "En Curso", sin conflictos de disponibilidad y sin cambios sin guardar. Solicita seleccionar personal de mantenimiento.
- **Rechazar**: Siempre habilitado cuando estado = "En Curso". Solicita justificación.
- Modal de confirmación y modales de error/restricción para feedback.

### Botones en ListaPedidos
- **Ver detalle**: Disponible para todos los pedidos
- **Editar**: Solo disponible para pedidos en estado "Pendiente"
- **Evaluar**: Solo disponible para pedidos en estado "Pendiente" o "En Curso" (visible para Gestor)
- **Ver tareas**: Solo disponible para pedidos en estado "Aceptado"
- **Post-Clase**: Solo disponible para pedidos en estado "Aceptado" (visible para Mantenimiento/Gestor)

### Validación de Formularios (useRecursosForm)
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
| | /recursos/agrupados | - | - | - | - | - |
| Equipos | /equipos | /equipos/:id | /equipos | /equipos/:id | /equipos/:id | /equipos/:id/completar-mantenimiento |
| | /equipos/edificio/:edificioId | - | - | - | - | - |
| | /equipos/detallado | - | - | - | - | - |
| | /equipos/historial | - | /equipos/historial | /equipos/historial/:id | /equipos/historial/:id | - |
| | /equipos/historial/estadisticas/tipos | - | - | - | - | - |
| | /equipos/historial/estadisticas/equipos | - | - | - | - | - |
| | /equipos/:equipoId/historial | - | - | - | - | - |
| Pedidos | /pedidos | /pedidos/:id | /pedidos | /pedidos/:id | /pedidos/:id | /pedidos/:id/estado |
| | /pedidos/:id/recursos-agrupados | - | - | - | - | - |
| | /pedidos/:id/recursos-stock | - | - | - | - | - |
| | /pedidos/:id/prevista-stock | - | - | - | - | - |
| | /pedidos/:id/validar-disponibilidad | - | - | - | - | - |
| | /pedidos/:id/aprobar | - | - | - | - | - |
| | /pedidos/:id/rechazar | - | - | - | - | - |
| Historial | /historial | /historial/:id | /historial | - | - | - |
| | /historial/pedido/:pedidoId | - | - | - | - | - |
| Tareas | /tareas | /tareas/:id | /tareas | /tareas/:id | /tareas/:id | /tareas/:id/estado |
| | /tareas/pedido/:pedidoId | - | - | - | - | /tareas/pedido/:pedidoId/batch-estado |
| | /tareas/pedido/:pedidoId/progreso | - | - | - | - | - |
| | /tareas/batch | - | /tareas/batch | - | - | - |
| Stock | /stock | /stock/:recursoId | /stock/movimiento | /stock/movimiento/:id | /stock/movimiento/:id | - |
| | /stock/agrupados | - | - | - | - | - |
| | /stock/tipo/:tipo | - | - | - | - | - |
| | /stock/movimientos | - | - | - | - | - |
| | /stock/movimientos/estadisticas/tipos | - | - | - | - | - |
| | /stock/movimientos/estadisticas/recursos | - | - | - | - | - |
| | /stock/movimientos/estadisticas/recursos-edificio | - | - | - | - | - |
| Reservas | /reservas/fecha/:fecha | - | /reservas/crear | - | /reservas/pedido/:pedidoId | - |
| | /reservas/rango | - | - | - | - | - |
| | /reservas/pedido/:pedidoId | - | - | - | - | - |
| | /reservas/agenda | - | - | - | - | - |
| | /reservas/estadisticas/ocupacion | - | - | - | - | - |
| | /reservas/disponibilidad/laboratorios | - | - | - | - | - |
| | /reservas/disponibilidad/equipos | - | - | - | - | - |
| | /reservas/disponibilidad/materiales | - | - | - | - | - |
| | /reservas/disponibilidad/reactivos | - | - | - | - | - |
| PersonalMantenimiento | /personal-mantenimiento | /personal-mantenimiento/:id | - | - | - | - |
| ReactivoSustancia | - | /reactivos-sustancias/reactivo/:reactivoId | /reactivos-sustancias | /reactivos-sustancias/:id | /reactivos-sustancias/:id | - |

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

---

## Build Order

- **Frontend**: `npm run build` → typecheck primero (`tsc -b`)
- **Backend**: `npm run build` → compilación TypeScript (`nest build`)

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
- **Pendiente** - Pedido nuevo, esperando evaluación
- **En Curso** - Pedido en evaluación
- **Aceptado** - Pedido aprobado en evaluación
- **Rechazado** - Pedido rechazado en evaluación

Transiciones válidas:
- Pendiente → En Curso
- En Curso → Aceptado
- En Curso → Rechazado
- Pendiente → Rechazado (no permitido - debe pasar por En Curso)

---

## Estados de Tarea

- **pendiente** - Tarea creada
- **completada** - Tarea finalizada

---

## Tipos de Cambio en Historial

- `creacion` - Pedido creado
- `cambio_estado` - Cambio de estado del pedido
- `cambio_laboratorio` - Cambio de laboratorio asignado
- `cambio_recursos` - Cambio en recursos del pedido
- `edicion` - Edición del pedido
- `creacion_tarea` - Nueva tarea creada
- `cambio_estado_tarea` - Cambio de estado de tarea
- `eliminacion_tarea` - Tarea eliminada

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
- Tests unitarios en módulos (`*.spec.ts`): pedido, historial, tarea, stock, stock.middleware, reserva
- Coverage disponible con `npm run test:cov`
- Tests e2e disponibles con `npm run test:e2e`

### Frontend
- Tests con Vitest + Testing Library + jsdom
- Archivos en `frontend/src/test/pages/` y `frontend/src/test/utils/`
- `npm run test` ejecuta todos los tests

### Ejecución de Tests
```bash
# Backend
npm run test           # tests unitarios
npm run test:watch     # tests con watch mode
npm run test:cov       # coverage
npm run test:e2e       # tests end-to-end

# Frontend
npm run test           # tests unitarios (Vitest)
npm run test:watch     # tests con watch
npm run test:coverage  # coverage
```
