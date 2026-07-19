# APP Gestion de Laboratorios

Aplicación full-stack para la gestión de reservas de laboratorios académicos.

## Requisitos Previos

- **Node.js** v18 o superior
- **npm** v9 o superior
- **PostgreSQL** v14 o superior
- **Git** (opcional)

---

## Pasos para Ejecutar

### 1. Clonar el proyecto

```bash
git clone <repo-url>
cd AppGestionDeLaboratorios
```

### 2. Configurar Base de Datos

1. Instalar PostgreSQL si no está instalado
2. Iniciar el script de inicialización:
   ```bash
   cd backend
   npx ts-node src/database-init.ts
   ```

Este script crea la base de datos `gestionlabs` si no existe.

Credenciales por defecto:
- Host: localhost
- Puerto: 5432
- Usuario: postgres
- Contraseña: root
- Base de datos: gestionlabs

### 3. Instalar Dependencias

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 4. Iniciar la Aplicación

```bash
# Terminal 1 - Backend
cd backend
npm run dev
# Servidor en http://localhost:3000

# Terminal 2 - Frontend
cd frontend
npm run dev
# Aplicación en http://localhost:5173
```

### 5. Ejecutar Seed (Datos de Prueba)

```bash
cd backend
npm run seed
```

Esto crea datos de prueba:
- 5 docentes
- 5 personal de mantenimiento
- 2 edificios
- 3 laboratorios
- 4 tipos de recurso (equipo, material, reactivo, sustancia_basica)
- 14 recursos + 4 sustancias básicas
- 19 equipos (instancias de recursos)
- Múltiples pedidos en diferentes estados
- Historial de cambios y tareas asociadas
- Reservas de laboratorio, equipos y recursos
- Historial de equipos
- Stock y movimientos de stock
- Vinculación reactivo-sustancia

---

## Roles de Usuario

La aplicación maneja 3 roles mediante autenticación local (localStorage):

| Rol | Descripción |
|-----|-------------|
| **Docente** | Crear y gestionar sus propios pedidos (solo ve sus pedidos) |
| **Gestor** | Evaluar, gestionar recursos, ver reservas y reportes (acceso total) |
| **Mantenimiento** | Gestionar tareas y post-clase solo de pedidos asignados y de fecha actual |

---

## Autorización y Validaciones (Frontend)

Se implementaron controles de acceso por ownership y fecha:

### Ownership por Rol
- **Docente**: Solo accede a `/pedidos/:id`, `/pedidos/:id/editar` si `pedido.docente.id === user.docenteId`
- **Mantenimiento**: Solo accede a `/pedidos/:id`, `/pedidos/:id/tareas`, `/pedidos/:id/post-clase` si `pedido.personalMantenimientoId === user.personalMantenimientoId`
- **Gestor**: Acceso sin restricciones de ownership

### Restricción de Fecha Actual (Mantenimiento)
El rol Mantenimiento solo puede acceder a pedidos cuya `fecha === hoy`:
- Detalle de pedido
- Tareas de preparación
- Post-clase

### Componente `ErrorDisplay` (Reutilizable)
Nuevo componente en `frontend/src/components/ErrorDisplay.tsx` para estados de error consistentes:
- Tipos: `unauthorized`, `date-restriction`, `not-found`, `server-error`, `validation`, `forbidden`, `generic`
- Iconos y colores semánticos por tipo
- Layout responsive (apilado en móvil, lado a lado en desktop)
- Botones contextuales: Reintentar, Volver, Ir al inicio
- Variantes predefinidas: `UnauthorizedError`, `DateRestrictionError`, `NotFoundError`, `ServerError`, `FormError`

---

## Estructura del Proyecto

```
AppGestionDeLaboratorios/
├── backend/                    # NestJS + TypeORM + PostgreSQL
│   ├── src/
│   │   ├── main.ts
│   │   ├── app.module.ts
│   │   ├── database-init.ts
│   │   ├── swagger-config.ts
│   │   ├── common/
│   │   │   ├── middlewares/
│   │   │   └── validators/
│   │   ├── modules/
│   │   │   ├── docente/
│   │   │   ├── edificio/
│   │   │   ├── laboratorio/
│   │   │   ├── tipo-recurso/
│   │   │   ├── recurso/
│   │   │   ├── equipo/
│   │   │   ├── pedido/
│   │   │   ├── pedido-recurso/
│   │   │   ├── historial/
│   │   │   ├── historial-equipo/
│   │   │   ├── tarea/
│   │   │   ├── stock/
│   │   │   ├── reserva/
│   │   │   ├── personal-mantenimiento/
│   │   │   └── reactivo-sustancia/
│   │   └── seed.ts
│   └── test/                   # Tests e2e
│
└── frontend/                   # React + Vite + TypeScript + MUI v9
    └── src/
        ├── components/
        │   ├── CalendarioReservas/
        │   ├── EvaluacionPedido/
        │   ├── FormPedidoYEditarPedido/
        │   ├── GestionRecursos/
        │   ├── HistorialStock/
        │   └── PostClase/
        ├── pages/
        ├── hooks/
        ├── services/
        ├── utils/
        └── test/
```

---

## Scripts Disponibles

### Backend

| Comando | Descripción |
|---------|------------|
| `npm run dev` | Iniciar en desarrollo (nodemon) |
| `npm run start` | Iniciar (nest start) |
| `npm run start:prod` | Ejecutar compilación (node dist/main) |
| `npm run start:debug` | Debug con watch |
| `npm run build` | Compilar a dist/ (nest build) |
| `npm run seed` | Poblar base de datos |
| `npm run lint` | Linting |
| `npm run format` | Formateo con Prettier |
| `npm run test` | Tests unitarios (Jest) |
| `npm run test:watch` | Tests con watch |
| `npm run test:cov` | Coverage |
| `npm run test:debug` | Debug tests |
| `npm run test:e2e` | Tests end-to-end |

### Frontend

| Comando | Descripción |
|---------|------------|
| `npm run dev` | Iniciar desarrollo (Vite) |
| `npm run build` | Compilar (typecheck + build) |
| `npm run lint` | Linting |
| `npm run preview` | Preview de producción |
| `npm run test` | Tests (Vitest) |
| `npm run test:watch` | Tests con watch |
| `npm run test:coverage` | Coverage |

---

## Estados de Pedido

- **Pendiente** - Pedido nuevo, esperando evaluación
- **En Curso** - Pedido en evaluación
- **Aceptado** - Pedido aprobado
- **Rechazado** - Pedido rechazado

Transiciones: Pendiente → En Curso → Aceptado/Rechazado

---

## Tecnologías

### Backend
- NestJS v11
- TypeORM v0.3
- PostgreSQL
- Express
- Swagger (OpenAPI)
- Jest + Supertest (testing)

### Frontend
- React v19
- Vite v8
- TypeScript v6
- MUI v9 (Material UI)
- React Hook Form v7
- React Router v7
- Vitest + Testing Library (testing)
- jsPDF (exportación)

---

## Solución de Problemas

### Error de conexión a base de datos
Verificar que PostgreSQL esté corriendo y las credenciales en `backend/.env` sean correctas.

### Error de dependencias
Eliminar `node_modules` y `package-lock.json`, luego ejecutar `npm install` nuevamente.

### Puertos en uso
- Backend: 3000
- Frontend: 5173

Cambiar en el archivo de configuración respectivo si hay conflicto.
