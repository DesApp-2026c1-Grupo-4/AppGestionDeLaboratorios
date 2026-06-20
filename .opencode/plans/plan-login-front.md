# Plan: Pantalla de Login responsive con imagen difuminada

## Objetivo

Rediseñar la pantalla de Login de GestionLab con un layout moderno de dos zonas (imagen + formulario), imagen de fondo difuminada con gradiente hacia la derecha, diseño responsive para todos los breakpoints, y colores acordes a la app actual (`#1976d2` primary, `#f4f6f8` fondo).

## Paleta de colores

| Elemento | Color |
|----------|-------|
| Primary (botón, título) | `#1976d2` |
| Fondo sección formulario | `#f4f6f8` |
| Texto subtítulo | `#4B5563` |
| Fondo tarjeta | `rgba(255,255,255,.92)` |

## Assets

| Archivo | Ruta |
|---------|------|
| Imagen fondo laboratorio | `frontend/public/imagen-fondo-login.png` |

## Archivos a crear

| Archivo | Propósito |
|---------|-----------|
| `frontend/src/components/Login/LoginLayout.tsx` | Layout con imagen de fondo + gradiente difuminado + diseño responsive |
| `frontend/src/components/Login/LoginHeader.tsx` | Logo + título "GestionLab" + subtítulo |
| `frontend/src/components/Login/LoginCard.tsx` | Tarjeta flotante con formulario completo |
| `frontend/src/components/Login/LoginFooter.tsx` | Mensaje institucional inferior |

## Archivos a modificar

| Archivo | Cambio |
|---------|--------|
| `frontend/src/pages/Login.tsx` | Reescribir como orquestador de componentes |
| `frontend/src/theme.ts` | Agregar fuentes Inter / Poppins |
| `frontend/src/App.tsx` | Ocultar Navbar en rutas `/` y `/login` |

---

## Diseño responsive

### Desktop (>=900px)
- Flex horizontal: imagen 40% izquierda + formulario 60% derecha
- Imagen con `background-size: cover` y gradiente:
  ```
  linear-gradient(90deg,
    rgba(244,246,248,0) 0%,
    rgba(244,246,248,0.1) 35%,
    rgba(244,246,248,0.6) 60%,
    rgba(244,246,248,1) 80%
  )
  ```
- Formulario centrado verticalmente en zona derecha

### Tablet (600px - 899px)
- Misma estructura pero imagen 35% | formulario 65%
- Padding y tamaños de fuente reducidos

### Mobile (<600px)
- Imagen como fondo de pantalla completa
- Capa blanca semitransparente `rgba(255,255,255,0.88)` overlay
- Contenido centrado vertical y horizontalmente
- Sin columna izquierda

---

## Estructura de componentes

```
Login.tsx (orquestador)
├── LoginLayout.tsx
│   ├── Box imagen + gradiente (desktop) / overlay (mobile)
│   ├── Box contenido derecho
│   │   ├── LoginHeader.tsx
│   │   │   └── Typography "GestionLab" + subtítulo
│   │   ├── LoginCard.tsx (Paper flotante)
│   │   │   ├── TextField email (con icono Person)
│   │   │   ├── TextField password (con toggle visibilidad)
│   │   │   ├── Checkbox "Recordarme" + Link "¿Olvidaste tu contraseña?"
│   │   │   └── Button "Ingresar" (con loading state)
│   │   └── LoginFooter.tsx
```

---

## Secuencia de commits

| # | Commit | Archivos |
|---|--------|----------|
| 1 | `feat(login): agregar imagen de fondo laboratorio-login.png` | `public/imagen-fondo-login.png` |
| 2 | `feat(login): actualizar theme con tipografía Inter y Poppins` | `src/theme.ts` |
| 3 | `feat(login): crear LoginLayout con fondo, gradiente difuminado y responsive` | `src/components/Login/LoginLayout.tsx` |
| 4 | `feat(login): crear LoginHeader con logo UNAHUR y título` | `src/components/Login/LoginHeader.tsx` |
| 5 | `feat(login): crear LoginFooter con mensaje institucional` | `src/components/Login/LoginFooter.tsx` |
| 6 | `feat(login): crear LoginCard con estructura de Paper flotante` | `src/components/Login/LoginCard.tsx` |
| 7 | `feat(login): agregar campo email con icono a LoginCard` | `src/components/Login/LoginCard.tsx` |
| 8 | `feat(login): agregar campo password con toggle de visibilidad` | `src/components/Login/LoginCard.tsx` |
| 9 | `feat(login): agregar checkbox Recordarme y enlace ¿Olvidaste contraseña?` | `src/components/Login/LoginCard.tsx` |
| 10 | `feat(login): agregar botón Ingresar con estado de loading` | `src/components/Login/LoginCard.tsx` |
| 11 | `feat(login): integrar react-hook-form con Controller y validación` | `src/components/Login/LoginCard.tsx` |
| 12 | `feat(login): integrar SnackbarGlobal para errores y éxito` | `src/components/Login/LoginCard.tsx` |
| 13 | `feat(login): reescribir Login.tsx como orquestador de subcomponentes` | `src/pages/Login.tsx` |
| 14 | `fix(navbar): ocultar Navbar en rutas de login` | `src/App.tsx` |
| 15 | `fix(login): ajustes responsive para tablet y mobile` | `src/components/Login/LoginLayout.tsx` |
| 16 | `fix(login): corregir errores de tipo y build detectados` | Varios |

---

## Detalle del gradiente difuminado

El efecto de difuminado se logra con un pseudo-elemento (`Box` absoluto) sobre la imagen:

```tsx
<Box
  sx={{
    position: 'absolute',
    inset: 0,
    background: 'linear-gradient(90deg, ...)',
  }}
/>
```

En mobile el gradiente se reemplaza por un overlay blanco uniforme:

```tsx
<Box
  sx={{
    position: 'absolute',
    inset: 0,
    bgcolor: 'rgba(255,255,255,0.88)',
  }}
/>
```

## Consideraciones

- No se requiere logo UNAHUR externo; se omite si no hay asset disponible.
- La tarjeta usa Paper de MUI con estilos `borderRadius: 20px` y `boxShadow`.
- Los iconos de los campos se implementan con MUI `InputProps.startAdornment`.
- El toggle de password usa `IconButton` con `Visibility` / `VisibilityOff`.
- Los errores se muestran mediante `SnackbarGlobal` (ya existente en la app).
- El estado de carga del botón usa `CircularProgress` de 24px dentro del Button.
