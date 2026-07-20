# Presentación Final — App Gestión de Laboratorios

**Tiempo estimado:** 12–15 minutos
**Roles involucrados:** Docente → Gestor → Mantenimiento

---

## Preparación previa (hacer antes de la presentación)

1. Ejecutar `npm run seed` en backend para tener datos de ejemplo.
2. Tener abiertos:
   - Frontend en `http://localhost:5173`
   - Backend en `http://localhost:3000`
3. Tener 3 ventanas/navegadores o sesiones listas con los usuarios:
   - **Docente** (ej: `docente1`)
   - **Gestor** (ej: `gestor1`)
   - **Mantenimiento** (ej: `mantenimiento1`)

**Escenario preparado (fundamental para mostrar validaciones en evaluación):**
- Con el usuario **Docente**, crear **un pedido previo** (llamémoslo Pedido A) con los siguientes datos:
  - Materia: cualquiera
  - Fecha: la **misma** que usará el pedido de la demo
  - Jornada: **Mañana** (para que coincida con el pedido demo)
  - Laboratorio: cualquiera disponible
  - Agregar **1 equipo**, **1 material** y **1 reactivo**
  - Enviar el pedido.
- Luego con el usuario **Gestor**: ir a "Pedidos", buscar el Pedido A, hacer clic en **"Evaluar"**, validar disponibilidad (estará disponible) y **aprobar** seleccionando un personal de mantenimiento.
- Esto generará reservas sobre los recursos seleccionados para la fecha y jornada elegidas.

**Motivo:** Al crear el **Pedido B** (el de la demo) con la misma fecha, jornada y el **mismo material/reactivo** que el Pedido A, el gestor podrá ver en el panel de disponibilidad que parte del stock ya está reservado, demostrando la validación de stock. El laboratorio del Pedido A quedará ocupado y no aparecerá en la lista al crear el Pedido B.

---

## 1. Login y Home — (1 min)

| Rol | Acción |
|-----|--------|
| **Docente** | Iniciar sesión. Mostrar el home del docente con acceso a "Nuevo Pedido" y "Mis Pedidos". |

**Qué decir:** _Breve introducción a los 3 roles de la aplicación._

---

## 2. Creación de Pedido (Docente) — (3 min)

| Rol | Acción |
|-----|--------|
| **Docente** | Ir a "Nuevo Pedido". Completar el formulario (**Pedido B — el de la demo**): |
| | - Materia, fecha (**misma que el Pedido A preparado**), jornada (**Mañana**), cantidad de alumnos |
| | - Elegir un **laboratorio distinto** al del Pedido A (el de Pedido A no aparece por estar ocupado) |
| | - Agregar **1 equipo** del laboratorio seleccionado |
| | - Agregar **1 material** (el **mismo** que usó el Pedido A) |
| | - Agregar **1 reactivo** |
| | - No enviar todavía |

**Luego:** agregar los recursos y **enviar** el pedido correctamente.

**Qué decir:** _El formulario filtra los equipos según el laboratorio seleccionado, oculta los laboratorios ya ocupados en esa fecha/jornada, y valida que haya al menos un recurso antes de enviar. El Pedido B comparte el mismo material con el Pedido A, lo que generará conflictos de stock que veremos en la evaluación._

---

## 3. Evaluación del Pedido (Gestor) — (5 min)

| Rol | Acción |
|-----|--------|
| **Gestor** | Ir a "Pedidos" → encontrar el pedido recién creado (estado `Pendiente`) |
| | Hacer clic en **"Evaluar"** |
| | Mostrar la pantalla de evaluación con el detalle del pedido |

### 3a — Validación de disponibilidad

| Rol | Acción |
|-----|--------|
| **Gestor** | Hacer clic en **"Validar disponibilidad"** |

**Qué decir:** _El sistema verifica contra las reservas existentes que el laboratorio, equipos y recursos estén disponibles en la fecha y jornada solicitadas._

### 3b — Validación de stock de equipos

| Rol | Acción |
|-----|--------|
| **Gestor** | Mostrar el panel de disponibilidad donde se ve el stock total vs. cantidad solicitada vs. cantidad ya reservada de cada equipo/recurso. |

### 3c — Aprobación

| Rol | Acción |
|-----|--------|
| **Gestor** | Seleccionar personal de mantenimiento → hacer clic en **"Aprobar"** |
| | Mostrar el modal de confirmación → confirmar |

**Qué decir:** _Al aprobar, el sistema cambia el estado a "Aceptado", genera las reservas automáticamente y crea las tareas de preparación para mantenimiento._

---

## 4. Tareas de Preparación (Mantenimiento) — (2 min)

| Rol | Acción |
|-----|--------|
| **Mantenimiento** | Ir a "Pedidos" → ver el pedido en estado `Aceptado` |
| | Hacer clic en **"Ver tareas"** |

**Qué decir:** _Mantenimiento recibe tareas automáticas generadas al aprobar el pedido. Cada tarea representa una actividad de preparación del laboratorio._

### 4a — Completar tareas

| Rol | Acción |
|-----|--------|
| **Mantenimiento** | Hacer clic en **"Completar todas las tareas"** (batch). |
| | Mostrar que todas pasan a "completada" simultáneamente. |

**Qué decir:** _Las tareas se completan en batch, no de forma unitaria. Al completarlas todas, el pedido queda listo para la clase._

---

## 5. Post-Clase (Mantenimiento) — (2 min)

| Rol | Acción |
|-----|--------|
| **Mantenimiento** | Volver a la lista de pedidos → hacer clic en **"Post-Clase"** |
| | Mostrar el reporte post-clase con: |
| | - Estado de cada equipo (si funciona correctamente o necesita mantenimiento) |
| | - Materiales para descartar |
| | - Confirmar el reporte |

**Qué decir:** _Después de la clase, mantenimiento registra el estado de los equipos y descarta materiales usados. Esto actualiza el historial de cada equipo y el stock._

---

## 6. Historial de Stock y Equipos — (2 min)

| Rol | Acción |
|-----|--------|
| **Gestor** | Ir a **"Historial de Stock"** → mostrar movimientos de stock del recurso que se usó en el pedido (egreso por reserva, descarte post-clase). |
| **Gestor** | Luego ir al detalle de un **equipo** usado en el pedido → mostrar su **historial de cambios de estado** (usado, necesita mantenimiento, etc.) registrado en el reporte post-clase. |

| **Gestor** | Desde el historial de stock, hacer clic en **"Descargar PDF"** para exportar el reporte. |
| | En el detalle del equipo, mostrar el botón de **descarga de PDF** del historial de cambios de estado. |

**Qué decir:**
- _El historial de stock refleja cada movimiento: salida por reserva, descarte de materiales, etc._
- _El historial del equipo registra cada cambio de estado reportado en post-clase, manteniendo trazabilidad de su vida útil._
- _Ambos historiales permiten descargar un PDF con la información filtrada, útil para auditorías o registro externo._

---

## 7. Calendario de Reservas (Gestor) — (1 min)

| Rol | Acción |
|-----|--------|
| **Gestor** | Navegar a "Calendario de Reservas" |
| | Mostrar la vista de agenda con la reserva creada |

**Qué decir:** _Todas las reservas se visualizan en el calendario, mostrando qué laboratorio está ocupado y en qué jornada._

---

## 8. Cierre — (1 min)

**Qué decir:**
- Recorrimos el flujo completo: creación → evaluación → tareas → post-clase.
- La aplicación integra 3 roles con permisos diferenciados.
- El sistema mantiene trazabilidad mediante historial de cambios en cada pedido.

**Fin de la demostración.**
