# AGENTS.md

## Project
Full-stack application with:
- **Frontend**: React + Vite + TypeScript + MUI v9 for laboratory booking management
- **Backend**: NestJS + Express + TypeScript + TypeORM + PostgreSQL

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

## Structure

### Frontend
- `frontend/src/components/` - reusable UI components (Navbar, FormInformacionGeneral, SeccionRecursos)
- `frontend/src/pages/` - page components (FormPedido, ListaPedidos)
- `frontend/src/hooks/` - custom hooks (useRecursosForm)
- `frontend/src/types.ts` - shared interfaces/types
- `frontend/src/theme.ts` - MUI theme configuration

### Backend
- `backend/src/` - NestJS application source
  - `modules/` - feature modules (auth, pedidos, recursos, usuarios, etc.)
  - `common/` - shared utilities, guards, decorators, filters
- `backend/src/modules/*/` - one module per feature containing:
  - `*.controller.ts` - route handlers
  - `*.service.ts` - business logic
  - `*.entity.ts` - TypeORM entity
  - `*.dto.ts` - validation DTOs
- Entity class names in PascalCase, table names in snake_case

## Architecture

### Frontend
- **Forms**: react-hook-form with `useForm` and `Controller` for MUI components
- **Form structure**: Main page (`FormPedido.tsx`) orchestrates sub-components
- **Form config**: `formPedidoConfig.ts` exports types, default values, and section definitions
- **Custom hooks**: Separate form logic into hooks (e.g., `useRecursosForm` for resource arrays)
- **State**: Controlled components via react-hook-form's `control` prop

### Backend
- **Framework**: NestJS with Express adapter
- **ORM**: TypeORM with PostgreSQL driver
- **Validation**: class-validator and class-transformer for DTO validation
- **Modules**: Each feature should be a separate NestJS module
- **Entities**: Use TypeORM decorators for table/column definitions
- **DTOs**: Use class-validator decorators for input validation
- **API**: REST controllers with proper HTTP status codes
- **Swagger**: Documentación en `/api` (configurado en main.ts)

## Key Conventions

### Frontend
- MUI v9: use `slotProps={{ htmlInput: { ... } }}` for native input attributes (not `inputProps`)
- Shared types in `types.ts`; import from there
- App.tsx = routing orchestrator only
- Components in PascalCase, props in camelCase
- Prefer MUI components over custom UI
- **Theme**: Colors should use theme tokens, not hardcoded hex values
  - Use `useTheme()` hook in components to access theme.palette
  - TableHead/TableRow defaults are defined in theme components config

### Backend
- Use NestJS CLI to generate modules/services/controllers (`nest g resource`)
- Entity class names in PascalCase, table names in snake_case
- DTOs should extend `CreateDto` and `UpdateDto` patterns
- Use `InjectRepository()` for TypeORM repository injection
- Service methods should return proper HTTP status codes via controller
- Validation errors should use NestJS built-in ValidationPipe
- Use environment variables for database credentials

## Build Order
- **Frontend**: `npm run build` runs typecheck first (`tsc -b`), so fix TS errors before building
- **Backend**: `npm run build` runs tsc compilation, verify no TypeScript errors

## Theme Setup (Frontend)
- Theme is defined in `src/theme.ts`
- App.tsx must wrap with `ThemeProvider` + `CssBaseline`
- Custom palette tokens available: `equipos`, `materiales`, `reactivos`
- Custom components defaults: `MuiTableHead`, `MuiTableRow`, `MuiPaper`

## Database Configuration
- Use `TypeOrmModule.forRoot()` in AppModule for database connection
- Configure via `dataSource` options or environment variables
- Use migrations for schema changes (`npm run migration:generate`, `npm run migration:run`)