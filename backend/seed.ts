import { DataSource, In } from 'typeorm';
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
    await dataSource.query('TRUNCATE TABLE docente CASCADE');
    console.log('Tablas limpiadas');
  } catch (e) {
    console.log('Error al limpiar tablas:', e);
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

  const docentes = await docenteRepo.save([
    { nombre: 'Dr. Juan Pérez' },
    { nombre: 'Dra. María García' },
    { nombre: 'Dr. Carlos López' },
    { nombre: 'Dra. Ana Martínez' },
    { nombre: 'Dr. Roberto Sánchez' },
    { nombre: 'Dra. Laura Torres' },
    { nombre: 'Dr. Miguel Ángel Díaz' },
    { nombre: 'Dra. Carmen Rodríguez' },
    { nombre: 'Dr. Fernando Gómez' },
    { nombre: 'Dra. Patricia López' },
    { nombre: 'Dr. Alejandro Fernández' },
    { nombre: 'Dra. Silvia Romero' },
    { nombre: 'Dr. David Morales' },
    { nombre: 'Dra. Isabel Vargas' },
    { nombre: 'Dr. José Luis Herrera' },
  ]);
  console.log(`${docentes.length} Docentes created`);

  const edificios = await edificioRepo.save([
    { nombre: 'Edificio A - Ciencias Básicas', ubicacion: 'Campus Central' },
    { nombre: 'Edificio B - Ingeniería', ubicacion: 'Campus Norte' },
    { nombre: 'Edificio C - Salud', ubicacion: 'Campus Este' },
    { nombre: 'Edificio D - Tecnología', ubicacion: 'Campus Oeste' },
    { nombre: 'Edificio E - Laboratorios', ubicacion: 'Campus Central' },
  ]);
  console.log(`${edificios.length} Edificios created`);

  const laboratorios = await laboratorioRepo.save([
    { nombre: 'Laboratorio de Química General', capacidad: 30, edificioId: edificios[0].id },
    { nombre: 'Laboratorio de Química Orgánica', capacidad: 25, edificioId: edificios[0].id },
    { nombre: 'Laboratorio de Química Inorgánica', capacidad: 20, edificioId: edificios[0].id },
    { nombre: 'Laboratorio de Física I', capacidad: 30, edificioId: edificios[1].id },
    { nombre: 'Laboratorio de Física II', capacidad: 25, edificioId: edificios[1].id },
    { nombre: 'Laboratorio de Física Avanzada', capacidad: 20, edificioId: edificios[1].id },
    { nombre: 'Laboratorio de Biología Celular', capacidad: 25, edificioId: edificios[2].id },
    { nombre: 'Laboratorio de Microbiología', capacidad: 20, edificioId: edificios[2].id },
    { nombre: 'Laboratorio de Genética', capacidad: 18, edificioId: edificios[2].id },
    { nombre: 'Laboratorio de Electrónica', capacidad: 25, edificioId: edificios[3].id },
    { nombre: 'Laboratorio de Computación', capacidad: 40, edificioId: edificios[3].id },
    { nombre: 'Laboratorio de Redes', capacidad: 30, edificioId: edificios[3].id },
    { nombre: 'Laboratorio de Mecánica', capacidad: 20, edificioId: edificios[4].id },
    { nombre: 'Laboratorio de Termodinámica', capacidad: 18, edificioId: edificios[4].id },
    { nombre: 'Laboratorio de Análisis Clínicos', capacidad: 15, edificioId: edificios[2].id },
  ]);
  console.log(`${laboratorios.length} Laboratorios created`);

  const tipos = await tipoRecursoRepo.save([
    { nombre: 'equipo' },
    { nombre: 'material' },
    { nombre: 'reactivo' },
  ]);
  console.log(`${tipos.length} Tipos de recurso created`);

  const recursosEquipos = [
    { nombre: 'Microscopio óptico', tipoId: tipos[0].id, edificioId: edificios[0].id, requierePreparacion: false, unidad: 'unidades' },
    { nombre: 'Microscopio fluorescente', tipoId: tipos[0].id, edificioId: edificios[2].id, requierePreparacion: true, unidad: 'unidades' },
    { nombre: 'Microscopio electrónico', tipoId: tipos[0].id, edificioId: edificios[2].id, requierePreparacion: true, unidad: 'unidades' },
    { nombre: 'Balanza analítica', tipoId: tipos[0].id, edificioId: edificios[0].id, requierePreparacion: false, unidad: 'unidades' },
    { nombre: 'Balanza de precisión', tipoId: tipos[0].id, edificioId: edificios[4].id, requierePreparacion: false, unidad: 'unidades' },
    { nombre: 'Espectrofotómetro UV-Vis', tipoId: tipos[0].id, edificioId: edificios[0].id, requierePreparacion: true, unidad: 'unidades' },
    { nombre: 'Cromatógrafo', tipoId: tipos[0].id, edificioId: edificios[0].id, requierePreparacion: true, unidad: 'unidades' },
    { nombre: 'Centrífuga', tipoId: tipos[0].id, edificioId: edificios[2].id, requierePreparacion: false, unidad: 'unidades' },
    { nombre: 'Autoclave', tipoId: tipos[0].id, edificioId: edificios[2].id, requierePreparacion: true, unidad: 'unidades' },
    { nombre: 'Agitador magnético', tipoId: tipos[0].id, edificioId: edificios[0].id, requierePreparacion: false, unidad: 'unidades' },
    { nombre: 'Baño María', tipoId: tipos[0].id, edificioId: edificios[0].id, requierePreparacion: false, unidad: 'unidades' },
    { nombre: 'pH-metro', tipoId: tipos[0].id, edificioId: edificios[0].id, requierePreparacion: false, unidad: 'unidades' },
    { nombre: 'Conductímetro', tipoId: tipos[0].id, edificioId: edificios[4].id, requierePreparacion: false, unidad: 'unidades' },
    { nombre: 'Termociclador (PCR)', tipoId: tipos[0].id, edificioId: edificios[2].id, requierePreparacion: true, unidad: 'unidades' },
    { nombre: 'Cabina de flujo laminar', tipoId: tipos[0].id, edificioId: edificios[2].id, requierePreparacion: true, unidad: 'unidades' },
    { nombre: 'Osciloscopio', tipoId: tipos[0].id, edificioId: edificios[3].id, requierePreparacion: false, unidad: 'unidades' },
    { nombre: 'Generador de funciones', tipoId: tipos[0].id, edificioId: edificios[3].id, requierePreparacion: false, unidad: 'unidades' },
    { nombre: 'Multímetro digital', tipoId: tipos[0].id, edificioId: edificios[3].id, requierePreparacion: false, unidad: 'unidades' },
    { nombre: 'Placa Arduino', tipoId: tipos[0].id, edificioId: edificios[3].id, requierePreparacion: false, unidad: 'unidades' },
    { nombre: 'Raspberry Pi', tipoId: tipos[0].id, edificioId: edificios[3].id, requierePreparacion: false, unidad: 'unidades' },
  ];

  const recursosMateriales = [
    { nombre: 'Pipetas graduadas', tipoId: tipos[1].id, edificioId: edificios[0].id, requierePreparacion: false, unidad: 'unidades' },
    { nombre: 'Pipetas volumétricas', tipoId: tipos[1].id, edificioId: edificios[0].id, requierePreparacion: false, unidad: 'unidades' },
    { nombre: 'Buretas', tipoId: tipos[1].id, edificioId: edificios[0].id, requierePreparacion: false, unidad: 'unidades' },
    { nombre: 'Tubos de ensayo', tipoId: tipos[1].id, edificioId: edificios[0].id, requierePreparacion: false, unidad: 'unidades' },
    { nombre: 'Tubos de centrífuga', tipoId: tipos[1].id, edificioId: edificios[2].id, requierePreparacion: false, unidad: 'unidades' },
    { nombre: 'Placas de Petri', tipoId: tipos[1].id, edificioId: edificios[2].id, requierePreparacion: false, unidad: 'unidades' },
    { nombre: 'Matraces Erlenmeyer', tipoId: tipos[1].id, edificioId: edificios[0].id, requierePreparacion: false, unidad: 'unidades' },
    { nombre: 'Matraces volumétricos', tipoId: tipos[1].id, edificioId: edificios[0].id, requierePreparacion: false, unidad: 'unidades' },
    { nombre: 'Vasos de precipitados', tipoId: tipos[1].id, edificioId: edificios[0].id, requierePreparacion: false, unidad: 'unidades' },
    { nombre: 'Pipeteros', tipoId: tipos[1].id, edificioId: edificios[2].id, requierePreparacion: false, unidad: 'unidades' },
    { nombre: 'Cajas de Petri', tipoId: tipos[1].id, edificioId: edificios[2].id, requierePreparacion: false, unidad: 'unidades' },
    { nombre: 'Portaobjetos', tipoId: tipos[1].id, edificioId: edificios[2].id, requierePreparacion: false, unidad: 'unidades' },
    { nombre: 'Cubreobjetos', tipoId: tipos[1].id, edificioId: edificios[2].id, requierePreparacion: false, unidad: 'unidades' },
    { nombre: 'Jeringas descartables', tipoId: tipos[1].id, edificioId: edificios[2].id, requierePreparacion: false, unidad: 'unidades' },
    { nombre: 'Guantes de látex', tipoId: tipos[1].id, edificioId: edificios[0].id, requierePreparacion: false, unidad: 'pares' },
    { nombre: 'Guantes de nitrilo', tipoId: tipos[1].id, edificioId: edificios[0].id, requierePreparacion: false, unidad: 'pares' },
    { nombre: 'Batas de laboratorio', tipoId: tipos[1].id, edificioId: edificios[0].id, requierePreparacion: false, unidad: 'unidades' },
    { nombre: 'Gafas de seguridad', tipoId: tipos[1].id, edificioId: edificios[0].id, requierePreparacion: false, unidad: 'unidades' },
    { nombre: 'Mallas de alambre', tipoId: tipos[1].id, edificioId: edificios[4].id, requierePreparacion: false, unidad: 'unidades' },
    { nombre: 'Pinzas de laboratorio', tipoId: tipos[1].id, edificioId: edificios[0].id, requierePreparacion: false, unidad: 'unidades' },
  ];

  const recursosReactivos = [
    { nombre: 'Cloruro de sodio', tipoId: tipos[2].id, edificioId: edificios[0].id, requierePreparacion: false, unidad: 'kg' },
    { nombre: 'Cloruro de potasio', tipoId: tipos[2].id, edificioId: edificios[0].id, requierePreparacion: false, unidad: 'kg' },
    { nombre: 'Sulfato de cobre', tipoId: tipos[2].id, edificioId: edificios[0].id, requierePreparacion: false, unidad: 'kg' },
    { nombre: 'Ácido sulfúrico', tipoId: tipos[2].id, edificioId: edificios[0].id, requierePreparacion: true, unidad: 'litros' },
    { nombre: 'Ácido clorhídrico', tipoId: tipos[2].id, edificioId: edificios[0].id, requierePreparacion: true, unidad: 'litros' },
    { nombre: 'Ácido nítrico', tipoId: tipos[2].id, edificioId: edificios[0].id, requierePreparacion: true, unidad: 'litros' },
    { nombre: 'Hidróxido de sodio', tipoId: tipos[2].id, edificioId: edificios[1].id, requierePreparacion: true, unidad: 'kg' },
    { nombre: 'Hidróxido de potasio', tipoId: tipos[2].id, edificioId: edificios[1].id, requierePreparacion: true, unidad: 'kg' },
    { nombre: 'Hidróxido de calcio', tipoId: tipos[2].id, edificioId: edificios[4].id, requierePreparacion: false, unidad: 'kg' },
    { nombre: 'Fenolftaleína', tipoId: tipos[2].id, edificioId: edificios[0].id, requierePreparacion: false, unidad: 'g' },
    { nombre: 'Azul de metileno', tipoId: tipos[2].id, edificioId: edificios[2].id, requierePreparacion: false, unidad: 'g' },
    { nombre: 'Rojo de metilo', tipoId: tipos[2].id, edificioId: edificios[2].id, requierePreparacion: false, unidad: 'g' },
    { nombre: 'Verde de bromocresol', tipoId: tipos[2].id, edificioId: edificios[0].id, requierePreparacion: false, unidad: 'g' },
    { nombre: 'Etanol', tipoId: tipos[2].id, edificioId: edificios[0].id, requierePreparacion: false, unidad: 'litros' },
    { nombre: 'Metanol', tipoId: tipos[2].id, edificioId: edificios[0].id, requierePreparacion: true, unidad: 'litros' },
    { nombre: 'Acetona', tipoId: tipos[2].id, edificioId: edificios[0].id, requierePreparacion: true, unidad: 'litros' },
    { nombre: 'Cloroformo', tipoId: tipos[2].id, edificioId: edificios[0].id, requierePreparacion: true, unidad: 'litros' },
    { nombre: 'Diclorometano', tipoId: tipos[2].id, edificioId: edificios[1].id, requierePreparacion: true, unidad: 'litros' },
    { nombre: 'Tolueno', tipoId: tipos[2].id, edificioId: edificios[1].id, requierePreparacion: true, unidad: 'litros' },
    { nombre: 'Benceno', tipoId: tipos[2].id, edificioId: edificios[1].id, requierePreparacion: true, unidad: 'litros' },
  ];

  const todosRecursos = await recursoRepo.save([...recursosEquipos, ...recursosMateriales, ...recursosReactivos]);
  console.log(`${todosRecursos.length} Recursos created (${recursosEquipos.length} equipos, ${recursosMateriales.length} materiales, ${recursosReactivos.length} reactivos)`);

  const equiposCreados: any = [];
  const recursosEquiposBD = todosRecursos.slice(0, recursosEquipos.length);
  for (const recurso of recursosEquiposBD) {
    const cantidad = Math.floor(Math.random() * 8) + 2;
    for (let i = 0; i < cantidad; i++) {
      const laboratorioAsignado = laboratorios[Math.floor(Math.random() * laboratorios.length)];
      const estados = [EstadoEquipo.DISPONIBLE, EstadoEquipo.DISPONIBLE, EstadoEquipo.DISPONIBLE, EstadoEquipo.MANTENIMIENTO];
      equiposCreados.push({
        recursoId: recurso.id,
        estado: estados[Math.floor(Math.random() * estados.length)],
        laboratorioId: laboratorioAsignado.id,
        esMovible: Math.random() > 0.3,
      });
    }
  }
  await equipoRepo.save(equiposCreados);
  console.log(`${equiposCreados.length} Equipos created`);

  const pedidos: any = [];
  const estados = ['Pendiente', 'Pendiente', 'Pendiente', 'En Curso', 'En Curso', 'Aceptado', 'Aceptado', 'Rechazado', 'Completado'];
  const jornadas = ['Mañana', 'Tarde', 'Noche'];
  const actividades = [
    'Práctica de Química Orgánica I',
    'Práctica de Química Inorgánica',
    'Práctica de Física Mecánica',
    'Práctica de Física Eléctrica',
    'Práctica de Biología Celular',
    'Práctica de Microbiología',
    'Práctica de Genética',
    'Práctica de Electrónica Digital',
    'Práctica de Redes de Computadoras',
    'Práctica de Termodinámica',
    'Laboratorio de Análisis Clínico',
    'Práctica de Espectroscopía',
    'Práctica de Cromatografía',
    'Práctica de Bioquímica',
    'Práctica de Fisicoquímica',
  ];

  for (let i = 0; i < 50; i++) {
    const fecha = new Date('2026-05-01');
    fecha.setDate(fecha.getDate() + Math.floor(Math.random() * 60) - 15);
    const fechaStr = fecha.toISOString().split('T')[0];
    const estado = estados[Math.floor(Math.random() * estados.length)];
    const laboratorio = laboratorios[Math.floor(Math.random() * laboratorios.length)];
    const docente = docentes[Math.floor(Math.random() * docentes.length)];
    const jornada = jornadas[Math.floor(Math.random() * jornadas.length)];
    const actividad = actividades[Math.floor(Math.random() * actividades.length)];
    const cantidadAlumnos = Math.floor(Math.random() * 25) + 10;

    let justificacion: string | undefined;
    if (estado === 'Rechazado') {
      const motivos = [
        'El laboratorio seleccionado tiene capacidad insuficiente para la cantidad de alumnos.',
        'No hay disponibilidad de equipos requeridos en la fecha solicitada.',
        'Los reactivos solicitados requieren preparación especial no disponible.',
        'El laboratorio se encuentra en mantenimiento.',
        'Conflicto de horarios con otro pedido aprobado.',
      ];
      justificacion = motivos[Math.floor(Math.random() * motivos.length)];
    }

    pedidos.push({
      fecha: fechaStr,
      jornada,
      estado,
      actividad,
      cantidadAlumnos,
      comentarios: `Solicitud #${i + 1} - ${actividad}`,
      justificacion: justificacion,
      docenteId: docente.id,
      laboratorioId: laboratorio.id,
    });
  }
  const pedidosGuardados = await pedidoRepo.save(pedidos);
  console.log(`${pedidosGuardados.length} Pedidos created`);

  const pedidoRecursos: any = [];
  for (const pedido of pedidosGuardados) {
    const cantidadRecursos = Math.floor(Math.random() * 5) + 1;
    const recursosPedido: number[] = [];
    for (let i = 0; i < cantidadRecursos; i++) {
      const recurso = todosRecursos[Math.floor(Math.random() * todosRecursos.length)];
      if (!recursosPedido.includes(recurso.id)) {
        recursosPedido.push(recurso.id);
        const cantidad = Math.floor(Math.random() * 10) + 1;
        pedidoRecursos.push({
          pedidoId: pedido.id,
          recursoId: recurso.id,
          tipoId: recurso.tipoId,
          cantidad,
        });
      }
    }
  }
  await pedidoRecursoRepo.save(pedidoRecursos);
  console.log(`${pedidoRecursos.length} PedidoRecursos created`);

  const stocks: any = [];
  for (const recurso of todosRecursos) {
    const cantidad = Math.floor(Math.random() * 200) + 50;
    stocks.push({ recursoId: recurso.id, cantidadActual: cantidad });
  }
  await stockRepo.save(stocks);
  console.log(`${stocks.length} Stock created`);

  const movimientos: any = [];
  for (const recurso of todosRecursos) {
    const cantidad = Math.floor(Math.random() * 200) + 50;
    movimientos.push({
      recursoId: recurso.id,
      cantidad,
      tipo: TipoMovimiento.INGRESO,
    });
  }
  await movimientoStockRepo.save(movimientos);
  console.log(`${movimientos.length} Movimientos de stock created`);

  const historialData: any = [];
  for (const pedido of pedidosGuardados) {
    const docente = docentes.find(d => d.id === pedido.docenteId)!;
    
    historialData.push({
      pedidoId: pedido.id,
      tipoCambio: 'creacion',
      descripcion: `Pedido creado por ${docente.nombre} para la actividad: ${pedido.actividad}`,
      fecha: new Date(pedido.fecha + 'T08:00:00'),
    });

    if (pedido.estado === 'En Curso' || pedido.estado === 'Aceptado' || pedido.estado === 'Rechazado' || pedido.estado === 'Completado') {
      historialData.push({
        pedidoId: pedido.id,
        tipoCambio: 'cambio_estado',
        descripcion: `Estado cambiado de Pendiente → En Curso.`,
        fecha: new Date(pedido.fecha + 'T10:00:00'),
      });
    }

    if (pedido.estado === 'Aceptado' || pedido.estado === 'Rechazado') {
      const nuevoEstado = pedido.estado === 'Aceptado' ? 'Aceptado' : 'Rechazado';
      historialData.push({
        pedidoId: pedido.id,
        tipoCambio: 'cambio_estado',
        descripcion: `Estado cambiado de En Curso → ${nuevoEstado}.`,
        fecha: new Date(pedido.fecha + 'T12:00:00'),
      });
    }

    if (pedido.estado === 'Aceptado') {
      const laboratorio = laboratorios.find(l => l.id === pedido.laboratorioId)!;
      historialData.push({
        pedidoId: pedido.id,
        tipoCambio: 'cambio_laboratorio',
        descripcion: `Laboratorio asignado: ${laboratorio.nombre}.`,
        fecha: new Date(pedido.fecha + 'T11:00:00'),
      });

      historialData.push({
        pedidoId: pedido.id,
        tipoCambio: 'reserva_confirmada',
        descripcion: `Reserva confirmada para el ${pedido.fecha} en jornada ${pedido.jornada}.`,
        fecha: new Date(pedido.fecha + 'T11:30:00'),
      });
    }
  }
  await historialRepo.save(historialData);
  console.log(`${historialData.length} Historial entries created`);

  const tareasData: any = [];
  const tareasPosibles = [
    'Preparar materiales de laboratorio',
    'Verificar stock de reactivos',
    'Equipar laboratorio con instrumentos',
    'Revisar equipos de seguridad',
    'Preparar soluciones diluidas',
    'Limpiar material de vidrio',
    'Esterilizar instrumental',
    'Configurar equipos de medición',
    'Verificar conexiones eléctricas',
    'Actualizar registro de inventario',
  ];

  const pedidosConTareas = pedidosGuardados.filter(p => p.estado === 'Aceptado' || p.estado === 'Completado');
  for (const pedido of pedidosConTareas) {
    const cantidadTareas = Math.floor(Math.random() * 4) + 1;
    for (let i = 0; i < cantidadTareas; i++) {
      const estadosTarea = ['pendiente', 'pendiente', 'en_progreso', 'completada'];
      tareasData.push({
        pedidoId: pedido.id,
        descripcion: tareasPosibles[Math.floor(Math.random() * tareasPosibles.length)],
        estado: estadosTarea[Math.floor(Math.random() * estadosTarea.length)],
      });
    }
  }
  await tareaRepo.save(tareasData);
  console.log(`${tareasData.length} Tareas created`);

  const reservasLaboratorio: any = [];
  const reservasRecurso: any = [];
  const reservasEquipo: any = [];

  for (const pedido of pedidosGuardados.filter(p => p.estado === 'Aceptado' || p.estado === 'Completado')) {
    const laboratorio = laboratorios.find(l => l.id === pedido.laboratorioId)!;
    const horaInicio = pedido.jornada === 'Mañana' ? '08:00:00' : pedido.jornada === 'Tarde' ? '14:00:00' : '18:00:00';
    const horaFin = pedido.jornada === 'Mañana' ? '12:00:00' : pedido.jornada === 'Tarde' ? '18:00:00' : '22:00:00';

    reservasLaboratorio.push({
      pedidoId: pedido.id,
      laboratorioId: laboratorio.id,
      fecha: pedido.fecha,
      jornada: pedido.jornada,
      horaInicio,
      horaFin,
    });

    const pedidoRecursosPedido = pedidoRecursos.filter(pr => pr.pedidoId === pedido.id);
    for (const pr of pedidoRecursosPedido) {
      if (pr.tipoId === tipos[1].id || pr.tipoId === tipos[2].id) {
        reservasRecurso.push({
          pedidoId: pedido.id,
          recursoId: pr.recursoId,
          cantidad: pr.cantidad,
        });
      } else if (pr.tipoId === tipos[0].id) {
        const equiposDisponibles = await equipoRepo.find({
          where: {
            recursoId: pr.recursoId,
            estado: EstadoEquipo.DISPONIBLE as any,
          },
          take: pr.cantidad,
        });
        for (const eq of equiposDisponibles) {
          reservasEquipo.push({
            pedidoId: pedido.id,
            equipoId: eq.id,
          });
          await equipoRepo.update(eq.id, { laboratorioId: laboratorio.id });
        }
      }
    }
  }

  await reservaLaboratorioRepo.save(reservasLaboratorio);
  await reservaRecursoRepo.save(reservasRecurso);
  await reservaEquipoRepo.save(reservasEquipo);
  console.log(`${reservasLaboratorio.length} Reservas laboratorio, ${reservasRecurso.length} Reservas recurso, ${reservasEquipo.length} Reservas equipo created`);

  await dataSource.destroy();
  console.log('✅ Seed completed!');
  console.log(`
  📊 Resumen:
  - ${docentes.length} Docentes
  - ${edificios.length} Edificios
  - ${laboratorios.length} Laboratorios
  - ${tipos.length} Tipos de recurso
  - ${todosRecursos.length} Recursos
  - ${equiposCreados.length} Equipos
  - ${pedidosGuardados.length} Pedidos
  - ${pedidoRecursos.length} PedidoRecursos
  - ${stocks.length} Stock entries
  - ${movimientos.length} Movimientos de stock
  - ${historialData.length} Historial entries
  - ${tareasData.length} Tareas
  - ${reservasLaboratorio.length + reservasRecurso.length + reservasEquipo.length} Reservas totales
  `);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});