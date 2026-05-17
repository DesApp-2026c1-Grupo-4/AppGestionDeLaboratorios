# Refactor: Lógica de Información General en Hook

## Problema Actual

La lógica de los campos de información general del formulario (fecha, jornada, docente, actividad, laboratorio, cantidad de alumnos, comentarios) está distribuida entre los componentes padres (`FormPedido.tsx` y `EdicionPedido.tsx`) en lugar de estar centralizada en un hook reutilizable como se hace con `useRecursosForm.ts`.

### Estado Duplicado en Componentes

Ambos componentes (`FormPedido.tsx` y `EdicionPedido.tsx`) repiten:

```typescript
// Estado duplicado
const [laboratorioDisabled, setLaboratorioDisabled] = useState(true);
const [laboratorioDisabledMessage, setLaboratorioDisabledMessage] = useState("...");
const [laboratorioError, setLaboratorioError] = useState<string | undefined>();
const [equiposDisabled, setEquiposDisabled] = useState(true);
const [equiposDisabledMessage, setEquiposDisabledMessage] = useState("...");

// useEffects duplicados
useEffect(() => {
  const fetchLaboratoriosDisponibles = async () => { ... };
  fetchLaboratoriosDisponibles();
}, [getValues("fecha"), getValues("jornada"), setValue]);

useEffect(() => {
  // Lógica de equipos deshabilitados
  const laboratorioId = getValues("laboratorioId");
  if (!laboratorioId || laboratorioId === 0) {
    setEquiposDisabled(true);
    // ...
  }
}, [getValues("laboratorioId")]);
```

## Solución: Hook `useInformacionPedido`

Se creará un nuevo hook que centralice toda la lógica de validación y estado de la información general.

---

## Paso a Paso del Refactor

### PASO 1: Crear el Hook `useInformacionPedido.ts`

**Ubicación:** `frontend/src/hooks/useInformacionPedido.ts`

**Responsabilidades:**
- Gestionar el estado de `laboratorioDisabled`, `laboratorioDisabledMessage`, `laboratorioError`
- Gestionar el estado de `equiposDisabled`, `equiposDisabledMessage`
- Validaciones de fecha (sin domingo, fecha futura)
- Validaciones de jornada
- Validaciones de docente (para modo crear)
- Validaciones de laboratorio
- Validaciones de cantidad de alumnos
- Validaciones de actividad
- Lógica de efecto para verificar disponibilidad de laboratorios
- Lógica de efecto para deshabilitar equipos según laboratorio seleccionado
- Funciones para resetear errores

**Interfaz del Hook:**

```typescript
interface UseInformacionPedidoParams {
  control: Control<FormPedidoFormValues>;
  getValues: UseFormGetValues<FormPedidoFormValues>;
  setValue: UseFormSetValue<FormPedidoFormValues>;
  modo: "crear" | "editar";
}

interface UseInformacionPedidoReturn {
  // Estados de laboratorio
  laboratorioDisabled: boolean;
  laboratorioDisabledMessage: string;
  laboratorioError: string | undefined;
  
  // Estados de equipos
  equiposDisabled: boolean;
  equiposDisabledMessage: string;
  
  // Funciones de validación individuales
  validateFecha: (value: string) => boolean | string;
  validateJornada: (value: string) => boolean | string;
  validateDocente: (value: number) => boolean | string;
  validateLaboratorio: (value: number) => boolean | string;
  validateActividad: (value: string) => boolean | string;
  validateCantidadAlumnos: (value: string) => boolean | string;
}

export function useInformacionPedido(params: UseInformacionPedidoParams): UseInformacionPedidoReturn
```

**Implementación Base:**

```typescript
import { useState, useEffect, useRef } from "react";
import { useFormContext } from "react-hook-form";
import type { Control, UseFormGetValues, UseFormSetValue } from "react-hook-form";
import { apiDisponibilidad } from "../services/api";
import type { FormPedidoFormValues } from "../pages/FormPedido/formPedidoConfig";

interface UseInformacionPedidoParams {
  control: Control<FormPedidoFormValues>;
  getValues: UseFormGetValues<FormPedidoFormValues>;
  setValue: UseFormSetValue<FormPedidoFormValues>;
  modo: "crear" | "editar";
}

export function useInformacionPedido({
  control,
  getValues,
  setValue,
  modo,
}: UseInformacionPedidoParams) {
  const [laboratorioDisabled, setLaboratorioDisabled] = useState(true);
  const [laboratorioDisabledMessage, setLaboratorioDisabledMessage] = useState(
    "Seleccione fecha y jornada para ver laboratorios disponibles"
  );
  const [laboratorioError, setLaboratorioError] = useState<string | undefined>();
  const [equiposDisabled, setEquiposDisabled] = useState(true);
  const [equiposDisabledMessage, setEquiposDisabledMessage] = useState(
    "Seleccione un laboratorio para agregar equipos"
  );

  // Efecto: Verificar disponibilidad de laboratorios
  useEffect(() => {
    const fetchLaboratoriosDisponibles = async () => {
      const fecha = getValues("fecha");
      const jornada = getValues("jornada");

      if (!fecha || !jornada) {
        setLaboratorioDisabled(true);
        setLaboratorioDisabledMessage(
          "Seleccione fecha y jornada para ver laboratorios disponibles"
        );
        setLaboratorioError(undefined);
        return;
      }

      try {
        const response = await apiDisponibilidad.getLaboratorios(fecha, jornada);
        setLaboratorioDisabled(false);
        setLaboratorioDisabledMessage("");

        const laboratorioId = getValues("laboratorioId");
        if (laboratorioId && laboratorioId !== 0) {
          const labDisponible = response.laboratorios.find(
            (l) => l.id === laboratorioId && l.disponible
          );
          if (!labDisponible) {
            setLaboratorioError(
              `El laboratorio ya está reservado para el ${fecha} en la jornada ${jornada}. Seleccione otro laboratorio.`
            );
            setValue("laboratorioId", 0);
          } else {
            setLaboratorioError(undefined);
          }
        }
      } catch (err) {
        console.error("Error al cargar laboratorios disponibles:", err);
        setLaboratorioDisabled(true);
        setLaboratorioDisabledMessage("Error al cargar laboratorios. Intente de nuevo.");
      }
    };

    fetchLaboratoriosDisponibles();
  }, [getValues("fecha"), getValues("jornada"), setValue, getValues]);

  // Efecto: Deshabilitar equipos si no hay laboratorio seleccionado
  useEffect(() => {
    const laboratorioId = getValues("laboratorioId");
    if (!laboratorioId || laboratorioId === 0) {
      setEquiposDisabled(true);
      setEquiposDisabledMessage("Seleccione un laboratorio para agregar equipos");
    } else {
      setEquiposDisabled(false);
      setEquiposDisabledMessage("");
    }
  }, [getValues("laboratorioId"), getValues]);

  // Funciones de validación
  const validateFecha = (value: string): boolean | string => {
    if (!value) return true;
    const [year, month, day] = value.split("-").map(Number);
    const fechaSeleccionada = new Date(year, month - 1, day);
    const hoy = new Date();
    const fechaHoy = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());

    if (fechaSeleccionada.getDay() === 0) {
      return "Los domingos no están habilitados para pedidos";
    }
    return fechaSeleccionada >= fechaHoy || "La fecha debe ser hoy o posterior";
  };

  const validateJornada = (value: string): boolean | string => {
    return value ? true : "Debe seleccionar una jornada";
  };

  const validateDocente = (value: number): boolean | string => {
    return value && value !== 0 ? true : "Debe seleccionar un docente";
  };

  const validateLaboratorio = (value: number): boolean | string => {
    return value && value !== 0 ? true : "Debe seleccionar un laboratorio";
  };

  const validateActividad = (value: string): boolean | string => {
    if (!value) return "La actividad es obligatoria";
    const cleaned = value.replace(/\s/g, "");
    return cleaned.length >= 3 || "La actividad debe tener al menos 3 caracteres";
  };

  const validateCantidadAlumnos = (value: string): boolean | string => {
    return value && Number(value) >= 1
      ? true
      : "La cantidad debe ser al menos 1";
  };

  return {
    laboratorioDisabled,
    laboratorioDisabledMessage,
    laboratorioError,
    equiposDisabled,
    equiposDisabledMessage,
    validateFecha,
    validateJornada,
    validateDocente,
    validateLaboratorio,
    validateActividad,
    validateCantidadAlumnos,
  };
}
```

---

### PASO 2: Actualizar `FormPedido.tsx`

**Cambios:**

1. Importar el nuevo hook:
   ```typescript
   import { useInformacionPedido } from "../../hooks/useInformacionPedido";
   ```

2. Eliminar el estado duplicado:
   ```typescript
   // ELIMINAR estas líneas:
   // const [laboratorioDisabled, setLaboratorioDisabled] = useState(true);
   // const [laboratorioDisabledMessage, setLaboratorioDisabledMessage] = useState("...");
   // const [laboratorioError, setLaboratorioError] = useState<string | undefined>();
   // const [equiposDisabled, setEquiposDisabled] = useState(true);
   // const [equiposDisabledMessage, setEquiposDisabledMessage] = useState("...");
   ```

3. Eliminar los useEffects relacionados con laboratorio y equipos:
   ```typescript
   // ELIMINAR estos useEffects:
   // useEffect(() => {
   //   const fetchLaboratoriosDisponibles = async () => { ... };
   //   fetchLaboratoriosDisponibles();
   // }, [getValues("fecha"), getValues("jornada"), setValue]);
   
   // useEffect(() => {
   //   const laboratorioId = getValues("laboratorioId");
   //   ...
   // }, [getValues("laboratorioId")]);
   ```

4. Llamar al hook después de `useRecursosForm`:
   ```typescript
   const {
     laboratorioDisabled,
     laboratorioDisabledMessage,
     laboratorioError,
     equiposDisabled,
     equiposDisabledMessage,
   } = useInformacionPedido({
     control,
     getValues,
     setValue,
     modo: "crear",
   });
   ```

5. En el componente `<InformacionPedido />`, actualizar las props para que use las funciones de validación del hook (opcional pero recomendado para mantener centralizado).

---

### PASO 3: Actualizar `EdicionPedido.tsx`

**Cambios Idénticos a PASO 2:**

1. Importar el hook
2. Eliminar estado duplicado
3. Eliminar useEffects duplicados
4. Llamar al hook con `modo: "editar"`
5. Usar los valores retornados

---

### PASO 4: Refactor Avanzado (Opcional)

**Si se desea centralizar completamente la validación:**

Actualizar la firma del hook para retornar directamente las reglas de validación para react-hook-form:

```typescript
interface UseInformacionPedidoReturn {
  // ... estados anteriores ...
  
  validationRules: {
    fecha: { required: string; validate: (value: string) => boolean | string };
    jornada: { required: string };
    docente: { required: string; validate: (value: number) => boolean | string };
    laboratorio: { required: string; validate: (value: number) => boolean | string };
    actividad: { required: string; validate: (value: string) => boolean | string };
    cantidadAlumnos: { required: string; validate: (value: string) => boolean | string };
  };
}
```

Luego en `InformacionPedido.tsx`:

```typescript
<Controller
  name="fecha"
  control={control}
  rules={{
    required: validationRules.fecha.required,
    validate: validationRules.fecha.validate,
  }}
  render={({ field }) => (
    <DatePicker ... />
  )}
/>
```

---

## Beneficios del Refactor

✅ **Eliminación de código duplicado** en FormPedido y EdicionPedido  
✅ **Centralización de lógica** en un lugar mantenible  
✅ **Reutilizable** en futuras páginas de formularios  
✅ **Facilita testing** de la lógica de información general  
✅ **Mantiene el patrón** ya establecido con `useRecursosForm`  
✅ **Menor complejidad** en componentes padres  

---

## Checklist de Implementación

- [x] Crear archivo `frontend/src/hooks/useInformacionPedido.ts`
- [x] Implementar la lógica completa en el hook
- [x] Importar el hook en `FormPedido.tsx`
- [x] Reemplazar estado e imports en `FormPedido.tsx`
- [x] Remover useEffects duplicados de `FormPedido.tsx`
- [x] Usar los valores retornados por el hook en `FormPedido.tsx`
- [x] Importar el hook en `EdicionPedido.tsx`
- [x] Reemplazar estado e imports en `EdicionPedido.tsx`
- [x] Remover useEffects duplicados de `EdicionPedido.tsx`
- [x] Usar los valores retornados por el hook en `EdicionPedido.tsx`
- [x] Compilar y verificar que no haya errores de TypeScript
- [ ] Testear formulario de creación con diferentes fechas/jornadas
- [ ] Testear formulario de edición
- [ ] Verificar que no haya errores de consola
- [ ] Validar que la disponibilidad de laboratorios funciona correctamente
- [ ] Validar que equipos se deshabilitan/habilitan según laboratorio

---

## Notas Importantes

1. **Dependencias de useEffect:** El hook utiliza `getValues` de react-hook-form en dependencias. Esto es seguro porque `getValues` es una función estable (no cambia de referencia entre renders).

2. **Validación de fecha:** Incluye dos validaciones:
   - No permite domingos
   - No permite fechas pasadas (excepto hoy)

3. **Error de laboratorio:** Se muestra cuando:
   - El laboratorio seleccionado ya no está disponible después de cambiar fecha/jornada
   - Se limpia el laboratorio automáticamente (`setValue("laboratorioId", 0)`)

4. **Consistencia entre componentes:** Ambos componentes (crear/editar) usarán exactamente la misma lógica, asegurando comportamiento consistente.

5. **Testing:** El hook puede ser testeado independientemente sin montar el componente completo.

---

## Futuras Mejoras

- Considerar crear un hook adicional `useFormInicial` para unificar la carga de datos inicial (docentes, laboratorios, recursos, stock)
- Mover la lógica de `handleAgregarRecurso` y `handleOpenModal` a un hook `useRecursosModal`
- Considerar un hook `useFormularioPedido` que unifique todo en un solo hook (si crece más la lógica)
