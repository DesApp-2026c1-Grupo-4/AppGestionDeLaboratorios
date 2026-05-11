# Ficha de Sprint - Gestión de Laboratorios

## 1. Creación y visualización de pedidos con recursos

### Backend
- **API de Pedidos**: Desarrollar endpoint `POST /pedidos` para recibir el payload (fecha, actividad, tipo lab, jornada, alumnos)
- **Relaciones DB**: Configurar relaciones para asociar un pedido con múltiples equipos y materiales (Many-to-Many)
- **Lectura**: Endpoints `GET /pedidos` (con paginación/filtros) y `GET /pedidos/:id` para resolver la vista de detalle con todas sus relaciones

### Frontend
- **Formulario Base**: Componente de creación con selectores dinámicos para ir agregando equipos/materiales al vuelo
- **Listado**: Grilla o tabla principal consumiendo el `GET /pedidos`
- **Detalle**: Vista dedicada que parsee y renderice toda la información estructurada del pedido

---

## 2. Evaluación y estados

### Backend
- **Máquina de Estados**: Endpoint `PATCH /pedidos/:id/estado` para transicionar entre (Pendiente -> Aceptado/Rechazado)
- **Edición**: Endpoint `PUT /pedidos/:id` para permitir la edición antes de la aprobación

### Frontend
- **Bandeja de Pendientes**: Pestaña o filtro en el listado exclusivo para gestión
- **Acciones Condicionadas**: Botones de Aceptar/Rechazar/Editar en el detalle, visibles únicamente si el pedido está "Pendiente" (Indicadores visuales por color para los estados)
- **Vista de Edición**: Reutilizar el formulario de creación, pero pre-poblado con los datos del pedido a modificar

---

## 3. Asignación y reservas

### Backend
- **Lógica de Reserva**: Creación de tabla Reservas vinculada a Laboratorios físicos
- **Lógica para persistir la asignación manual** al momento del cambio de estado a "Aceptado"

### Frontend
- **Selector de Laboratorio y Equipos específicos** (IDs reales) que se activa solo al aprobar el pedido

---

## 4. Generación y seguimiento de tareas de preparación

### Backend
- **Generador de Tareas**: Disparador (trigger/servicio) que, al confirmar una reserva, inserte en DB la lista de chequeo de materiales y reactivos requeridos ✅ IMPLEMENTADO
  - Entidad `Tarea` creada con relación a Pedido
  - Endpoints CRUD implementados: POST, GET, PATCH, DELETE
  - Endpoints batch: POST /tareas/batch, PATCH /tareas/pedido/:id/batch-estado
  - Integración con historial para auditar cambios
- **Estado de Tarea**: Endpoint `PATCH /tareas/:id` para alternar el estado (booleano: completada/pendiente) ✅ IMPLEMENTADO
  - Endpoint `PATCH /tareas/:id/estado`
  - Progreso de tareas: GET /tareas/pedido/:id/progreso

### Frontend
- **Checklist Interactivo**: Componente de lista renderizado dentro del detalle del pedido, con checkboxes que impacten en el backend en tiempo real

---

## 5. Historial de cambios y vista básica de uso

### Backend
- **Auditoría Simple**: Interceptar mutaciones del pedido (edición o cambio de estado) e insertar un registro de texto en una tabla de historial ✅ IMPLEMENTADO
  - Tabla `historial_pedido` creada
  - Endpoint `GET /historial/pedido/:pedidoId` implementado
  - Integración con PedidoService para registrar: creación, cambio de estado, cambio de laboratorio, cambio de recursos
- **Agrupación Diaria**: Endpoint `GET /reservas/agenda` que devuelva los pedidos confirmados agrupados por fecha

### Frontend
- **Timeline**: Componente visual de línea de tiempo en el detalle del pedido para leer el historial de eventos
- **Agenda Básica**: Vista tipo calendario mensual o lista por días para ver rápidamente la ocupación de los laboratories