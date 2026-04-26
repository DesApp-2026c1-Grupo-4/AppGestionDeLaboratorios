# AGENTS.md

## Project
React + Vite + TypeScript + MUI v9 frontend for laboratory booking management.

## Commands
```bash
cd frontend
npm run dev      # vite dev server
npm run build   # tsc -b && vite build
npm run lint    # eslint
```

## Structure
- `frontend/src/components/` - reusable UI components (Navbar, FormInformacionGeneral, SeccionRecursos)
- `frontend/src/pages/` - page components (FormPedido, ListaPedidos)
- `frontend/src/hooks/` - custom hooks (useRecursosForm)
- `frontend/src/types.ts` - shared interfaces/types
- `frontend/src/theme.ts` - MUI theme configuration

## Architecture
- **Forms**: react-hook-form with `useForm` and `Controller` for MUI components
- **Form structure**: Main page (`FormPedido.tsx`) orchestrates sub-components
- **Form config**: `formPedidoConfig.ts` exports types, default values, and section definitions
- **Custom hooks**: Separate form logic into hooks (e.g., `useRecursosForm` for resource arrays)
- **State**: Controlled components via react-hook-form's `control` prop

## Key Conventions
- MUI v9: use `slotProps={{ htmlInput: { ... } }}` for native input attributes (not `inputProps`)
- Shared types in `types.ts`; import from there
- App.tsx = routing orchestrator only
- Components in PascalCase, props in camelCase
- Prefer MUI components over custom UI
- **Theme**: Colors should use theme tokens, not hardcoded hex values
  - Use `useTheme()` hook in components to access theme.palette
  - TableHead/TableRow defaults are defined in theme components config

## Build Order
`npm run build` runs typecheck first (`tsc -b`), so fix TS errors before building.

## Theme Setup
- Theme is defined in `src/theme.ts`
- App.tsx must wrap with `ThemeProvider` + `CssBaseline`
- Custom palette tokens available: `equipos`, `materiales`, `reactivos`
- Custom components defaults: `MuiTableHead`, `MuiTableRow`, `MuiPaper`