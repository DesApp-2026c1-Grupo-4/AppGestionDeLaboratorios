import { DataSource } from 'typeorm';
import { Docente } from './src/modules/docente/docente.entity';
import { Edificio } from './src/modules/edificio/edificio.entity';
import { Laboratorio } from './src/modules/laboratorio/laboratorio.entity';
import { TipoRecurso } from './src/modules/tipo-recurso/tipo-recurso.entity';
import { Recurso } from './src/modules/recurso/recurso.entity';
import { Equipo, EstadoEquipo } from './src/modules/equipo/equipo.entity';
import { Pedido } from './src/modules/pedido/pedido.entity';
import { PedidoRecurso } from './src/modules/pedido-recurso/pedido-recurso.entity';

async function seed() {
  const dataSource = new DataSource({
    type: 'postgres',
    host: 'localhost',
    port: 5432,
    username: 'postgres',
    password: 'root',
    database: 'gestionlabs',
    entities: [Docente, Edificio, Laboratorio, TipoRecurso, Recurso, Equipo, Pedido, PedidoRecurso],
    synchronize: true,
  });

  await dataSource.initialize();
  console.log('Connected to database');

  const docenteRepo = dataSource.getRepository(Docente);
  const edificioRepo = dataSource.getRepository(Edificio);
  const laboratorioRepo = dataSource.getRepository(Laboratorio);
  const tipoRecursoRepo = dataSource.getRepository(TipoRecurso);
  const recursoRepo = dataSource.getRepository(Recurso);
  const pedidoRepo = dataSource.getRepository(Pedido);
  const pedidoRecursoRepo = dataSource.getRepository(PedidoRecurso);
  const equipoRepo = dataSource.getRepository(Equipo);

  // Docentes
  const docentes = await docenteRepo.save([
    { nombre: 'Dr. Juan Pérez' },
    { nombre: 'Dra. María García' },
    { nombre: 'Dr. Carlos López' },
  ]);
  console.log('Docentes created');

  // Edificios
  const edificios = await edificioRepo.save([
    { nombre: 'Edificio A', ubicacion: 'Campus Central' },
    { nombre: 'Edificio B', ubicacion: 'Campus Norte' },
  ]);
  console.log('Edificios created');

  // Laboratorios
  const laboratorios = await laboratorioRepo.save([
    { nombre: 'Laboratorio de Química', capacidad: 30, edificioId: edificios[0].id },
    { nombre: 'Laboratorio de Física', capacidad: 25, edificioId: edificios[0].id },
    { nombre: 'Laboratorio de Biología', capacidad: 20, edificioId: edificios[1].id },
  ]);
  console.log('Laboratorios created');

  // Tipos de recurso
  const tipos = await tipoRecursoRepo.save([
    { nombre: 'equipo' },
    { nombre: 'material' },
    { nombre: 'reactivo' },
  ]);
  console.log('Tipos de recurso created');

  // Recursos
  await recursoRepo.save([
    { nombre: 'Microscopio', tipoId: tipos[0].id, edificioId: edificios[0].id },
    { nombre: 'Balanza analítica', tipoId: tipos[0].id, edificioId: edificios[0].id },
    { nombre: 'Espectrofotómetro', tipoId: tipos[0].id, edificioId: edificios[1].id },
    { nombre: 'Pipetas', tipoId: tipos[1].id, edificioId: edificios[0].id },
    { nombre: 'Tubos de ensayo', tipoId: tipos[1].id, edificioId: edificios[0].id },
    { nombre: 'Placas de Petri', tipoId: tipos[1].id, editable: edificios[1].id },
    { nombre: 'Cloruro de sodio', tipoId: tipos[2].id, editable: edificios[0].id },
    { nombre: 'Ácido sulfúrico', tipoId: tipos[2].id, editable: edificios[0].id },
    { nombre: 'Hidróxido de sodio', tipoId: tipos[2].id, editable: edificios[1].id },
  ]);
  console.log('Recursos created');

  // Pedidos en diferentes estados para probar la máquina de estados
  const pedidos = await pedidoRepo.save([
    {
      fecha: '2026-05-10',
      jornada: 'Mañana',
      estado: 'Pendiente',
      actividad: 'Práctica de Química Orgánica',
      cantidadAlumnos: 30,
      comentarios: 'Solicito materiales para experimentos de síntesis',
      docenteId: docentes[0].id,
      laboratorioId: laboratorios[0].id,
    },
    {
      fecha: '2026-05-11',
      jornada: 'Tarde',
      estado: 'En Curso',
      actividad: 'Práctica de Física Cuántica',
      cantidadAlumnos: 25,
      comentarios: 'Necesito revisar equipos antes',
      docenteId: docentes[1].id,
      laboratorioId: laboratorios[1].id,
    },
    {
      fecha: '2026-05-12',
      jornada: 'Noche',
      estado: 'Aceptado',
      actividad: 'Práctica de Biología Molecular',
      cantidadAlumnos: 20,
      comentarios: 'Confirmado',
      docenteId: docentes[2].id,
      laboratorioId: laboratorios[2].id,
    },
    {
      fecha: '2026-05-13',
      jornada: 'Mañana',
      estado: 'Rechazado',
      actividad: 'Práctica de Electromagnetismo',
      cantidadAlumnos: 35,
      comentarios: 'Excede capacidad del laboratorio',
      docenteId: docentes[0].id,
      laboratorioId: laboratorios[1].id,
    },
  ]);
  console.log('Pedidos created');

  // Agregar recursos a algunos pedidos
  await pedidoRecursoRepo.save([
    { pedidoId: pedidos[0].id, recursoId: recursos[0].id, cantidad: 2 },
    { pedidoId: pedidos[0].id, recursoId: recursos[3].id, cantidad: 10 },
    { pedidoId: pedidos[0].id, recursoId: recursos[6].id, cantidad: 5 },
    { pedidoId: pedidos[1].id, recursoId: recursos[1].id, cantidad: 1 },
    { pedidoId: pedidos[1].id, recursoId: recursos[4].id, cantidad: 20 },
  ]);
  console.log('PedidoRecursos created');

  await dataSource.destroy();
  console.log('Seed completed!');
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});