# Documentacion de Test Frontend

## Objetivo
Definir los test funcionales y de integracion a ejecutar en el frontend para validar los flujos criticos del sistema.

## Alcance
- Evaluacion de pedido
- Creacion de pedido
- Gestion de recursos
- Paginas adicionales recomendadas:
  - Lista de pedidos
  - Detalle de pedido
  - Login y rutas protegidas
  - Calendario de reservas

## Estrategia recomendada
- Test unitarios de componentes y hooks con React Testing Library.
- Test de integracion por pagina con mocks de API.
- Test end-to-end (E2E) para flujos completos con datos realistas.
- Validar estados de carga, error y exito en cada caso.

## Entorno de pruebas sugerido
- Navegadores: Chrome y Firefox (ultima version estable).
- Resoluciones:
  - Desktop: 1366x768 y 1920x1080
  - Mobile: 390x844
- Datos minimos:
  - Pedidos en estados: Pendiente, En Curso, Aceptado, Rechazado.
  - Recursos de tipo equipo, material y reactivo.
  - Usuario gestor, docente y mantenimiento.

---

## 1) Evaluacion de Pedido

### 1.1 Carga inicial de pantalla
**Objetivo:** verificar renderizado correcto al entrar a evaluar un pedido.

**Casos:**
1. Carga spinner mientras se obtiene el pedido.
2. Muestra datos del pedido (docente, jornada, alumnos, laboratorio, recursos).
3. Si falla la API, muestra mensaje de error y no rompe la UI.

### 1.2 Reglas de estados y botones
**Objetivo:** validar habilitacion/deshabilitacion de acciones segun estado.

**Casos:**
1. Boton Aprobar habilitado solo si estado es En Curso y no hay conflictos.
2. Boton Aprobar deshabilitado si hay cambios sin guardar.
3. Boton Rechazar habilitado cuando estado es En Curso.
4. En estados no permitidos, acciones de evaluacion no deben ejecutarse.

### 1.3 Edicion de laboratorio y recursos
**Objetivo:** validar persistencia y reglas de negocio en la evaluacion.

**Casos:**
1. Cambiar laboratorio y guardar correctamente.
2. Modificar cantidad de equipo/material/reactivo y guardar.
3. Eliminar recurso asignado y reflejar cambios en UI.
4. Si falla el guardado, mantener cambios locales y mostrar error.

### 1.4 Conflictos de disponibilidad
**Objetivo:** verificar comportamiento ante choques de disponibilidad.

**Casos:**
1. Mostrar alertas cuando no hay disponibilidad.
2. Bloquear aprobacion ante conflictos activos.
3. Al resolver conflicto, re-habilitar aprobacion.

### 1.5 Justificacion de evaluacion
**Objetivo:** validar guardado de justificacion.

**Casos:**
1. Guardar justificacion con contenido valido.
2. Mostrar error para justificacion vacia si es obligatoria.
3. Persistir texto luego de recargar la pantalla.

### 1.6 Flujo final de aprobar/rechazar
**Objetivo:** asegurar transicion de estado y feedback al usuario.

**Casos:**
1. Aprobar cambia estado y muestra confirmacion.
2. Rechazar cambia estado y registra motivo/justificacion.
3. No permitir doble envio por multiples clicks rapidos.

---

## 2) Crear Pedido

### 2.1 Renderizado del formulario
**Objetivo:** validar carga de campos y datos iniciales.

**Casos:**
1. Se muestran secciones de informacion general y recursos.
2. Carga listas (docentes, laboratorios, recursos) desde API.
3. Si una lista falla, mostrar error sin bloquear toda la vista.

### 2.2 Validaciones obligatorias
**Objetivo:** evitar envios incompletos o invalidos.

**Casos:**
1. Docente obligatorio.
2. Jornada obligatoria.
3. Cantidad de alumnos mayor o igual a 1.
4. Laboratorio obligatorio.
5. Recursos obligatorios por seccion (si aplica la regla).
6. Mostrar mensajes de error via Snackbar con formato esperado.

### 2.3 Gestion dinamica de recursos
**Objetivo:** validar logica de alta, edicion y eliminacion de recursos.

**Casos:**
1. No permitir agregar recurso sin seleccionar item.
2. No permitir cantidad menor a 1.
3. No permitir recursos duplicados por recursoId.
4. Editar cantidad y reflejar total en UI.
5. Eliminar recurso y actualizar disponibilidad.

### 2.4 Envio del pedido
**Objetivo:** validar creacion exitosa y manejo de errores.

**Casos:**
1. Crear pedido exitoso redirige o muestra feedback correcto.
2. Error 400/500 muestra mensaje entendible.
3. Boton enviar se bloquea durante submit para evitar doble envio.

### 2.5 Salida con cambios sin guardar
**Objetivo:** prevenir perdida accidental de datos.

**Casos:**
1. Navegar fuera con cambios dispara advertencia.
2. Confirmar salida descarta cambios.
3. Cancelar salida mantiene formulario intacto.

---

## 3) Gestion de Recursos

### 3.1 Listado y filtros
**Objetivo:** validar consulta, filtros y orden.

**Casos:**
1. Carga listado inicial de recursos.
2. Filtrar por tipo (equipo/material/reactivo).
3. Filtrar por texto (nombre/codigo).
4. Limpiar filtros restaura listado completo.

### 3.2 Alta de recurso
**Objetivo:** validar formulario de creacion.

**Casos:**
1. Crear recurso con campos validos.
2. No permitir guardar con datos obligatorios faltantes.
3. Validar formato y rango de stock/cantidad.
4. Mostrar confirmacion al crear.

### 3.3 Edicion y baja
**Objetivo:** validar mantenimiento del inventario.

**Casos:**
1. Editar recurso existente y persistir cambios.
2. Cancelar edicion no debe guardar cambios.
3. Eliminar recurso con confirmacion previa.
4. Manejar error de eliminacion cuando el recurso esta en uso.

### 3.4 Movimientos de stock e historial
**Objetivo:** validar trazabilidad de stock.

**Casos:**
1. Registrar ingreso/egreso de stock con motivo.
2. No permitir egreso mayor al stock disponible.
3. Actualizar stock visible despues del movimiento.
4. Mostrar historial por recurso de forma consistente.

---

## 4) Paginas adicionales recomendadas

### 4.1 Lista de Pedidos
**Casos clave:**
1. Ver detalle disponible para todos los estados.
2. Boton Editar visible solo en estado Pendiente.
3. Boton Evaluar visible y navegacion correcta.
4. Boton Ver tareas visible solo para estado Aceptado.
5. Filtro por estado y busqueda por texto.

### 4.2 Detalle de Pedido
**Casos clave:**
1. Muestra informacion general, recursos e historial.
2. Manejo de pedido inexistente (404) con error controlado.
3. Visualizacion correcta de cambios de estado.

### 4.3 Login y rutas protegidas
**Casos clave:**
1. Login exitoso guarda sesion/token y redirige.
2. Credenciales invalidas muestran error.
3. Ruta protegida sin sesion redirige a login.
4. Cierre de sesion limpia estado y bloquea acceso privado.

### 4.4 Calendario de Reservas
**Casos clave:**
1. Renderiza eventos de reservas por fecha.
2. Cambio de vista (dia/semana/mes) mantiene consistencia.
3. Filtros por laboratorio o tipo de recurso.
4. Error de carga de reservas no rompe el calendario.

---

## 5) Casos no funcionales frontend

### 5.1 Usabilidad y accesibilidad
1. Navegacion por teclado en formularios y dialogs.
2. Labels y mensajes de error asociados a inputs.
3. Contraste y visibilidad de estados de error/exito.

### 5.2 Performance basica
1. Pantallas criticas con tiempo de carga razonable bajo red media.
2. Evitar renders excesivos al editar recursos.

### 5.3 Resiliencia
1. Reintento manual ante fallas temporales de API.
2. Mensajes de error consistentes y accionables.

---

## 6) Criterios de aceptacion globales
1. Ningun flujo critico bloqueado por errores de UI.
2. Validaciones obligatorias funcionando en crear y evaluar pedido.
3. Reglas de negocio de estados y disponibilidad respetadas.
4. Mensajes de exito/error visibles y claros.
5. Navegacion entre paginas sin perdida inesperada de estado.

## 7) Priorizacion de ejecucion
1. Alta prioridad:
   - Evaluacion de pedido (acciones de aprobar/rechazar y disponibilidad)
   - Crear pedido (validaciones y submit)
   - Gestion de recursos (stock y edicion)
2. Media prioridad:
   - Lista y detalle de pedidos
   - Login y rutas protegidas
3. Baja prioridad:
   - Calendario de reservas (si no hay cambios recientes en ese modulo)

---

## Estado actual de tests (2026-05-29)

- **Tests implementados:** Evaluacion de pedido, Crear pedido, Gestion de recursos, Lista de pedidos, Detalle de pedido, Login, Calendario de reservas y ProtectedRoute.
- **Ubicación de tests:** `frontend/src/test/pages/` (casos por página) y `frontend/src/test/setup.ts` (setup global).
- **Comandos para ejecutar tests:**

```bash
cd frontend
npm run test          # ejecutar suite en modo desarrollo
npm run test:coverage # ejecutar y generar reporte de coverage
```

- **Coverage global actual (resultado local):**
  - Statements: 86.9%
  - Branches: 78.77%
  - Functions: 75.91%
  - Lines: 89.74%

- **Nuevos casos agregados (2026-05-29):**
  - `ListaPedidos.test.tsx`
    - Error al evaluar pedido pendiente cuando falla `updateEstado` (no navega a evaluacion).
    - Limpieza de filtros con `hideEstadoControl` manteniendo estado y limpiando fecha.
  - `Login.test.tsx`
    - Limpieza de mensaje de error al cambiar de rol.
    - Login exitoso para rol Mantenimiento.
  - `DetallePedido.test.tsx`
    - Navegacion de volver segun rol Docente.
    - Render de etiqueta para estado no mapeado.

- **Coverage focal por suites actualizadas (ejecucion local 2026-05-29):**
  - Comando: `npm run test:coverage -- src/test/pages/ListaPedidos.test.tsx src/test/pages/Login.test.tsx src/test/pages/DetallePedido.test.tsx`
  - All files (subset ejecutado):
    - Statements: 91.09%
    - Branches: 82.8%
    - Functions: 85.18%
    - Lines: 92.73%
  - Archivos de pagina incluidos en esa ejecucion:
    - `src/pages/ListaPedidos.tsx`: Stmts 85.71%, Branch 84.37%, Funcs 74.07%, Lines 88.37%
    - `src/pages/DetallePedido.tsx`: Stmts 98%, Branch 74.19%, Funcs 92.85%, Lines 100%
    - `src/pages/Login.tsx`: Stmts 93.33%, Branch 89.28%, Funcs 100%, Lines 93.18%

- **Notas técnicas relevantes:**
  - Se añadieron mocks para módulos pesados (`@mui/icons-material`) para evitar errores de descriptores de fichero (EMFILE) en Windows.
  - `vite.config.ts` fue ajustado para la configuración de `vitest` (workers/entorno jsdom) y `package.json` incluye los scripts `test` y `test:coverage`.
  - Muchos tests usan `vi.mock` para reemplazar hooks y servicios (`src/services/api.ts`) y permitir pruebas deterministas de rutas de error/éxito.