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
- 3 docentes
- 2 edificios
- 3 laboratorios
- 9 recursos (equipos, materiales, reactivos)
- 5 equipos
- 4 pedidos en diferentes estados
- Historial y tareas asociadas

---

## Estructura del Proyecto

```
AppGestionDeLaboratorios/
├── backend/           # NestJS + TypeORM + PostgreSQL
│   ├── src/
│   │   └── modules/  # Módulos del sistema
│   │       ├── docente/
│   │       ├── edificio/
│   │       ├── laboratorio/
│   │       ├── tipo-recurso/
│   │       ├── recurso/
│   │       ├── equipo/
│   │       ├── pedido/
│   │       ├── historial/
│   │       ├── tarea/
│   │       ├── stock/
│   │       └── reserva/
│   └── seed.ts       # Datos iniciales
└── frontend/        # React + Vite + TypeScript + MUI
    └── src/
        ├── components/
        ├── pages/
        ├── hooks/
        └── services/
```

---

##Scripts Disponibles

### Backend

| Comando | Descripción |
|---------|------------|
| `npm run dev` | Iniciar en desarrollo (nodemon) |
| `npm run start` | Iniciar en producción (ts-node) |
| `npm run build` | Compilar a JavaScript |
| `npm run start:prod` | Ejecutar compilación |
| `npm run seed` | Poblar base de datos |
| `npm run test` | Tests unitarios |
| `npm run test:watch` | Tests con watch |
| `npm run test:cov` | Coverage |

### Frontend

| Comando | Descripción |
|---------|------------|
| `npm run dev` | Iniciar desarrollo (Vite) |
| `npm run build` | Compilar (typecheck + build) |
| `npm run lint` | Linting |

---

## Estados de Pedido

- **Pendiente** - Pedido nuevo, await evaluación
- **En Curso** - Pedido en evaluación
- **Aceptado** - Pedido aprobado
- **Rechazado** - Pedido rechazado
- **Completado** - Pedido concretado

---

## Tecnologías

### Backend
- NestJS
- TypeORM
- PostgreSQL
- Express
- Swagger (OpenAPI)

### Frontend
- React
- Vite
- TypeScript
- MUI v9
- React Hook Form

---

## Solución de Problemas

### Error de conexión a base de datos
Verificar que PostgreSQL esté corriendo y las credenciales en `backend/.env` sean correctas.

### Error de dependencias
Eliminar `node_modules` y `package-lock.json`, luego ejecutar `npm install` nuevamente.

### Puertos en uso
- Backend: 3000
- Frontend: 5173

Cambiar en el archivo de configuración respective si hay conflicto.