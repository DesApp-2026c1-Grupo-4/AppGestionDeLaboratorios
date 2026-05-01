import { DocumentBuilder } from '@nestjs/swagger';

export const swaggerConfig = new DocumentBuilder()
  .setTitle('API Gestión de Laboratorios')
  .setDescription(`
#Sistema de Gestión de Laboratorios

##Descripción
API REST para gestionar pedidos de uso de laboratorios educativos.

## Entidades
- Docente: Profesores que realizan pedidos
- Edificio: Edificios del campus
- Laboratorio: Laboratorios físicos
- TipoRecurso: Tipos de recursos (equipo, material, reactivo)
- Recurso: Catálogo de recursos
- Pedido: Solicitudes de uso de laboratorio
- PedidoRecurso: Recursos solicitados en un pedido

## Autenticación
Pendiente (frontend no implementado)
  `)
  .setVersion('1.0')
  .addTag('Docentes', 'Gestión de docentes')
  .addTag('Edificios', 'Gestión de edificios')
  .addTag('Laboratorios', 'Gestión de laboratorios')
  .addTag('Tipos de Recurso', 'Catálogo de tipos de recurso')
  .addTag('Recursos', 'Catálogo de recursos')
  .addTag('Pedidos', 'Gestión de pedidos de laboratorio')
  .build();

export const responseExamples = {
  docentes: {
    list: [{ id: 1, nombre: 'Dr. Juan Pérez' }, { id: 2, nombre: 'Dra. María García' }],
    one: { id: 1, nombre: 'Dr. Juan Pérez' },
  },
  edificios: {
    list: [{ id: 1, nombre: 'Edificio A', ubicacion: 'Campus Central' }],
    one: { id: 1, nombre: 'Edificio A', ubicacion: 'Campus Central' },
  },
  laboratorios: {
    list: [{ id: 1, nombre: 'Laboratorio de Química', capacidad: 30, edificio: { id: 1, nombre: 'Edificio A' } }],
    one: { id: 1, nombre: 'Laboratorio de Química', capacidad: 30, edificio: { id: 1, nombre: 'Edificio A' } },
  },
  tiposRecurso: {
    list: [{ id: 1, nombre: 'equipo', descripcion: 'Equipos de laboratorio' }, { id: 2, nombre: 'material' }],
    one: { id: 1, nombre: 'equipo', descripcion: 'Equipos de laboratorio' },
  },
  recursos: {
    list: [{ id: 1, nombre: 'Microscopio', tipoId: 1, tipo: { id: 1, nombre: 'equipo' } }],
    one: { id: 1, nombre: 'Microscopio', tipoId: 1, tipo: { id: 1, nombre: 'equipo' } },
  },
  pedidos: {
    list: {
      data: [{ id: 1, fecha: '2026-05-10', jornada: 'Mañana', actividad: 'Práctica de Química', cantidadAlumnos: 30, estado: 'Pendiente', docenteId: 1, laboratorioId: 1 }],
      meta: { total: 1, page: 1, limit: 10, totalPages: 1 },
    },
    one: {
      id: 1,
      fecha: '2026-05-10',
      jornada: 'Mañana',
      actividad: 'Práctica de Química',
      cantidadAlumnos: 30,
      comentarios: 'Necesito materiales para experimentos',
      estado: 'Pendiente',
      docente: { id: 1, nombre: 'Dr. Juan Pérez' },
      laboratorio: { id: 1, nombre: 'Laboratorio de Química' },
      pedidoRecursos: [
        {
          id: 1,
          recursoId: 1,
          cantidad: 5,
          tipoId: 1,
          recurso: { id: 1, nombre: 'Microscopio', tipo: { id: 1, nombre: 'equipo' } },
        },
      ],
    },
  },
};