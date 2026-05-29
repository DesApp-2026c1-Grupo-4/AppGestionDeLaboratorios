import { DataSource } from 'typeorm';
import { Docente } from './src/modules/docente/docente.entity';
import { Edificio } from './src/modules/edificio/edificio.entity';
import { Laboratorio } from './src/modules/laboratorio/laboratorio.entity';
import { TipoRecurso } from './src/modules/tipo-recurso/tipo-recurso.entity';
import { Recurso } from './src/modules/recurso/recurso.entity';
import { Equipo, EstadoEquipo } from './src/modules/equipo/equipo.entity';
import { Pedido } from './src/modules/pedido/pedido.entity';
import { PedidoRecurso } from './src/modules/pedido-recurso/pedido-recurso.entity';
import { Stock } from './src/modules/stock/stock.entity';
import { MovimientoStock, TipoMovimiento } from './src/modules/stock/movimiento-stock.entity';
import { HistorialPedido } from './src/modules/historial/historial-pedido.entity';
import { Tarea } from './src/modules/tarea/tarea.entity';
import { ReservaLaboratorio } from './src/modules/reserva/entities/reserva-laboratorio.entity';
import { ReservaRecurso } from './src/modules/reserva/entities/reserva-recurso.entity';
import { ReservaEquipo } from './src/modules/reserva/entities/reserva-equipo.entity';
import { PersonalMantenimiento } from './src/modules/personal-mantenimiento/personal-mantenimiento.entity';

async function seed() {
  let dataSource: DataSource;

  try {
    dataSource = new DataSource({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: 'root',
      database: 'gestionlabs',
      entities: [Docente, Edificio, Laboratorio, TipoRecurso, Recurso, Equipo, Pedido, PedidoRecurso, Stock, MovimientoStock, HistorialPedido, Tarea, ReservaLaboratorio, ReservaRecurso, ReservaEquipo, PersonalMantenimiento],
      synchronize: true,
    });
    await dataSource.initialize();
  } catch (e: any) {
    dataSource = new DataSource({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: 'root',
      database: 'gestionlabs',
      entities: [Docente, Edificio, Laboratorio, TipoRecurso, Recurso, Equipo, Pedido, PedidoRecurso, Stock, MovimientoStock, HistorialPedido, Tarea, ReservaLaboratorio, ReservaRecurso, ReservaEquipo, PersonalMantenimiento],
      synchronize: false,
    });
    await dataSource.initialize();
    console.log('Connected (sin synchronize)');
  }
  
  console.log('Connected to database');

  try {
    await dataSource.query('TRUNCATE TABLE reserva_equipo CASCADE');
    await dataSource.query('TRUNCATE TABLE reserva_recurso CASCADE');
    await dataSource.query('TRUNCATE TABLE reserva_laboratorio CASCADE');
    await dataSource.query('TRUNCATE TABLE tarea CASCADE');
    await dataSource.query('TRUNCATE TABLE movimiento_stock CASCADE');
    await dataSource.query('TRUNCATE TABLE stock CASCADE');
    await dataSource.query('TRUNCATE TABLE pedido_recurso CASCADE');
    await dataSource.query('TRUNCATE TABLE pedido CASCADE');
    await dataSource.query('TRUNCATE TABLE equipo CASCADE');
    await dataSource.query('TRUNCATE TABLE recurso CASCADE');
    await dataSource.query('TRUNCATE TABLE laboratorio CASCADE');
    await dataSource.query('TRUNCATE TABLE edificio CASCADE');
    await dataSource.query('TRUNCATE TABLE tipo_recurso CASCADE');
    await dataSource.query('TRUNCATE TABLE personal_mantenimiento CASCADE');
    await dataSource.query('TRUNCATE TABLE docente CASCADE');
    console.log('Tablas limpiadas');
  } catch (e) {
    console.log('Error al limpiar tablas:', e);
  }

  // Schema sync: agregar columnas nuevas si no existen (para soportar synchronize: false)
  try {
    await dataSource.query(`
      ALTER TABLE "recurso" ADD COLUMN IF NOT EXISTS "esReutilizable" boolean DEFAULT true
    `);
  } catch (e) {
    console.log('Sync columna esReutilizable: continuando...');
  }
  try {
    await dataSource.query(`
      ALTER TABLE "reserva_recurso" ADD COLUMN IF NOT EXISTS "fecha" date
    `);
  } catch (e) {
    console.log('Sync columna fecha en reserva_recurso: continuando...');
  }
  try {
    await dataSource.query(`
      ALTER TABLE "reserva_recurso" ADD COLUMN IF NOT EXISTS "jornada" character varying(16)
    `);
  } catch (e) {
    console.log('Sync columna jornada en reserva_recurso: continuando...');
  }
  try {
    await dataSource.query(`
      ALTER TABLE "reserva_equipo" ADD COLUMN IF NOT EXISTS "fecha" date
    `);
  } catch (e) {
    console.log('Sync columna fecha en reserva_equipo: continuando...');
  }
  try {
    await dataSource.query(`
      ALTER TABLE "reserva_equipo" ADD COLUMN IF NOT EXISTS "jornada" character varying(16)
    `);
  } catch (e) {
    console.log('Sync columna jornada en reserva_equipo: continuando...');
  }
  try {
    await dataSource.query(`
      ALTER TABLE "tarea" ADD COLUMN IF NOT EXISTS "recursoId" integer
    `);
  } catch (e) {
    console.log('Sync columna recursoId en tarea: continuando...');
  }
  try {
    await dataSource.query(`
      ALTER TABLE "equipo" ADD COLUMN IF NOT EXISTS "cantidadUsos" integer NOT NULL DEFAULT 10
    `);
  } catch (e) {
    console.log('Sync columna cantidadUsos en equipo: continuando...');
  }
  try {
    await dataSource.query(`
      ALTER TABLE "equipo" ADD COLUMN IF NOT EXISTS "usosRestantes" integer NOT NULL DEFAULT 10
    `);
  } catch (e) {
    console.log('Sync columna usosRestantes en equipo: continuando...');
  }

  try {
    const columns = await dataSource.query(`
      SELECT column_name FROM information_schema.columns 
      WHERE table_name = 'pedido_recurso'
    `);
    const hasTipoid = columns.some((c: any) => c.column_name === 'tipoid');
    if (hasTipoid) {
      await dataSource.query('ALTER TABLE "pedido_recurso" RENAME COLUMN "tipoid" TO "tipoId"');
      console.log('Columna renombrada a tipoId');
    }
  } catch (e) {
    console.log('Verificación de columna: continuando...');
  }

  const docenteRepo = dataSource.getRepository(Docente);
  const edificioRepo = dataSource.getRepository(Edificio);
  const laboratorioRepo = dataSource.getRepository(Laboratorio);
  const tipoRecursoRepo = dataSource.getRepository(TipoRecurso);
  const recursoRepo = dataSource.getRepository(Recurso);
  const equipoRepo = dataSource.getRepository(Equipo);
  const pedidoRepo = dataSource.getRepository(Pedido);
  const pedidoRecursoRepo = dataSource.getRepository(PedidoRecurso);
  const stockRepo = dataSource.getRepository(Stock);
  const movimientoStockRepo = dataSource.getRepository(MovimientoStock);
  const historialRepo = dataSource.getRepository(HistorialPedido);
  const tareaRepo = dataSource.getRepository(Tarea);
  const reservaLaboratorioRepo = dataSource.getRepository(ReservaLaboratorio);
  const reservaRecursoRepo = dataSource.getRepository(ReservaRecurso);
  const reservaEquipoRepo = dataSource.getRepository(ReservaEquipo);
  const personalMantenimientoRepo = dataSource.getRepository(PersonalMantenimiento);

  const docentes = await docenteRepo.save([
    { nombre: 'Dr. Juan Pérez' },
    { nombre: 'Dra. María García' },
    { nombre: 'Dr. Carlos López' },
    { nombre: 'Dra. Ana Martínez' },
    { nombre: 'Dr. Roberto Sánchez' },
  ]);
  console.log('Docentes created');

  const personalMantenimiento = await personalMantenimientoRepo.save([
    { nombre: 'Carlos Gómez' },
    { nombre: 'Laura Rodríguez' },
    { nombre: 'Pedro Fernández' },
    { nombre: 'María López' },
    { nombre: 'Jorge Martínez' },
  ]);
  console.log('Personal de mantenimiento created');

  const edificios = await edificioRepo.save([
    { nombre: 'Edificio A', ubicacion: 'Campus Central' },
    { nombre: 'Edificio B', ubicacion: 'Campus Norte' },
  ]);
  console.log('Edificios created');

  const laboratorios = await laboratorioRepo.save([
    { nombre: 'Laboratorio de Química General', capacidad: 30, edificioId: edificios[0].id },
    { nombre: 'Laboratorio de Química Orgánica', capacidad: 25, edificioId: edificios[0].id },
    { nombre: 'Laboratorio de Biología Celular', capacidad: 20, edificioId: edificios[1].id },
  ]);
  console.log('Laboratorios created');

  const tipos = await tipoRecursoRepo.save([
    { nombre: 'equipo' },
    { nombre: 'material' },
    { nombre: 'reactivo' },
  ]);
  console.log('Tipos de recurso created');

  const recursos = await recursoRepo.save([
    { nombre: 'Microscopio', tipoId: tipos[0].id, edificioId: edificios[0].id, requierePreparacion: false, unidad: 'unidades', esReutilizable: true },
    { nombre: 'Balanza analítica', tipoId: tipos[0].id, edificioId: edificios[0].id, requierePreparacion: false, unidad: 'unidades', esReutilizable: true },
    { nombre: 'Espectrofotómetro', tipoId: tipos[0].id, edificioId: edificios[1].id, requierePreparacion: true, unidad: 'unidades', esReutilizable: true },
    { nombre: 'Centrífuga', tipoId: tipos[0].id, edificioId: edificios[1].id, requierePreparacion: false, unidad: 'unidades', esReutilizable: true },
    { nombre: 'pH-metro', tipoId: tipos[0].id, edificioId: edificios[0].id, requierePreparacion: false, unidad: 'unidades', esReutilizable: true },
    { nombre: 'Pipetas', tipoId: tipos[1].id, edificioId: edificios[0].id, requierePreparacion: false, unidad: 'unidades', esReutilizable: true },
    { nombre: 'Tubos de ensayo', tipoId: tipos[1].id, edificioId: edificios[0].id, requierePreparacion: false, unidad: 'unidades', esReutilizable: false },
    { nombre: 'Placas de Petri', tipoId: tipos[1].id, edificioId: edificios[1].id, requierePreparacion: false, unidad: 'unidades', esReutilizable: false },
    { nombre: 'Vasos de precipitado', tipoId: tipos[1].id, edificioId: edificios[0].id, requierePreparacion: false, unidad: 'unidades', esReutilizable: true },
    { nombre: 'Matraces Erlenmeyer', tipoId: tipos[1].id, edificioId: edificios[0].id, requierePreparacion: false, unidad: 'unidades', esReutilizable: true },
    { nombre: 'Cloruro de sodio', tipoId: tipos[2].id, edificioId: edificios[0].id, requierePreparacion: false, unidad: 'kg', esReutilizable: false },
    { nombre: 'Ácido sulfúrico', tipoId: tipos[2].id, edificioId: edificios[0].id, requierePreparacion: true, unidad: 'litros', esReutilizable: false },
    { nombre: 'Hidróxido de sodio', tipoId: tipos[2].id, edificioId: edificios[1].id, requierePreparacion: true, unidad: 'kg', esReutilizable: false },
    { nombre: 'Etanol', tipoId: tipos[2].id, edificioId: edificios[0].id, requierePreparacion: false, unidad: 'litros', esReutilizable: false },
  ]);
  console.log('Recursos created');

  const recursosEquipos = await recursoRepo.find({ where: { tipoId: tipos[0].id } });
  await equipoRepo.save([
    { recursoId: recursosEquipos[0].id, estado: EstadoEquipo.DISPONIBLE, laboratorioId: laboratorios[0].id, esMovible: true, cantidadUsos: 10, usosRestantes: 10 },
    { recursoId: recursosEquipos[0].id, estado: EstadoEquipo.DISPONIBLE, laboratorioId: laboratorios[2].id, esMovible: true, cantidadUsos: 10, usosRestantes: 10 },
    { recursoId: recursosEquipos[1].id, estado: EstadoEquipo.DISPONIBLE, laboratorioId: laboratorios[0].id, esMovible: false, cantidadUsos: 10, usosRestantes: 10 },
    { recursoId: recursosEquipos[1].id, estado: EstadoEquipo.MANTENIMIENTO, laboratorioId: laboratorios[1].id, esMovible: false, cantidadUsos: 10, usosRestantes: 10 },
    { recursoId: recursosEquipos[2].id, estado: EstadoEquipo.DISPONIBLE, laboratorioId: laboratorios[2].id, esMovible: false, cantidadUsos: 10, usosRestantes: 10 },
    { recursoId: recursosEquipos[3].id, estado: EstadoEquipo.DISPONIBLE, laboratorioId: laboratorios[2].id, esMovible: false, cantidadUsos: 10, usosRestantes: 10 },
    { recursoId: recursosEquipos[4].id, estado: EstadoEquipo.DISPONIBLE, laboratorioId: laboratorios[0].id, esMovible: true, cantidadUsos: 10, usosRestantes: 10 },
  ]);
  console.log('Equipos created');

const pedidos = await pedidoRepo.save([
    {
      fecha: '2026-05-01',
      jornada: 'Mañana',
      estado: 'Pendiente',
      actividad: 'Práctica de Química Orgánica I',
      cantidadAlumnos: 30,
      comentarios: 'Solicito materiales para experimentos de síntesis',
      docenteId: docentes[0].id,
      laboratorioId: laboratorios[0].id,
    },
    {
      fecha: '2026-05-02',
      jornada: 'Tarde',
      estado: 'En Curso',
      actividad: 'Práctica de Química Analítica',
      cantidadAlumnos: 25,
      comentarios: 'Necesito revisar equipos antes',
      docenteId: docentes[1].id,
      laboratorioId: laboratorios[1].id,
    },
    {
      fecha: '2026-05-03',
      jornada: 'Noche',
      estado: 'Aceptado',
      actividad: 'Práctica de Biología Molecular',
      cantidadAlumnos: 20,
      comentarios: 'Confirmado',
      docenteId: docentes[2].id,
      laboratorioId: laboratorios[2].id,
      personalMantenimientoId: personalMantenimiento[0].id,
    },
    {
      fecha: '2026-04-28',
      jornada: 'Mañana',
      estado: 'Rechazado',
      actividad: 'Práctica de Bioquímica',
      cantidadAlumnos: 35,
      comentarios: 'Excede capacidad del laboratorio',
      justificacion: 'El laboratorio seleccionado tiene capacidad para 30 alumnos, pero el pedido requiere 35. No hay laboratorios disponibles con capacidad suficiente.',
      docenteId: docentes[3].id,
      laboratorioId: laboratorios[0].id,
    },
    {
      fecha: '2026-05-05',
      jornada: 'Mañana',
      estado: 'Aceptado',
      actividad: 'Práctica de Biología Celular',
      cantidadAlumnos: 18,
      comentarios: 'Laboratorio equipado',
      docenteId: docentes[4].id,
      laboratorioId: laboratorios[2].id,
      personalMantenimientoId: personalMantenimiento[1].id,
    },
    {
      fecha: '2026-05-06',
      jornada: 'Tarde',
      estado: 'Pendiente',
      actividad: 'Práctica de Química Inorgánica',
      cantidadAlumnos: 22,
      comentarios: 'Requiere equipos especializados',
      docenteId: docentes[0].id,
      laboratorioId: laboratorios[1].id,
    },
    {
      fecha: '2026-05-07',
      jornada: 'Noche',
      estado: 'En Curso',
      actividad: 'Práctica de Microbiología',
      cantidadAlumnos: 15,
      comentarios: 'Requiere esterilización',
      docenteId: docentes[1].id,
      laboratorioId: laboratorios[2].id,
    },
    {
      fecha: '2026-05-08',
      jornada: 'Mañana',
      estado: 'Aceptado',
      actividad: 'Práctica de Titulación',
      cantidadAlumnos: 28,
      comentarios: 'Confirmado',
      docenteId: docentes[2].id,
      laboratorioId: laboratorios[0].id,
      personalMantenimientoId: personalMantenimiento[2].id,
    },
    {
      fecha: '2026-05-09',
      jornada: 'Tarde',
      estado: 'Rechazado',
      actividad: 'Práctica de Espectroscopía Avanzada',
      cantidadAlumnos: 20,
      comentarios: 'Equipo no disponible',
      justificacion: 'El espectrofotómetro se encuentra en mantenimiento preventivo. No hay equipos alternativos disponibles.',
      docenteId: docentes[3].id,
      laboratorioId: laboratorios[2].id,
    },
    {
      fecha: '2026-05-10',
      jornada: 'Noche',
      estado: 'Pendiente',
      actividad: 'Práctica de Cultivos Celulares',
      cantidadAlumnos: 16,
      comentarios: 'Solicita trabajo con células vivas',
      docenteId: docentes[4].id,
      laboratorioId: laboratorios[2].id,
    },
  ]);
  console.log('Pedidos created');

  await pedidoRecursoRepo.save([
    // Pedido 0: Química Orgánica I
    { pedidoId: pedidos[0].id, recursoId: recursos[0].id, tipoId: tipos[0].id, cantidad: 2 },
    { pedidoId: pedidos[0].id, recursoId: recursos[5].id, tipoId: tipos[1].id, cantidad: 10 },
    { pedidoId: pedidos[0].id, recursoId: recursos[10].id, tipoId: tipos[2].id, cantidad: 5 },
    // Pedido 1: Química Analítica
    { pedidoId: pedidos[1].id, recursoId: recursos[1].id, tipoId: tipos[0].id, cantidad: 1 },
    { pedidoId: pedidos[1].id, recursoId: recursos[6].id, tipoId: tipos[1].id, cantidad: 20 },
    { pedidoId: pedidos[1].id, recursoId: recursos[11].id, tipoId: tipos[2].id, cantidad: 2 },
    // Pedido 2: Biología Molecular
    { pedidoId: pedidos[2].id, recursoId: recursos[3].id, tipoId: tipos[0].id, cantidad: 3 },
    { pedidoId: pedidos[2].id, recursoId: recursos[7].id, tipoId: tipos[1].id, cantidad: 25 },
    { pedidoId: pedidos[2].id, recursoId: recursos[12].id, tipoId: tipos[2].id, cantidad: 2 },
    // Pedido 3: Bioquímica (Rechazado)
    { pedidoId: pedidos[3].id, recursoId: recursos[4].id, tipoId: tipos[0].id, cantidad: 5 },
    { pedidoId: pedidos[3].id, recursoId: recursos[8].id, tipoId: tipos[1].id, cantidad: 15 },
    // Pedido 4: Biología Celular
    { pedidoId: pedidos[4].id, recursoId: recursos[0].id, tipoId: tipos[0].id, cantidad: 4 },
    { pedidoId: pedidos[4].id, recursoId: recursos[9].id, tipoId: tipos[1].id, cantidad: 12 },
    { pedidoId: pedidos[4].id, recursoId: recursos[13].id, tipoId: tipos[2].id, cantidad: 3 },
    // Pedido 5: Química Inorgánica
    { pedidoId: pedidos[5].id, recursoId: recursos[1].id, tipoId: tipos[0].id, cantidad: 2 },
    { pedidoId: pedidos[5].id, recursoId: recursos[8].id, tipoId: tipos[1].id, cantidad: 8 },
    { pedidoId: pedidos[5].id, recursoId: recursos[10].id, tipoId: tipos[2].id, cantidad: 4 },
    // Pedido 6: Microbiología
    { pedidoId: pedidos[6].id, recursoId: recursos[3].id, tipoId: tipos[0].id, cantidad: 2 },
    { pedidoId: pedidos[6].id, recursoId: recursos[7].id, tipoId: tipos[1].id, cantidad: 30 },
    { pedidoId: pedidos[6].id, recursoId: recursos[12].id, tipoId: tipos[2].id, cantidad: 1 },
    // Pedido 7: Titulación
    { pedidoId: pedidos[7].id, recursoId: recursos[4].id, tipoId: tipos[0].id, cantidad: 3 },
    { pedidoId: pedidos[7].id, recursoId: recursos[5].id, tipoId: tipos[1].id, cantidad: 18 },
    { pedidoId: pedidos[7].id, recursoId: recursos[11].id, tipoId: tipos[2].id, cantidad: 2 },
    // Pedido 8: Espectroscopía Avanzada (Rechazado)
    { pedidoId: pedidos[8].id, recursoId: recursos[2].id, tipoId: tipos[0].id, cantidad: 1 },
    { pedidoId: pedidos[8].id, recursoId: recursos[6].id, tipoId: tipos[1].id, cantidad: 10 },
    // Pedido 9: Cultivos Celulares
    { pedidoId: pedidos[9].id, recursoId: recursos[3].id, tipoId: tipos[0].id, cantidad: 2 },
    { pedidoId: pedidos[9].id, recursoId: recursos[9].id, tipoId: tipos[1].id, cantidad: 20 },
    { pedidoId: pedidos[9].id, recursoId: recursos[13].id, tipoId: tipos[2].id, cantidad: 2 },
  ]);
  console.log('PedidoRecursos created');

  const stockInicial = await stockRepo.save([
    { recursoId: recursos[0].id, cantidadActual: 20 },
    { recursoId: recursos[1].id, cantidadActual: 5 },
    { recursoId: recursos[2].id, cantidadActual: 3 },
    { recursoId: recursos[3].id, cantidadActual: 8 },
    { recursoId: recursos[4].id, cantidadActual: 10 },
    { recursoId: recursos[5].id, cantidadActual: 100 },
    { recursoId: recursos[6].id, cantidadActual: 200 },
    { recursoId: recursos[7].id, cantidadActual: 50 },
    { recursoId: recursos[8].id, cantidadActual: 80 },
    { recursoId: recursos[9].id, cantidadActual: 60 },
    { recursoId: recursos[10].id, cantidadActual: 10 },
    { recursoId: recursos[11].id, cantidadActual: 5 },
    { recursoId: recursos[12].id, cantidadActual: 8 },
    { recursoId: recursos[13].id, cantidadActual: 12 },
  ]);
  console.log('Stock created');

  const movimientosIngreso = await movimientoStockRepo.save([
    { recursoId: recursos[0].id, cantidad: 20, tipo: TipoMovimiento.INGRESO },
    { recursoId: recursos[1].id, cantidad: 5, tipo: TipoMovimiento.INGRESO },
    { recursoId: recursos[2].id, cantidad: 3, tipo: TipoMovimiento.INGRESO },
    { recursoId: recursos[3].id, cantidad: 8, tipo: TipoMovimiento.INGRESO },
    { recursoId: recursos[4].id, cantidad: 10, tipo: TipoMovimiento.INGRESO },
    { recursoId: recursos[5].id, cantidad: 100, tipo: TipoMovimiento.INGRESO },
    { recursoId: recursos[6].id, cantidad: 200, tipo: TipoMovimiento.INGRESO },
    { recursoId: recursos[7].id, cantidad: 50, tipo: TipoMovimiento.INGRESO },
    { recursoId: recursos[8].id, cantidad: 80, tipo: TipoMovimiento.INGRESO },
    { recursoId: recursos[9].id, cantidad: 60, tipo: TipoMovimiento.INGRESO },
    { recursoId: recursos[10].id, cantidad: 10, tipo: TipoMovimiento.INGRESO },
    { recursoId: recursos[11].id, cantidad: 5, tipo: TipoMovimiento.INGRESO },
    { recursoId: recursos[12].id, cantidad: 8, tipo: TipoMovimiento.INGRESO },
    { recursoId: recursos[13].id, cantidad: 12, tipo: TipoMovimiento.INGRESO },
  ]);
  console.log('Movimientos de stock created');

  const historialData = [
    // Pedido 0 - Química Orgánica I (Pendiente)
    {
      pedidoId: pedidos[0].id,
      tipoCambio: 'creacion',
      descripcion: `Pedido creado por ${docentes[0].nombre}.\n\nEquipos:\n- Microscopio: 2\nMateriales:\n- Pipetas: 10\nReactivos:\n- Cloruro de sodio: 5`,
      fecha: new Date('2026-05-01T10:00:00'),
    },
    // Pedido 1 - Química Analítica (En Curso)
    {
      pedidoId: pedidos[1].id,
      tipoCambio: 'creacion',
      descripcion: `Pedido creado por ${docentes[1].nombre}.\n\nEquipos:\n- Balanza analítica: 1\nMateriales:\n- Tubos de ensayo: 20\nReactivos:\n- Ácido sulfúrico: 2`,
      fecha: new Date('2026-05-02T14:30:00'),
    },
    {
      pedidoId: pedidos[1].id,
      tipoCambio: 'cambio_estado',
      descripcion: 'Estado cambiado de Pendiente → En Curso.',
      fecha: new Date('2026-05-02T16:30:00'),
    },
    {
      pedidoId: pedidos[1].id,
      tipoCambio: 'creacion_tarea',
      descripcion: 'Tarea creada: Preparar soluciones calibradas.',
      fecha: new Date('2026-05-02T16:45:00'),
    },
    {
      pedidoId: pedidos[1].id,
      tipoCambio: 'creacion_tarea',
      descripcion: 'Tarea creada: Verificar calibración de equipos.',
      fecha: new Date('2026-05-02T17:00:00'),
    },
    // Pedido 2 - Biología Molecular (Aceptado)
    {
      pedidoId: pedidos[2].id,
      tipoCambio: 'creacion',
      descripcion: `Pedido creado por ${docentes[2].nombre}.\n\nEquipos:\n- Centrífuga: 3\nMateriales:\n- Placas de Petri: 25\nReactivos:\n- Hidróxido de sodio: 2`,
      fecha: new Date('2026-05-03T09:00:00'),
    },
    {
      pedidoId: pedidos[2].id,
      tipoCambio: 'cambio_estado',
      descripcion: 'Estado cambiado de Pendiente → En Curso.',
      fecha: new Date('2026-05-03T10:00:00'),
    },
    {
      pedidoId: pedidos[2].id,
      tipoCambio: 'cambio_laboratorio',
      descripcion: 'Laboratorio asignado: Laboratorio de Biología Celular.',
      fecha: new Date('2026-05-03T11:00:00'),
    },
    {
      pedidoId: pedidos[2].id,
      tipoCambio: 'cambio_estado',
      descripcion: 'Estado cambiado de En Curso → Aceptado.',
      fecha: new Date('2026-05-03T12:00:00'),
    },
    {
      pedidoId: pedidos[2].id,
      tipoCambio: 'creacion_tarea',
      descripcion: 'Tarea creada: Preparar medios de cultivo.',
      fecha: new Date('2026-05-03T13:00:00'),
    },
    {
      pedidoId: pedidos[2].id,
      tipoCambio: 'creacion_tarea',
      descripcion: 'Tarea creada: Verificar stock de placas de Petri.',
      fecha: new Date('2026-05-03T13:30:00'),
    },
    {
      pedidoId: pedidos[2].id,
      tipoCambio: 'creacion_tarea',
      descripcion: 'Tarea creada: Esterilizar material de vidrio.',
      fecha: new Date('2026-05-03T14:00:00'),
    },
    {
      pedidoId: pedidos[2].id,
      tipoCambio: 'cambio_estado_tarea',
      descripcion: 'Tarea completada: Preparar medios de cultivo.',
      fecha: new Date('2026-05-03T15:00:00'),
    },
    // Pedido 3 - Bioquímica (Rechazado)
    {
      pedidoId: pedidos[3].id,
      tipoCambio: 'creacion',
      descripcion: `Pedido creado por ${docentes[3].nombre}.\n\nEquipos:\n- pH-metro: 5\nMateriales:\n- Vasos de precipitado: 15`,
      fecha: new Date('2026-04-28T08:00:00'),
    },
    {
      pedidoId: pedidos[3].id,
      tipoCambio: 'cambio_estado',
      descripcion: 'Estado cambiado de Pendiente → En Curso.',
      fecha: new Date('2026-04-28T10:00:00'),
    },
    {
      pedidoId: pedidos[3].id,
      tipoCambio: 'cambio_estado',
      descripcion: 'Estado cambiado de En Curso → Rechazado.',
      fecha: new Date('2026-04-28T11:00:00'),
    },
    // Pedido 4 - Biología Celular (Aceptado)
    {
      pedidoId: pedidos[4].id,
      tipoCambio: 'creacion',
      descripcion: `Pedido creado por ${docentes[4].nombre}.\n\nEquipos:\n- Microscopio: 4\nMateriales:\n- Matraces Erlenmeyer: 12\nReactivos:\n- Etanol: 3`,
      fecha: new Date('2026-05-05T08:00:00'),
    },
    {
      pedidoId: pedidos[4].id,
      tipoCambio: 'cambio_estado',
      descripcion: 'Estado cambiado de Pendiente → En Curso.',
      fecha: new Date('2026-05-05T09:00:00'),
    },
    {
      pedidoId: pedidos[4].id,
      tipoCambio: 'cambio_laboratorio',
      descripcion: 'Laboratorio asignado: Laboratorio de Biología Celular.',
      fecha: new Date('2026-05-05T10:00:00'),
    },
    {
      pedidoId: pedidos[4].id,
      tipoCambio: 'cambio_estado',
      descripcion: 'Estado cambiado de En Curso → Aceptado.',
      fecha: new Date('2026-05-05T11:00:00'),
    },
    {
      pedidoId: pedidos[4].id,
      tipoCambio: 'creacion_tarea',
      descripcion: 'Tarea creada: Preparar soluciones de cultivo.',
      fecha: new Date('2026-05-05T12:00:00'),
    },
    {
      pedidoId: pedidos[4].id,
      tipoCambio: 'creacion_tarea',
      descripcion: 'Tarea creada: Verificar esterilidad del ambiente.',
      fecha: new Date('2026-05-05T12:30:00'),
    },
    // Pedido 5 - Química Inorgánica (Pendiente)
    {
      pedidoId: pedidos[5].id,
      tipoCambio: 'creacion',
      descripcion: `Pedido creado por ${docentes[0].nombre}.\n\nEquipos:\n- Balanza analítica: 2\nMateriales:\n- Vasos de precipitado: 8\nReactivos:\n- Cloruro de sodio: 4`,
      fecha: new Date('2026-05-06T14:00:00'),
    },
    // Pedido 6 - Microbiología (En Curso)
    {
      pedidoId: pedidos[6].id,
      tipoCambio: 'creacion',
      descripcion: `Pedido creado por ${docentes[1].nombre}.\n\nEquipos:\n- Centrífuga: 2\nMateriales:\n- Placas de Petri: 30\nReactivos:\n- Hidróxido de sodio: 1`,
      fecha: new Date('2026-05-07T18:00:00'),
    },
    {
      pedidoId: pedidos[6].id,
      tipoCambio: 'cambio_estado',
      descripcion: 'Estado cambiado de Pendiente → En Curso.',
      fecha: new Date('2026-05-07T19:00:00'),
    },
    {
      pedidoId: pedidos[6].id,
      tipoCambio: 'creacion_tarea',
      descripcion: 'Tarea creada: Preparar medios selectivos.',
      fecha: new Date('2026-05-07T19:30:00'),
    },
    {
      pedidoId: pedidos[6].id,
      tipoCambio: 'creacion_tarea',
      descripcion: 'Tarea creada: Revisar condiciones de esterilidad.',
      fecha: new Date('2026-05-07T20:00:00'),
    },
    // Pedido 7 - Titulación (Aceptado)
    {
      pedidoId: pedidos[7].id,
      tipoCambio: 'creacion',
      descripcion: `Pedido creado por ${docentes[2].nombre}.\n\nEquipos:\n- pH-metro: 3\nMateriales:\n- Pipetas: 18\nReactivos:\n- Ácido sulfúrico: 2`,
      fecha: new Date('2026-05-08T08:00:00'),
    },
    {
      pedidoId: pedidos[7].id,
      tipoCambio: 'cambio_estado',
      descripcion: 'Estado cambiado de Pendiente → En Curso.',
      fecha: new Date('2026-05-08T09:00:00'),
    },
    {
      pedidoId: pedidos[7].id,
      tipoCambio: 'cambio_laboratorio',
      descripcion: 'Laboratorio asignado: Laboratorio de Química General.',
      fecha: new Date('2026-05-08T10:00:00'),
    },
    {
      pedidoId: pedidos[7].id,
      tipoCambio: 'cambio_estado',
      descripcion: 'Estado cambiado de En Curso → Aceptado.',
      fecha: new Date('2026-05-08T11:00:00'),
    },
    {
      pedidoId: pedidos[7].id,
      tipoCambio: 'creacion_tarea',
      descripcion: 'Tarea creada: Preparar patrones de titulación.',
      fecha: new Date('2026-05-08T12:00:00'),
    },
    {
      pedidoId: pedidos[7].id,
      tipoCambio: 'creacion_tarea',
      descripcion: 'Tarea creada: Calibrar instrumentos de medida.',
      fecha: new Date('2026-05-08T12:30:00'),
    },
    // Pedido 8 - Espectroscopía Avanzada (Rechazado)
    {
      pedidoId: pedidos[8].id,
      tipoCambio: 'creacion',
      descripcion: `Pedido creado por ${docentes[3].nombre}.\n\nEquipos:\n- Espectrofotómetro: 1\nMateriales:\n- Tubos de ensayo: 10`,
      fecha: new Date('2026-05-09T14:00:00'),
    },
    {
      pedidoId: pedidos[8].id,
      tipoCambio: 'cambio_estado',
      descripcion: 'Estado cambiado de Pendiente → En Curso.',
      fecha: new Date('2026-05-09T15:00:00'),
    },
    {
      pedidoId: pedidos[8].id,
      tipoCambio: 'cambio_estado',
      descripcion: 'Estado cambiado de En Curso → Rechazado.',
      fecha: new Date('2026-05-09T16:00:00'),
    },
    // Pedido 9 - Cultivos Celulares (Pendiente)
    {
      pedidoId: pedidos[9].id,
      tipoCambio: 'creacion',
      descripcion: `Pedido creado por ${docentes[4].nombre}.\n\nEquipos:\n- Centrífuga: 2\nMateriales:\n- Matraces Erlenmeyer: 20\nReactivos:\n- Etanol: 2`,
      fecha: new Date('2026-05-10T18:00:00'),
    },
  ];

  await historialRepo.save(historialData);
  console.log('Historial de pedidos created');

  const tareasData = [
    // Pedido 1 - Química Analítica (En Curso)
    {
      pedidoId: pedidos[1].id,
      descripcion: 'Preparar soluciones calibradas',
      estado: 'pendiente',
    },
    {
      pedidoId: pedidos[1].id,
      descripcion: 'Verificar calibración de equipos',
      estado: 'pendiente',
    },
    // Pedido 2 - Biología Molecular (Aceptado)
    {
      pedidoId: pedidos[2].id,
      descripcion: 'Preparar medios de cultivo',
      estado: 'completada',
    },
    {
      pedidoId: pedidos[2].id,
      descripcion: 'Verificar stock de placas de Petri',
      estado: 'pendiente',
    },
    {
      pedidoId: pedidos[2].id,
      descripcion: 'Esterilizar material de vidrio',
      estado: 'pendiente',
    },
    // Pedido 4 - Biología Celular (Aceptado)
    {
      pedidoId: pedidos[4].id,
      descripcion: 'Preparar soluciones de cultivo',
      estado: 'pendiente',
    },
    {
      pedidoId: pedidos[4].id,
      descripcion: 'Verificar esterilidad del ambiente',
      estado: 'completada',
    },
    // Pedido 6 - Microbiología (En Curso)
    {
      pedidoId: pedidos[6].id,
      descripcion: 'Preparar medios selectivos',
      estado: 'pendiente',
    },
    {
      pedidoId: pedidos[6].id,
      descripcion: 'Revisar condiciones de esterilidad',
      estado: 'pendiente',
    },
    // Pedido 7 - Titulación (Aceptado)
    {
      pedidoId: pedidos[7].id,
      descripcion: 'Preparar patrones de titulación',
      estado: 'pendiente',
    },
    {
      pedidoId: pedidos[7].id,
      descripcion: 'Calibrar instrumentos de medida',
      estado: 'pendiente',
    },
  ];

  await tareaRepo.save(tareasData);
  console.log('Tareas created');

  // Crear reservas para pedidos aceptados (2, 4, 7)
  const reservasLaboratorio = await reservaLaboratorioRepo.save([
    {
      pedidoId: pedidos[2].id,
      laboratorioId: laboratorios[2].id,
      fecha: '2026-05-03',
      jornada: 'Noche',
    },
    {
      pedidoId: pedidos[4].id,
      laboratorioId: laboratorios[2].id,
      fecha: '2026-05-05',
      jornada: 'Mañana',
    },
    {
      pedidoId: pedidos[7].id,
      laboratorioId: laboratorios[0].id,
      fecha: '2026-05-08',
      jornada: 'Mañana',
    },
  ]);
  console.log('Reservas laboratorio created');

  // Crear reservas de recursos para pedidos aceptados
  const reservasRecurso: any[] = [];
  for (const pedidoAceptado of [pedidos[2], pedidos[4], pedidos[7]]) {
    const pedidoRecursosPedido = await pedidoRecursoRepo.find({
      where: { pedidoId: pedidoAceptado.id },
    });
    for (const pr of pedidoRecursosPedido) {
      if (pr.tipoId === tipos[1].id || pr.tipoId === tipos[2].id) {
        reservasRecurso.push({
          pedidoId: pedidoAceptado.id,
          recursoId: pr.recursoId,
          cantidad: pr.cantidad,
          fecha: pedidoAceptado.fecha,
          jornada: pedidoAceptado.jornada,
        });
      }
    }
  }
  await reservaRecursoRepo.save(reservasRecurso);
  console.log('Reservas recurso created');

  // Crear reservas de equipos para pedidos aceptados
  const reservasEquipo: any[] = [];
  for (const pedidoAceptado of [pedidos[2], pedidos[4], pedidos[7]]) {
    const pedidoRecursosPedido = await pedidoRecursoRepo.find({
      where: { pedidoId: pedidoAceptado.id },
    });
    for (const pr of pedidoRecursosPedido) {
      if (pr.tipoId === tipos[0].id) {
        const equiposDisponibles = await equipoRepo.find({
          where: {
            recursoId: pr.recursoId,
            estado: EstadoEquipo.DISPONIBLE as any,
          },
          take: pr.cantidad,
        });
        const laboratorio = laboratorios.find((l) => l.id === pedidoAceptado.laboratorioId);
        for (const eq of equiposDisponibles) {
          reservasEquipo.push({
            pedidoId: pedidoAceptado.id,
            equipoId: eq.id,
            fecha: pedidoAceptado.fecha,
            jornada: pedidoAceptado.jornada,
          });
          await equipoRepo.update(eq.id, { laboratorioId: laboratorio?.id });
        }
      }
    }
  }
  await reservaEquipoRepo.save(reservasEquipo);
  console.log('Reservas equipo created');

  await dataSource.destroy();
  console.log('Seed completed!');
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});