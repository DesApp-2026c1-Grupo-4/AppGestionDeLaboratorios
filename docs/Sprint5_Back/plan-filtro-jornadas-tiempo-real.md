# Filtrado de jornadas en tiempo real para Nuevo Pedido

## Problema

Al crear un pedido, las 3 jornadas (`Mañana`, `Tarde`, `Noche`) están siempre disponibles sin importar la hora actual. Por ejemplo, a las 18:00 aún se puede seleccionar "Mañana" para hoy, cuando esa franja ya pasó.

## Requisitos

| Franja | Límite | Comportamiento |
|--------|--------|----------------|
| **Mañana** | 08:00 | Si son ≥ 08:00, ocultar opción |
| **Tarde** | 13:00 | Si son ≥ 13:00, ocultar opción |
| **Noche** | 18:00 | Si son ≥ 18:00, deshabilitar todo el día de hoy en el calendario |

Si la fecha seleccionada es **futura**, todas las jornadas están disponibles sin restricción.

---

## Cambios

### 1. `frontend/src/utils/jornadaHorario.ts`

Agregar función `getJornadasDisponibles(fecha?: string): Jornada[]`:

```ts
export function getJornadasDisponibles(fecha?: string): Jornada[] {
  if (!fecha) return ["Mañana", "Tarde", "Noche"];

  const hoy = new Date();
  const hoyStr = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, "0")}-${String(hoy.getDate()).padStart(2, "0")}`;

  if (fecha !== hoyStr) return ["Mañana", "Tarde", "Noche"];

  const hora = hoy.getHours();
  const disponibles: Jornada[] = [];

  if (hora < 8) disponibles.push("Mañana");
  if (hora < 13) disponibles.push("Tarde");
  if (hora < 18) disponibles.push("Noche");

  return disponibles;
}
```

### 2. `frontend/src/components/FormPedidoYEditarPedido/InformacionPedido.tsx`

**DatePicker** — Extender `shouldDisableDate` para deshabilitar hoy si ≥ 18:00:

```tsx
shouldDisableDate={(date) => {
  if (!date) return false;
  if (date.getDay() === 0) return true;
  const hoy = new Date();
  const hoyDate = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  const dateDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  if (dateDate.getTime() === hoyDate.getTime() && hoy.getHours() >= 18) return true;
  return false;
}}
```

**Select Jornada** — Filtrar opciones:

```tsx
const jornadasDisponibles = getJornadasDisponibles(watchedFecha);

{jornadasDisponibles.map((j) => (
  <MenuItem key={j} value={j}>{getJornadaHorarioLabel(j)}</MenuItem>
))}
```

### 3. `frontend/src/pages/FormPedido/FormPedido.tsx`

En `onSubmit`, validación extra:

```ts
const disponibles = getJornadasDisponibles(data.fecha);
if (!disponibles.includes(data.jornada as Jornada)) {
  mostrarSnackbar("La jornada seleccionada ya no está disponible", "error");
  return;
}
```

### 4. `frontend/src/pages/EdicionPedido/EdicionPedido.tsx`

Misma validación extra en `onSubmit`.

---

## Lo que NO cambia

- Backend
- Seed
- Types (`jornadas` constante, `Jornada` type)
- Hook `useInformacionPedido`
- Lógica de disponibilidad de laboratorios/equipos (ya reacciona al cambio de jornada)
