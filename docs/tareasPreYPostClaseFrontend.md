# Implementación de Tareas Pre-Clase y Post-Clase en el Frontend

## Resumen

Esta documentación describe los cambios necesarios para implementar la división de la página de tareas de preparación en dos tipos: pre-clase y post-clase, junto con un nuevo sistema de edición masiva de tareas.

## Requisitos

### 1. Dividir la página de tareas en dos pestañas
- **Pestaña Pre-Clase**: Muestra todas las tareas con tipo "pre-clase"
- **Pestaña Post-Clase**: Muestra todas las tareas con tipo "post-clase" (solo visible cuando todas las tareas pre-clase están completadas)

### 2. Control de visibilidad de la pestaña post-clase
- La pestaña post-clase solo debe aparecer cuando todas las tareas pre-clase están completadas
- Debe verificar el progreso de las tareas pre-clase en tiempo real

### 3. Nuevo sistema de edición masiva
- Reemplazar el sistema actual de edición individual (1 por 1 con actualización inmediata)
- Implementar un formulario con checklist para todas las tareas
- Las actualizaciones solo se envían al backend cuando se presiona "Guardar cambios"
- Mantener un estado local de las tareas editadas

## Arquitectura de la Solución

### 1. Agregar campo de tipo a las tareas
- Agregar `tipo` al modelo de Tarea (opciones: "pre-clase", "post-clase")
- Actualizar la API para soportar el campo de tipo

### 2. Modificar TareasPedido.tsx
- Agregar estado para controlar la pestaña activa
- Agregar estado para rastrear las tareas editadas localmente
- Agregar estado para controlar la visibilidad de la pestaña post-clase
- Implementar un nuevo componente de lista de tareas masiva
- Agregar lógica para filtrar tareas por tipo

### 3. Crear nuevo componente: TareaChecklist.tsx
- Componente reutilizable para la vista de edición masiva
- Mostrar todas las tareas en un checklist
- Permitir la edición de descripciones
- Mostrar estado de completado por tarea
- Mostrar información de sustancias

### 4. Modificar TareaItem.tsx (si es necesario)
- Mantener el componente actual para la vista individual (si se usa)
- Opcionalmente, refactorizar para compartir lógica

### 5. Agregar hooks personalizados
- `useTareasPorTipo`: Filtrar y agrupar tareas por tipo
- `useTareaChecklist`: Gestionar el estado del checklist masivo

## Implementación Detallada

### Paso 1: Actualizar el modelo de Tarea

El modelo de Tarea en `src/types.ts` necesita un nuevo campo:

```typescript
interface Tarea {
  // ... campos existentes
  tipo?: "pre-clase" | "post-clase";
}
```

### Paso 2: Modificar TareasPedido.tsx

#### Estados a agregar:
```typescript
const [tipoActivo, setTipoActivo] = useState<'pre-clase' | 'post-clase'>('pre-clase');
const [tareasEditadas, setTareasEditadas] = useState<Record<number, Partial<Tarea>>>({});
const [tareasOriginales, setTareasOriginales] = useState<Tarea[]>([]);
const [todasPreClaseCompletadas, setTodasPreClaseCompletadas] = useState(false);
```

#### Lógica para controlar visibilidad:
```typescript
useEffect(() => {
  const preClaseCompletadas = tareasPreClase.every(t => t.estado === 'completada');
  setTodasPreClaseCompletadas(preClaseCompletadas);
}, [tareas]);
```

#### Componentes a crear/modificar:
1. `Tabs` para cambiar entre pre-clase y post-clase
2. `TareaChecklist` para la vista de edición masiva
3. `Dialog` para la vista de edición masiva

### Paso 3: Crear TareaChecklist.tsx

Componente que muestra todas las tareas en un checklist:

```tsx
export function TareaChecklist({
  tareas,
  onTareasChange,
  onGuardarCambios,
  loading
}: {
  tareas: Tarea[];
  onTareasChange: (tareas: Record<number, Partial<Tarea>>) => void;
  onGuardarCambios: () => void;
  loading: boolean;
}) {
  const [busqueda, setBusqueda] = useState('');
  
  const tareasFiltradas = tareas.filter(t => 
    t.descripcion.toLowerCase().includes(busqueda.toLowerCase())
  );
  
  return (
    <Paper variant="outlined" sx={{ borderRadius: 2, overflow: "hidden" }}>
      {/* Barra de búsqueda */}
      {/* Lista de checklist */}
      {/* Botón de guardar cambios */}
    </Paper>
  );
}
```

### Paso 4: Modificar la API (si es necesario)

Si el backend no soporta el campo de tipo, se necesitarán endpoints adicionales:

1. `GET /tareas/pedido/:pedidoId/tipo/:tipo` - Obtener tareas por tipo
2. `PATCH /tareas/:id` - Actualizar tarea (para guardar cambios masivos)

### Paso 5: Agregar hooks personalizados

#### useTareasPorTipo.ts:
```typescript
export function useTareasPorTipo(tareas: Tarea[]) {
  const tareasPreClase = tareas.filter(t => t.tipo === 'pre-clase');
  const tareasPostClase = tareas.filter(t => t.tipo === 'post-clase');
  
  return {
    tareasPreClase,
    tareasPostClase,
    todasPreClaseCompletadas: tareasPreClase.every(t => t.estado === 'completada')
  };
}
```

#### useTareaChecklist.ts:
```typescript
export function useTareaChecklist(tareas: Tarea[]) {
  const [tareasEditadas, setTareasEditadas] = useState<Record<number, Partial<Tarea>>>({});
  
  const handleTareaChange = (tareaId: number, campo: string, valor: any) => {
    setTareasEditadas(prev => ({
      ...prev,
      [tareaId]: {
        ...prev[tareaId],
        [campo]: valor
      }
    }));
  };
  
  const guardarCambios = async () => {
    // Enviar todas las actualizaciones al backend
    // Retornar nuevas tareas actualizadas
  };
  
  return {
    tareasEditadas,
    handleTareaChange,
    guardarCambios,
    hayCambios: Object.keys(tareasEditadas).length > 0
  };
}
```

## Lista de Verificación de Implementación

### Frontend
- [ ] Agregar campo `tipo` al modelo de Tarea en `src/types.ts`
- [ ] Modificar `TareasPedido.tsx` para agregar control de pestañas
- [ ] Crear componente `TareaChecklist.tsx`
- [ ] Crear hook personalizado `useTareasPorTipo.ts`
- [ ] Crear hook personalizado `useTareaChecklist.ts`
- [ ] Agregar lógica para controlar visibilidad de pestaña post-clase
- [ ] Implementar vista de edición masiva con checklist
- [ ] Agregar botón "Guardar cambios" para enviar actualizaciones
- [ ] Actualizar la interfaz de usuario para mostrar el estado de completado de pre-clase
- [ ] Agregar notificaciones de éxito/error para operaciones masivas

### Backend
- [ ] Agregar campo `tipo` a la entidad de Tarea en `tarea.entity.ts`
- [ ] Agregar DTO para actualizar tipo de tarea en `tarea.dto.ts`
- [ ] Agregar endpoint para obtener tareas por tipo en `tarea.controller.ts`
- [ ] Implementar lógica en `tarea.service.ts` para soportar operaciones por tipo
- [ ] Agregar validación para tipos permitidos
- [ ] Agregar registro de historial para cambios masivos

## Beneficios

1. **Mejor organización**: Las tareas están claramente divididas en pre-clase y post-clase
2. **Control de flujo**: La pestaña post-clase solo aparece cuando es apropiado
3. **Edición eficiente**: Los usuarios pueden editar múltiples tareas sin necesidad de guardar cada una individualmente
4. **Reducción de llamadas a API**: Las actualizaciones masivas reducen el número de solicitudes
5. **Mejor experiencia de usuario**: Interfaz más intuitiva y menos interrumpida

## Consideraciones de Diseño

1. **Manejo de errores**: Las actualizaciones masivas deben manejar errores de manera granular
2. **Optimismo vs. Pesimismo**: Decidir si mostrar cambios inmediatamente o esperar a la respuesta del servidor
3. **Registros de historial**: Cada cambio masivo debe registrarse en el historial
4. **Validación**: Validar cambios antes de enviarlos al backend
5. **Accesibilidad**: Asegurar que el checklist masivo sea accesible

## Pruebas

### Pruebas unitarias a agregar
1. Pruebas para `useTareasPorTipo` hook
2. Pruebas para `useTareaChecklist` hook
3. Pruebas para la lógica de visibilidad de pestañas
4. Pruebas para el componente `TareaChecklist`

### Pruebas de integración
1. Probar la vista de edición masiva con múltiples tareas
2. Probar el guardado de cambios masivos
3. Probar la visibilidad condicional de la pestaña post-clase
4. Probar el filtrado de tareas por tipo

## Notas Adicionales

1. **Compatibilidad con versiones anteriores**: Asegurar que el campo de tipo sea opcional para mantener la compatibilidad con versiones anteriores
2. **Migración de datos**: Si hay datos existentes, considerar agregar un valor por defecto para el tipo
3. **Documentación**: Actualizar la documentación para explicar el nuevo flujo de trabajo
4. **Guías de estilo**: Seguir las convenciones de nomenclatura y estilo existentes
