Desarrollo de aplicaciones - 1er cuatrimestre 2026
Ficha de principio de sprint 2

Grupo - proyecto
Grupo 4 - Gestión de laboratorios de docencia


Nro de sprint
Fecha de comienzo
Fecha de fin
02
05/07/2026
21/05/2026


🔹Objetivo del Sprint: Mejoras en la experiencia de usuario, validaciones y carga de datos de prueba.

Requerimientos y Tareas
1. Refactorización y Arquitectura del Sistema
Backend:
Asignación de tareas al aprobar un pedido, de forma automática.

Frontend:
Segmentar la experiencia de usuario en tres perfiles:
Docente: Vista de inicio, crear un nuevo pedido y mis pedidos.
Gestión: Vista de inicio, listado de pedidos, gestión de stock y laboratorios y calendario.
Mantenimiento: Vista de inicio y tareas de preparación.

2. Validaciones Críticas de Negocio
Backend:
- Integración del stock al crear un nuevo pedido. → Valida stock en método create() del pedido, bloquea si no hay suficiente.
- Validación de Superposición Horaria: Control lógico para evitar que dos pedidos aprobados ocupen el mismo laboratorio en la misma jornada y fecha. → Se valida al evaluar pedido (pendiente → en curso).
- Validación de Disponibilidad de Equipos: Verificación de existencia de equipos físicos según el edificio correspondiente al laboratorio solicitado. → Se valida al evaluar pedido, muestra edificios donde está disponible el equipo si no hay stock en el edificio del laboratorio. Los equipos movibles pueden usarse en cualquier edificio.

Frontend:
Integración de alertas y bloqueos en el selector de recursos basados en la disponibilidad física y ubicación (edificio) tanto en la pantalla del docente cómo en la de gestión.

3. Gestión de Pedidos y Datos de prueba
Backend:
Edición de Pedidos: Funcionalidad completa para que el docente pueda modificar pedidos existentes, restringido al estado Pendiente. 
Implementación de nuevos datos de prueba para demostrar flujos completos de usuario en entornos de desarrollo.

Frontend:
Creación de una pantalla de edición de pedido para el docente.

4. Gestión de stock y laboratorios.
Backend:
Añadir nuevos equipos, materiales, reactivos y laboratorios.
Actualizar el stock de equipos, materiales y reactivos.

Frontend:
Dentro de las pantallas accesibles por el personal de gestión, crear un panel de control que permita realizar la gestión de recursos y laboratorios.



Fix redireccionamiento 

Fix calendarios (dia domingo), fix detalle
