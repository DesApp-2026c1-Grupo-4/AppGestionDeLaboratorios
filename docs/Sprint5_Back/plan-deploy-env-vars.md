# Plan: Deploy — Variables de Entorno para DB y API URL

## Cambios realizados

### 1. `backend/src/app.module.ts` — Conexión a PostgreSQL vía env vars

**Antes:** Valores hardcodeados para desarrollo local

```ts
TypeOrmModule.forRoot({
  type: 'postgres',
  host: 'localhost',
  port: 5432,
  username: 'postgres',
  password: 'root',
  database: 'gestionlabs',
  autoLoadEntities: true,
  synchronize: true,
}),
```

**Después:** Variables de entorno con fallback a valores locales

```ts
TypeOrmModule.forRoot({
  type: 'postgres',
  host: process.env.DATABASE_HOST || 'localhost',
  port: Number(process.env.DATABASE_PORT) || 5432,
  username: process.env.DATABASE_USER || 'postgres',
  password: process.env.DATABASE_PASSWORD || 'root',
  database: process.env.DATABASE_NAME || 'gestionlabs',
  ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : false,
  autoLoadEntities: true,
  synchronize: true,
}),
```

**Variables de entorno disponibles:**

| Variable | Default | Descripción |
|----------|---------|-------------|
| `DATABASE_HOST` | `localhost` | Host de PostgreSQL |
| `DATABASE_PORT` | `5432` | Puerto de PostgreSQL |
| `DATABASE_USER` | `postgres` | Usuario de la DB |
| `DATABASE_PASSWORD` | `root` | Contraseña de la DB |
| `DATABASE_NAME` | `gestionlabs` | Nombre de la base de datos |
| `DATABASE_SSL` | `false` | `"true"` para habilitar SSL (Railway, Neon, etc.) |

### 2. `frontend/src/services/axios.ts` — API URL vía env vars

**Antes:**

```ts
baseURL: 'http://localhost:3000',
```

**Después:**

```ts
baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
```

**Variable de entorno:**

| Variable | Default | Descripción |
|----------|---------|-------------|
| `VITE_API_URL` | `http://localhost:3000` | URL del backend (ej: `https://app.railway.app`) |

### 3. `database-init.ts` y `seed.ts`

No se modificaron. Se ejecutan localmente y toman los valores hardcodeados originales. Si se necesita ejecutar seed contra la DB remota, se debe crear un script separado que use las env vars, o bien conectarse directamente desde Railway.

### 4. Railway — Variables requeridas

| Variable | Valor |
|----------|-------|
| `DATABASE_SSL` | `true` |
| `PORT` | `3000` |
| `JWT_SECRET` | Una clave secreta |

Railway provee automáticamente `DATABASE_URL` (conexión completa). Si se prefiere usarla, descomponer en variables individuales no es necesario.

### 5. Vercel — Variable requerida

| Variable | Valor |
|----------|-------|
| `VITE_API_URL` | `https://<backend>.up.railway.app` |
