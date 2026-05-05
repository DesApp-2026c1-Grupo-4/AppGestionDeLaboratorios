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

async function seed() {
  let dataSource: DataSource;
  
  //Intentar inicializar con synchronize true
  try {
    dataSource = new DataSource({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: 'root',
      database: 'gestionlabs',
      entities: [Docente, Edificio, Laboratorio, TipoRecurso, Recurso, Equipo, Pedido, PedidoRecurso, Stock, MovimientoStock, HistorialPedido, Tarea, ReservaLaboratorio, ReservaRecurso, ReservaEquipo],
      synchronize: true,
    });
    await dataSource.initialize();
  } catch (e: any) {
    // Si falla por synchronize, crear sin synchronize
    dataSource = new DataSource({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: 'root',
      database: 'gestionlabs',
      entities: [Docente, Edificio, Laboratorio, TipoRecurso, Recurso, Equipo, Pedido, PedidoRecurso, Stock, MovimientoStock, HistorialPedido, Tarea, ReservaLaboratorio, ReservaRecurso, ReservaEquipo],
      synchronize: false,
    });
    await dataSource.initialize();
    console.log('Connected (sin synchronize)');
  }
  
  console.log('Connected to database');

  // Limpiar tablas existentes
  try {
    await dataSource.query('DELETE FROM reserva_equipo');
    await dataSource.query('DELETE FROM reserva_recurso');
    await dataSource.query('DELETE FROM reserva_laboratorio');
    await dataSource.query('DELETE FROM tarea');
    await dataSource.query('DELETE FROM movimiento_stock');
    await dataSource.query('DELETE FROM stock');
    await dataSource.query('DELETE FROM pedido_recurso');
    await dataSource.query('DELETE FROM pedido');
    await dataSource.query('DELETE FROM equipo');
    await dataSource.query('DELETE FROM recurso');
    await dataSource.query('DELETE FROM laboratorio');
    await dataSource.query('DELETE FROM edificio');
    await dataSource.query('DELETE FROM tipo_recurso');
    await dataSource.query('DELETE FROM docente');
    console.log('Tablas limpiadas');
  } catch (e) {
    console.log('Error al limpiar tablas:', e);
  }

  // Verificar y corregir columna tipoId en pedido_recurso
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
  const recursos = await recursoRepo.save([
    { nombre: 'Microscopio', tipoId: tipos[0].id, edificioId: edificios[0].id, requierePreparacion: false, unidad: 'unidades' },
    { nombre: 'Balanza analítica', tipoId: tipos[0].id, edificioId: edificios[0].id, requierePreparacion: false, unidad: 'unidades' },
    { nombre: 'Espectrofotómetro', tipoId: tipos[0].id, edificioId: edificios[1].id, requierePreparacion: false, unidad: 'unidades' },
    { nombre: 'Pipetas', tipoId: tipos[1].id, edificioId: edificios[0].id, requierePreparacion: false, unidad: 'unidades' },
    { nombre: 'Tubos de ensayo', tipoId: tipos[1].id, edificioId: edificios[0].id, requierePreparacion: false, unidad: 'unidades' },
    { nombre: 'Placas de Petri', tipoId: tipos[1].id, edificioId: edificios[1].id, requierePreparacion: false, unidad: 'unidades' },
    { nombre: 'Cloruro de sodio', tipoId: tipos[2].id, edificioId: edificios[0].id, requierePreparacion: false, unidad: 'kg' },
    { nombre: 'Ácido sulfúrico', tipoId: tipos[2].id, edificioId: edificios[0].id, requierePreparacion: true, unidad: 'litros' },
    { nombre: 'Hidróxido de sodio', tipoId: tipos[2].id, edificioId: edificios[1].id, requierePreparacion: true, unidad: 'kg' },
  ]);
  console.log('Recursos created');

  // Equipos
const recursosEquipos = await recursoRepo.find({ where: { tipoId: tipos[0].id } });
  await equipoRepo.save([
    { recursoId: recursosEquipos[0].id, estado: EstadoEquipo.DISPONIBLE, laboratorioId: laboratorios[0].id, esMovible: true },
    { recursoId: recursosEquipos[0].id, estado: EstadoEquipo.DISPONIBLE, laboratorioId: laboratorios[1].id, esMovible: true },
    { recursoId: recursosEquipos[1].id, estado: EstadoEquipo.DISPONIBLE, laboratorioId: laboratorios[0].id, esMovible: false },
    { recursoId: recursosEquipos[1].id, estado: EstadoEquipo.MANTENIMIENTO, laboratorioId: laboratorios[0].id, esMovible: false },
    { recursoId: recursosEquipos[2].id, estado: EstadoEquipo.FUERA_SERVICIO, laboratorioId: laboratorios[0].id, esMovible: false },
  ]);
  console.log('Equipos created');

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
    { pedidoId: pedidos[0].id, recursoId: recursos[0].id, tipoId: tipos[0].id, cantidad: 2 },
    { pedidoId: pedidos[0].id, recursoId: recursos[3].id, tipoId: tipos[1].id, cantidad: 10 },
    { pedidoId: pedidos[0].id, recursoId: recursos[6].id, tipoId: tipos[2].id, cantidad: 5 },
    { pedidoId: pedidos[1].id, recursoId: recursos[1].id, tipoId: tipos[0].id, cantidad: 1 },
    { pedidoId: pedidos[1].id, recursoId: recursos[4].id, tipoId: tipos[1].id, cantidad: 20 },
  ]);
  console.log('PedidoRecursos created');

  // Stock inicial para equipos, materiales y reactivos
  const stockInicial = await stockRepo.save([
    // Equipos (consultables por recursoId)
    { recursoId: recursos[0].id, cantidadActual: 20 }, // Microscopio
    { recursoId: recursos[1].id, cantidadActual: 5 }, // Balanza analítica
    { recursoId: recursos[2].id, cantidadActual: 3 }, // Espectrofotómetro
    // Materiales
    { recursoId: recursos[3].id, cantidadActual: 100 }, // Pipetas
    { recursoId: recursos[4].id, cantidadActual: 200 }, // Tubos de ensayo
    { recursoId: recursos[5].id, cantidadActual: 50 }, // Placas de Petri
    // Reactivos
    { recursoId: recursos[6].id, cantidadActual: 10 }, // Cloruro de sodio
    { recursoId: recursos[7].id, cantidadActual: 5 }, // Ácido sulfúrico
    { recursoId: recursos[8].id, cantidadActual: 8 }, // Hidróxido de sodio
  ]);
  console.log('Stock created');

  // Movimientos de stock (ingreso inicial)
  const movimientosIngreso = await movimientoStockRepo.save([
    { recursoId: recursos[0].id, cantidad: 20, tipo: TipoMovimiento.INGRESO },
    { recursoId: recursos[1].id, cantidad: 5, tipo: TipoMovimiento.INGRESO },
    { recursoId: recursos[2].id, cantidad: 3, tipo: TipoMovimiento.INGRESO },
    { recursoId: recursos[3].id, cantidad: 100, tipo: TipoMovimiento.INGRESO },
    { recursoId: recursos[4].id, cantidad: 200, tipo: TipoMovimiento.INGRESO },
    { recursoId: recursos[5].id, cantidad: 50, tipo: TipoMovimiento.INGRESO },
    { recursoId: recursos[6].id, cantidad: 10, tipo: TipoMovimiento.INGRESO },
    { recursoId: recursos[7].id, cantidad: 5, tipo: TipoMovimiento.INGRESO },
    { recursoId: recursos[8].id, cantidad: 8, tipo: TipoMovimiento.INGRESO },
  ]);
  console.log('Movimientos de stock created');

  // Historial de cambios para pedidos
  const historialData = [
    // Pedido 1 - Práctica de Química Orgánica (Pendiente)
    {
      pedidoId: pedidos[0].id,
      tipoCambio: 'creacion',
      descripcion: 'Pedido creado por Dr. Juan Pérez.',
      fecha: new Date('2026-05-09T10:00:00'),
    },
    {
      pedidoId: pedidos[0].id,
      tipoCambio: 'cambio_recursos',
      descripcion: 'Recursos actualizados: se agregaron 2 Microscopio, 10 Pipetas y 5 Cloruro de sodio.',
      fecha: new Date('2026-05-09T10:30:00'),
    },
    // Pedido 2 - Práctica de Física Cuántica (En Curso)
    {
      pedidoId: pedidos[1].id,
      tipoCambio: 'creacion',
      descripcion: 'Pedido creado por Dra. María García.',
      fecha: new Date('2026-05-08T14:00:00'),
    },
    {
      pedidoId: pedidos[1].id,
      tipoCambio: 'inicio_evaluacion',
      descripcion: 'El coordinador de laboratorio ha iniciado la evaluación del pedido.',
      fecha: new Date('2026-05-08T16:00:00'),
    },
    {
      pedidoId: pedidos[1].id,
      tipoCambio: 'evaluacion',
      descripcion: 'Pedido revisado por el coordinador de laboratorio.',
      fecha: new Date('2026-05-08T16:30:00'),
    },
    {
      pedidoId: pedidos[1].id,
      tipoCambio: 'cambio_laboratorio',
      descripcion: 'Laboratorio asignado: Laboratorio de Física – Edificio A.',
      fecha: new Date('2026-05-08T17:00:00'),
    },
    {
      pedidoId: pedidos[1].id,
      tipoCambio: 'cambio_estado',
      descripcion: 'Estado cambiado de Pendiente → Aceptado.',
      fecha: new Date('2026-05-08T17:15:00'),
    },
    {
      pedidoId: pedidos[1].id,
      tipoCambio: 'cambio_estado',
      descripcion: 'Estado cambiado de Aceptado → En Curso.',
      fecha: new Date('2026-05-11T08:00:00'),
    },
    // Pedido 3 - Práctica de Biología Molecular (Aceptado)
    {
      pedidoId: pedidos[2].id,
      tipoCambio: 'creacion',
      descripcion: 'Pedido creado por Dr. Carlos López.',
      fecha: new Date('2026-05-07T09:00:00'),
    },
    {
      pedidoId: pedidos[2].id,
      tipoCambio: 'inicio_evaluacion',
      descripcion: 'El coordinador de laboratorio ha iniciado la evaluación del pedido.',
      fecha: new Date('2026-05-07T11:00:00'),
    },
    {
      pedidoId: pedidos[2].id,
      tipoCambio: 'cambio_laboratorio',
      descripcion: 'Laboratorio asignado: Laboratorio de Biología – Edificio B.',
      fecha: new Date('2026-05-07T12:00:00'),
    },
    {
      pedidoId: pedidos[2].id,
      tipoCambio: 'cambio_estado',
      descripcion: 'Estado cambiado de Pendiente → Aceptado.',
      fecha: new Date('2026-05-07T12:30:00'),
    },
    // Pedido 4 - Práctica de Electromagnetismo (Rechazado)
    {
      pedidoId: pedidos[3].id,
      tipoCambio: 'creacion',
      descripcion: 'Pedido creado por Dr. Juan Pérez.',
      fecha: new Date('2026-05-06T15:00:00'),
    },
    {
      pedidoId: pedidos[3].id,
      tipoCambio: 'inicio_evaluacion',
      descripcion: 'El coordinador de laboratorio ha iniciado la evaluación del pedido.',
      fecha: new Date('2026-05-06T16:30:00'),
    },
    {
      pedidoId: pedidos[3].id,
      tipoCambio: 'evaluacion',
      descripcion: 'Pedido revisado por el coordinador de laboratorio.',
      fecha: new Date('2026-05-06T17:00:00'),
    },
    {
      pedidoId: pedidos[3].id,
      tipoCambio: 'rechazo',
      descripcion: 'Estado cambiado de Pendiente → Rechazado. Justificación: Excede capacidad del laboratorio.',
      fecha: new Date('2026-05-06T17:15:00'),
    },
  ];

  await historialRepo.save(historialData);
  console.log('Historial de pedidos created');

  // Tareas de preparación para pedidos
  const tareasData = [
    // Pedido 1 - Práctica de Química Orgánica (Pendiente)
    {
      pedidoId: pedidos[0].id,
      descripcion: 'Preparar soluciones de ácido salicílico (50 mL)',
      estado: 'pendiente',
    },
    {
      pedidoId: pedidos[0].id,
      descripcion: 'Verificar stock de anhídrido acético',
      estado: 'pendiente',
    },
    {
      pedidoId: pedidos[0].id,
      descripcion: 'Organizar materiales en mesa de trabajo',
      estado: 'pendiente',
    },
    // Pedido 2 - Práctica de Física Cuántica (En Curso)
    {
      pedidoId: pedidos[1].id,
      descripcion: 'Verificar funcionamiento de balanzas',
      estado: 'completada',
    },
    {
      pedidoId: pedidos[1].id,
      descripcion: 'Preparar equipos de medición',
      estado: 'completada',
    },
    {
      pedidoId: pedidos[1].id,
      descripcion: 'Revisar conexiones eléctricas',
      estado: 'pendiente',
    },
    // Pedido 3 - Práctica de Biología Molecular (Aceptado)
    {
      pedidoId: pedidos[2].id,
      descripcion: 'Preparar medios de cultivo',
      estado: 'completada',
    },
    {
      pedidoId: pedidos[2].id,
      descripcion: 'Verificar stock de placas de Petri',
      estado: 'completada',
    },
    {
      pedidoId: pedidos[2].id,
      descripcion: 'Esterilizar material de vidrio',
      estado: 'pendiente',
    },
    {
      pedidoId: pedidos[2].id,
      descripcion: 'Preparar soluciones buffer',
      estado: 'pendiente',
    },
    // Pedido 4 - Práctica de Electromagnetismo (Rechazado)
    {
      pedidoId: pedidos[3].id,
      descripcion: 'Verificar capacidad del laboratorio',
      estado: 'completada',
    },
  ];

  await tareaRepo.save(tareasData);
  console.log('Tareas created');

  // Crear reservas para pedidos aceptados
  // Pedido 2 - Práctica de Física Cuántica (En Curso) - Reservas manuales
  const reservasLaboratorio2 = await reservaLaboratorioRepo.save([
    {
      pedidoId: pedidos[1].id,
      laboratorioId: laboratorios[1].id,
      fecha: '2026-05-11',
      jornada: 'Tarde',
      horaInicio: '13:00:00',
      horaFin: '17:00:00',
    },
  ]);
  console.log('Reservas laboratorio para pedido 2 created');

  // Recursos reservados para pedido 2
  const pedido2Recursos = await pedidoRecursoRepo.find({ where: { pedidoId: pedidos[1].id } });
  for (const pr of pedido2Recursos) {
    if (pr.tipoId === tipos[1].id || pr.tipoId === tipos[2].id) {
      await reservaRecursoRepo.save({
        pedidoId: pedidos[1].id,
        recursoId: pr.recursoId,
        cantidad: pr.cantidad,
      });
    }
  }
  console.log('Reservas recurso para pedido 2 created');

  // Equipos reservados para pedido 2
  const equiposPedido2 = await equipoRepo.find({ where: { laboratorioId: laboratorios[1].id, estado: EstadoEquipo.DISPONIBLE as any } });
  for (const eq of equiposPedido2.slice(0, 2)) {
    await reservaEquipoRepo.save({
      pedidoId: pedidos[1].id,
      equipoId: eq.id,
    });
    // Asignar el equipo al laboratorio de la reserva
    await equipoRepo.update(eq.id, { laboratorioId: laboratorios[1].id });
  }
  console.log('Reservas equipo para pedido 2 created');

  // Pedido 3 - Práctica de Biología Molecular (Aceptado) - Este debería tener reservas automáticas
  // Al crear reservas para este pedido, simulamos lo que ocurriría al cambiar a "Aceptado"
  const reservasLaboratorio3 = await reservaLaboratorioRepo.save([
    {
      pedidoId: pedidos[2].id,
      laboratorioId: laboratorios[2].id,
      fecha: '2026-05-12',
      jornada: 'Noche',
      horaInicio: '18:00:00',
      horaFin: '22:00:00',
    },
  ]);
  console.log('Reservas laboratorio para pedido 3 created');

  // Recursos reservados para pedido 3
  const pedido3Recursos = await pedidoRecursoRepo.find({ where: { pedidoId: pedidos[2].id } });
  if (pedido3Recursos.length > 0) {
    for (const pr of pedido3Recursos) {
      if (pr.tipoId === tipos[1].id || pr.tipoId === tipos[2].id) {
        await reservaRecursoRepo.save({
          pedidoId: pedidos[2].id,
          recursoId: pr.recursoId,
          cantidad: pr.cantidad,
        });
      }
    }
    console.log('Reservas recurso para pedido 3 created');
  } else {
    // Si no hay pedidoRecursos para el pedido 3, agregar algunos de ejemplo
    await reservaRecursoRepo.save([
      { pedidoId: pedidos[2].id, recursoId: recursos[5].id, cantidad: 20 }, // Placas de Petri
      { pedidoId: pedidos[2].id, recursoId: recursos[6].id, cantidad: 3 }, // Cloruro de sodio
    ]);
    console.log('Reservas recurso para pedido 3 created (ejemplo)');
  }

  // Equipos reservados para pedido 3
  const equiposPedido3 = await equipoRepo.find({ where: { laboratorioId: laboratorios[2].id, estado: EstadoEquipo.DISPONIBLE as any } });
  for (const eq of equiposPedido3.slice(0, 2)) {
    await reservaEquipoRepo.save({
      pedidoId: pedidos[2].id,
      equipoId: eq.id,
    });
    // Asignar el equipo al laboratorio de la reserva
    await equipoRepo.update(eq.id, { laboratorioId: laboratorios[2].id });
  }
  console.log('Reservas equipo para pedido 3 created');

  await dataSource.destroy();
  console.log('Seed completed!');
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});