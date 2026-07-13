import { DocumentBuilder } from '@nestjs/swagger';

export const swaggerConfig = new DocumentBuilder()
  .setTitle('API GestionLab')
  .setDescription(
    `## GestionLab - Sistema de Gestión de Laboratorios

### Descripción
API REST para gestionar pedidos de uso de laboratorios educativos, incluyendo recursos, stock, reservas, personal de mantenimiento y evaluación de solicitudes.

---

### Entidades principales

| Entidad | Descripción |
|---------|-------------|
| **Docente** | Profesores que realizan pedidos |
| **Edificio** | Edificios del campus |
| **Laboratorio** | Laboratorios físicos con capacidad y edificio asociado |
| **TipoRecurso** | Clasificación de recursos (equipo, material, reactivo, sustancia_basica) |
| **Recurso** | Catálogo de recursos con tipo, unidad, preparación requerida |
| **Equipo** | Instancias físicas de equipos con estado (disponible, mantenimiento, fuera_servicio) y laboratorio asignado |
| **Pedido** | Solicitudes de uso de laboratorio con recursos (equipos, materiales, reactivos) |
| **PedidoRecurso** | Relación pedido-recurso con cantidades |
| **Stock** | Stock de materiales y reactivos por edificio |
| **MovimientoStock** | Movimientos de stock (ingreso, en_uso, desecho, rotura, expirado) |
| **ReservaLaboratorio / ReservaRecurso / ReservaEquipo** | Reservas de disponibilidad |
| **PersonalMantenimiento** | Personal técnico asignado a pedidos |
| **HistorialPedido** | Historial de cambios de estado, laboratorio y recursos en pedidos |
| **Tarea** | Tareas pre-clase y post-clase asociadas a pedidos |
| **Actividad** | Actividades predefinidas con recursos requeridos |
| **HistorialEquipo** | Cambios de estado de equipos (uso, desperfecto, mantenimiento, arreglo) |
| **ReactivoSustancia** | Vinculación de reactivos con sustancias básicas y cantidades |
| **Usuario** | Usuarios del sistema (roles: Docente, Mantenimiento, Gestor) |

---

### Autenticación

- **Tipo:** JWT Bearer Token

- **Header:** \`Authorization: Bearer <token>\`

- **Roles:** \`Docente\`, \`Mantenimiento\`, \`Gestor\`

- **Endpoints públicos:** \`POST /auth/login\`, \`POST /auth/forgot-password\`, \`POST /auth/reset-password\`

---

---

### Documentación de respuestas
| Tag | Descripción |
|-----|-------------|
| **Auth** | Autenticación y gestión de contraseñas |
| **Docentes** | Gestión de docentes |
| **Edificios** | Gestión de edificios |
| **Laboratorios** | Gestión de laboratorios |
| **Tipos de Recurso** | Catálogo de tipos de recurso |
| **Recursos** | Catálogo de recursos |
| **Equipos** | Gestión de equipos (instancias físicas) |
| **Pedidos** | Gestión de pedidos de laboratorio |
| **Stock** | Gestión de stock de materiales y reactivos |
| **Reservas** | Gestión de reservas de laboratorio |
| **Personal-Mantenimiento** | Gestión del personal de mantenimiento |
| **Reactivos-Sustancias** | Vinculación de reactivos con sustancias básicas |
| **Tareas** | Gestión de tareas pre-clase y post-clase |
| **Historial** | Historial de cambios en pedidos |
| **Equipos - Historial** | Historial de cambios de estado de equipos |
| **Actividades** | Actividades predefinidas con recursos |
| **Usuarios** | Gestión de usuarios del sistema (solo Gestor) |`,
  )
  .setVersion('1.0')
  .addBearerAuth(
    { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    'JWT-auth',
  )
  .addTag('Auth', 'Autenticación y gestión de contraseñas')
  .addTag('Docentes', 'Gestión de docentes')
  .addTag('Edificios', 'Gestión de edificios')
  .addTag('Laboratorios', 'Gestión de laboratorios')
  .addTag('Tipos de Recurso', 'Catálogo de tipos de recurso')
  .addTag('Recursos', 'Catálogo de recursos')
  .addTag('Equipos', 'Gestión de equipos (instancias físicas)')
  .addTag('Pedidos', 'Gestión de pedidos de laboratorio')
  .addTag('Stock', 'Gestión de stock de materiales y reactivos')
  .addTag('Reservas', 'Gestión de reservas de laboratorio')
  .addTag('Personal-Mantenimiento', 'Gestión del personal de mantenimiento')
  .addTag(
    'Reactivos-Sustancias',
    'Vinculación de reactivos con sustancias básicas',
  )
  .addTag('Tareas', 'Gestión de tareas pre-clase y post-clase')
  .addTag('Historial', 'Historial de cambios en pedidos')
  .addTag('Equipos - Historial', 'Historial de cambios de estado de equipos')
  .addTag('Actividades', 'Actividades predefinidas con recursos')
  .addTag('Usuarios', 'Gestión de usuarios del sistema (solo Gestor)')
  .build();

export const responseExamples = {
  docentes: {
    list: [
      { id: 1, nombre: 'Dr. Juan Pérez' },
      { id: 2, nombre: 'Dra. María García' },
    ],
    one: { id: 1, nombre: 'Dr. Juan Pérez' },
  },
  edificios: {
    list: [{ id: 1, nombre: 'Edificio A', ubicacion: 'Campus Central' }],
    one: { id: 1, nombre: 'Edificio A', ubicacion: 'Campus Central' },
  },
  laboratorios: {
    list: [
      {
        id: 1,
        nombre: 'Laboratorio de Química',
        capacidad: 30,
        edificio: { id: 1, nombre: 'Edificio A' },
      },
    ],
    one: {
      id: 1,
      nombre: 'Laboratorio de Química',
      capacidad: 30,
      edificio: { id: 1, nombre: 'Edificio A' },
    },
  },
  tiposRecurso: {
    list: [
      { id: 1, nombre: 'equipo' },
      { id: 2, nombre: 'material' },
    ],
    one: { id: 1, nombre: 'equipo' },
  },
  recursos: {
    list: [
      {
        id: 1,
        nombre: 'Microscopio',
        tipo: { id: 1, nombre: 'equipo' },
        edificio: { id: 1, nombre: 'Edificio A' },
      },
    ],
    one: {
      id: 1,
      nombre: 'Microscopio',
      tipo: { id: 1, nombre: 'equipo' },
      edificio: { id: 1, nombre: 'Edificio A' },
    },
  },
  pedidos: {
    list: {
      data: [
        {
          id: 1,
          fecha: '2026-05-10',
          jornada: 'Mañana',
          actividad: 'Práctica de Química',
          cantidadAlumnos: 30,
          estado: 'Pendiente',
          docente: { id: 1, nombre: 'Dr. Juan Pérez' },
          laboratorio: { id: 1, nombre: 'Laboratorio de Química' },
        },
        {
          id: 2,
          fecha: '2026-05-03',
          jornada: 'Noche',
          actividad: 'Práctica de Biología Molecular',
          cantidadAlumnos: 20,
          estado: 'Aceptado',
          docente: { id: 2, nombre: 'Dr. Carlos López' },
          laboratorio: { id: 2, nombre: 'Laboratorio de Biología Celular' },
          personalMantenimiento: { id: 1, nombre: 'Carlos Gómez' },
        },
      ],
      meta: { total: 1, page: 1, limit: 10, totalPages: 1 },
    },
    one: {
      id: 1,
      fecha: '2026-05-10',
      jornada: 'Mañana',
      actividad: 'Práctica de Química',
      cantidadAlumnos: 30,
      comentarios: 'Necesito materiales para experimentos',
      estado: 'Aceptado',
      docente: { id: 1, nombre: 'Dr. Juan Pérez' },
      laboratorio: { id: 1, nombre: 'Laboratorio de Química' },
      personalMantenimiento: { id: 1, nombre: 'Carlos Gómez' },
      pedidoRecursos: [
        {
          id: 1,
          cantidad: 5,
          recurso: {
            id: 1,
            nombre: 'Microscopio',
            tipo: { id: 1, nombre: 'equipo' },
          },
        },
      ],
    },
  },
  stock: {
    list: [
      {
        recursoId: 1,
        cantidadActual: 50,
        recurso: {
          id: 1,
          nombre: 'Tubos de ensayo',
          tipo: { id: 2, nombre: 'material' },
          edificio: { id: 1, nombre: 'Edificio de Ciencias' },
        },
      },
    ],
    one: {
      recursoId: 1,
      cantidadActual: 50,
      recurso: {
        id: 1,
        nombre: 'Tubos de ensayo',
        tipo: { id: 2, nombre: 'material' },
      },
    },
    movimiento: {
      id: 1,
      recursoId: 1,
      cantidad: 20,
      tipo: 'ingreso',
      fecha: '2026-05-15T10:30:00.000Z',
    },
    historial: [
      {
        id: 1,
        recursoId: 1,
        cantidad: 20,
        tipo: 'ingreso',
        fecha: '2026-05-15T10:30:00.000Z',
      },
      {
        id: 2,
        recursoId: 1,
        cantidad: 5,
        tipo: 'en_uso',
        fecha: '2026-05-16T14:00:00.000Z',
      },
    ],
  },
  reservas: {
    list: [
      {
        id: 1,
        pedidoId: 1,
        fecha: '2026-05-15',
        jornada: 'Mañana',
        horaInicio: '08:00:00',
        horaFin: '12:00:00',
        actividad: 'Práctica de Química Orgánica',
        cantidadAlumnos: 30,
        laboratorio: {
          id: 1,
          nombre: 'Laboratorio de Química 1',
          edificio: 'Edificio de Ciencias',
        },
        docente: { id: 1, nombre: 'Dr. Juan Pérez' },
        recursos: [
          {
            nombre: 'Tubos de ensayo',
            tipo: 'material',
            cantidad: 10,
            unidad: 'unidades',
          },
        ],
        equipos: [{ id: 5, nombre: 'Microscopio', estado: 'disponible' }],
      },
    ],
    byPedido: {
      laboratorio: {
        id: 1,
        pedidoId: 1,
        laboratorioId: 1,
        laboratorio: {
          id: 1,
          nombre: 'Laboratorio de Química 1',
          capacidad: 30,
          edificio: { id: 1, nombre: 'Edificio de Ciencias' },
        },
        fecha: '2026-05-15',
        horaInicio: '08:00:00',
        horaFin: '12:00:00',
      },
      recursos: [
        {
          id: 1,
          pedidoId: 1,
          recursoId: 2,
          recurso: {
            id: 2,
            nombre: 'Tubos de ensayo',
            tipo: { id: 2, nombre: 'material' },
            unidad: 'unidades',
          },
          cantidad: 10,
        },
      ],
      equipos: [
        {
          id: 1,
          pedidoId: 1,
          equipoId: 5,
          equipo: {
            id: 5,
            recurso: { id: 1, nombre: 'Microscopio' },
            estado: 'disponible',
            laboratorio: { id: 1, nombre: 'Laboratorio de Química 1' },
            esMovible: true,
          },
        },
      ],
    },
    create: {
      success: true,
      mensaje: 'Reservas creadas correctamente',
      reservas: {
        laboratorio: { id: 1 },
        recursos: [{ id: 1 }, { id: 2 }],
        equipos: [{ id: 1 }, { id: 2 }, { id: 3 }],
      },
    },
    delete: { success: true, mensaje: 'Reservas eliminadas correctamente' },
    agenda: {
      '2026-05-15': [
        {
          id: 1,
          actividad: 'Práctica de Química',
          jornada: 'Mañana',
          laboratorio: 'Laboratorio 1',
        },
        {
          id: 2,
          actividad: 'Práctica de Física',
          jornada: 'Tarde',
          laboratorio: 'Laboratorio 2',
        },
      ],
      '2026-05-16': [
        {
          id: 3,
          actividad: 'Laboratorio de Biología',
          jornada: 'Mañana',
          laboratorio: 'Laboratorio 1',
        },
      ],
    },
  },
  personalMantenimiento: {
    list: [
      { id: 1, nombre: 'Carlos Gómez' },
      { id: 2, nombre: 'Laura Rodríguez' },
    ],
    one: { id: 1, nombre: 'Carlos Gómez' },
  },
  reactivosSustancias: {
    list: [
      {
        id: 1,
        reactivoId: 11,
        sustanciaId: 15,
        cantidad: 2,
        reactivo: {
          id: 11,
          nombre: 'Ácido sulfúrico',
          tipo: { id: 3, nombre: 'reactivo' },
        },
        sustancia: {
          id: 15,
          nombre: 'Agua destilada',
          tipo: { id: 4, nombre: 'sustancia_basica' },
        },
      },
    ],
    byReactivo: [
      {
        id: 1,
        sustanciaId: 15,
        cantidad: 2,
        sustancia: {
          id: 15,
          nombre: 'Agua destilada',
          tipo: { id: 4, nombre: 'sustancia_basica' },
        },
      },
    ],
    create: { id: 1, reactivoId: 11, sustanciaId: 15, cantidad: 2 },
  },
};
