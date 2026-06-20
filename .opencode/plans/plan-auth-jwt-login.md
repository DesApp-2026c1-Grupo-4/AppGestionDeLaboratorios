# Plan de Implementación: Autenticación JWT + Login con Email/Contraseña

## Resumen

Reemplazar el sistema de login actual (selección de rol + nombre desde dropdown, sin contraseña) por un sistema completo de autenticación con JWT, email y contraseña hasheada con bcrypt. Se crea una entidad `Usuario` unificada que soporta los 3 roles (`Docente`, `Mantenimiento`, `Gestor`) y se refactoriza el frontend para usar axios con interceptores de token.

---

## Fase 1: Backend — Entidad Usuario + Seed

### Objetivo
Crear la tabla `usuarios` en la BD y poblar datos de prueba. No hay JWT ni auth todavía.

### Pasos

1. **Instalar dependencia**
   ```bash
   cd backend
   npm install bcrypt
   npm install -D @types/bcrypt
   ```

2. **Crear entidad Usuario**
   - Archivo: `backend/src/modules/usuario/usuario.entity.ts`
   - Columnas:
     - `id`: PK auto-generada
     - `email`: string, unique, not null
     - `password`: string, not null (se almacena hasheado con bcrypt)
     - `rol`: enum (`'Docente' | 'Mantenimiento' | 'Gestor'`), not null
     - `docenteId`: int, nullable (FK lógica a tabla `docente`, solo cuando rol=Docente)
     - `personalMantenimientoId`: int, nullable (FK lógica a `personal_mantenimiento`, solo cuando rol=Mantenimiento)
     - `gestorNombre`: varchar, nullable (solo cuando rol=Gestor, ya que no existe entidad Gestor)
     - `creadoEn`: timestamp, auto-generado

3. **Crear DTOs**
   - `backend/src/modules/usuario/dto/create-usuario.dto.ts`: email, password, rol, docenteId?, personalMantenimientoId?, gestorNombre?
   - `backend/src/modules/usuario/dto/login.dto.ts`: email, password (ambos required)

4. **Crear UsuarioService**
   - `backend/src/modules/usuario/usuario.service.ts`
   - Métodos CRUD básicos: `findAll()`, `findOne(id)`, `findByEmail(email)`, `create(dto)`, `update(id, dto)`, `delete(id)`
   - En `create()`: hashear password con `bcrypt.hashSync(password, 10)` antes de guardar

5. **Crear UsuarioModule**
   - `backend/src/modules/usuario/usuario.module.ts`
   - Importar `TypeOrmModule.forFeature([Usuario])`
   - Exportar `UsuarioService`

6. **Registrar en AppModule**
   - En `backend/src/app.module.ts`: agregar `UsuarioModule` a los imports

7. **Actualizar seed**
   - Archivo: `backend/seed.ts`
   - Agregar `Usuario` a la lista de entidades del `DataSource`
   - Al final del seed, insertar usuarios:
     - 5 docentes: `juan.perez@unahur.edu.ar`, `maria.garcia@unahur.edu.ar`, `carlos.lopez@unahur.edu.ar`, `ana.martinez@unahur.edu.ar`, `roberto.sanchez@unahur.edu.ar` → password: `"123456"`
     - 5 mantenimiento: `carlos.gomez@unahur.edu.ar`, `laura.rodriguez@unahur.edu.ar`, `pedro.fernandez@unahur.edu.ar`, `maria.lopez@unahur.edu.ar`, `jorge.martinez@unahur.edu.ar` → password: `"123456"`
     - 1 gestor: `gestor@unahur.edu.ar` → password: `"123456"`
   - Usar `bcrypt.hashSync("123456", 10)` para hashear

### Test de verificación
```bash
cd backend
npm run seed
# Verificar en BD: SELECT email, rol FROM usuarios;
# Deberían aparecer 11 registros con passwords hasheados
```

---

## Fase 2: Backend — Módulo Auth (Passport + JWT)

### Objetivo
Implementar endpoint `POST /auth/login` que valide credenciales y devuelva un JWT.

### Pasos

1. **Instalar dependencias**
   ```bash
   npm install @nestjs/jwt @nestjs/passport passport passport-jwt
   npm install -D @types/passport-jwt
   ```

2. **Crear JwtStrategy**
   - Archivo: `backend/src/modules/auth/jwt.strategy.ts`
   - Extraer token del header `Authorization: Bearer <token>`
   - Validar firma con `JwtModule.register({ secret, signOptions: { expiresIn: '8h' } })`
   - Devolver payload: `{ sub, email, rol, docenteId, personalMantenimientoId, gestorNombre }`

3. **Crear AuthService**
   - Archivo: `backend/src/modules/auth/auth.service.ts`
   - `validateUser(email: string, pass: string)`: busca usuario por email, compara con bcrypt, devuelve usuario sin password
   - `login(user: Usuario)`: genera y devuelve `{ access_token, user }` donde `user` es los datos del usuario sin password

4. **Crear AuthController**
   - Archivo: `backend/src/modules/auth/auth.controller.ts`
   - `POST /auth/login`: recibe `{ email, password }`, llama a `authService.validateUser()`, si ok → `authService.login()`, si no → 401
   - Ruta pública (sin guard JWT)

5. **Crear JwtAuthGuard**
   - Archivo: `backend/src/modules/auth/jwt-auth.guard.ts`
   - Extiende `AuthGuard('jwt')` de Passport
   - Opcional: decorador `@Public()` para marcar rutas públicas

6. **Crear AuthModule**
   - Archivo: `backend/src/modules/auth/auth.module.ts`
   - Importar `UsuarioModule`, `PassportModule`, `JwtModule.register({ secret: 'jwtSecretKey', signOptions: { expiresIn: '8h' } })`
   - Exportar `JwtModule` y `JwtStrategy` para que otros módulos puedan usar guards

7. **Registrar en AppModule**
   - Agregar `AuthModule` a los imports de `AppModule`

### Test de verificación
```bash
# Probar login correcto
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"gestor@unahur.edu.ar","password":"123456"}'
# → 200, devuelve { access_token: "eyJ...", user: { id, email, rol: "Gestor", ... } }

# Probar login incorrecto
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"gestor@unahur.edu.ar","password":"wrong"}'
# → 401 Unauthorized
```

---

## Fase 3: Frontend — axios + auth.ts + nuevo Login

### Objetivo
Migrar el frontend a axios, crear el sistema de almacenamiento de token, y reemplazar el Login.tsx actual por un formulario email/contraseña.

### Pasos

1. **Instalar axios**
   ```bash
   cd frontend
   npm install axios
   ```

2. **Crear instancia axios global**
   - Archivo: `frontend/src/services/axios.ts`
   - Crear instancia con `baseURL: 'http://localhost:3000'`
   - **Request interceptor**: si hay token en localStorage, adjuntar `Authorization: Bearer <token>`
   - **Response interceptor**: si error 401, llamar `logout()` y redirigir a `/login`
   - Exportar la instancia como `default`

3. **Actualizar utils/auth.ts**
   - Mantener `AppUser` y `AppUserRole` existentes
   - Agregar:
     - `login(email: string, password: string): Promise<AuthResponse>` — llama a POST /auth/login, guarda token + user en localStorage
     - `logout(): void` — limpia `token` y `user` de localStorage, redirige a `/login`
     - `getToken(): string | null` — lee `access_token` de localStorage
     - `getTokenPayload(): any` — decodifica payload del JWT sin librería (`JSON.parse(atob(token.split('.')[1]))`)
     - `isAuthenticated(): boolean` — verifica que exista token y no haya expirado
   - Mantener `getCurrentUser()` y `getRoleHome()` existentes (sin cambios)
   - Agregar interfaz `AuthResponse { access_token: string; user: AppUser }`

4. **Reemplazar Login.tsx completamente**
   - Archivo: `frontend/src/pages/Login.tsx`
   - Eliminar: cards de roles, selects de docentes/mantenimiento, lógica de selección, fetch de docentes/personal
   - Nuevo componente:
     - `Container` centrado con `Card`
     - `TextField` para email (con validación tipo email)
     - `TextField` para password (type="password")
     - `Button` "Iniciar sesión" con estado de loading
     - `Alert` para mostrar errores (credenciales inválidas, error de conexión)
     - En éxito: llamar `auth.login()`, redirigir según rol usando `getRoleHome()`
     - Si ya hay sesión activa, redirigir automáticamente (comportamiento actual se mantiene)
   - **Ya no se necesita importar** `apiDocentes`, `apiPersonalMantenimiento`, `Docente`, `PersonalMantenimiento`, `Select`, `MenuItem`, `FormControl`, `InputLabel`, `type SelectChangeEvent`

### Test de verificación
```bash
cd frontend
npm run dev
# Abrir http://localhost:5173
# Ingresar: gestor@unahur.edu.ar / 123456
# → Debería redirigir a /gestor
# Verificar que en localStorage aparezcan "access_token" y "user"
```

---

## Fase 4: Frontend — Migrar api.ts a axios + ProtectedRoute

### Objetivo
Migrar todos los services de `fetch` a axios, y mejorar `ProtectedRoute` para validar el token.

### Pasos

1. **Refactorizar api.ts**
   - Archivo: `frontend/src/services/api.ts`
   - Reemplazar la función `fetchJson<T>` por llamadas a la instancia axios
   - Cada `apiService.getAll()` cambia de:
     ```typescript
     getAll: () => fetchJson<Docente[]>('/docentes'),
     ```
     a:
     ```typescript
     getAll: () => api.get<Docente[]>('/docentes').then(r => r.data),
     ```
   - Migrar todos los namespaces en este orden (se puede hacer de a uno):
     1. `apiDocentes`
     2. `apiEdificios`
     3. `apiLaboratorios`
     4. `apiTiposRecurso`
     5. `apiRecursos`
     6. `apiEquipos`
     7. `apiPedidos`
     8. `apiPersonalMantenimiento`
     9. `apiStock`
     10. `apiReactivosSustancias`
     11. `apiHistorial`
     12. `apiTareas`
     13. `apiReservas`
     14. `apiDisponibilidad`
   - Nota: axios automáticamente lanza error en status no-ok, y parsea el body como JSON. No hay que hacer `response.json()` manual.

2. **Actualizar ProtectedRoute**
   - Archivo: `frontend/src/components/ProtectedRoute.tsx`
   - Además de verificar `getCurrentUser()`, agregar validación de expiración del token:
     ```typescript
     const payload = getTokenPayload();
     if (!payload || payload.exp * 1000 < Date.now()) {
       logout();
       return <Navigate to="/login" replace />;
     }
     ```
   - Si no hay token o expiró, redirigir a login
   - Mantener la verificación de `allowedRoles` existente

### Test de verificación
```bash
cd frontend
npm run build
# No debería haber errores de tipo
npm run dev
# Navegar por la app, verificar que todas las llamadas funcionan
# Verificar en DevTools > Network que todas las requests incluyen
#   Authorization: Bearer eyJ...
```

---

## Fase 5: Backend — Proteger endpoints con Guards

### Objetivo
Proteger los endpoints del backend para que solo acepten requests con JWT válido.

### Pasos

1. **Elegir estrategia de protección**

   Opción A (recomendada): **Guard global con @Public()**
   - En `auth.module.ts` (o `app.module.ts`), proveer `APP_GUARD` con `JwtAuthGuard`
   - Crear decorador `@Public()` en `auth/public.decorator.ts`
   - En `JwtAuthGuard`, si la ruta tiene `@Public()`, permitir acceso sin token
   - Marcar `POST /auth/login` como `@Public()`
   - Todas las demás rutas quedan protegidas automáticamente

   Opción B (más simple pero manual): **Guard por controller**
   - Agregar `@UseGuards(AuthGuard('jwt'))` en cada controller

2. **Implementar Opción A (recomendada)**
   - Crear `backend/src/modules/auth/public.decorator.ts`:
     ```typescript
     import { SetMetadata } from '@nestjs/common';
     export const IS_PUBLIC_KEY = 'isPublic';
     export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
     ```
   - Modificar `JwtAuthGuard` para checkear metadata:
     ```typescript
     @Injectable()
     export class JwtAuthGuard extends AuthGuard('jwt') {
       constructor(private reflector: Reflector) {
         super();
       }
       canActivate(context: ExecutionContext) {
         const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
           context.getHandler(),
           context.getClass(),
         ]);
         if (isPublic) return true;
         return super.canActivate(context);
       }
     }
     ```
   - Agregar `@Public()` a `POST /auth/login` en AuthController
   - En `AuthModule`, agregar `{ provide: APP_GUARD, useClass: JwtAuthGuard }`
   - (Opcional) Agregar `@Public()` a `GET /` u otras rutas que deban ser públicas

3. **Verificar que funciona**
   - Endpoints sin token → 401
   - Endpoints con token inválido/expirado → 401
   - Endpoints con token válido → funcionan normalmente
   - `POST /auth/login` → funciona sin token

### Test de verificación
```bash
# Sin token → 401
curl http://localhost:3000/docentes
# → 401

# Con token inválido → 401
curl http://localhost:3000/docentes \
  -H "Authorization: Bearer token-invalido"
# → 401

# Con token válido → funciona
TOKEN=$(curl -s -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"gestor@unahur.edu.ar","password":"123456"}' | \
  node -e "process.stdin.on('data',d=>console.log(JSON.parse(d).access_token))")
curl http://localhost:3000/docentes \
  -H "Authorization: Bearer $TOKEN"
# → 200, devuelve lista de docentes
```

---

## Resumen de archivos creados/modificados

| Archivo | Acción | Fase |
|---------|--------|------|
| `backend/package.json` | Modificar (agregar bcrypt, @nestjs/jwt, etc.) | 1, 2 |
| `backend/src/modules/usuario/usuario.entity.ts` | Crear | 1 |
| `backend/src/modules/usuario/usuario.service.ts` | Crear | 1 |
| `backend/src/modules/usuario/usuario.module.ts` | Crear | 1 |
| `backend/src/modules/usuario/dto/create-usuario.dto.ts` | Crear | 1 |
| `backend/src/modules/usuario/dto/login.dto.ts` | Crear | 1 |
| `backend/src/app.module.ts` | Modificar (agregar UsuarioModule, AuthModule) | 1, 2 |
| `backend/seed.ts` | Modificar (agregar usuarios) | 1 |
| `backend/src/modules/auth/auth.module.ts` | Crear | 2 |
| `backend/src/modules/auth/auth.service.ts` | Crear | 2 |
| `backend/src/modules/auth/auth.controller.ts` | Crear | 2 |
| `backend/src/modules/auth/jwt.strategy.ts` | Crear | 2 |
| `backend/src/modules/auth/jwt-auth.guard.ts` | Crear (mejorar en F5) | 2, 5 |
| `backend/src/modules/auth/public.decorator.ts` | Crear | 5 |
| `frontend/package.json` | Modificar (agregar axios) | 3 |
| `frontend/src/services/axios.ts` | Crear | 3 |
| `frontend/src/utils/auth.ts` | Modificar (agregar login, token, logout) | 3 |
| `frontend/src/pages/Login.tsx` | Reemplazar completamente | 3 |
| `frontend/src/services/api.ts` | Modificar (fetch → axios) | 4 |
| `frontend/src/components/ProtectedRoute.tsx` | Modificar (validar expiración token) | 4 |
