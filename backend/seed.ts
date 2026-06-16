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
import { EquipoHistorial } from './src/modules/historial-equipo/historial-equipo.entity';
import { ReactivoSustancia } from './src/modules/reactivo-sustancia/reactivo-sustancia.entity';

async function seed() {
  const dataSource = new DataSource({
    type: 'postgres',
    host: 'localhost',
    port: 5432,
    username: 'postgres',
    password: 'root',
    database: 'gestionlabs',
    entities: [Docente, Edificio, Laboratorio, TipoRecurso, Recurso, Equipo, Pedido, PedidoRecurso, Stock, MovimientoStock, HistorialPedido, Tarea, ReservaLaboratorio, ReservaRecurso, ReservaEquipo, PersonalMantenimiento, EquipoHistorial, ReactivoSustancia],
    dropSchema: true,
    synchronize: true,
  });
  await dataSource.initialize();
  
  console.log('Connected to database');

  const truncateIfExists = async (tableName: string) => {
    const result = await dataSource.query('SELECT to_regclass($1) AS relation', [tableName]);
    if (result[0]?.relation) {
      await dataSource.query(`TRUNCATE TABLE ${tableName} CASCADE`);
    }
  };

  try {
    await truncateIfExists('reserva_equipo');
    await truncateIfExists('reserva_recurso');
    await truncateIfExists('reserva_laboratorio');
    await truncateIfExists('tarea');
    await truncateIfExists('historial_equipos');
    await truncateIfExists('movimiento_stock');
    await truncateIfExists('stock');
    await truncateIfExists('pedido_recurso');
    await truncateIfExists('pedido');
    await truncateIfExists('equipo');
    await truncateIfExists('recurso');
    await truncateIfExists('laboratorio');
    await truncateIfExists('edificio');
    await truncateIfExists('tipo_recurso');
    await truncateIfExists('reactivo_sustancia');
    await truncateIfExists('personal_mantenimiento');
    await truncateIfExists('docente');
    console.log('Tablas limpiadas');
  } catch (e) {
    console.log('Error al limpiar tablas:', e);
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
  const reactivoSustanciaRepo = dataSource.getRepository(ReactivoSustancia);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const baseFutureDate = new Date(today);
  baseFutureDate.setDate(baseFutureDate.getDate() + 14);

  const basePastDate = new Date(today);
  basePastDate.setDate(basePastDate.getDate() - 14);

  const addDays = (baseDate: Date, days: number) => {
    const nextDate = new Date(baseDate);
    nextDate.setDate(nextDate.getDate() + days);
    return nextDate;
  };

  const setTime = (baseDate: Date, hours: number, minutes = 0) => {
    const nextDate = new Date(baseDate);
    nextDate.setHours(hours, minutes, 0, 0);
    return nextDate;
  };

  const formatDateOnly = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const fechasPedidos = {
    pedido3: addDays(baseFutureDate, 0),
    pedido0: addDays(baseFutureDate, 3),
    pedido1: addDays(baseFutureDate, 4),
    pedido2: addDays(baseFutureDate, 5),
    pedido4: addDays(baseFutureDate, 7),
    pedido5: addDays(baseFutureDate, 8),
    pedido6: addDays(baseFutureDate, 9),
    pedido7: addDays(baseFutureDate, 10),
    pedido8: addDays(baseFutureDate, 11),
    pedido9: addDays(baseFutureDate, 12),
    pedido10: addDays(today, 1),
    pedido11: addDays(today, 2),
    pedido12: addDays(today, 3),
    pedido13: addDays(today, 1),
  };

  const fechasPasadas = {
    pedido3: addDays(basePastDate, 0),
    pedido0: addDays(basePastDate, 3),
    pedido1: addDays(basePastDate, 4),
    pedido2: addDays(basePastDate, 5),
    pedido4: addDays(basePastDate, 7),
    pedido5: addDays(basePastDate, 8),
    pedido6: addDays(basePastDate, 9),
    pedido7: addDays(basePastDate, 10),
    pedido8: addDays(basePastDate, 11),
    pedido9: addDays(basePastDate, 12),
    pedido10: addDays(today, 0),
    pedido11: addDays(today, 0),
    pedido12: addDays(today, 1),
    pedido13: addDays(today, 0),
  };

  const docentes = await docenteRepo.save([
    { nombre: 'Juan Pérez' },
    { nombre: 'María García' },
    { nombre: 'Carlos López' },
    { nombre: 'Ana Martínez' },
    { nombre: 'Roberto Sánchez' },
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
    { nombre: 'sustancia_basica' },
  ]);
  console.log('Tipos de recurso created');

  const recursos = await recursoRepo.save([
    { nombre: 'Microscopio', tipoId: tipos[0].id, requierePreparacion: false, unidad: 'unidades', esReutilizable: true },
    { nombre: 'Balanza analítica', tipoId: tipos[0].id, requierePreparacion: false, unidad: 'unidades', esReutilizable: true },
    { nombre: 'Espectrofotómetro', tipoId: tipos[0].id, requierePreparacion: true, unidad: 'unidades', esReutilizable: true },
    { nombre: 'Centrífuga', tipoId: tipos[0].id, requierePreparacion: false, unidad: 'unidades', esReutilizable: true },
    { nombre: 'pH-metro', tipoId: tipos[0].id, requierePreparacion: false, unidad: 'unidades', esReutilizable: true },
    { nombre: 'Pipetas', tipoId: tipos[1].id, requierePreparacion: false, unidad: 'unidades', esReutilizable: true },
    { nombre: 'Tubos de ensayo', tipoId: tipos[1].id, requierePreparacion: false, unidad: 'unidades', esReutilizable: false },
    { nombre: 'Placas de Petri', tipoId: tipos[1].id, requierePreparacion: false, unidad: 'unidades', esReutilizable: false },
    { nombre: 'Vasos de precipitado', tipoId: tipos[1].id, requierePreparacion: false, unidad: 'unidades', esReutilizable: true },
    { nombre: 'Matraces Erlenmeyer', tipoId: tipos[1].id, requierePreparacion: false, unidad: 'unidades', esReutilizable: true },
    { nombre: 'Cloruro de sodio', tipoId: tipos[2].id, requierePreparacion: false, unidad: 'kg', esReutilizable: false },
    { nombre: 'Ácido sulfúrico', tipoId: tipos[2].id, requierePreparacion: true, unidad: 'litros', esReutilizable: false },
    { nombre: 'Hidróxido de sodio', tipoId: tipos[2].id, requierePreparacion: true, unidad: 'kg', esReutilizable: false },
    { nombre: 'Etanol', tipoId: tipos[2].id, requierePreparacion: false, unidad: 'litros', esReutilizable: false },
  ]);
  console.log('Recursos created');

  const sustanciasBasicas = await recursoRepo.save([
    { nombre: 'Agua destilada', tipoId: tipos[3].id, unidad: 'litros', esReutilizable: false },
    { nombre: 'Solución buffer pH 7', tipoId: tipos[3].id, unidad: 'litros', esReutilizable: false },
    { nombre: 'Solución salina', tipoId: tipos[3].id, unidad: 'litros', esReutilizable: false },
    { nombre: 'Alcohol 70%', tipoId: tipos[3].id, unidad: 'litros', esReutilizable: false },
  ]);
  console.log('Sustancias básicas created');

  // Vincular reactivos con sustancias básicas
  await reactivoSustanciaRepo.save([
    { reactivoId: recursos[11].id, sustanciaId: sustanciasBasicas[0].id, cantidad: 0.25 },
    { reactivoId: recursos[11].id, sustanciaId: sustanciasBasicas[1].id, cantidad: 0.10 },
    { reactivoId: recursos[12].id, sustanciaId: sustanciasBasicas[0].id, cantidad: 0.50 },
  ]);
  console.log('Reactivos vinculados a sustancias básicas');

  // Actualizar requierePreparacion en reactivos que se preparan
  await recursoRepo.update(recursos[11].id, { requierePreparacion: true });
  await recursoRepo.update(recursos[12].id, { requierePreparacion: true });
  console.log('requierePreparacion actualizado en reactivos');

  const recursosEquipos = await recursoRepo.find({ where: { tipoId: tipos[0].id } });
  await equipoRepo.save([
    // Microscopio × 6: 2 por laboratorio, cantidadUsos = 10
    { recursoId: recursosEquipos[0].id, estado: EstadoEquipo.DISPONIBLE, laboratorioId: laboratorios[0].id, esMovible: true, cantidadUsos: 10, usosRestantes: 10 },
    { recursoId: recursosEquipos[0].id, estado: EstadoEquipo.DISPONIBLE, laboratorioId: laboratorios[0].id, esMovible: true, cantidadUsos: 10, usosRestantes: 7 },
    { recursoId: recursosEquipos[0].id, estado: EstadoEquipo.DISPONIBLE, laboratorioId: laboratorios[1].id, esMovible: true, cantidadUsos: 10, usosRestantes: 5 },
    { recursoId: recursosEquipos[0].id, estado: EstadoEquipo.DISPONIBLE, laboratorioId: laboratorios[1].id, esMovible: true, cantidadUsos: 10, usosRestantes: 2 },
    { recursoId: recursosEquipos[0].id, estado: EstadoEquipo.DISPONIBLE, laboratorioId: laboratorios[2].id, esMovible: true, cantidadUsos: 10, usosRestantes: 8 },
    { recursoId: recursosEquipos[0].id, estado: EstadoEquipo.DISPONIBLE, laboratorioId: laboratorios[2].id, esMovible: true, cantidadUsos: 10, usosRestantes: 4 },
    // Balanza analítica × 4: cantidadUsos = 8
    { recursoId: recursosEquipos[1].id, estado: EstadoEquipo.DISPONIBLE, laboratorioId: laboratorios[0].id, esMovible: false, cantidadUsos: 8, usosRestantes: 6 },
    { recursoId: recursosEquipos[1].id, estado: EstadoEquipo.DISPONIBLE, laboratorioId: laboratorios[0].id, esMovible: false, cantidadUsos: 8, usosRestantes: 3 },
    { recursoId: recursosEquipos[1].id, estado: EstadoEquipo.MANTENIMIENTO, laboratorioId: laboratorios[1].id, esMovible: false, cantidadUsos: 8, usosRestantes: 0 },
    { recursoId: recursosEquipos[1].id, estado: EstadoEquipo.DISPONIBLE, laboratorioId: laboratorios[2].id, esMovible: false, cantidadUsos: 8, usosRestantes: 8 },
    // Espectrofotómetro × 2: cantidadUsos = 15 (equipo de alta precisión, más usos)
    { recursoId: recursosEquipos[2].id, estado: EstadoEquipo.DISPONIBLE, laboratorioId: laboratorios[1].id, esMovible: false, cantidadUsos: 15, usosRestantes: 11 },
    { recursoId: recursosEquipos[2].id, estado: EstadoEquipo.DISPONIBLE, laboratorioId: laboratorios[2].id, esMovible: false, cantidadUsos: 15, usosRestantes: 4 },
    // Centrífuga × 3: cantidadUsos = 8
    { recursoId: recursosEquipos[3].id, estado: EstadoEquipo.DISPONIBLE, laboratorioId: laboratorios[0].id, esMovible: false, cantidadUsos: 8, usosRestantes: 8 },
    { recursoId: recursosEquipos[3].id, estado: EstadoEquipo.DISPONIBLE, laboratorioId: laboratorios[1].id, esMovible: false, cantidadUsos: 8, usosRestantes: 3 },
    { recursoId: recursosEquipos[3].id, estado: EstadoEquipo.DISPONIBLE, laboratorioId: laboratorios[2].id, esMovible: false, cantidadUsos: 8, usosRestantes: 6 },
    // pH-metro × 4: cantidadUsos = 10
    { recursoId: recursosEquipos[4].id, estado: EstadoEquipo.DISPONIBLE, laboratorioId: laboratorios[0].id, esMovible: true, cantidadUsos: 10, usosRestantes: 9 },
    { recursoId: recursosEquipos[4].id, estado: EstadoEquipo.DISPONIBLE, laboratorioId: laboratorios[0].id, esMovible: true, cantidadUsos: 10, usosRestantes: 6 },
    { recursoId: recursosEquipos[4].id, estado: EstadoEquipo.DISPONIBLE, laboratorioId: laboratorios[1].id, esMovible: true, cantidadUsos: 10, usosRestantes: 2 },
    { recursoId: recursosEquipos[4].id, estado: EstadoEquipo.DISPONIBLE, laboratorioId: laboratorios[2].id, esMovible: true, cantidadUsos: 10, usosRestantes: 10 },
  ]);
  console.log('Equipos created');

  const historialEquipoRepo = dataSource.getRepository(EquipoHistorial);

  const equiposCreados = await equipoRepo.find();

  const historialEquipoData: any[] = [];

  for (const eq of equiposCreados) {
    const usosConsumidos = eq.cantidadUsos - eq.usosRestantes;
    const entradasEq: any[] = [];

    // Ingreso del equipo (más antiguo)
    entradasEq.push({
      equipoId: eq.id,
      estadoNuevo: EstadoEquipo.DISPONIBLE,
      tipo: 'ingreso',
      comentario: 'Ingreso del equipo',
      usosRestantes: eq.cantidadUsos,
    });

    // Un registro de 'uso' por cada vez que se consumió
    for (let i = 1; i <= usosConsumidos; i++) {
      entradasEq.push({
        equipoId: eq.id,
        estadoNuevo: EstadoEquipo.DISPONIBLE,
        tipo: 'uso',
        comentario: `Uso de equipo (${i}/${usosConsumidos})`,
        usosRestantes: eq.cantidadUsos - i,
      });
    }

    // Si está en MANTENIMIENTO, registrar después de todos los usos (más nuevo)
    if (eq.estado === EstadoEquipo.MANTENIMIENTO) {
      entradasEq.push({
        equipoId: eq.id,
        estadoNuevo: EstadoEquipo.MANTENIMIENTO,
        tipo: 'mantenimiento',
        comentario: 'Equipo requiere mantenimiento preventivo',
        usosRestantes: 0,
      });
    }

    // Invertir para que el más nuevo aparezca primero (arriba)
    historialEquipoData.push(...entradasEq.reverse());
  }

  await historialEquipoRepo.save(historialEquipoData);
  console.log('Historial de equipos created');

const pedidos = await pedidoRepo.save([
    {
      fecha: formatDateOnly(fechasPedidos.pedido0),
      jornada: 'Mañana',
      estado: 'Pendiente',
      actividad: 'Práctica de Química Orgánica I',
      cantidadAlumnos: 30,
      comentarios: 'Solicito materiales para experimentos de síntesis',
      docenteId: docentes[0].id,
      laboratorioId: laboratorios[0].id,
    },
    {
      fecha: formatDateOnly(fechasPedidos.pedido1),
      jornada: 'Tarde',
      estado: 'En Curso',
      actividad: 'Práctica de Química Analítica',
      cantidadAlumnos: 25,
      comentarios: 'Necesito revisar equipos antes',
      docenteId: docentes[1].id,
      laboratorioId: laboratorios[1].id,
    },
    {
      fecha: formatDateOnly(fechasPedidos.pedido2),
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
      fecha: formatDateOnly(fechasPedidos.pedido3),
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
      fecha: formatDateOnly(fechasPedidos.pedido4),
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
      fecha: formatDateOnly(fechasPedidos.pedido5),
      jornada: 'Tarde',
      estado: 'Pendiente',
      actividad: 'Práctica de Química Inorgánica',
      cantidadAlumnos: 22,
      comentarios: 'Requiere equipos especializados',
      docenteId: docentes[0].id,
      laboratorioId: laboratorios[1].id,
    },
    {
      fecha: formatDateOnly(fechasPedidos.pedido6),
      jornada: 'Noche',
      estado: 'En Curso',
      actividad: 'Práctica de Microbiología',
      cantidadAlumnos: 15,
      comentarios: 'Requiere esterilización',
      docenteId: docentes[1].id,
      laboratorioId: laboratorios[2].id,
    },
    {
      fecha: formatDateOnly(fechasPedidos.pedido7),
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
      fecha: formatDateOnly(fechasPedidos.pedido8),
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
      fecha: formatDateOnly(fechasPedidos.pedido9),
      jornada: 'Noche',
      estado: 'Pendiente',
      actividad: 'Práctica de Cultivos Celulares',
      cantidadAlumnos: 16,
      comentarios: 'Solicita trabajo con células vivas',
      docenteId: docentes[4].id,
      laboratorioId: laboratorios[2].id,
    },
    // Pedido 10 - Pendiente (semana actual)
    {
      fecha: formatDateOnly(fechasPedidos.pedido10),
      jornada: 'Mañana',
      estado: 'Pendiente',
      actividad: 'Práctica de Electroquímica',
      cantidadAlumnos: 20,
      comentarios: 'Solicito equipos para mediciones electroquímicas',
      docenteId: docentes[0].id,
      laboratorioId: laboratorios[0].id,
    },
    // Pedido 11 - Rechazado (semana actual)
    {
      fecha: formatDateOnly(fechasPedidos.pedido11),
      jornada: 'Tarde',
      estado: 'Rechazado',
      actividad: 'Práctica de Síntesis Orgánica Avanzada',
      cantidadAlumnos: 15,
      comentarios: 'Requiere ácido sulfúrico concentrado',
      justificacion: 'El laboratorio no cuenta con campana de extracción necesaria para manipular ácido sulfúrico concentrado de forma segura.',
      docenteId: docentes[3].id,
      laboratorioId: laboratorios[1].id,
    },
    // Pedido 12 - Aceptado (semana actual)
    {
      fecha: formatDateOnly(fechasPedidos.pedido12),
      jornada: 'Noche',
      estado: 'Aceptado',
      actividad: 'Práctica de Enzimología',
      cantidadAlumnos: 18,
      comentarios: 'Confirmado',
      docenteId: docentes[2].id,
      laboratorioId: laboratorios[2].id,
      personalMantenimientoId: personalMantenimiento[2].id,
    },
    // Pedido 13 - Pendiente (semana actual)
    {
      fecha: formatDateOnly(fechasPedidos.pedido13),
      jornada: 'Mañana',
      estado: 'Pendiente',
      actividad: 'Práctica de Análisis de Suelos',
      cantidadAlumnos: 22,
      comentarios: 'Solicito materiales para análisis de pH y conductividad',
      docenteId: docentes[4].id,
      laboratorioId: laboratorios[0].id,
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
    // Pedido 10: Electroquímica (Pendiente)
    { pedidoId: pedidos[10].id, recursoId: recursos[4].id, tipoId: tipos[0].id, cantidad: 1 },
    { pedidoId: pedidos[10].id, recursoId: recursos[8].id, tipoId: tipos[1].id, cantidad: 5 },
    { pedidoId: pedidos[10].id, recursoId: recursos[10].id, tipoId: tipos[2].id, cantidad: 1 },
    // Pedido 11: Síntesis Orgánica (Rechazado)
    { pedidoId: pedidos[11].id, recursoId: recursos[1].id, tipoId: tipos[0].id, cantidad: 1 },
    { pedidoId: pedidos[11].id, recursoId: recursos[9].id, tipoId: tipos[1].id, cantidad: 8 },
    { pedidoId: pedidos[11].id, recursoId: recursos[11].id, tipoId: tipos[2].id, cantidad: 3 },
    // Pedido 12: Enzimología (Aceptado)
    { pedidoId: pedidos[12].id, recursoId: recursos[3].id, tipoId: tipos[0].id, cantidad: 2 },
    { pedidoId: pedidos[12].id, recursoId: recursos[2].id, tipoId: tipos[0].id, cantidad: 1 },
    { pedidoId: pedidos[12].id, recursoId: recursos[6].id, tipoId: tipos[1].id, cantidad: 12 },
    { pedidoId: pedidos[12].id, recursoId: recursos[13].id, tipoId: tipos[2].id, cantidad: 1 },
    // Pedido 13: Análisis de Suelos (Pendiente)
    { pedidoId: pedidos[13].id, recursoId: recursos[4].id, tipoId: tipos[0].id, cantidad: 2 },
    { pedidoId: pedidos[13].id, recursoId: recursos[1].id, tipoId: tipos[0].id, cantidad: 1 },
    { pedidoId: pedidos[13].id, recursoId: recursos[8].id, tipoId: tipos[1].id, cantidad: 10 },
    { pedidoId: pedidos[13].id, recursoId: recursos[5].id, tipoId: tipos[1].id, cantidad: 5 },
    { pedidoId: pedidos[13].id, recursoId: recursos[10].id, tipoId: tipos[2].id, cantidad: 1 },
  ]);
  console.log('PedidoRecursos created');

  // Stock ajustado restando los consumos de pedidos Aceptado (2, 4, 7)
  // Pedido 2: desecho Placas de Petri ×25 (Edificio B), Hidróxido ×2 (Edificio B)
  // Pedido 4: desecho Etanol ×3 (Edificio A)
  // Pedido 7: desecho Ácido sulfúrico ×2 (Edificio A)
  const stockInicial = await stockRepo.save([
    { recursoId: recursos[0].id, edificioId: edificios[0].id, cantidadActual: 20 },
    { recursoId: recursos[1].id, edificioId: edificios[0].id, cantidadActual: 5 },
    { recursoId: recursos[2].id, edificioId: edificios[1].id, cantidadActual: 3 },
    { recursoId: recursos[3].id, edificioId: edificios[1].id, cantidadActual: 8 },
    { recursoId: recursos[4].id, edificioId: edificios[0].id, cantidadActual: 10 },
    { recursoId: recursos[5].id, edificioId: edificios[0].id, cantidadActual: 100 },
    { recursoId: recursos[6].id, edificioId: edificios[0].id, cantidadActual: 188 },  // 200 - 12 (desecho Pedido 12)
    { recursoId: recursos[7].id, edificioId: edificios[1].id, cantidadActual: 25 },   // 50 - 25 (desecho Pedido 2)
    { recursoId: recursos[8].id, edificioId: edificios[0].id, cantidadActual: 80 },
    { recursoId: recursos[9].id, edificioId: edificios[0].id, cantidadActual: 60 },
    { recursoId: recursos[10].id, edificioId: edificios[0].id, cantidadActual: 10 },
    { recursoId: recursos[11].id, edificioId: edificios[0].id, cantidadActual: 5 },
    { recursoId: recursos[12].id, edificioId: edificios[0].id, cantidadActual: 5 },
    { recursoId: recursos[13].id, edificioId: edificios[0].id, cantidadActual: 11 },  // 12 - 1 (desecho Pedido 12)
    // Stock para sustancias básicas (con decimales)
    { recursoId: sustanciasBasicas[0].id, edificioId: edificios[0].id, cantidadActual: 5.5 },
    { recursoId: sustanciasBasicas[1].id, edificioId: edificios[0].id, cantidadActual: 0.75 },
    { recursoId: sustanciasBasicas[2].id, edificioId: edificios[0].id, cantidadActual: 8 },
    { recursoId: sustanciasBasicas[3].id, edificioId: edificios[0].id, cantidadActual: 3 },
  ]);
  console.log('Stock created');

  // Movimientos ingreso (stock inicial)
  await movimientoStockRepo.save([
    { recursoId: recursos[0].id, edificioId: edificios[0].id, cantidad: 20, tipo: TipoMovimiento.INGRESO },
    { recursoId: recursos[1].id, edificioId: edificios[0].id, cantidad: 5, tipo: TipoMovimiento.INGRESO },
    { recursoId: recursos[2].id, edificioId: edificios[1].id, cantidad: 3, tipo: TipoMovimiento.INGRESO },
    { recursoId: recursos[3].id, edificioId: edificios[1].id, cantidad: 8, tipo: TipoMovimiento.INGRESO },
    { recursoId: recursos[4].id, edificioId: edificios[0].id, cantidad: 10, tipo: TipoMovimiento.INGRESO },
    { recursoId: recursos[5].id, edificioId: edificios[0].id, cantidad: 100, tipo: TipoMovimiento.INGRESO },
    { recursoId: recursos[6].id, edificioId: edificios[0].id, cantidad: 200, tipo: TipoMovimiento.INGRESO },
    { recursoId: recursos[7].id, edificioId: edificios[1].id, cantidad: 50, tipo: TipoMovimiento.INGRESO },
    { recursoId: recursos[8].id, edificioId: edificios[0].id, cantidad: 80, tipo: TipoMovimiento.INGRESO },
    { recursoId: recursos[9].id, edificioId: edificios[0].id, cantidad: 60, tipo: TipoMovimiento.INGRESO },
    { recursoId: recursos[10].id, edificioId: edificios[0].id, cantidad: 10, tipo: TipoMovimiento.INGRESO },
    { recursoId: recursos[11].id, edificioId: edificios[0].id, cantidad: 5, tipo: TipoMovimiento.INGRESO },
    { recursoId: recursos[12].id, edificioId: edificios[0].id, cantidad: 5, tipo: TipoMovimiento.INGRESO },
    { recursoId: recursos[13].id, edificioId: edificios[0].id, cantidad: 12, tipo: TipoMovimiento.INGRESO },
    // Movimientos para sustancias básicas (con decimales)
    { recursoId: sustanciasBasicas[0].id, edificioId: edificios[0].id, cantidad: 5.5, tipo: TipoMovimiento.INGRESO },
    { recursoId: sustanciasBasicas[1].id, edificioId: edificios[0].id, cantidad: 0.75, tipo: TipoMovimiento.INGRESO },
    { recursoId: sustanciasBasicas[2].id, edificioId: edificios[0].id, cantidad: 8, tipo: TipoMovimiento.INGRESO },
    { recursoId: sustanciasBasicas[3].id, edificioId: edificios[0].id, cantidad: 3, tipo: TipoMovimiento.INGRESO },
  ]);

  // Movimientos en_uso y desecho generados al aprobar pedidos 2, 4 y 7
  // Pedido 2 (Biología Molecular) — Lab 3 (Edificio B)
  await movimientoStockRepo.save([
    // Centrífuga (equipo, reutilizable) × 3 → en_uso, Edificio B
    { recursoId: recursos[3].id, edificioId: edificios[1].id, cantidad: 3, tipo: TipoMovimiento.EN_USO, pedidoId: pedidos[2].id },
    // Placas de Petri (material, no reutilizable) × 25 → desecho, Edificio B
    { recursoId: recursos[7].id, edificioId: edificios[1].id, cantidad: 25, tipo: TipoMovimiento.DESECHO, pedidoId: pedidos[2].id },
    // Hidróxido de sodio (reactivo, no reutilizable) × 2 → desecho, Edificio B
    { recursoId: recursos[12].id, edificioId: edificios[1].id, cantidad: 2, tipo: TipoMovimiento.DESECHO, pedidoId: pedidos[2].id },
    // Pedido 4 (Biología Celular) — Lab 3 (Edificio B)
    // Microscopio (equipo) × 4 → en_uso, Edificio B
    { recursoId: recursos[0].id, edificioId: edificios[1].id, cantidad: 4, tipo: TipoMovimiento.EN_USO, pedidoId: pedidos[4].id },
    // Matraces Erlenmeyer (material, reutilizable) × 12 → en_uso, Edificio A (único stock)
    { recursoId: recursos[9].id, edificioId: edificios[0].id, cantidad: 12, tipo: TipoMovimiento.EN_USO, pedidoId: pedidos[4].id },
    // Etanol (reactivo, no reutilizable) × 3 → desecho, Edificio A (único stock)
    { recursoId: recursos[13].id, edificioId: edificios[0].id, cantidad: 3, tipo: TipoMovimiento.DESECHO, pedidoId: pedidos[4].id },
    // Pedido 7 (Titulación) — Lab 1 (Edificio A)
    // pH-metro (equipo) × 3 → en_uso, Edificio A
    { recursoId: recursos[4].id, edificioId: edificios[0].id, cantidad: 3, tipo: TipoMovimiento.EN_USO, pedidoId: pedidos[7].id },
    // Pipetas (material, reutilizable) × 18 → en_uso, Edificio A
    { recursoId: recursos[5].id, edificioId: edificios[0].id, cantidad: 18, tipo: TipoMovimiento.EN_USO, pedidoId: pedidos[7].id },
    // Ácido sulfúrico (reactivo, no reutilizable) × 2 → desecho, Edificio A
    { recursoId: recursos[11].id, edificioId: edificios[0].id, cantidad: 2, tipo: TipoMovimiento.DESECHO, pedidoId: pedidos[7].id },
    // Pedido 12 (Enzimología) — Lab 3 (Edificio B)
    // Centrífuga (equipo) × 2 → en_uso, Edificio B
    { recursoId: recursos[3].id, edificioId: edificios[1].id, cantidad: 2, tipo: TipoMovimiento.EN_USO, pedidoId: pedidos[12].id },
    // Espectrofotómetro (equipo) × 1 → en_uso, Edificio B
    { recursoId: recursos[2].id, edificioId: edificios[1].id, cantidad: 1, tipo: TipoMovimiento.EN_USO, pedidoId: pedidos[12].id },
    // Tubos de ensayo (material, no reutilizable) × 12 → desecho, Edificio A
    { recursoId: recursos[6].id, edificioId: edificios[0].id, cantidad: 12, tipo: TipoMovimiento.DESECHO, pedidoId: pedidos[12].id },
    // Etanol (reactivo, no reutilizable) × 1 → desecho, Edificio A
    { recursoId: recursos[13].id, edificioId: edificios[0].id, cantidad: 1, tipo: TipoMovimiento.DESECHO, pedidoId: pedidos[12].id },
  ]);
  console.log('Movimientos de stock created');

  const historialData = [
    // Pedido 0 - Química Orgánica I (Pendiente)
    {
      pedidoId: pedidos[0].id,
      tipoCambio: 'creacion',
      descripcion: `Pedido creado por ${docentes[0].nombre}.\n\nEquipos:\n- Microscopio: 2\nMateriales:\n- Pipetas: 10\nReactivos:\n- Cloruro de sodio: 5`,
      fecha: setTime(fechasPasadas.pedido0, 10, 0),
    },
    // Pedido 1 - Química Analítica (En Curso)
    {
      pedidoId: pedidos[1].id,
      tipoCambio: 'creacion',
      descripcion: `Pedido creado por ${docentes[1].nombre}.\n\nEquipos:\n- Balanza analítica: 1\nMateriales:\n- Tubos de ensayo: 20\nReactivos:\n- Ácido sulfúrico: 2`,
      fecha: setTime(fechasPasadas.pedido1, 14, 30),
    },
    {
      pedidoId: pedidos[1].id,
      tipoCambio: 'cambio_estado',
      descripcion: 'Estado cambiado de Pendiente → En Curso.',
      fecha: setTime(fechasPasadas.pedido1, 16, 30),
    },
    // Pedido 2 - Biología Molecular (Aceptado)
    {
      pedidoId: pedidos[2].id,
      tipoCambio: 'creacion',
      descripcion: `Pedido creado por ${docentes[2].nombre}.\n\nEquipos:\n- Centrífuga: 3\nMateriales:\n- Placas de Petri: 25\nReactivos:\n- Hidróxido de sodio: 2`,
      fecha: setTime(fechasPasadas.pedido2, 9, 0),
    },
    {
      pedidoId: pedidos[2].id,
      tipoCambio: 'cambio_estado',
      descripcion: 'Estado cambiado de Pendiente → En Curso.',
      fecha: setTime(fechasPasadas.pedido2, 10, 0),
    },
    {
      pedidoId: pedidos[2].id,
      tipoCambio: 'cambio_laboratorio',
      descripcion: 'Laboratorio asignado: Laboratorio de Biología Celular.',
      fecha: setTime(fechasPasadas.pedido2, 11, 0),
    },
    {
      pedidoId: pedidos[2].id,
      tipoCambio: 'cambio_estado',
      descripcion: 'Estado cambiado de En Curso → Aceptado.',
      fecha: setTime(fechasPasadas.pedido2, 12, 0),
    },
    {
      pedidoId: pedidos[2].id,
      tipoCambio: 'creacion_tarea',
      descripcion: 'Tarea creada: Preparar medios de cultivo.',
      fecha: setTime(fechasPasadas.pedido2, 13, 0),
    },
    {
      pedidoId: pedidos[2].id,
      tipoCambio: 'creacion_tarea',
      descripcion: 'Tarea creada: Verificar stock de placas de Petri.',
      fecha: setTime(fechasPasadas.pedido2, 13, 30),
    },
    {
      pedidoId: pedidos[2].id,
      tipoCambio: 'creacion_tarea',
      descripcion: 'Tarea creada: Esterilizar material de vidrio.',
      fecha: setTime(fechasPasadas.pedido2, 14, 0),
    },
    {
      pedidoId: pedidos[2].id,
      tipoCambio: 'cambio_estado_tarea',
      descripcion: 'Tarea completada: Preparar medios de cultivo.',
      fecha: setTime(fechasPasadas.pedido2, 15, 0),
    },
    // Pedido 3 - Bioquímica (Rechazado)
    {
      pedidoId: pedidos[3].id,
      tipoCambio: 'creacion',
      descripcion: `Pedido creado por ${docentes[3].nombre}.\n\nEquipos:\n- pH-metro: 5\nMateriales:\n- Vasos de precipitado: 15`,
      fecha: setTime(fechasPasadas.pedido3, 8, 0),
    },
    {
      pedidoId: pedidos[3].id,
      tipoCambio: 'cambio_estado',
      descripcion: 'Estado cambiado de Pendiente → En Curso.',
      fecha: setTime(fechasPasadas.pedido3, 10, 0),
    },
    {
      pedidoId: pedidos[3].id,
      tipoCambio: 'cambio_estado',
      descripcion: 'Estado cambiado de En Curso → Rechazado.',
      fecha: setTime(fechasPasadas.pedido3, 11, 0),
    },
    // Pedido 4 - Biología Celular (Aceptado)
    {
      pedidoId: pedidos[4].id,
      tipoCambio: 'creacion',
      descripcion: `Pedido creado por ${docentes[4].nombre}.\n\nEquipos:\n- Microscopio: 4\nMateriales:\n- Matraces Erlenmeyer: 12\nReactivos:\n- Etanol: 3`,
      fecha: setTime(fechasPasadas.pedido4, 8, 0),
    },
    {
      pedidoId: pedidos[4].id,
      tipoCambio: 'cambio_estado',
      descripcion: 'Estado cambiado de Pendiente → En Curso.',
      fecha: setTime(fechasPasadas.pedido4, 9, 0),
    },
    {
      pedidoId: pedidos[4].id,
      tipoCambio: 'cambio_laboratorio',
      descripcion: 'Laboratorio asignado: Laboratorio de Biología Celular.',
      fecha: setTime(fechasPasadas.pedido4, 10, 0),
    },
    {
      pedidoId: pedidos[4].id,
      tipoCambio: 'cambio_estado',
      descripcion: 'Estado cambiado de En Curso → Aceptado.',
      fecha: setTime(fechasPasadas.pedido4, 11, 0),
    },
    {
      pedidoId: pedidos[4].id,
      tipoCambio: 'creacion_tarea',
      descripcion: 'Tarea creada: Preparar soluciones de cultivo.',
      fecha: setTime(fechasPasadas.pedido4, 12, 0),
    },
    {
      pedidoId: pedidos[4].id,
      tipoCambio: 'creacion_tarea',
      descripcion: 'Tarea creada: Verificar esterilidad del ambiente.',
      fecha: setTime(fechasPasadas.pedido4, 12, 30),
    },
    // Pedido 5 - Química Inorgánica (Pendiente)
    {
      pedidoId: pedidos[5].id,
      tipoCambio: 'creacion',
      descripcion: `Pedido creado por ${docentes[0].nombre}.\n\nEquipos:\n- Balanza analítica: 2\nMateriales:\n- Vasos de precipitado: 8\nReactivos:\n- Cloruro de sodio: 4`,
      fecha: setTime(fechasPasadas.pedido5, 14, 0),
    },
    // Pedido 6 - Microbiología (En Curso)
    {
      pedidoId: pedidos[6].id,
      tipoCambio: 'creacion',
      descripcion: `Pedido creado por ${docentes[1].nombre}.\n\nEquipos:\n- Centrífuga: 2\nMateriales:\n- Placas de Petri: 30\nReactivos:\n- Hidróxido de sodio: 1`,
      fecha: setTime(fechasPasadas.pedido6, 18, 0),
    },
    {
      pedidoId: pedidos[6].id,
      tipoCambio: 'cambio_estado',
      descripcion: 'Estado cambiado de Pendiente → En Curso.',
      fecha: setTime(fechasPasadas.pedido6, 19, 0),
    },
    // Pedido 7 - Titulación (Aceptado)
    {
      pedidoId: pedidos[7].id,
      tipoCambio: 'creacion',
      descripcion: `Pedido creado por ${docentes[2].nombre}.\n\nEquipos:\n- pH-metro: 3\nMateriales:\n- Pipetas: 18\nReactivos:\n- Ácido sulfúrico: 2`,
      fecha: setTime(fechasPasadas.pedido7, 8, 0),
    },
    {
      pedidoId: pedidos[7].id,
      tipoCambio: 'cambio_estado',
      descripcion: 'Estado cambiado de Pendiente → En Curso.',
      fecha: setTime(fechasPasadas.pedido7, 9, 0),
    },
    {
      pedidoId: pedidos[7].id,
      tipoCambio: 'cambio_laboratorio',
      descripcion: 'Laboratorio asignado: Laboratorio de Química General.',
      fecha: setTime(fechasPasadas.pedido7, 10, 0),
    },
    {
      pedidoId: pedidos[7].id,
      tipoCambio: 'cambio_estado',
      descripcion: 'Estado cambiado de En Curso → Aceptado.',
      fecha: setTime(fechasPasadas.pedido7, 11, 0),
    },
    {
      pedidoId: pedidos[7].id,
      tipoCambio: 'creacion_tarea',
      descripcion: 'Tarea creada: Preparar patrones de titulación.',
      fecha: setTime(fechasPasadas.pedido7, 12, 0),
    },
    {
      pedidoId: pedidos[7].id,
      tipoCambio: 'creacion_tarea',
      descripcion: 'Tarea creada: Calibrar instrumentos de medida.',
      fecha: setTime(fechasPasadas.pedido7, 12, 30),
    },
    // Pedido 8 - Espectroscopía Avanzada (Rechazado)
    {
      pedidoId: pedidos[8].id,
      tipoCambio: 'creacion',
      descripcion: `Pedido creado por ${docentes[3].nombre}.\n\nEquipos:\n- Espectrofotómetro: 1\nMateriales:\n- Tubos de ensayo: 10`,
      fecha: setTime(fechasPasadas.pedido8, 14, 0),
    },
    {
      pedidoId: pedidos[8].id,
      tipoCambio: 'cambio_estado',
      descripcion: 'Estado cambiado de Pendiente → En Curso.',
      fecha: setTime(fechasPasadas.pedido8, 15, 0),
    },
    {
      pedidoId: pedidos[8].id,
      tipoCambio: 'cambio_estado',
      descripcion: 'Estado cambiado de En Curso → Rechazado.',
      fecha: setTime(fechasPasadas.pedido8, 16, 0),
    },
    // Pedido 9 - Cultivos Celulares (Pendiente)
    {
      pedidoId: pedidos[9].id,
      tipoCambio: 'creacion',
      descripcion: `Pedido creado por ${docentes[4].nombre}.\n\nEquipos:\n- Centrífuga: 2\nMateriales:\n- Matraces Erlenmeyer: 20\nReactivos:\n- Etanol: 2`,
      fecha: setTime(fechasPasadas.pedido9, 18, 0),
    },
    // Pedido 10 - Electroquímica (Pendiente)
    {
      pedidoId: pedidos[10].id,
      tipoCambio: 'creacion',
      descripcion: `Pedido creado por ${docentes[0].nombre}.\n\nEquipos:\n- pH-metro: 1\nMateriales:\n- Vasos de precipitado: 5\nReactivos:\n- Cloruro de sodio: 1`,
      fecha: setTime(fechasPasadas.pedido10, 9, 0),
    },
    // Pedido 11 - Síntesis Orgánica (Rechazado)
    {
      pedidoId: pedidos[11].id,
      tipoCambio: 'creacion',
      descripcion: `Pedido creado por ${docentes[3].nombre}.\n\nEquipos:\n- Balanza analítica: 1\nMateriales:\n- Matraces Erlenmeyer: 8\nReactivos:\n- Ácido sulfúrico: 3`,
      fecha: setTime(fechasPasadas.pedido11, 10, 0),
    },
    {
      pedidoId: pedidos[11].id,
      tipoCambio: 'cambio_estado',
      descripcion: 'Estado cambiado de Pendiente → En Curso.',
      fecha: setTime(fechasPasadas.pedido11, 11, 30),
    },
    {
      pedidoId: pedidos[11].id,
      tipoCambio: 'cambio_estado',
      descripcion: 'Estado cambiado de En Curso → Rechazado.\nMotivo: El laboratorio no cuenta con campana de extracción necesaria para manipular ácido sulfúrico concentrado de forma segura.',
      fecha: setTime(fechasPasadas.pedido11, 12, 0),
    },
    // Pedido 12 - Enzimología (Aceptado)
    {
      pedidoId: pedidos[12].id,
      tipoCambio: 'creacion',
      descripcion: `Pedido creado por ${docentes[2].nombre}.\n\nEquipos:\n- Centrífuga: 2\n- Espectrofotómetro: 1\nMateriales:\n- Tubos de ensayo: 12\nReactivos:\n- Etanol: 1`,
      fecha: setTime(fechasPasadas.pedido12, 8, 0),
    },
    {
      pedidoId: pedidos[12].id,
      tipoCambio: 'cambio_estado',
      descripcion: 'Estado cambiado de Pendiente → En Curso.',
      fecha: setTime(fechasPasadas.pedido12, 9, 0),
    },
    {
      pedidoId: pedidos[12].id,
      tipoCambio: 'cambio_laboratorio',
      descripcion: 'Laboratorio asignado: Laboratorio de Biología Celular.',
      fecha: setTime(fechasPasadas.pedido12, 10, 0),
    },
    {
      pedidoId: pedidos[12].id,
      tipoCambio: 'cambio_estado',
      descripcion: 'Estado cambiado de En Curso → Aceptado.',
      fecha: setTime(fechasPasadas.pedido12, 11, 0),
    },
    {
      pedidoId: pedidos[12].id,
      tipoCambio: 'creacion_tarea',
      descripcion: 'Tareas creadas para preparación de equipos y materiales.',
      fecha: setTime(fechasPasadas.pedido12, 11, 30),
    },
    // Pedido 13 - Análisis de Suelos (Pendiente)
    {
      pedidoId: pedidos[13].id,
      tipoCambio: 'creacion',
      descripcion: `Pedido creado por ${docentes[4].nombre}.\n\nEquipos:\n- pH-metro: 2\n- Balanza analítica: 1\nMateriales:\n- Vasos de precipitado: 10\n- Pipetas: 5\nReactivos:\n- Cloruro de sodio: 1`,
      fecha: setTime(fechasPasadas.pedido13, 14, 0),
    },
  ];

  await historialRepo.save(historialData);
  console.log('Historial de pedidos created');

  // Tareas generadas según createFromPedido(): una por recurso en cada pedido aceptado
  const tareasData = [
    // Pedido 2 - Biología Molecular (Aceptado)
    {
      pedidoId: pedidos[2].id,
      descripcion: 'Preparar 3 Centrífugas',
      estado: 'pendiente',
      recursoId: recursos[3].id,
    },
    {
      pedidoId: pedidos[2].id,
      descripcion: 'Preparar Placas de Petri (25 unidades)',
      estado: 'pendiente',
    },
    {
      pedidoId: pedidos[2].id,
      descripcion: 'Preparar Hidróxido de sodio (2 kg)',
      estado: 'pendiente',
    },
    // Pedido 4 - Biología Celular (Aceptado)
    {
      pedidoId: pedidos[4].id,
      descripcion: 'Preparar 4 Microscopios',
      estado: 'pendiente',
      recursoId: recursos[0].id,
    },
    {
      pedidoId: pedidos[4].id,
      descripcion: 'Preparar Matraces Erlenmeyer (12 unidades)',
      estado: 'pendiente',
    },
    {
      pedidoId: pedidos[4].id,
      descripcion: 'Preparar Etanol (3 litros)',
      estado: 'pendiente',
    },
    // Pedido 7 - Titulación (Aceptado)
    {
      pedidoId: pedidos[7].id,
      descripcion: 'Preparar 3 pH-metros',
      estado: 'pendiente',
      recursoId: recursos[4].id,
    },
    {
      pedidoId: pedidos[7].id,
      descripcion: 'Preparar Pipetas (18 unidades)',
      estado: 'pendiente',
    },
    {
      pedidoId: pedidos[7].id,
      descripcion: 'Preparar Ácido sulfúrico (2 litros)',
      estado: 'pendiente',
    },
    // Pedido 12 - Enzimología (Aceptado)
    {
      pedidoId: pedidos[12].id,
      descripcion: 'Preparar 2 Centrífugas',
      estado: 'pendiente',
      recursoId: recursos[3].id,
    },
    {
      pedidoId: pedidos[12].id,
      descripcion: 'Preparar 1 Espectrofotómetro',
      estado: 'pendiente',
      recursoId: recursos[2].id,
    },
    {
      pedidoId: pedidos[12].id,
      descripcion: 'Preparar Tubos de ensayo (12 unidades)',
      estado: 'pendiente',
    },
    {
      pedidoId: pedidos[12].id,
      descripcion: 'Preparar Etanol (1 litros)',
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
      fecha: formatDateOnly(fechasPedidos.pedido2),
      jornada: 'Noche',
    },
    {
      pedidoId: pedidos[4].id,
      laboratorioId: laboratorios[2].id,
      fecha: formatDateOnly(fechasPedidos.pedido4),
      jornada: 'Mañana',
    },
    {
      pedidoId: pedidos[7].id,
      laboratorioId: laboratorios[0].id,
      fecha: formatDateOnly(fechasPedidos.pedido7),
      jornada: 'Mañana',
    },
    {
      pedidoId: pedidos[12].id,
      laboratorioId: laboratorios[2].id,
      fecha: formatDateOnly(fechasPedidos.pedido12),
      jornada: 'Noche',
    },
  ]);
  console.log('Reservas laboratorio created');

  // Crear reservas de recursos para pedidos aceptados
  const reservasRecurso: any[] = [];
  const pedidosAceptadosConReservas = [
    { pedido: pedidos[2], fechaReserva: formatDateOnly(fechasPedidos.pedido2) },
    { pedido: pedidos[4], fechaReserva: formatDateOnly(fechasPedidos.pedido4) },
    { pedido: pedidos[7], fechaReserva: formatDateOnly(fechasPedidos.pedido7) },
    { pedido: pedidos[12], fechaReserva: formatDateOnly(fechasPedidos.pedido12) },
  ];

  for (const pedidoAceptado of pedidosAceptadosConReservas) {
    const pedidoRecursosPedido = await pedidoRecursoRepo.find({
      where: { pedidoId: pedidoAceptado.pedido.id },
    });
    for (const pr of pedidoRecursosPedido) {
      if (pr.tipoId === tipos[1].id || pr.tipoId === tipos[2].id) {
        reservasRecurso.push({
          pedidoId: pedidoAceptado.pedido.id,
          recursoId: pr.recursoId,
          cantidad: pr.cantidad,
          fecha: pedidoAceptado.fechaReserva,
          jornada: pedidoAceptado.pedido.jornada,
        });
      }
    }
  }
  await reservaRecursoRepo.save(reservasRecurso);
  console.log('Reservas recurso created');

  // Crear reservas de equipos para pedidos aceptados
  const reservasEquipo: any[] = [];
  for (const pedidoAceptado of pedidosAceptadosConReservas) {
    const pedidoRecursosPedido = await pedidoRecursoRepo.find({
      where: { pedidoId: pedidoAceptado.pedido.id },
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
        const laboratorio = laboratorios.find((l) => l.id === pedidoAceptado.pedido.laboratorioId);
        for (const eq of equiposDisponibles) {
          reservasEquipo.push({
            pedidoId: pedidoAceptado.pedido.id,
            equipoId: eq.id,
            fecha: pedidoAceptado.fechaReserva,
            jornada: pedidoAceptado.pedido.jornada,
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