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
npm run dev      # vite dev server
npm run build   # tsc -b && vite build
npm run lint    # eslint
```

### Backend
```bash
cd backend
npm run dev         # nodemon (auto-recarga)
npm run start      # ts-node normal
npm run build      # compilar a dist
npm run start:prod # producción (node dist/main)
npm run test       # tests unitarios
npm run test:watch # tests con watch
npm run test:cov   # coverage
npm run test:e2e   # tests e2e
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
│   └── EvaluacionPedido/         # Sub-componentes de evaluación
│       ├── SelectorLaboratorio.tsx
│       ├── RecursosEditables.tsx
│       ├── JustificacionEvaluacion.tsx
│       └── AccionesEvaluacion.tsx
├── hooks/                # Custom hooks
│   ├── useRecursosForm.ts     # Manejo de arrays de recursos
│   └── useDisponibilidad.ts  # Verificación de disponibilidad
├── pages/                # Páginas
│   ├── FormPedido/
│   │   ├── FormPedido.tsx
│   │   └── formPedidoConfig.ts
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
├── theme.ts              # Configuración MUI
└── css.ts               # Estilos globales
```

### Backend
```
backend/src/
├── modules/
│   ├── docente/
│   ├── edificio/
│   ├── laboratorio/
│   ├── tipo-recurso/
│   ├── recurso/
│   ├── equipo/
│   ├── pedido/
│   ├── pedido-recurso/
│   └── stock/                    # Módulo de stock
│       ├── stock.entity.ts
│       ├── stock.service.ts
│       ├── stock.controller.ts
│       ├── stock.module.ts
│       ├── movimiento-stock.entity.ts
│       ├── dto/stock.dto.ts
│       └── middlewares/stock.middleware.ts
├── common/
│   └── middlewares/
│       ├── validate-entity-exists.middleware.ts
│       └── validate-foreign-key.middleware.ts
├── swagger-config.ts
├── database-init.ts
├── seed.ts
└── main.ts
```

---

## Frontend Patterns

### Formularios
- **react-hook-form** con `useForm` y `Controller` para componentes MUI
- **Estructura**: `FormPedido.tsx` orquesta sub-componentes
- **Config**: `formPedidoConfig.ts` exporta tipos, valores por defecto y definiciones
- **Custom hooks**: Lógica separada en hooks (ej. `useRecursosForm`)

### Verificación de Disponibilidad
- **Mock**: `mocks/disponibilidad.ts` - funciones de verificación local (en desuso)
- **Hook**: `useDisponibilidad.ts` - integración con backend (en progreso)
- **Panel**: `PanelDisponibilidad.tsx` - muestra resultados
- **Integración**: Ver `docs/integracion-stock-evaluacion.md` para guía de integración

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
| Stock | /stock | /stock/:recursoId | /stock/movimiento | - | - | - |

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

### Endpoints Próximos (Disponibilidad)
- `POST /disponibilidad/verificar`
- `GET /disponibilidad/laboratorio/:id`
- `GET /disponibilidad/equipos`
- `GET /disponibilidad/stock`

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

Transiciones válidas:
- Pendiente → En Curso
- En Curso → Aceptado
- En Curso → Rechazado
- Pendiente → Rechazado (no permitido - debe pasar por En Curso)

---

## Pendientes

### Backend
- [ ] Módulo disponibilidad
- [ ] Tablas: reserva_laboratorio, reserva_equipo, reserva_recurso (crear entidades)
- [ ] Columnas nuevas: equipo.es_movible, recurso.requiere_preparacion, recurso.unidad

### Frontend
- [ ] Integrar endpoints de evaluación de pedidos (docs/integracion-stock-evaluacion.md)
- [ ] Integrar endpoints de stock para mostrar disponibilidad en evaluación
- [ ] Eliminar lógica de verificación local (mocks/disponibilidad.ts) una vez integrada