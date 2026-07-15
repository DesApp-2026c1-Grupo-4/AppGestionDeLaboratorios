# Corrección de Tests del Frontend

## Resumen

**5 archivos de test fallan** con un total de **44 tests fallidos** y **10 errores no manejados**.

**Causa raíz:** Vitest v4 introdujo verificación estricta de propiedades mock. Cuando un test define `vi.mock("@mui/icons-material", ...)` con solo un subconjunto de iconos, los componentes que importan iconos adicionales desde `@mui/icons-material` (que no están en ese mock local) lanzan:

```
[vitest] No "X" export is defined on the "@mui/icons-material" mock.
```

Esto rompe el renderizado del componente completo, causando todos los failures.

---

## Archivo 1: `src/test/pages/HistorialStock.test.tsx`

**12 tests fallidos + 10 errores no manejados**

**Error principal:**
```
[vitest] No "FilterListOutlined" export is defined on the "@mui/icons-material" mock.
```

**Causa:** Líneas 50-55 sobrescriben el mock global con solo 4 iconos:
```ts
vi.mock("@mui/icons-material", () => ({
  ArrowBackOutlined: () => null,
  DownloadOutlined: () => null,
  Inventory2Outlined: () => null,
  ScienceOutlined: () => null,
}));
```

Pero el `HistorialStockView` renderiza `TablaHeader`, que importa `CloseOutlined`, `FilterListOutlined`, `SearchOutlined`, `AddOutlined`, `SortOutlined`. Al faltar estos, el árbol de componentes colapsa y no se renderiza nada.

**Solución aplicada:** Reemplazar el mock local para que incluya todos los iconos faltantes:
```ts
vi.mock("@mui/icons-material", () => ({
  ArrowBackOutlined: () => null,
  DownloadOutlined: () => null,
  Inventory2Outlined: () => null,
  ScienceOutlined: () => null,
  CloseOutlined: () => null,
  FilterListOutlined: () => null,
  SearchOutlined: () => null,
  AddOutlined: () => null,
  SortOutlined: () => null,
  __esModule: true,
}));
```

✅ **CORREGIDO**

---

## Archivo 2: `src/test/pages/ListaPedidos.test.tsx`

**14 tests fallidos**

**Error principal:**
```
[vitest] No "SearchOutlined" export is defined on the "@mui/icons-material" mock.
```
```
[vitest] No "SortOutlined" export is defined on the "@mui/icons-material" mock.
```
```
[vitest] No "ChevronLeft" export is defined on the "@mui/icons-material" mock.
```

**Causa:** Líneas 10-14 usan mocks de sub-ruta (`@mui/icons-material/FilterList`, etc.) en lugar de mockear `@mui/icons-material` directamente. Los componentes importan desde `@mui/icons-material` (no desde sub-rutas), y además los nombres de importación reales son con sufijo `Outlined` (ej. `VisibilityOutlined`, no `Visibility`).

```ts
// Código actual (INCORRECTO):
vi.mock("@mui/icons-material/FilterList", () => ({ default: () => null }));
vi.mock("@mui/icons-material/Visibility", () => ({ default: () => null }));
vi.mock("@mui/icons-material/Edit", () => ({ default: () => null }));
vi.mock("@mui/icons-material/Assignment", () => ({ default: () => null }));
vi.mock("@mui/icons-material/RateReview", () => ({ default: () => null }));
```

**Solución aplicada:** Reemplazar con un mock de `@mui/icons-material` que incluya todos los iconos necesarios:

```ts
vi.mock("@mui/icons-material", () => ({
  FilterListOutlined: () => null,
  SearchOutlined: () => null,
  SortOutlined: () => null,
  AddOutlined: () => null,
  CloseOutlined: () => null,
  VisibilityOutlined: () => null,
  EditOutlined: () => null,
  AssignmentOutlined: () => null,
  RateReviewOutlined: () => null,
  AssignmentReturnedOutlined: () => null,
  ChevronLeft: () => null,
  ChevronRight: () => null,
  __esModule: true,
}));
```

✅ **CORREGIDO** - 14 tests pasan

---

## Archivo 3: `src/test/pages/MaterialesDescarteTable.test.tsx`

**5 tests fallidos**

**Error principal:**
```
[vitest] No "SearchOutlined" export is defined on the "@mui/icons-material" mock.
```

**Causa:** Líneas 6-9 sobrescriben el mock con solo 2 iconos:
```ts
vi.mock("@mui/icons-material", () => ({
  EditOutlined: () => <span data-testid="edit-icon" />,
  Inventory2Outlined: () => null,
}));
```

Pero `MaterialesDescarteTable` renderiza `TablaHeader` que necesita `SearchOutlined`, `AddOutlined`, `FilterListOutlined`, `SortOutlined`.

**Solución aplicada:** Agregar los iconos faltantes al mock:
```ts
vi.mock("@mui/icons-material", () => ({
  EditOutlined: () => <span data-testid="edit-icon" />,
  Inventory2Outlined: () => null,
  SearchOutlined: () => null,
  AddOutlined: () => null,
  FilterListOutlined: () => null,
  SortOutlined: () => null,
  __esModule: true,
}));
```

**Nota adicional:** El test "muestra columnas para material con 'Sin registro' cuando no hay entradas" esperaba 4 chips "Sin registro" pero el componente solo renderiza uno de los dos views (desktop O mobile, no ambos), así que solo hay 2 chips (expirado + rotura). Se corrigió la expectativa a `2`.

✅ **CORREGIDO** - 5 tests pasan

---

## Archivo 4: `src/test/pages/OrdenarPedidosDialog.test.tsx`

**7 tests fallidos**

**Error principal:**
```
[vitest] No "CloseOutlined" export is defined on the "@mui/icons-material" mock.
```

**Causa:** Líneas 6-8 sobrescriben el mock con solo 1 icono:
```ts
vi.mock("@mui/icons-material", () => ({
  SortOutlined: () => null,
}));
```

Pero `OrdenarPedidosDialog` renderiza `SortDialog`, que importa `CloseOutlined` de `@mui/icons-material`.

**Solución aplicada:** Agregar `CloseOutlined` al mock:
```ts
vi.mock("@mui/icons-material", () => ({
  SortOutlined: () => null,
  CloseOutlined: () => null,
  __esModule: true,
}));
```

**Nota adicional:** El test "cierra al hacer click en Cerrar" fallaba porque hay dos botones con nombre "Cerrar" (el icon button del dialog con aria-label y el botón de acción con texto). Se corrigió el test para hacer click en el último (el botón de acción).

✅ **CORREGIDO** - 7 tests pasan

---

## Archivo 5: `src/test/pages/EquiposEstadoTable.test.tsx`

**7 tests fallidos**

**Error principal:**
```
[vitest] No "SearchOutlined" export is defined on the "@mui/icons-material" mock.
```

**Causa:** Líneas 17-26 sobrescriben el mock con 8 iconos pero faltan `SearchOutlined`, `AddOutlined`, `FilterListOutlined`, `SortOutlined` que necesita `TablaHeader`.

**Solución aplicada:** Agregar los iconos faltantes al mock (líneas 26-29):
```ts
vi.mock("@mui/icons-material", () => ({
  BuildOutlined: () => null,
  CheckCircleOutlined: () => null,
  Delete: () => null,
  EditOutlined: () => null,
  PrecisionManufacturingOutlined: () => null,
  ReportProblemOutlined: () => null,
  Undo: () => null,
  WarningOutlined: () => null,
  SearchOutlined: () => null,
  AddOutlined: () => null,
  FilterListOutlined: () => null,
  SortOutlined: () => null,
  __esModule: true,
}));
```

✅ **CORREGIDO** - 7 tests pasan

---

## Resumen Final

| Archivo | Tests Fallidos Originales | Tests Pasando | Estado |
|---------|---------------------------|---------------|--------|
| `HistorialStock.test.tsx` | 12 + 10 errores | 17/17 | ✅ Corregido |
| `ListaPedidos.test.tsx` | 14 | 14/14 | ✅ Corregido |
| `MaterialesDescarteTable.test.tsx` | 5 | 5/5 | ✅ Corregido* |
| `OrdenarPedidosDialog.test.tsx` | 7 | 7/7 | ✅ Corregido |
| `EquiposEstadoTable.test.tsx` | 7 | 7/7 | ✅ Corregido |
| **TOTAL** | **45 tests + 10 errores** | **212/212 passing** | **✅ TODOS CORREGIDOS** |

\* *En MaterialesDescarteTable, un test tenía una expectativa incorrecta (esperaba 4 chips "Sin registro" pero el componente solo renderiza 2). Se corrigió la expectativa.*

### Las 2 fallas que parecían pre-existentes en HistorialStock **también se corrigieron**:

1. **"filtra movimientos por edificio cuando se selecciona uno"** - El test buscaba un `combobox` pero el componente usa un botón "Filtrar" que abre un dialog con checkboxes. Se corrigió la interacción del test.

2. **"reactivo con preparacion oculta columna Edificio en tabla de movimientos"** - El test buscaba `role="columnheader"` pero para reactivos con preparación no se renderiza tabla desktop (solo cards mobile). Se corrigió para verificar ausencia de texto "Edificio" en la vista de movimientos.
