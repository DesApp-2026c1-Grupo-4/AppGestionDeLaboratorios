import { DataSource } from 'typeorm';
import { Docente } from './src/modules/docente/docente.entity';
import { Edificio } from './src/modules/edificio/edificio.entity';
import { Laboratorio } from './src/modules/laboratorio/laboratorio.entity';
import { TipoRecurso } from './src/modules/tipo-recurso/tipo-recurso.entity';
import { Recurso } from './src/modules/recurso/recurso.entity';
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
    entities: [Docente, Edificio, Laboratorio, TipoRecurso, Recurso, Pedido, PedidoRecurso],
    synchronize: true,
  });

  await dataSource.initialize();
  console.log('Connected to database');

  const docenteRepo = dataSource.getRepository(Docente);
  const edificioRepo = dataSource.getRepository(Edificio);
  const laboratorioRepo = dataSource.getRepository(Laboratorio);
  const tipoRecursoRepo = dataSource.getRepository(TipoRecurso);
  const recursoRepo = dataSource.getRepository(Recurso);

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
    { nombre: 'equipo', descripcion: 'Equipos de laboratorio' },
    { nombre: 'material', descripcion: 'Materiales fungibles' },
    { nombre: 'reactivo', descripcion: 'Reactivos químicos' },
  ]);
  console.log('Tipos de recurso created');

  // Recursos
  await recursoRepo.save([
    { nombre: 'Microscopio', tipoId: tipos[0].id, edificioId: edificios[0].id },
    { nombre: 'Balanza analítica', tipoId: tipos[0].id, edificioId: edificios[0].id },
    { nombre: 'Espectrofotómetro', tipoId: tipos[0].id, edificioId: edificios[1].id },
    { nombre: 'Pipetas', tipoId: tipos[1].id, edificioId: edificios[0].id },
    { nombre: 'Tubos de ensayo', tipoId: tipos[1].id, edificioId: edificios[0].id },
    { nombre: 'Placas de Petri', tipoId: tipos[1].id, edificioId: edificios[1].id },
    { nombre: 'Cloruro de sodio', tipoId: tipos[2].id, edificioId: edificios[0].id },
    { nombre: 'Ácido sulfúrico', tipoId: tipos[2].id, edificioId: edificios[0].id },
    { nombre: 'Hidróxido de sodio', tipoId: tipos[2].id, edificioId: edificios[1].id },
  ]);
  console.log('Recursos created');

  await dataSource.destroy();
  console.log('Seed completed!');
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});