import { DataSource } from 'typeorm';
import { Docente } from './src/modules/docente/docente.entity';
import { Edificio } from './src/modules/edificio/edificio.entity';
import { Laboratorio } from './src/modules/laboratorio/laboratorio.entity';
import { TipoRecurso } from './src/modules/tipo-recurso/tipo-recurso.entity';
import { Recurso } from './src/modules/recurso/recurso.entity';
import { Equipo } from './src/modules/equipo/equipo.entity';
import { Pedido } from './src/modules/pedido/pedido.entity';
import { PedidoRecurso } from './src/modules/pedido-recurso/pedido-recurso.entity';
import { Stock } from './src/modules/stock/stock.entity';
import { MovimientoStock } from './src/modules/stock/movimiento-stock.entity';
import { HistorialPedido } from './src/modules/historial/historial-pedido.entity';
import { Tarea } from './src/modules/tarea/tarea.entity';
import { ReservaLaboratorio } from './src/modules/reserva/entities/reserva-laboratorio.entity';
import { ReservaRecurso } from './src/modules/reserva/entities/reserva-recurso.entity';
import { ReservaEquipo } from './src/modules/reserva/entities/reserva-equipo.entity';
import { PersonalMantenimiento } from './src/modules/personal-mantenimiento/personal-mantenimiento.entity';
import { EquipoHistorial } from './src/modules/historial-equipo/historial-equipo.entity';
import { ReactivoSustancia } from './src/modules/reactivo-sustancia/reactivo-sustancia.entity';
import { Usuario } from './src/modules/usuario/usuario.entity';
import { Actividad } from './src/modules/actividad/actividad.entity';
import { ActividadRecurso } from './src/modules/actividad/actividad-recurso.entity';
import * as bcrypt from 'bcrypt';

async function seed() {
  const dataSource = new DataSource({
    type: 'postgres',
    host: 'localhost',
    port: 5432,
    username: 'postgres',
    password: 'root',
    database: 'gestionlabs',
    entities: [Docente, Edificio, Laboratorio, TipoRecurso, Recurso, Equipo, Pedido, PedidoRecurso, Stock, MovimientoStock, HistorialPedido, Tarea, ReservaLaboratorio, ReservaRecurso, ReservaEquipo, PersonalMantenimiento, EquipoHistorial, ReactivoSustancia, Usuario, Actividad, ActividadRecurso],
    dropSchema: true, // ATENCION: Elimina todas las tablas antes de crear. No usar en produccion.
    synchronize: true,
  });
  await dataSource.initialize();
  console.log('Connected to database');

  const queryRunner = dataSource.createQueryRunner();

  try {
    await queryRunner.connect();

    // ============================================================
    // DOCENTE
    // ============================================================
    await queryRunner.query(`INSERT INTO docente (id, nombre, "deletedAt") VALUES (1, 'Juan Pérez', NULL)`);
    await queryRunner.query(`INSERT INTO docente (id, nombre, "deletedAt") VALUES (2, 'María García', NULL)`);
    await queryRunner.query(`INSERT INTO docente (id, nombre, "deletedAt") VALUES (3, 'Carlos López', NULL)`);
    await queryRunner.query(`INSERT INTO docente (id, nombre, "deletedAt") VALUES (4, 'Ana Martínez', NULL)`);
    await queryRunner.query(`INSERT INTO docente (id, nombre, "deletedAt") VALUES (5, 'Roberto Sánchez', NULL)`);
    console.log('Docentes created');

    // ============================================================
    // EDIFICIO
    // ============================================================
    await queryRunner.query(`INSERT INTO edificio (id, nombre, ubicacion, "deletedAt") VALUES (1, 'Edificio Malvinas Argentinas', 'Sede Origone', NULL)`);
    await queryRunner.query(`INSERT INTO edificio (id, nombre, ubicacion, "deletedAt") VALUES (2, 'Gratuidad Universitaria', 'Sede Origone', NULL)`);
    console.log('Edificios created');

    // ============================================================
    // LABORATORIO
    // ============================================================
    await queryRunner.query(`INSERT INTO laboratorio (id, nombre, capacidad, "edificioId", "deletedAt") VALUES (1, 'Laboratorio de Ciencias Naturales (IE 01)', 30, 1, NULL)`);
    await queryRunner.query(`INSERT INTO laboratorio (id, nombre, capacidad, "edificioId", "deletedAt") VALUES (2, 'Sala de Microscopía de Alta Resolución (IE 06)', 25, 1, NULL)`);
    await queryRunner.query(`INSERT INTO laboratorio (id, nombre, capacidad, "edificioId", "deletedAt") VALUES (3, 'Unidad de Laboratorio (MA-007)', 20, 1, NULL)`);
    await queryRunner.query(`INSERT INTO laboratorio (id, nombre, capacidad, "edificioId", "deletedAt") VALUES (4, 'Laboratorio de Biotecnología (IE 08)', 30, 2, NULL)`);
    await queryRunner.query(`INSERT INTO laboratorio (id, nombre, capacidad, "edificioId", "deletedAt") VALUES (5, 'Sala de Cultivo Celular (IE 02)', 20, 2, NULL)`);
    await queryRunner.query(`INSERT INTO laboratorio (id, nombre, capacidad, "edificioId", "deletedAt") VALUES (6, 'Laboratorio de Desarrollo y Producción Vegetal (IE 07)', 25, 2, NULL)`);
    console.log('Laboratorios created');

    // ============================================================
    // TIPO_RECURSO
    // ============================================================
    await queryRunner.query(`INSERT INTO tipo_recurso (id, nombre, "deletedAt") VALUES (1, 'equipo', NULL)`);
    await queryRunner.query(`INSERT INTO tipo_recurso (id, nombre, "deletedAt") VALUES (2, 'material', NULL)`);
    await queryRunner.query(`INSERT INTO tipo_recurso (id, nombre, "deletedAt") VALUES (3, 'reactivo', NULL)`);
    await queryRunner.query(`INSERT INTO tipo_recurso (id, nombre, "deletedAt") VALUES (4, 'sustancia_basica', NULL)`);
    console.log('Tipos de recurso created');

    // ============================================================
    // RECURSO
    // ============================================================
    await queryRunner.query(`INSERT INTO recurso (id, nombre, "tipoId", "requierePreparacion", unidad, "esReutilizable", "deletedAt") VALUES (1, 'Microscopio', 1, false, 'unidades', true, NULL)`);
    await queryRunner.query(`INSERT INTO recurso (id, nombre, "tipoId", "requierePreparacion", unidad, "esReutilizable", "deletedAt") VALUES (2, 'Balanza analítica', 1, false, 'unidades', true, NULL)`);
    await queryRunner.query(`INSERT INTO recurso (id, nombre, "tipoId", "requierePreparacion", unidad, "esReutilizable", "deletedAt") VALUES (3, 'Espectrofotómetro', 1, false, 'unidades', true, NULL)`);
    await queryRunner.query(`INSERT INTO recurso (id, nombre, "tipoId", "requierePreparacion", unidad, "esReutilizable", "deletedAt") VALUES (4, 'Centrífuga', 1, false, 'unidades', true, NULL)`);
    await queryRunner.query(`INSERT INTO recurso (id, nombre, "tipoId", "requierePreparacion", unidad, "esReutilizable", "deletedAt") VALUES (5, 'pH-metro', 1, false, 'unidades', true, NULL)`);
    await queryRunner.query(`INSERT INTO recurso (id, nombre, "tipoId", "requierePreparacion", unidad, "esReutilizable", "deletedAt") VALUES (6, 'Pipetas', 2, false, 'unidades', true, NULL)`);
    await queryRunner.query(`INSERT INTO recurso (id, nombre, "tipoId", "requierePreparacion", unidad, "esReutilizable", "deletedAt") VALUES (7, 'Tubos de ensayo', 2, false, 'unidades', false, NULL)`);
    await queryRunner.query(`INSERT INTO recurso (id, nombre, "tipoId", "requierePreparacion", unidad, "esReutilizable", "deletedAt") VALUES (8, 'Placas de Petri', 2, false, 'unidades', false, NULL)`);
    await queryRunner.query(`INSERT INTO recurso (id, nombre, "tipoId", "requierePreparacion", unidad, "esReutilizable", "deletedAt") VALUES (9, 'Vasos de precipitado', 2, false, 'unidades', true, NULL)`);
    await queryRunner.query(`INSERT INTO recurso (id, nombre, "tipoId", "requierePreparacion", unidad, "esReutilizable", "deletedAt") VALUES (10, 'Matraces Erlenmeyer', 2, false, 'unidades', true, NULL)`);
    await queryRunner.query(`INSERT INTO recurso (id, nombre, "tipoId", "requierePreparacion", unidad, "esReutilizable", "deletedAt") VALUES (11, 'Cloruro de sodio', 3, false, 'kg', false, NULL)`);
    await queryRunner.query(`INSERT INTO recurso (id, nombre, "tipoId", "requierePreparacion", unidad, "esReutilizable", "deletedAt") VALUES (12, 'Ácido sulfúrico', 3, true, 'litros', false, NULL)`);
    await queryRunner.query(`INSERT INTO recurso (id, nombre, "tipoId", "requierePreparacion", unidad, "esReutilizable", "deletedAt") VALUES (13, 'Hidróxido de sodio', 3, true, 'kg', false, NULL)`);
    await queryRunner.query(`INSERT INTO recurso (id, nombre, "tipoId", "requierePreparacion", unidad, "esReutilizable", "deletedAt") VALUES (14, 'Etanol', 3, false, 'litros', false, NULL)`);
    await queryRunner.query(`INSERT INTO recurso (id, nombre, "tipoId", "requierePreparacion", unidad, "esReutilizable", "deletedAt") VALUES (15, 'Agua destilada', 4, false, 'litros', false, NULL)`);
    await queryRunner.query(`INSERT INTO recurso (id, nombre, "tipoId", "requierePreparacion", unidad, "esReutilizable", "deletedAt") VALUES (16, 'Solución buffer pH 7', 4, false, 'litros', false, NULL)`);
    await queryRunner.query(`INSERT INTO recurso (id, nombre, "tipoId", "requierePreparacion", unidad, "esReutilizable", "deletedAt") VALUES (17, 'Solución salina', 4, false, 'litros', false, NULL)`);
    await queryRunner.query(`INSERT INTO recurso (id, nombre, "tipoId", "requierePreparacion", unidad, "esReutilizable", "deletedAt") VALUES (18, 'Alcohol 70%', 4, false, 'litros', false, NULL)`);
    console.log('Recursos created');

    // ============================================================
    // ACTIVIDAD
    // ============================================================
    await queryRunner.query(`INSERT INTO actividad (id, nombre, descripcion, "laboratorioId", "deletedAt") VALUES (1, 'Microscopía de Células', 'Observación de células vegetales y animales al microscopio', 3, NULL)`);
    await queryRunner.query(`INSERT INTO actividad (id, nombre, descripcion, "laboratorioId", "deletedAt") VALUES (2, 'Síntesis de Ácido Acetilsalicílico', 'Síntesis y purificación de aspirina', 2, NULL)`);
    await queryRunner.query(`INSERT INTO actividad (id, nombre, descripcion, "laboratorioId", "deletedAt") VALUES (3, 'Electroforesis en Gel', 'Separación de moléculas por electroforesis', 3, NULL)`);
    await queryRunner.query(`INSERT INTO actividad (id, nombre, descripcion, "laboratorioId", "deletedAt") VALUES (4, 'Titulación Ácido-Base', 'Valoración de soluciones ácidas y básicas', 1, NULL)`);
    await queryRunner.query(`INSERT INTO actividad (id, nombre, descripcion, "laboratorioId", "deletedAt") VALUES (5, 'Cromatografía en Papel', 'Separación de pigmentos por cromatografía', 1, NULL)`);
    await queryRunner.query(`INSERT INTO actividad (id, nombre, descripcion, "laboratorioId", "deletedAt") VALUES (6, 'Preparación de Soluciones Buffer', 'Elaboración de soluciones tampón de pH conocido', 2, NULL)`);
    await queryRunner.query(`INSERT INTO actividad (id, nombre, descripcion, "laboratorioId", "deletedAt") VALUES (7, 'Cultivo de Microorganismos', 'Siembra y cultivo de bacterias en medio sólido', 3, NULL)`);
    await queryRunner.query(`INSERT INTO actividad (id, nombre, descripcion, "laboratorioId", "deletedAt") VALUES (8, 'Espectrofotometría UV-Vis', 'Medición de absorbancia de muestras', 3, NULL)`);
    await queryRunner.query(`INSERT INTO actividad (id, nombre, descripcion, "laboratorioId", "deletedAt") VALUES (9, 'Destilación Simple', 'Separación de líquidos por punto de ebullición', 1, NULL)`);
    await queryRunner.query(`INSERT INTO actividad (id, nombre, descripcion, "laboratorioId", "deletedAt") VALUES (10, 'Determinación de pH en Muestras', 'Medición de pH de distintas soluciones problema', 1, NULL)`);
    console.log('Actividades created');

    // Actividad 1: Microscopía de Células (Lab 3, Ed. B)
    await queryRunner.query(`INSERT INTO actividad_recurso ("actividadId", "recursoId", "tipoId", cantidad) VALUES (1, 1, 1, 1)`);
    await queryRunner.query(`INSERT INTO actividad_recurso ("actividadId", "recursoId", "tipoId", cantidad) VALUES (1, 8, 2, 1)`);
    await queryRunner.query(`INSERT INTO actividad_recurso ("actividadId", "recursoId", "tipoId", cantidad) VALUES (1, 14, 3, 0.01)`);

    // Actividad 2: Síntesis de Ácido Acetilsalicílico
    await queryRunner.query(`INSERT INTO actividad_recurso ("actividadId", "recursoId", "tipoId", cantidad) VALUES (2, 2, 1, 1)`);
    await queryRunner.query(`INSERT INTO actividad_recurso ("actividadId", "recursoId", "tipoId", cantidad) VALUES (2, 5, 1, 1)`);
    await queryRunner.query(`INSERT INTO actividad_recurso ("actividadId", "recursoId", "tipoId", cantidad) VALUES (2, 9, 2, 1)`);
    await queryRunner.query(`INSERT INTO actividad_recurso ("actividadId", "recursoId", "tipoId", cantidad) VALUES (2, 10, 2, 1)`);
    await queryRunner.query(`INSERT INTO actividad_recurso ("actividadId", "recursoId", "tipoId", cantidad) VALUES (2, 12, 3, 0.01)`);
    await queryRunner.query(`INSERT INTO actividad_recurso ("actividadId", "recursoId", "tipoId", cantidad) VALUES (2, 14, 3, 0.01)`);

    // Actividad 3: Electroforesis en Gel (Lab 3, Ed. B)
    await queryRunner.query(`INSERT INTO actividad_recurso ("actividadId", "recursoId", "tipoId", cantidad) VALUES (3, 4, 1, 1)`);
    await queryRunner.query(`INSERT INTO actividad_recurso ("actividadId", "recursoId", "tipoId", cantidad) VALUES (3, 8, 2, 1)`);

    // Actividad 4: Titulación Ácido-Base
    await queryRunner.query(`INSERT INTO actividad_recurso ("actividadId", "recursoId", "tipoId", cantidad) VALUES (4, 5, 1, 1)`);
    await queryRunner.query(`INSERT INTO actividad_recurso ("actividadId", "recursoId", "tipoId", cantidad) VALUES (4, 2, 1, 1)`);
    await queryRunner.query(`INSERT INTO actividad_recurso ("actividadId", "recursoId", "tipoId", cantidad) VALUES (4, 6, 2, 1)`);
    await queryRunner.query(`INSERT INTO actividad_recurso ("actividadId", "recursoId", "tipoId", cantidad) VALUES (4, 9, 2, 1)`);
    await queryRunner.query(`INSERT INTO actividad_recurso ("actividadId", "recursoId", "tipoId", cantidad) VALUES (4, 12, 3, 0.01)`);
    await queryRunner.query(`INSERT INTO actividad_recurso ("actividadId", "recursoId", "tipoId", cantidad) VALUES (4, 13, 3, 0.01)`);

    // Actividad 5: Cromatografía en Papel
    await queryRunner.query(`INSERT INTO actividad_recurso ("actividadId", "recursoId", "tipoId", cantidad) VALUES (5, 9, 2, 1)`);
    await queryRunner.query(`INSERT INTO actividad_recurso ("actividadId", "recursoId", "tipoId", cantidad) VALUES (5, 6, 2, 1)`);
    await queryRunner.query(`INSERT INTO actividad_recurso ("actividadId", "recursoId", "tipoId", cantidad) VALUES (5, 14, 3, 0.01)`);

    // Actividad 6: Preparación de Soluciones Buffer
    await queryRunner.query(`INSERT INTO actividad_recurso ("actividadId", "recursoId", "tipoId", cantidad) VALUES (6, 2, 1, 1)`);
    await queryRunner.query(`INSERT INTO actividad_recurso ("actividadId", "recursoId", "tipoId", cantidad) VALUES (6, 5, 1, 1)`);
    await queryRunner.query(`INSERT INTO actividad_recurso ("actividadId", "recursoId", "tipoId", cantidad) VALUES (6, 10, 2, 1)`);
    await queryRunner.query(`INSERT INTO actividad_recurso ("actividadId", "recursoId", "tipoId", cantidad) VALUES (6, 9, 2, 1)`);
    await queryRunner.query(`INSERT INTO actividad_recurso ("actividadId", "recursoId", "tipoId", cantidad) VALUES (6, 11, 3, 0.01)`);

    // Actividad 7: Cultivo de Microorganismos (Lab 3, Ed. B)
    await queryRunner.query(`INSERT INTO actividad_recurso ("actividadId", "recursoId", "tipoId", cantidad) VALUES (7, 1, 1, 1)`);
    await queryRunner.query(`INSERT INTO actividad_recurso ("actividadId", "recursoId", "tipoId", cantidad) VALUES (7, 8, 2, 1)`);
    await queryRunner.query(`INSERT INTO actividad_recurso ("actividadId", "recursoId", "tipoId", cantidad) VALUES (7, 14, 3, 0.01)`);

    // Actividad 8: Espectrofotometría UV-Vis (Lab 3, Ed. B)
    await queryRunner.query(`INSERT INTO actividad_recurso ("actividadId", "recursoId", "tipoId", cantidad) VALUES (8, 3, 1, 1)`);
    await queryRunner.query(`INSERT INTO actividad_recurso ("actividadId", "recursoId", "tipoId", cantidad) VALUES (8, 4, 1, 1)`);

    // Actividad 9: Destilación Simple
    await queryRunner.query(`INSERT INTO actividad_recurso ("actividadId", "recursoId", "tipoId", cantidad) VALUES (9, 10, 2, 1)`);
    await queryRunner.query(`INSERT INTO actividad_recurso ("actividadId", "recursoId", "tipoId", cantidad) VALUES (9, 9, 2, 1)`);
    await queryRunner.query(`INSERT INTO actividad_recurso ("actividadId", "recursoId", "tipoId", cantidad) VALUES (9, 14, 3, 0.01)`);

    // Actividad 10: Determinación de pH en Muestras
    await queryRunner.query(`INSERT INTO actividad_recurso ("actividadId", "recursoId", "tipoId", cantidad) VALUES (10, 5, 1, 1)`);
    await queryRunner.query(`INSERT INTO actividad_recurso ("actividadId", "recursoId", "tipoId", cantidad) VALUES (10, 6, 2, 1)`);
    await queryRunner.query(`INSERT INTO actividad_recurso ("actividadId", "recursoId", "tipoId", cantidad) VALUES (10, 9, 2, 1)`);
    await queryRunner.query(`INSERT INTO actividad_recurso ("actividadId", "recursoId", "tipoId", cantidad) VALUES (10, 12, 3, 0.01)`);
    // Actividad 11: Análisis de Muestras (Lab 3 - compatible con centrífuga disponible)
    await queryRunner.query(`INSERT INTO actividad (id, nombre, descripcion, "laboratorioId", "deletedAt") VALUES (11, 'Análisis de Muestras', 'Análisis de muestras con centrífuga y preparación de soluciones', 3, NULL)`);
    await queryRunner.query(`INSERT INTO actividad_recurso ("actividadId", "recursoId", "tipoId", cantidad) VALUES (11, 4, 1, 1)`);
    await queryRunner.query(`INSERT INTO actividad_recurso ("actividadId", "recursoId", "tipoId", cantidad) VALUES (11, 8, 2, 1)`);
    await queryRunner.query(`INSERT INTO actividad_recurso ("actividadId", "recursoId", "tipoId", cantidad) VALUES (11, 6, 2, 1)`);
    await queryRunner.query(`INSERT INTO actividad_recurso ("actividadId", "recursoId", "tipoId", cantidad) VALUES (11, 12, 3, 0.01)`);
    await queryRunner.query(`INSERT INTO actividad_recurso ("actividadId", "recursoId", "tipoId", cantidad) VALUES (11, 11, 3, 0.01)`);
    console.log('ActividadRecursos created');

    // ============================================================
    // EQUIPO
    // ============================================================
    await queryRunner.query(`INSERT INTO equipo (id, "recursoId", estado, "laboratorioId", "esMovible", "cantidadUsos", "usosRestantes", "deletedAt") VALUES (1, 1, 'disponible', 1, true, 10, 10, NULL)`);
    await queryRunner.query(`INSERT INTO equipo (id, "recursoId", estado, "laboratorioId", "esMovible", "cantidadUsos", "usosRestantes", "deletedAt") VALUES (2, 1, 'disponible', 1, true, 10, 10, NULL)`);
    await queryRunner.query(`INSERT INTO equipo (id, "recursoId", estado, "laboratorioId", "esMovible", "cantidadUsos", "usosRestantes", "deletedAt") VALUES (3, 1, 'disponible', 3, true, 10, 10, NULL)`);
    await queryRunner.query(`INSERT INTO equipo (id, "recursoId", estado, "laboratorioId", "esMovible", "cantidadUsos", "usosRestantes", "deletedAt") VALUES (4, 1, 'disponible', 2, true, 10, 10, NULL)`);
    await queryRunner.query(`INSERT INTO equipo (id, "recursoId", estado, "laboratorioId", "esMovible", "cantidadUsos", "usosRestantes", "deletedAt") VALUES (5, 1, 'disponible', 3, true, 10, 10, NULL)`);
    await queryRunner.query(`INSERT INTO equipo (id, "recursoId", estado, "laboratorioId", "esMovible", "cantidadUsos", "usosRestantes", "deletedAt") VALUES (6, 1, 'disponible', 3, true, 10, 10, NULL)`);
    await queryRunner.query(`INSERT INTO equipo (id, "recursoId", estado, "laboratorioId", "esMovible", "cantidadUsos", "usosRestantes", "deletedAt") VALUES (7, 2, 'disponible', 2, false, 8, 8, NULL)`);
    await queryRunner.query(`INSERT INTO equipo (id, "recursoId", estado, "laboratorioId", "esMovible", "cantidadUsos", "usosRestantes", "deletedAt") VALUES (8, 2, 'disponible', 2, false, 8, 8, NULL)`);
    await queryRunner.query(`INSERT INTO equipo (id, "recursoId", estado, "laboratorioId", "esMovible", "cantidadUsos", "usosRestantes", "deletedAt") VALUES (9, 2, 'disponible', 2, false, 8, 8, NULL)`);
    await queryRunner.query(`INSERT INTO equipo (id, "recursoId", estado, "laboratorioId", "esMovible", "cantidadUsos", "usosRestantes", "deletedAt") VALUES (10, 2, 'disponible', 3, false, 8, 8, NULL)`);
    await queryRunner.query(`INSERT INTO equipo (id, "recursoId", estado, "laboratorioId", "esMovible", "cantidadUsos", "usosRestantes", "deletedAt") VALUES (11, 3, 'disponible', 3, false, 15, 15, NULL)`);
    await queryRunner.query(`INSERT INTO equipo (id, "recursoId", estado, "laboratorioId", "esMovible", "cantidadUsos", "usosRestantes", "deletedAt") VALUES (12, 3, 'disponible', 3, false, 15, 14, NULL)`);
    await queryRunner.query(`INSERT INTO equipo (id, "recursoId", estado, "laboratorioId", "esMovible", "cantidadUsos", "usosRestantes", "deletedAt") VALUES (13, 4, 'disponible', 3, false, 8, 1, NULL)`);
    await queryRunner.query(`INSERT INTO equipo (id, "recursoId", estado, "laboratorioId", "esMovible", "cantidadUsos", "usosRestantes", "deletedAt") VALUES (14, 4, 'fuera_servicio', 3, false, 8, 7, NULL)`);
    await queryRunner.query(`INSERT INTO equipo (id, "recursoId", estado, "laboratorioId", "esMovible", "cantidadUsos", "usosRestantes", "deletedAt") VALUES (15, 4, 'fuera_servicio', 3, false, 8, 7, NULL)`);
    await queryRunner.query(`INSERT INTO equipo (id, "recursoId", estado, "laboratorioId", "esMovible", "cantidadUsos", "usosRestantes", "deletedAt") VALUES (16, 5, 'disponible', 1, true, 10, 10, NULL)`);
    await queryRunner.query(`INSERT INTO equipo (id, "recursoId", estado, "laboratorioId", "esMovible", "cantidadUsos", "usosRestantes", "deletedAt") VALUES (17, 5, 'disponible', 1, true, 10, 10, NULL)`);
    await queryRunner.query(`INSERT INTO equipo (id, "recursoId", estado, "laboratorioId", "esMovible", "cantidadUsos", "usosRestantes", "deletedAt") VALUES (18, 5, 'disponible', 1, true, 10, 10, NULL)`);
    await queryRunner.query(`INSERT INTO equipo (id, "recursoId", estado, "laboratorioId", "esMovible", "cantidadUsos", "usosRestantes", "deletedAt") VALUES (19, 5, 'disponible', 3, true, 10, 10, NULL)`);
    console.log('Equipos created');

    // ============================================================
    // PERSONAL_MANTENIMIENTO
    // ============================================================
    await queryRunner.query(`INSERT INTO personal_mantenimiento (id, nombre, "deletedAt") VALUES (1, 'Carlos Gómez', NULL)`);
    await queryRunner.query(`INSERT INTO personal_mantenimiento (id, nombre, "deletedAt") VALUES (2, 'Laura Rodríguez', NULL)`);
    await queryRunner.query(`INSERT INTO personal_mantenimiento (id, nombre, "deletedAt") VALUES (3, 'Pedro Fernández', NULL)`);
    await queryRunner.query(`INSERT INTO personal_mantenimiento (id, nombre, "deletedAt") VALUES (4, 'María López', NULL)`);
    await queryRunner.query(`INSERT INTO personal_mantenimiento (id, nombre, "deletedAt") VALUES (5, 'Jorge Martínez', NULL)`);
    console.log('Personal de mantenimiento created');

    // ============================================================
    // USUARIO
    // ============================================================
    const passwordHash = bcrypt.hashSync('123456', 10);
    await queryRunner.query(`INSERT INTO usuarios (id, email, password, rol, nombre, apellido, "docenteId", "personalMantenimientoId", "gestorNombre") VALUES (1, 'juan.perez@unahur.edu.ar', '${passwordHash}', 'Docente', 'Juan', 'Pérez', 1, NULL, NULL)`);
    await queryRunner.query(`INSERT INTO usuarios (id, email, password, rol, nombre, apellido, "docenteId", "personalMantenimientoId", "gestorNombre") VALUES (2, 'maria.garcia@unahur.edu.ar', '${passwordHash}', 'Docente', 'María', 'García', 2, NULL, NULL)`);
    await queryRunner.query(`INSERT INTO usuarios (id, email, password, rol, nombre, apellido, "docenteId", "personalMantenimientoId", "gestorNombre") VALUES (3, 'carlos.lopez@unahur.edu.ar', '${passwordHash}', 'Docente', 'Carlos', 'López', 3, NULL, NULL)`);
    await queryRunner.query(`INSERT INTO usuarios (id, email, password, rol, nombre, apellido, "docenteId", "personalMantenimientoId", "gestorNombre") VALUES (4, 'ana.martinez@unahur.edu.ar', '${passwordHash}', 'Docente', 'Ana', 'Martínez', 4, NULL, NULL)`);
    await queryRunner.query(`INSERT INTO usuarios (id, email, password, rol, nombre, apellido, "docenteId", "personalMantenimientoId", "gestorNombre") VALUES (5, 'roberto.sanchez@unahur.edu.ar', '${passwordHash}', 'Docente', 'Roberto', 'Sánchez', 5, NULL, NULL)`);
    await queryRunner.query(`INSERT INTO usuarios (id, email, password, rol, nombre, apellido, "docenteId", "personalMantenimientoId", "gestorNombre") VALUES (6, 'carlos.gomez@unahur.edu.ar', '${passwordHash}', 'Mantenimiento', 'Carlos', 'Gómez', NULL, 1, NULL)`);
    await queryRunner.query(`INSERT INTO usuarios (id, email, password, rol, nombre, apellido, "docenteId", "personalMantenimientoId", "gestorNombre") VALUES (7, 'laura.rodriguez@unahur.edu.ar', '${passwordHash}', 'Mantenimiento', 'Laura', 'Rodríguez', NULL, 2, NULL)`);
    await queryRunner.query(`INSERT INTO usuarios (id, email, password, rol, nombre, apellido, "docenteId", "personalMantenimientoId", "gestorNombre") VALUES (8, 'pedro.fernandez@unahur.edu.ar', '${passwordHash}', 'Mantenimiento', 'Pedro', 'Fernández', NULL, 3, NULL)`);
    await queryRunner.query(`INSERT INTO usuarios (id, email, password, rol, nombre, apellido, "docenteId", "personalMantenimientoId", "gestorNombre") VALUES (9, 'maria.lopez@unahur.edu.ar', '${passwordHash}', 'Mantenimiento', 'María', 'López', NULL, 4, NULL)`);
    await queryRunner.query(`INSERT INTO usuarios (id, email, password, rol, nombre, apellido, "docenteId", "personalMantenimientoId", "gestorNombre") VALUES (10, 'jorge.martinez@unahur.edu.ar', '${passwordHash}', 'Mantenimiento', 'Jorge', 'Martínez', NULL, 5, NULL)`);
    await queryRunner.query(`INSERT INTO usuarios (id, email, password, rol, nombre, apellido, "docenteId", "personalMantenimientoId", "gestorNombre") VALUES (11, 'gestor@unahur.edu.ar', '${passwordHash}', 'Gestor', 'Gestor', 'Principal', NULL, NULL, 'Gestor Principal')`);
    console.log('Usuarios created');
    // ============================================================
    await queryRunner.query(`
      INSERT INTO pedido (id, fecha, jornada, estado, actividad, "cantidadAlumnos", "docenteId", "laboratorioId", "personalMantenimientoId", "creadoEn")
      VALUES (1, '2026-06-17', 'Tarde', 'Aceptado', 'Practicas de biologia', 20, 1, 3, 1, '2026-06-17 16:57:07.951326')
    `);
    await queryRunner.query(`
      INSERT INTO pedido (id, fecha, jornada, estado, actividad, "cantidadAlumnos", "docenteId", "laboratorioId", "personalMantenimientoId", "creadoEn")
      VALUES (2, '2026-06-20', 'Tarde', 'Aceptado', 'Práctica de Química Inorgánica', 18, 1, 3, 1, '2026-06-17 17:12:02.112071')
    `);
    await queryRunner.query(`
      INSERT INTO pedido (id, fecha, jornada, estado, actividad, "cantidadAlumnos", "docenteId", "laboratorioId", justificacion, "creadoEn")
      VALUES (3, '2026-06-17', 'Noche', 'Rechazado', 'Practicas de fisica', 24, 3, 3, 'El laboratorio no cuenta con la capacidad suficiente', '2026-06-17 18:37:24.344558')
    `);
    await queryRunner.query(`
      INSERT INTO pedido (id, fecha, jornada, estado, actividad, "cantidadAlumnos", "docenteId", "laboratorioId", "personalMantenimientoId", "creadoEn")
      VALUES (4, '2026-06-17', 'Noche', 'Aceptado', 'Practicas de fisica', 18, 3, 3, 2, '2026-06-17 18:39:49.904333')
    `);
    await queryRunner.query(`
      INSERT INTO pedido (id, fecha, jornada, estado, actividad, "cantidadAlumnos", "docenteId", "laboratorioId", "personalMantenimientoId", "creadoEn")
      VALUES (5, '2026-06-18', 'Tarde', 'Aceptado', 'Practica de quimica organica', 17, 3, 1, 4, '2026-06-17 19:39:34.405098')
    `);
    await queryRunner.query(`
      INSERT INTO pedido (id, fecha, jornada, estado, actividad, "cantidadAlumnos", "docenteId", "laboratorioId", "personalMantenimientoId", "creadoEn")
      VALUES (6, '2026-06-19', 'Mañana', 'Aceptado', 'Practicas de Microbiologia', 20, 5, 3, 4, '2026-06-17 19:54:44.695048')
    `);
    await queryRunner.query(`
      INSERT INTO pedido (id, fecha, jornada, estado, actividad, "cantidadAlumnos", "docenteId", "laboratorioId", "personalMantenimientoId", "creadoEn")
      VALUES (7, '2026-06-19', 'Tarde', 'Aceptado', 'Práctica de Química', 18, 4, 2, 4, '2026-06-17 19:55:44.844728')
    `);
    await queryRunner.query(`
      INSERT INTO pedido (id, fecha, jornada, estado, actividad, "cantidadAlumnos", "docenteId", "laboratorioId", "personalMantenimientoId", "creadoEn")
      VALUES (8, '2026-06-18', 'Mañana', 'Aceptado', 'Práctica de Centrifugación', 15, 2, 3, 2, '2026-06-17 20:00:00.000000')
    `);
    await queryRunner.query(`
      INSERT INTO pedido (id, fecha, jornada, estado, actividad, "cantidadAlumnos", "docenteId", "laboratorioId", "personalMantenimientoId", "creadoEn")
      VALUES (9, '2026-06-18', 'Tarde', 'Aceptado', 'Práctica de Centrifugación Avanzada', 12, 2, 3, 3, '2026-06-17 20:00:01.000000')
    `);
    await queryRunner.query(`
      INSERT INTO pedido (id, fecha, jornada, estado, actividad, "cantidadAlumnos", "docenteId", "laboratorioId", "personalMantenimientoId", "creadoEn")
      VALUES (10, '2026-06-18', 'Tarde', 'Aceptado', 'Práctica de Centrifugación - Grupo B', 10, 2, 3, 2, '2026-06-18 08:00:00.000000')
    `);
    await queryRunner.query(`
      INSERT INTO pedido (id, fecha, jornada, estado, actividad, "cantidadAlumnos", "docenteId", "laboratorioId", "personalMantenimientoId", "creadoEn")
      VALUES (11, '2026-06-19', 'Tarde', 'Aceptado', 'Práctica de Centrifugación Avanzada - Grupo B', 8, 2, 3, 3, '2026-06-19 14:00:00.000000')
    `);
    await queryRunner.query(`
      INSERT INTO pedido (id, fecha, jornada, estado, actividad, "cantidadAlumnos", "docenteId", "laboratorioId", "personalMantenimientoId", "creadoEn")
      VALUES (12, '2026-06-20', 'Tarde', 'Aceptado', 'Práctica de Centrifugación - Grupo C', 8, 2, 3, 2, '2026-06-20 11:30:00.000000')
    `);
    console.log('Pedidos created');

    // ============================================================
    // PEDIDO_RECURSO
    // ============================================================
    await queryRunner.query(`INSERT INTO pedido_recurso (id, "pedidoId", "recursoId", "tipoId", cantidad) VALUES (1, 1, 4, 1, 1)`);
    await queryRunner.query(`INSERT INTO pedido_recurso (id, "pedidoId", "recursoId", "tipoId", cantidad) VALUES (2, 1, 6, 2, 16)`);
    await queryRunner.query(`INSERT INTO pedido_recurso (id, "pedidoId", "recursoId", "tipoId", cantidad) VALUES (3, 1, 12, 3, 2.5)`);
    await queryRunner.query(`INSERT INTO pedido_recurso (id, "pedidoId", "recursoId", "tipoId", cantidad) VALUES (4, 2, 1, 1, 2)`);
    await queryRunner.query(`INSERT INTO pedido_recurso (id, "pedidoId", "recursoId", "tipoId", cantidad) VALUES (5, 2, 7, 2, 10)`);
    await queryRunner.query(`INSERT INTO pedido_recurso (id, "pedidoId", "recursoId", "tipoId", cantidad) VALUES (6, 2, 13, 3, 1)`);
    await queryRunner.query(`INSERT INTO pedido_recurso (id, "pedidoId", "recursoId", "tipoId", cantidad) VALUES (7, 3, 1, 1, 1)`);
    await queryRunner.query(`INSERT INTO pedido_recurso (id, "pedidoId", "recursoId", "tipoId", cantidad) VALUES (8, 3, 9, 2, 16)`);
    await queryRunner.query(`INSERT INTO pedido_recurso (id, "pedidoId", "recursoId", "tipoId", cantidad) VALUES (9, 3, 14, 3, 2)`);
    await queryRunner.query(`INSERT INTO pedido_recurso (id, "pedidoId", "recursoId", "tipoId", cantidad) VALUES (10, 3, 11, 3, 1.25)`);
    await queryRunner.query(`INSERT INTO pedido_recurso (id, "pedidoId", "recursoId", "tipoId", cantidad) VALUES (11, 4, 3, 1, 1)`);
    await queryRunner.query(`INSERT INTO pedido_recurso (id, "pedidoId", "recursoId", "tipoId", cantidad) VALUES (12, 4, 8, 2, 4)`);
    await queryRunner.query(`INSERT INTO pedido_recurso (id, "pedidoId", "recursoId", "tipoId", cantidad) VALUES (13, 4, 9, 2, 9)`);
    await queryRunner.query(`INSERT INTO pedido_recurso (id, "pedidoId", "recursoId", "tipoId", cantidad) VALUES (14, 4, 12, 3, 2)`);
    await queryRunner.query(`INSERT INTO pedido_recurso (id, "pedidoId", "recursoId", "tipoId", cantidad) VALUES (15, 5, 1, 1, 2)`);
    await queryRunner.query(`INSERT INTO pedido_recurso (id, "pedidoId", "recursoId", "tipoId", cantidad) VALUES (16, 5, 10, 2, 20)`);
    await queryRunner.query(`INSERT INTO pedido_recurso (id, "pedidoId", "recursoId", "tipoId", cantidad) VALUES (17, 5, 11, 3, 6)`);
    await queryRunner.query(`INSERT INTO pedido_recurso (id, "pedidoId", "recursoId", "tipoId", cantidad) VALUES (18, 6, 3, 1, 2)`);
    await queryRunner.query(`INSERT INTO pedido_recurso (id, "pedidoId", "recursoId", "tipoId", cantidad) VALUES (19, 6, 1, 1, 3)`);
    await queryRunner.query(`INSERT INTO pedido_recurso (id, "pedidoId", "recursoId", "tipoId", cantidad) VALUES (20, 6, 7, 2, 18)`);
    await queryRunner.query(`INSERT INTO pedido_recurso (id, "pedidoId", "recursoId", "tipoId", cantidad) VALUES (21, 6, 14, 3, 4)`);
    await queryRunner.query(`INSERT INTO pedido_recurso (id, "pedidoId", "recursoId", "tipoId", cantidad) VALUES (22, 6, 11, 3, 1)`);
    await queryRunner.query(`INSERT INTO pedido_recurso (id, "pedidoId", "recursoId", "tipoId", cantidad) VALUES (23, 7, 2, 1, 2)`);
    await queryRunner.query(`INSERT INTO pedido_recurso (id, "pedidoId", "recursoId", "tipoId", cantidad) VALUES (24, 7, 7, 2, 41)`);
    await queryRunner.query(`INSERT INTO pedido_recurso (id, "pedidoId", "recursoId", "tipoId", cantidad) VALUES (25, 7, 14, 3, 3)`);
    await queryRunner.query(`INSERT INTO pedido_recurso (id, "pedidoId", "recursoId", "tipoId", cantidad) VALUES (26, 7, 9, 2, 10)`);
    await queryRunner.query(`INSERT INTO pedido_recurso (id, "pedidoId", "recursoId", "tipoId", cantidad) VALUES (27, 7, 6, 2, 16)`);
    await queryRunner.query(`INSERT INTO pedido_recurso (id, "pedidoId", "recursoId", "tipoId", cantidad) VALUES (28, 8, 4, 1, 1)`);
    await queryRunner.query(`INSERT INTO pedido_recurso (id, "pedidoId", "recursoId", "tipoId", cantidad) VALUES (29, 9, 4, 1, 1)`);
    await queryRunner.query(`INSERT INTO pedido_recurso (id, "pedidoId", "recursoId", "tipoId", cantidad) VALUES (30, 1, 1, 1, 2)`);
    await queryRunner.query(`INSERT INTO pedido_recurso (id, "pedidoId", "recursoId", "tipoId", cantidad) VALUES (31, 1, 7, 2, 10)`);
    await queryRunner.query(`INSERT INTO pedido_recurso (id, "pedidoId", "recursoId", "tipoId", cantidad) VALUES (32, 1, 13, 3, 1)`);
    await queryRunner.query(`INSERT INTO pedido_recurso (id, "pedidoId", "recursoId", "tipoId", cantidad) VALUES (33, 2, 4, 1, 1)`);
    await queryRunner.query(`INSERT INTO pedido_recurso (id, "pedidoId", "recursoId", "tipoId", cantidad) VALUES (34, 2, 6, 2, 20)`);
    await queryRunner.query(`INSERT INTO pedido_recurso (id, "pedidoId", "recursoId", "tipoId", cantidad) VALUES (35, 2, 12, 3, 2.5)`);
    await queryRunner.query(`INSERT INTO pedido_recurso (id, "pedidoId", "recursoId", "tipoId", cantidad) VALUES (36, 4, 4, 1, 1)`);
    await queryRunner.query(`INSERT INTO pedido_recurso (id, "pedidoId", "recursoId", "tipoId", cantidad) VALUES (37, 5, 4, 1, 1)`);
    await queryRunner.query(`INSERT INTO pedido_recurso (id, "pedidoId", "recursoId", "tipoId", cantidad) VALUES (38, 6, 4, 1, 1)`);
    await queryRunner.query(`INSERT INTO pedido_recurso (id, "pedidoId", "recursoId", "tipoId", cantidad) VALUES (39, 6, 9, 2, 10)`);
    await queryRunner.query(`INSERT INTO pedido_recurso (id, "pedidoId", "recursoId", "tipoId", cantidad) VALUES (40, 7, 4, 1, 1)`);
    await queryRunner.query(`INSERT INTO pedido_recurso (id, "pedidoId", "recursoId", "tipoId", cantidad) VALUES (41, 10, 4, 1, 1)`);
    await queryRunner.query(`INSERT INTO pedido_recurso (id, "pedidoId", "recursoId", "tipoId", cantidad) VALUES (42, 11, 4, 1, 1)`);
    await queryRunner.query(`INSERT INTO pedido_recurso (id, "pedidoId", "recursoId", "tipoId", cantidad) VALUES (43, 12, 4, 1, 1)`);
    console.log('PedidoRecursos created');

    // ============================================================
    // REACTIVO_SUSTANCIA
    // ============================================================
    await queryRunner.query(`INSERT INTO reactivo_sustancia (id, "reactivoId", "sustanciaId", cantidad) VALUES (1, 12, 15, 0.5)`);
    await queryRunner.query(`INSERT INTO reactivo_sustancia (id, "reactivoId", "sustanciaId", cantidad) VALUES (2, 12, 16, 0.5)`);
    await queryRunner.query(`INSERT INTO reactivo_sustancia (id, "reactivoId", "sustanciaId", cantidad) VALUES (3, 13, 15, 0.5)`);
    console.log('Reactivos vinculados a sustancias básicas');

    // ============================================================
    // STOCK
    // ============================================================
    await queryRunner.query(`INSERT INTO stock (id, "recursoId", "edificioId", "cantidadActual", "deletedAt") VALUES (1, 1, 1, 20, NULL)`);
    await queryRunner.query(`INSERT INTO stock (id, "recursoId", "edificioId", "cantidadActual", "deletedAt") VALUES (2, 2, 1, 5, NULL)`);
    await queryRunner.query(`INSERT INTO stock (id, "recursoId", "edificioId", "cantidadActual", "deletedAt") VALUES (3, 3, 2, 3, NULL)`);
    await queryRunner.query(`INSERT INTO stock (id, "recursoId", "edificioId", "cantidadActual", "deletedAt") VALUES (4, 4, 2, 8, NULL)`);
    await queryRunner.query(`INSERT INTO stock (id, "recursoId", "edificioId", "cantidadActual", "deletedAt") VALUES (5, 5, 1, 10, NULL)`);
    await queryRunner.query(`INSERT INTO stock (id, "recursoId", "edificioId", "cantidadActual", "deletedAt") VALUES (6, 6, 1, 96, NULL)`);
    await queryRunner.query(`INSERT INTO stock (id, "recursoId", "edificioId", "cantidadActual", "deletedAt") VALUES (7, 7, 1, 131, NULL)`);
    await queryRunner.query(`INSERT INTO stock (id, "recursoId", "edificioId", "cantidadActual", "deletedAt") VALUES (8, 8, 2, 46, NULL)`);
    await queryRunner.query(`INSERT INTO stock (id, "recursoId", "edificioId", "cantidadActual", "deletedAt") VALUES (9, 9, 1, 78, NULL)`);
    await queryRunner.query(`INSERT INTO stock (id, "recursoId", "edificioId", "cantidadActual", "deletedAt") VALUES (10, 10, 1, 60, NULL)`);
    await queryRunner.query(`INSERT INTO stock (id, "recursoId", "edificioId", "cantidadActual", "deletedAt") VALUES (11, 11, 1, 3, NULL)`);
    await queryRunner.query(`INSERT INTO stock (id, "recursoId", "edificioId", "cantidadActual", "deletedAt") VALUES (12, 12, 1, 5, NULL)`);
    await queryRunner.query(`INSERT INTO stock (id, "recursoId", "edificioId", "cantidadActual", "deletedAt") VALUES (13, 13, 1, 5, NULL)`);
    await queryRunner.query(`INSERT INTO stock (id, "recursoId", "edificioId", "cantidadActual", "deletedAt") VALUES (14, 14, 1, 5, NULL)`);
    await queryRunner.query(`INSERT INTO stock (id, "recursoId", "edificioId", "cantidadActual", "deletedAt") VALUES (15, 15, 1, 2.75, NULL)`);
    await queryRunner.query(`INSERT INTO stock (id, "recursoId", "edificioId", "cantidadActual", "deletedAt") VALUES (16, 16, 1, 18.0, NULL)`);
    await queryRunner.query(`INSERT INTO stock (id, "recursoId", "edificioId", "cantidadActual", "deletedAt") VALUES (17, 17, 1, 8, NULL)`);
    await queryRunner.query(`INSERT INTO stock (id, "recursoId", "edificioId", "cantidadActual", "deletedAt") VALUES (18, 18, 1, 3, NULL)`);
    await queryRunner.query(`INSERT INTO stock (id, "recursoId", "edificioId", "cantidadActual", "deletedAt") VALUES (19, 1, 2, 0, NULL)`);
    await queryRunner.query(`INSERT INTO stock (id, "recursoId", "edificioId", "cantidadActual", "deletedAt") VALUES (20, 11, 2, 2, NULL)`);
    await queryRunner.query(`INSERT INTO stock (id, "recursoId", "edificioId", "cantidadActual", "deletedAt") VALUES (21, 14, 2, 2, NULL)`);
    await queryRunner.query(`INSERT INTO stock (id, "recursoId", "edificioId", "cantidadActual", "deletedAt") VALUES (22, 13, 2, 0, NULL)`);
    await queryRunner.query(`INSERT INTO stock (id, "recursoId", "edificioId", "cantidadActual", "deletedAt") VALUES (23, 12, 2, 0, NULL)`);
    console.log('Stock created');

    // ============================================================
    // MOVIMIENTO_STOCK
    // ============================================================
    // Ingresos iniciales
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha) VALUES (1, 1, 1, 'ingreso', 20, '2026-06-17 16:48:13.764919')`);
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha) VALUES (2, 2, 1, 'ingreso', 5, '2026-06-17 16:48:13.773005')`);
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha) VALUES (3, 3, 2, 'ingreso', 3, '2026-06-17 16:48:13.774162')`);
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha) VALUES (4, 4, 2, 'ingreso', 8, '2026-06-17 16:48:13.776044')`);
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha) VALUES (5, 5, 1, 'ingreso', 10, '2026-06-17 16:48:13.777775')`);
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha) VALUES (6, 6, 1, 'ingreso', 100, '2026-06-17 16:48:13.778909')`);
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha) VALUES (7, 7, 1, 'ingreso', 200, '2026-06-17 16:48:13.780253')`);
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha) VALUES (8, 8, 2, 'ingreso', 50, '2026-06-17 16:48:13.781242')`);
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha) VALUES (9, 9, 1, 'ingreso', 80, '2026-06-17 16:48:13.782305')`);
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha) VALUES (10, 10, 1, 'ingreso', 60, '2026-06-17 16:48:13.783293')`);
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha) VALUES (11, 11, 1, 'ingreso', 10, '2026-06-17 16:48:13.784152')`);
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha) VALUES (12, 12, 1, 'ingreso', 5, '2026-06-17 16:48:13.785038')`);
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha) VALUES (13, 13, 1, 'ingreso', 5, '2026-06-17 16:48:13.785924')`);
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha) VALUES (14, 14, 1, 'ingreso', 12, '2026-06-17 16:48:13.786776')`);
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha) VALUES (15, 15, 1, 'ingreso', 5.5, '2026-06-17 16:48:13.787599')`);
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha) VALUES (16, 16, 1, 'ingreso', 0.75, '2026-06-17 16:48:13.788381')`);
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha) VALUES (17, 17, 1, 'ingreso', 8, '2026-06-17 16:48:13.789167')`);
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha) VALUES (18, 18, 1, 'ingreso', 3, '2026-06-17 16:48:13.789961')`);
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha) VALUES (19, 16, 1, 'ingreso', 19.5, '2026-06-17 16:54:53.337048')`);
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha) VALUES (20, 11, 2, 'ingreso', 2, '2026-06-17 16:48:13.000000')`);
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha) VALUES (21, 14, 2, 'ingreso', 2, '2026-06-17 16:48:13.000000')`);
    // Movimientos de pedidos
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha, "pedidoId") VALUES (22, 1, 2, 'en_uso', 2, '2026-06-17 17:15:26.090112', 1)`);
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha, "pedidoId") VALUES (23, 7, 1, 'desecho', 10, '2026-06-17 17:15:26.106584', 1)`);
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha, "pedidoId") VALUES (24, 15, 1, 'desecho', 1.25, '2026-06-17 17:15:26.120027', 1)`);
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha, "pedidoId") VALUES (25, 13, 2, 'desecho', 1, '2026-06-17 17:15:26.126743', 1)`);
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha, "pedidoId") VALUES (26, 4, 2, 'en_uso', 1, '2026-06-17 17:42:59.60912', 2)`);
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha, "pedidoId") VALUES (27, 6, 1, 'en_uso', 16, '2026-06-17 17:42:59.639251', 2)`);
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha, "pedidoId") VALUES (28, 15, 1, 'desecho', 0.5, '2026-06-17 17:42:59.650427', 2)`);
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha, "pedidoId") VALUES (29, 16, 1, 'desecho', 1.25, '2026-06-17 17:15:26.130000', 1)`);
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha, "pedidoId") VALUES (30, 12, 2, 'desecho', 2.5, '2026-06-17 17:42:59.669749', 2)`);
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha, "pedidoId") VALUES (31, 6, 1, 'expirado', 4, '2026-06-17 18:28:17.290336', 2)`);
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha, "pedidoId") VALUES (32, 3, 2, 'en_uso', 1, '2026-06-17 18:42:31.605138', 4)`);
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha, "pedidoId") VALUES (33, 8, 2, 'desecho', 4, '2026-06-17 18:42:31.61442', 4)`);
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha, "pedidoId") VALUES (34, 9, 1, 'en_uso', 9, '2026-06-17 18:42:31.618552', 4)`);
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha, "pedidoId") VALUES (35, 15, 1, 'desecho', 1.0, '2026-06-17 18:42:31.623482', 4)`);
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha, "pedidoId") VALUES (36, 16, 1, 'desecho', 1.0, '2026-06-17 18:42:31.630014', 4)`);
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha, "pedidoId") VALUES (37, 12, 2, 'desecho', 2, '2026-06-17 18:42:31.63305', 4)`);
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha, "pedidoId") VALUES (38, 9, 1, 'rotura', 2, '2026-06-17 18:50:16.438159', 4)`);
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha, "pedidoId") VALUES (39, 1, 1, 'en_uso', 2, '2026-06-17 19:40:05.197268', 5)`);
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha, "pedidoId") VALUES (40, 10, 1, 'en_uso', 20, '2026-06-17 19:40:05.205246', 5)`);
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha, "pedidoId") VALUES (41, 11, 1, 'desecho', 6, '2026-06-17 19:40:05.212783', 5)`);
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha, "pedidoId") VALUES (42, 2, 1, 'en_uso', 2, '2026-06-17 19:56:05.971335', 7)`);
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha, "pedidoId") VALUES (43, 7, 1, 'desecho', 41, '2026-06-17 19:56:05.97913', 7)`);
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha, "pedidoId") VALUES (44, 14, 1, 'desecho', 3, '2026-06-17 19:56:05.985679', 7)`);
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha, "pedidoId") VALUES (45, 3, 2, 'en_uso', 2, '2026-06-17 19:56:16.277864', 6)`);
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha, "pedidoId") VALUES (46, 1, 2, 'en_uso', 3, '2026-06-17 19:56:16.284859', 6)`);
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha, "pedidoId") VALUES (47, 7, 1, 'desecho', 18, '2026-06-17 19:56:16.291932', 6)`);
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha, "pedidoId") VALUES (48, 14, 1, 'desecho', 4, '2026-06-17 19:56:16.298258', 6)`);
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha, "pedidoId") VALUES (49, 11, 1, 'desecho', 1, '2026-06-17 19:56:16.304507', 6)`);
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha, "pedidoId") VALUES (50, 9, 1, 'en_uso', 10, '2026-06-19 07:00:00.000000', 6)`);
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha, "pedidoId") VALUES (51, 6, 1, 'en_uso', 16, '2026-06-19 07:00:00.000000', 7)`);
    // Ingresos faltantes para cubrir desechos en Edificio Gratuidad Universitaria
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha) VALUES (52, 13, 2, 'ingreso', 1, '2026-06-17 16:48:13.000000')`);
    await queryRunner.query(`INSERT INTO movimiento_stock (id, "recursoId", "edificioId", tipo, cantidad, fecha) VALUES (53, 12, 2, 'ingreso', 4.5, '2026-06-17 16:48:13.000000')`);
    console.log('Movimientos de stock created');

    // ============================================================
    // HISTORIAL_PEDIDO
    // ============================================================
    await queryRunner.query(`
      INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion)
      VALUES (1, 1, '2026-06-17 16:57:07.982117', 'creacion', 'Pedido creado por Juan Pérez.\nEquipos:\n- Centrífuga: 1\n\nMateriales:\n- Pipetas: 17\n\nReactivos:\n- Ácido sulfúrico: 2.5')
    `);
    await queryRunner.query(`
      INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion)
      VALUES (2, 1, '2026-06-17 16:57:32.071533', 'edicion', 'Pedido editado:\n• Cantidades modificadas: Pipetas: 17 → 16')
    `);
    await queryRunner.query(`
      INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion)
      VALUES (3, 2, '2026-06-17 17:12:02.14987', 'creacion', 'Pedido creado por Juan Pérez.\nEquipos:\n- Microscopio: 3\n\nMateriales:\n- Tubos de ensayo: 10\n\nReactivos:\n- Hidróxido de sodio: 1')
    `);
    await queryRunner.query(`
      INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion)
      VALUES (4, 2, '2026-06-17 17:12:48.306478', 'edicion', 'Pedido editado:\n• Cantidades modificadas: Microscopio: 3 → 2')
    `);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (5, 2, '2026-06-17 17:13:25.127574', 'cambio_estado_en_curso', 'Estado cambiado de Pendiente → En Curso.')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (6, 2, '2026-06-17 17:15:26.135044', 'cambio_estado_aceptado', 'Estado cambiado de En Curso → Aceptado.')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (7, 2, '2026-06-17 17:15:26.138521', 'cambio_estado_aceptado', 'Pedido aprobado. Stock actualizado automáticamente.')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (8, 2, '2026-06-17 17:15:26.183967', 'creacion_tarea', '3 tareas de preparación generadas automáticamente.')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (9, 2, '2026-06-17 17:42:02.437856', 'cambio_estado_tarea', '2 tareas actualizadas a estado pendiente.')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (10, 1, '2026-06-17 17:42:48.712076', 'cambio_estado_en_curso', 'Estado cambiado de Pendiente → En Curso.')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (11, 1, '2026-06-17 17:42:59.676481', 'cambio_estado_aceptado', 'Estado cambiado de En Curso → Aceptado.')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (12, 1, '2026-06-17 17:42:59.679766', 'cambio_estado_aceptado', 'Pedido aprobado. Stock actualizado automáticamente.')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (13, 1, '2026-06-17 17:42:59.711738', 'creacion_tarea', '5 tareas de preparación generadas automáticamente.')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (14, 1, '2026-06-17 18:16:33.024211', 'cambio_estado_tarea', '5 tareas actualizadas a estado completada.')`);
    await queryRunner.query(`
      INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion)
      VALUES (15, 3, '2026-06-17 18:37:24.362901', 'creacion', 'Pedido creado por Carlos López.\nEquipos:\n- Microscopio: 1\n\nMateriales:\n- Vasos de precipitado: 16\n\nReactivos:\n- Etanol: 2\n- Cloruro de sodio: 1')
    `);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (16, 3, '2026-06-17 18:37:38.750125', 'edicion', 'Pedido editado:\n• Cantidades modificadas: Cloruro de sodio: 1 → 1.25')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (17, 3, '2026-06-17 18:38:10.402436', 'cambio_estado_en_curso', 'Estado cambiado de Pendiente → En Curso.')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (18, 3, '2026-06-17 18:38:47.70421', 'cambio_estado_rechazado', 'Estado cambiado de En Curso → Rechazado.')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (19, 3, '2026-06-17 18:38:47.710395', 'cambio_estado_rechazado', 'Pedido rechazado. Justificación: El laboratorio no cuenta con la capacidad suficiente')`);
    await queryRunner.query(`
      INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion)
      VALUES (20, 4, '2026-06-17 18:39:49.934877', 'creacion', 'Pedido creado por Carlos López.\nEquipos:\n- Espectrofotómetro: 1\n\nMateriales:\n- Placas de Petri: 4\n- Vasos de precipitado: 9\n\nReactivos:\n- Ácido sulfúrico: 2')
    `);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (21, 4, '2026-06-17 18:40:14.153299', 'cambio_estado_en_curso', 'Estado cambiado de Pendiente → En Curso.')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (22, 4, '2026-06-17 18:42:31.636232', 'cambio_estado_aceptado', 'Estado cambiado de En Curso → Aceptado.')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (23, 4, '2026-06-17 18:42:31.63809', 'cambio_estado_aceptado', 'Pedido aprobado. Stock actualizado automáticamente.')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (24, 4, '2026-06-17 18:42:31.657828', 'creacion_tarea', '6 tareas de preparación generadas automáticamente.')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (25, 4, '2026-06-17 18:48:44.26086', 'cambio_estado_tarea', '6 tareas actualizadas a estado completada.')`);
    await queryRunner.query(`
      INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion)
      VALUES (26, 5, '2026-06-17 19:39:34.443257', 'creacion', 'Pedido creado por Carlos López.\nEquipos:\n- Microscopio: 2\n\nMateriales:\n- Matraces Erlenmeyer: 20\n\nReactivos:\n- Cloruro de sodio: 6')
    `);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (27, 5, '2026-06-17 19:40:00.736421', 'cambio_estado_en_curso', 'Estado cambiado de Pendiente → En Curso.')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (28, 5, '2026-06-17 19:40:05.215891', 'cambio_estado_aceptado', 'Estado cambiado de En Curso → Aceptado.')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (29, 5, '2026-06-17 19:40:05.217755', 'cambio_estado_aceptado', 'Pedido aprobado. Stock actualizado automáticamente.')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (30, 5, '2026-06-17 19:40:05.23936', 'creacion_tarea', '3 tareas de preparación generadas automáticamente.')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (31, 5, '2026-06-17 19:41:11.524974', 'cambio_estado_tarea', '3 tareas actualizadas a estado pendiente.')`);
    await queryRunner.query(`
      INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion)
      VALUES (32, 6, '2026-06-17 19:54:44.727601', 'creacion', 'Pedido creado por Roberto Sánchez.\nEquipos:\n- Espectrofotómetro: 2\n- Microscopio: 3\n\nMateriales:\n- Tubos de ensayo: 18\n\nReactivos:\n- Etanol: 4\n- Cloruro de sodio: 1')
    `);
    await queryRunner.query(`
      INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion)
      VALUES (33, 7, '2026-06-17 19:55:44.862908', 'creacion', 'Pedido creado por Ana Martínez.\nEquipos:\n- Balanza analítica: 2\n\nMateriales:\n- Tubos de ensayo: 41\n- Vasos de precipitado: 10\n- Pipetas: 16\n\nReactivos:\n- Etanol: 3')
    `);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (34, 7, '2026-06-17 19:56:00.367479', 'cambio_estado_en_curso', 'Estado cambiado de Pendiente → En Curso.')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (35, 7, '2026-06-17 19:56:05.988684', 'cambio_estado_aceptado', 'Estado cambiado de En Curso → Aceptado.')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (36, 7, '2026-06-17 19:56:05.989902', 'cambio_estado_aceptado', 'Pedido aprobado. Stock actualizado automáticamente.')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (37, 7, '2026-06-17 19:56:06.009722', 'creacion_tarea', '3 tareas de preparación generadas automáticamente.')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (38, 6, '2026-06-17 19:56:09.496472', 'cambio_estado_en_curso', 'Estado cambiado de Pendiente → En Curso.')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (39, 6, '2026-06-17 19:56:16.30667', 'cambio_estado_aceptado', 'Estado cambiado de En Curso → Aceptado.')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (40, 6, '2026-06-17 19:56:16.308189', 'cambio_estado_aceptado', 'Pedido aprobado. Stock actualizado automáticamente.')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (41, 6, '2026-06-17 19:56:16.336473', 'creacion_tarea', '5 tareas de preparación generadas automáticamente.')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (42, 7, '2026-06-17 19:56:50.718111', 'cambio_estado_tarea', '3 tareas actualizadas a estado pendiente.')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (43, 6, '2026-06-17 19:57:01.439908', 'cambio_estado_tarea', '5 tareas actualizadas a estado pendiente.')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (44, 8, '2026-06-17 20:00:00.000000', 'creacion', 'Pedido creado por María García.\nEquipos:\n- Centrífuga: 1')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (45, 9, '2026-06-17 20:00:00.000000', 'creacion', 'Pedido creado por María García.\nEquipos:\n- Centrífuga: 1')`);
    // Recursos agregados durante evaluacion (PRs 30-40)
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (46, 1, '2026-06-17 17:00:00.000000', 'cambio_recursos', 'Recursos agregados durante evaluación:\n- Microscopio: 2\n- Tubos de ensayo: 10\n- Hidróxido de sodio: 1')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (47, 2, '2026-06-17 17:13:00.000000', 'cambio_recursos', 'Recursos agregados durante evaluación:\n- Centrífuga: 1\n- Pipetas: 20\n- Ácido sulfúrico: 2.5')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (48, 4, '2026-06-17 18:40:00.000000', 'cambio_recursos', 'Recursos agregados durante evaluación:\n- Centrífuga: 1')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (49, 5, '2026-06-17 19:39:35.000000', 'cambio_recursos', 'Recursos agregados durante evaluación:\n- Centrífuga: 1')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (50, 6, '2026-06-17 19:54:45.000000', 'cambio_recursos', 'Recursos agregados durante evaluación:\n- Centrífuga: 1\n- Vasos de precipitado: 10')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (51, 7, '2026-06-17 19:55:45.000000', 'cambio_recursos', 'Recursos agregados durante evaluación:\n- Centrífuga: 1')`);
    // Pedido 8: flujo completo
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (52, 8, '2026-06-17 20:00:00.000000', 'cambio_estado_en_curso', 'Estado cambiado de Pendiente → En Curso.')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (53, 8, '2026-06-17 20:02:00.000000', 'cambio_estado_aceptado', 'Estado cambiado de En Curso → Aceptado.')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (54, 8, '2026-06-17 20:02:00.000000', 'cambio_estado_aceptado', 'Pedido aprobado. Stock actualizado automáticamente.')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (55, 8, '2026-06-17 20:02:02.000000', 'creacion_tarea', '2 tareas de preparación generadas automáticamente.')`);
    // Pedido 9: flujo completo
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (56, 9, '2026-06-17 20:00:00.000000', 'cambio_estado_en_curso', 'Estado cambiado de Pendiente → En Curso.')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (57, 9, '2026-06-17 20:04:00.000000', 'cambio_estado_aceptado', 'Estado cambiado de En Curso → Aceptado.')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (58, 9, '2026-06-17 20:04:00.000000', 'cambio_estado_aceptado', 'Pedido aprobado. Stock actualizado automáticamente.')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (59, 9, '2026-06-17 20:04:02.000000', 'creacion_tarea', '2 tareas de preparación generadas automáticamente.')`);
    // Pedido 10: flujo completo
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (60, 10, '2026-06-18 08:00:00.000000', 'creacion', 'Pedido creado por María García.\nEquipos:\n- Centrífuga: 1')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (61, 10, '2026-06-18 08:01:00.000000', 'cambio_estado_en_curso', 'Estado cambiado de Pendiente → En Curso.')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (62, 10, '2026-06-18 08:02:00.000000', 'cambio_estado_aceptado', 'Estado cambiado de En Curso → Aceptado.')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (63, 10, '2026-06-18 08:02:00.000000', 'cambio_estado_aceptado', 'Pedido aprobado. Stock actualizado automáticamente.')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (64, 10, '2026-06-18 08:02:02.000000', 'creacion_tarea', '2 tareas de preparación generadas automáticamente.')`);
    // Pedido 11: flujo completo
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (65, 11, '2026-06-19 14:00:00.000000', 'creacion', 'Pedido creado por María García.\nEquipos:\n- Centrífuga: 1')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (66, 11, '2026-06-19 14:01:00.000000', 'cambio_estado_en_curso', 'Estado cambiado de Pendiente → En Curso.')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (67, 11, '2026-06-19 14:02:00.000000', 'cambio_estado_aceptado', 'Estado cambiado de En Curso → Aceptado.')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (68, 11, '2026-06-19 14:02:00.000000', 'cambio_estado_aceptado', 'Pedido aprobado. Stock actualizado automáticamente.')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (69, 11, '2026-06-19 14:02:02.000000', 'creacion_tarea', '2 tareas de preparación generadas automáticamente.')`);
    // Pedido 12: flujo completo
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (70, 12, '2026-06-20 11:30:00.000000', 'creacion', 'Pedido creado por María García.\nEquipos:\n- Centrífuga: 1')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (71, 12, '2026-06-20 11:31:00.000000', 'cambio_estado_en_curso', 'Estado cambiado de Pendiente → En Curso.')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (72, 12, '2026-06-20 11:32:00.000000', 'cambio_estado_aceptado', 'Estado cambiado de En Curso → Aceptado.')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (73, 12, '2026-06-20 11:32:00.000000', 'cambio_estado_aceptado', 'Pedido aprobado. Stock actualizado automáticamente.')`);
    await queryRunner.query(`INSERT INTO historial_pedido (id, "pedidoId", fecha, "tipoCambio", descripcion) VALUES (74, 12, '2026-06-20 11:32:02.000000', 'creacion_tarea', '2 tareas de preparación generadas automáticamente.')`);
    console.log('Historial de pedidos created');

    // ============================================================
    // TAREA
    // ============================================================
    await queryRunner.query(`INSERT INTO tarea (id, "pedidoId", descripcion, estado, "creadoEn", "actualizadoEn", "recursoId", tipo) VALUES (1, 2, 'Recoger de Sala de Cultivo Celular (IE 02) (Gratuidad Universitaria) Microscopio (2 unidades)', 'pendiente', '2026-06-17 17:15:26.176586', '2026-06-17 17:15:26.176586', 1, 'pre-clase')`);
    await queryRunner.query(`INSERT INTO tarea (id, "pedidoId", descripcion, estado, "creadoEn", "actualizadoEn", "recursoId", tipo) VALUES (2, 2, 'Preparar Hidróxido de sodio (1 kg)', 'pendiente', '2026-06-17 17:15:26.176586', '2026-06-17 17:15:26.176586', 13, 'pre-clase')`);
    await queryRunner.query(`INSERT INTO tarea (id, "pedidoId", descripcion, estado, "creadoEn", "actualizadoEn", "recursoId", tipo) VALUES (3, 2, 'Devolver Microscopio (2 unidades) a Sala de Cultivo Celular (IE 02) (Gratuidad Universitaria)', 'pendiente', '2026-06-17 17:15:26.176586', '2026-06-17 17:15:26.176586', 1, 'post-clase')`);
    await queryRunner.query(`INSERT INTO tarea (id, "pedidoId", descripcion, estado, "creadoEn", "actualizadoEn", "recursoId", tipo) VALUES (4, 1, 'Recoger de Sala de Cultivo Celular (IE 02) (Gratuidad Universitaria) Centrífuga (1 unidades)', 'completada', '2026-06-17 17:42:59.709055', '2026-06-17 18:16:33.022002', 4, 'pre-clase')`);
    await queryRunner.query(`INSERT INTO tarea (id, "pedidoId", descripcion, estado, "creadoEn", "actualizadoEn", "recursoId", tipo) VALUES (5, 1, 'Recoger Pipetas (16 unidades) del deposito de Edificio Malvinas Argentinas', 'completada', '2026-06-17 17:42:59.709055', '2026-06-17 18:16:33.022002', 6, 'pre-clase')`);
    await queryRunner.query(`INSERT INTO tarea (id, "pedidoId", descripcion, estado, "creadoEn", "actualizadoEn", "recursoId", tipo) VALUES (6, 1, 'Preparar Ácido sulfúrico (2.5 litros)', 'completada', '2026-06-17 17:42:59.709055', '2026-06-17 18:16:33.022002', 12, 'pre-clase')`);
    await queryRunner.query(`INSERT INTO tarea (id, "pedidoId", descripcion, estado, "creadoEn", "actualizadoEn", "recursoId", tipo) VALUES (7, 1, 'Devolver Centrífuga (1 unidades) a Sala de Cultivo Celular (IE 02) (Gratuidad Universitaria)', 'completada', '2026-06-17 17:42:59.709055', '2026-06-17 18:16:33.022002', 4, 'post-clase')`);
    await queryRunner.query(`INSERT INTO tarea (id, "pedidoId", descripcion, estado, "creadoEn", "actualizadoEn", "recursoId", tipo) VALUES (8, 1, 'Devolver Pipetas (16 unidades) del deposito de Edificio Malvinas Argentinas', 'completada', '2026-06-17 17:42:59.709055', '2026-06-17 18:16:33.022002', 6, 'post-clase')`);
    await queryRunner.query(`INSERT INTO tarea (id, "pedidoId", descripcion, estado, "creadoEn", "actualizadoEn", "recursoId", tipo) VALUES (9, 4, 'Recoger de Sala de Cultivo Celular (IE 02) (Gratuidad Universitaria) Espectrofotómetro (1 unidades)', 'completada', '2026-06-17 18:42:31.654864', '2026-06-17 18:48:44.260195', 3, 'pre-clase')`);
    await queryRunner.query(`INSERT INTO tarea (id, "pedidoId", descripcion, estado, "creadoEn", "actualizadoEn", tipo) VALUES (10, 4, 'Recoger Placas de Petri (4 unidades) del deposito de Gratuidad Universitaria', 'completada', '2026-06-17 18:42:31.654864', '2026-06-17 18:48:44.260195', 'pre-clase')`);
    await queryRunner.query(`INSERT INTO tarea (id, "pedidoId", descripcion, estado, "creadoEn", "actualizadoEn", "recursoId", tipo) VALUES (11, 4, 'Recoger Vasos de precipitado (9 unidades) del deposito de Edificio Malvinas Argentinas', 'completada', '2026-06-17 18:42:31.654864', '2026-06-17 18:48:44.260195', 9, 'pre-clase')`);
    await queryRunner.query(`INSERT INTO tarea (id, "pedidoId", descripcion, estado, "creadoEn", "actualizadoEn", "recursoId", tipo) VALUES (12, 4, 'Preparar Ácido sulfúrico (2 litros)', 'completada', '2026-06-17 18:42:31.654864', '2026-06-17 18:48:44.260195', 12, 'pre-clase')`);
    await queryRunner.query(`INSERT INTO tarea (id, "pedidoId", descripcion, estado, "creadoEn", "actualizadoEn", "recursoId", tipo) VALUES (13, 4, 'Devolver Espectrofotómetro (1 unidades) a Sala de Cultivo Celular (IE 02) (Gratuidad Universitaria)', 'completada', '2026-06-17 18:42:31.654864', '2026-06-17 18:48:44.260195', 3, 'post-clase')`);
    await queryRunner.query(`INSERT INTO tarea (id, "pedidoId", descripcion, estado, "creadoEn", "actualizadoEn", "recursoId", tipo) VALUES (14, 4, 'Devolver Vasos de precipitado (9 unidades) del deposito de Edificio Malvinas Argentinas', 'completada', '2026-06-17 18:42:31.654864', '2026-06-17 18:48:44.260195', 9, 'post-clase')`);
    await queryRunner.query(`INSERT INTO tarea (id, "pedidoId", descripcion, estado, "creadoEn", "actualizadoEn", "recursoId", tipo) VALUES (15, 5, 'Recoger de Laboratorio de Ciencias Naturales (IE 01) (Edificio Malvinas Argentinas) Microscopio (2 unidades)', 'pendiente', '2026-06-17 19:40:05.237008', '2026-06-17 19:40:05.237008', 1, 'pre-clase')`);
    await queryRunner.query(`INSERT INTO tarea (id, "pedidoId", descripcion, estado, "creadoEn", "actualizadoEn", "recursoId", tipo) VALUES (16, 5, 'Recoger Matraces Erlenmeyer (20 unidades) del deposito de Edificio Malvinas Argentinas', 'pendiente', '2026-06-17 19:40:05.237008', '2026-06-17 19:40:05.237008', 10, 'pre-clase')`);
    await queryRunner.query(`INSERT INTO tarea (id, "pedidoId", descripcion, estado, "creadoEn", "actualizadoEn", "recursoId", tipo) VALUES (17, 5, 'Recoger Cloruro de sodio (6 kg) del deposito de Edificio Malvinas Argentinas', 'pendiente', '2026-06-17 19:40:05.237008', '2026-06-17 19:40:05.237008', 11, 'pre-clase')`);
    await queryRunner.query(`INSERT INTO tarea (id, "pedidoId", descripcion, estado, "creadoEn", "actualizadoEn", "recursoId", tipo) VALUES (18, 5, 'Devolver Microscopio (2 unidades) a Laboratorio de Ciencias Naturales (IE 01) (Edificio Malvinas Argentinas)', 'pendiente', '2026-06-17 19:40:05.237008', '2026-06-17 19:40:05.237008', 1, 'post-clase')`);
    await queryRunner.query(`INSERT INTO tarea (id, "pedidoId", descripcion, estado, "creadoEn", "actualizadoEn", "recursoId", tipo) VALUES (19, 5, 'Devolver Matraces Erlenmeyer (20 unidades) del deposito de Edificio Malvinas Argentinas', 'pendiente', '2026-06-17 19:40:05.237008', '2026-06-17 19:40:05.237008', 10, 'post-clase')`);
    await queryRunner.query(`INSERT INTO tarea (id, "pedidoId", descripcion, estado, "creadoEn", "actualizadoEn", "recursoId", tipo) VALUES (20, 7, 'Recoger de Laboratorio de Ciencias Naturales (IE 01) (Edificio Malvinas Argentinas) Balanza analítica (2 unidades)', 'pendiente', '2026-06-17 19:56:06.00816', '2026-06-17 19:56:06.00816', 2, 'pre-clase')`);
    await queryRunner.query(`INSERT INTO tarea (id, "pedidoId", descripcion, estado, "creadoEn", "actualizadoEn", tipo) VALUES (21, 7, 'Recoger Tubos de ensayo (41 unidades) del deposito de Edificio Malvinas Argentinas', 'pendiente', '2026-06-17 19:56:06.00816', '2026-06-17 19:56:06.00816', 'pre-clase')`);
    await queryRunner.query(`INSERT INTO tarea (id, "pedidoId", descripcion, estado, "creadoEn", "actualizadoEn", "recursoId", tipo) VALUES (22, 7, 'Recoger Etanol (3 litros) del deposito de Edificio Malvinas Argentinas', 'pendiente', '2026-06-17 19:56:06.00816', '2026-06-17 19:56:06.00816', 14, 'pre-clase')`);
    await queryRunner.query(`INSERT INTO tarea (id, "pedidoId", descripcion, estado, "creadoEn", "actualizadoEn", "recursoId", tipo) VALUES (23, 7, 'Devolver Balanza analítica (2 unidades) a Laboratorio de Ciencias Naturales (IE 01) (Edificio Malvinas Argentinas)', 'pendiente', '2026-06-17 19:56:06.00816', '2026-06-17 19:56:06.00816', 2, 'post-clase')`);
    await queryRunner.query(`INSERT INTO tarea (id, "pedidoId", descripcion, estado, "creadoEn", "actualizadoEn", "recursoId", tipo) VALUES (24, 6, 'Recoger de Sala de Cultivo Celular (IE 02) (Gratuidad Universitaria) Espectrofotómetro (2 unidades)', 'pendiente', '2026-06-17 19:56:16.334599', '2026-06-17 19:56:16.334599', 3, 'pre-clase')`);
    await queryRunner.query(`INSERT INTO tarea (id, "pedidoId", descripcion, estado, "creadoEn", "actualizadoEn", "recursoId", tipo) VALUES (25, 6, 'Recoger de Sala de Cultivo Celular (IE 02) (Gratuidad Universitaria) Microscopio (3 unidades)', 'pendiente', '2026-06-17 19:56:16.334599', '2026-06-17 19:56:16.334599', 1, 'pre-clase')`);
    await queryRunner.query(`INSERT INTO tarea (id, "pedidoId", descripcion, estado, "creadoEn", "actualizadoEn", tipo) VALUES (26, 6, 'Recoger Tubos de ensayo (18 unidades) del deposito de Edificio Malvinas Argentinas', 'pendiente', '2026-06-17 19:56:16.334599', '2026-06-17 19:56:16.334599', 'pre-clase')`);
    await queryRunner.query(`INSERT INTO tarea (id, "pedidoId", descripcion, estado, "creadoEn", "actualizadoEn", "recursoId", tipo) VALUES (27, 6, 'Recoger Etanol (4 litros) del deposito de Edificio Malvinas Argentinas', 'pendiente', '2026-06-17 19:56:16.334599', '2026-06-17 19:56:16.334599', 14, 'pre-clase')`);
    await queryRunner.query(`INSERT INTO tarea (id, "pedidoId", descripcion, estado, "creadoEn", "actualizadoEn", "recursoId", tipo) VALUES (28, 6, 'Recoger Cloruro de sodio (1 kg) del deposito de Edificio Malvinas Argentinas', 'pendiente', '2026-06-17 19:56:16.334599', '2026-06-17 19:56:16.334599', 11, 'pre-clase')`);
    await queryRunner.query(`INSERT INTO tarea (id, "pedidoId", descripcion, estado, "creadoEn", "actualizadoEn", "recursoId", tipo) VALUES (29, 6, 'Devolver Espectrofotómetro (2 unidades) a Sala de Cultivo Celular (IE 02) (Gratuidad Universitaria)', 'pendiente', '2026-06-17 19:56:16.334599', '2026-06-17 19:56:16.334599', 3, 'post-clase')`);
    await queryRunner.query(`INSERT INTO tarea (id, "pedidoId", descripcion, estado, "creadoEn", "actualizadoEn", "recursoId", tipo) VALUES (30, 6, 'Devolver Microscopio (3 unidades) a Sala de Cultivo Celular (IE 02) (Gratuidad Universitaria)', 'pendiente', '2026-06-17 19:56:16.334599', '2026-06-17 19:56:16.334599', 1, 'post-clase')`);
    await queryRunner.query(`INSERT INTO tarea (id, "pedidoId", descripcion, estado, "creadoEn", "actualizadoEn", "recursoId", tipo) VALUES (31, 7, 'Recoger Vasos de precipitado (10 unidades) del deposito de Edificio Malvinas Argentinas', 'pendiente', '2026-06-19 07:00:00.000000', '2026-06-19 07:00:00.000000', 9, 'pre-clase')`);
    await queryRunner.query(`INSERT INTO tarea (id, "pedidoId", descripcion, estado, "creadoEn", "actualizadoEn", "recursoId", tipo) VALUES (32, 7, 'Devolver Vasos de precipitado (10 unidades) del deposito de Edificio Malvinas Argentinas', 'pendiente', '2026-06-19 07:00:00.000000', '2026-06-19 07:00:00.000000', 9, 'post-clase')`);
    await queryRunner.query(`INSERT INTO tarea (id, "pedidoId", descripcion, estado, "creadoEn", "actualizadoEn", "recursoId", tipo) VALUES (33, 7, 'Recoger Pipetas (16 unidades) del deposito de Edificio Malvinas Argentinas', 'pendiente', '2026-06-19 07:00:00.000000', '2026-06-19 07:00:00.000000', 6, 'pre-clase')`);
    await queryRunner.query(`INSERT INTO tarea (id, "pedidoId", descripcion, estado, "creadoEn", "actualizadoEn", "recursoId", tipo) VALUES (34, 7, 'Devolver Pipetas (16 unidades) del deposito de Edificio Malvinas Argentinas', 'pendiente', '2026-06-19 07:00:00.000000', '2026-06-19 07:00:00.000000', 6, 'post-clase')`);
    // Tareas de sustancias básicas para reactivos con preparación
    await queryRunner.query(`INSERT INTO tarea (id, "pedidoId", descripcion, estado, "creadoEn", "actualizadoEn", "recursoId", tipo) VALUES (35, 1, 'Recoger Agua destilada (1.25 litros) del deposito de Edificio Malvinas Argentinas', 'completada', '2026-06-17 17:42:59.709055', '2026-06-17 18:16:33.022002', 15, 'pre-clase')`);
    await queryRunner.query(`INSERT INTO tarea (id, "pedidoId", descripcion, estado, "creadoEn", "actualizadoEn", "recursoId", tipo) VALUES (36, 1, 'Recoger Solución buffer pH 7 (1.25 litros) del deposito de Edificio Malvinas Argentinas', 'completada', '2026-06-17 17:42:59.709055', '2026-06-17 18:16:33.022002', 16, 'pre-clase')`);
    await queryRunner.query(`INSERT INTO tarea (id, "pedidoId", descripcion, estado, "creadoEn", "actualizadoEn", "recursoId", tipo) VALUES (37, 2, 'Recoger Agua destilada (0.5 litros) del deposito de Edificio Malvinas Argentinas', 'pendiente', '2026-06-17 17:15:26.176586', '2026-06-17 17:15:26.176586', 15, 'pre-clase')`);
    await queryRunner.query(`INSERT INTO tarea (id, "pedidoId", descripcion, estado, "creadoEn", "actualizadoEn", "recursoId", tipo) VALUES (38, 4, 'Recoger Agua destilada (1 litros) del deposito de Edificio Malvinas Argentinas', 'completada', '2026-06-17 18:42:31.654864', '2026-06-17 18:48:44.260195', 15, 'pre-clase')`);
    await queryRunner.query(`INSERT INTO tarea (id, "pedidoId", descripcion, estado, "creadoEn", "actualizadoEn", "recursoId", tipo) VALUES (39, 4, 'Recoger Solución buffer pH 7 (1 litros) del deposito de Edificio Malvinas Argentinas', 'completada', '2026-06-17 18:42:31.654864', '2026-06-17 18:48:44.260195', 16, 'pre-clase')`);
    // Pedido 8: Centrifuga pre/post
    await queryRunner.query(`INSERT INTO tarea (id, "pedidoId", descripcion, estado, "creadoEn", "actualizadoEn", "recursoId", tipo) VALUES (40, 8, 'Recoger de Unidad de Laboratorio (MA-007) (Edificio Malvinas Argentinas) Centrífuga (1 unidades)', 'pendiente', '2026-06-17 20:02:02.000000', '2026-06-17 20:02:02.000000', 4, 'pre-clase')`);
    await queryRunner.query(`INSERT INTO tarea (id, "pedidoId", descripcion, estado, "creadoEn", "actualizadoEn", "recursoId", tipo) VALUES (41, 8, 'Devolver Centrífuga (1 unidades) a Unidad de Laboratorio (MA-007) (Edificio Malvinas Argentinas)', 'pendiente', '2026-06-17 20:02:02.000000', '2026-06-17 20:02:02.000000', 4, 'post-clase')`);

    // Pedido 9: Centrifuga pre/post
    await queryRunner.query(`INSERT INTO tarea (id, "pedidoId", descripcion, estado, "creadoEn", "actualizadoEn", "recursoId", tipo) VALUES (42, 9, 'Recoger de Unidad de Laboratorio (MA-007) (Edificio Malvinas Argentinas) Centrífuga (1 unidades)', 'pendiente', '2026-06-17 20:04:02.000000', '2026-06-17 20:04:02.000000', 4, 'pre-clase')`);
    await queryRunner.query(`INSERT INTO tarea (id, "pedidoId", descripcion, estado, "creadoEn", "actualizadoEn", "recursoId", tipo) VALUES (43, 9, 'Devolver Centrífuga (1 unidades) a Unidad de Laboratorio (MA-007) (Edificio Malvinas Argentinas)', 'pendiente', '2026-06-17 20:04:02.000000', '2026-06-17 20:04:02.000000', 4, 'post-clase')`);

    // Pedido 10: Centrifuga pre/post
    await queryRunner.query(`INSERT INTO tarea (id, "pedidoId", descripcion, estado, "creadoEn", "actualizadoEn", "recursoId", tipo) VALUES (44, 10, 'Recoger de Unidad de Laboratorio (MA-007) (Edificio Malvinas Argentinas) Centrífuga (1 unidades)', 'pendiente', '2026-06-18 08:02:02.000000', '2026-06-18 08:02:02.000000', 4, 'pre-clase')`);
    await queryRunner.query(`INSERT INTO tarea (id, "pedidoId", descripcion, estado, "creadoEn", "actualizadoEn", "recursoId", tipo) VALUES (45, 10, 'Devolver Centrífuga (1 unidades) a Unidad de Laboratorio (MA-007) (Edificio Malvinas Argentinas)', 'pendiente', '2026-06-18 08:02:02.000000', '2026-06-18 08:02:02.000000', 4, 'post-clase')`);

    // Pedido 11: Centrifuga pre/post
    await queryRunner.query(`INSERT INTO tarea (id, "pedidoId", descripcion, estado, "creadoEn", "actualizadoEn", "recursoId", tipo) VALUES (46, 11, 'Recoger de Unidad de Laboratorio (MA-007) (Edificio Malvinas Argentinas) Centrífuga (1 unidades)', 'pendiente', '2026-06-19 14:02:02.000000', '2026-06-19 14:02:02.000000', 4, 'pre-clase')`);
    await queryRunner.query(`INSERT INTO tarea (id, "pedidoId", descripcion, estado, "creadoEn", "actualizadoEn", "recursoId", tipo) VALUES (47, 11, 'Devolver Centrífuga (1 unidades) a Unidad de Laboratorio (MA-007) (Edificio Malvinas Argentinas)', 'pendiente', '2026-06-19 14:02:02.000000', '2026-06-19 14:02:02.000000', 4, 'post-clase')`);
    // Pedido 12: Centrífuga pre/post
    await queryRunner.query(`INSERT INTO tarea (id, "pedidoId", descripcion, estado, "creadoEn", "actualizadoEn", "recursoId", tipo) VALUES (48, 12, 'Recoger de Unidad de Laboratorio (MA-007) (Edificio Malvinas Argentinas) Centrífuga (1 unidades)', 'pendiente', '2026-06-20 11:32:02.000000', '2026-06-20 11:32:02.000000', 4, 'pre-clase')`);
    await queryRunner.query(`INSERT INTO tarea (id, "pedidoId", descripcion, estado, "creadoEn", "actualizadoEn", "recursoId", tipo) VALUES (49, 12, 'Devolver Centrífuga (1 unidades) a Unidad de Laboratorio (MA-007) (Edificio Malvinas Argentinas)', 'pendiente', '2026-06-20 11:32:02.000000', '2026-06-20 11:32:02.000000', 4, 'post-clase')`);
    console.log('Tareas created');

    // ============================================================
    // RESERVA_LABORATORIO
    // ============================================================
    await queryRunner.query(`INSERT INTO reserva_laboratorio (id, "pedidoId", "laboratorioId", fecha, jornada) VALUES (1, 1, 3, '2026-06-17', 'Tarde')`);
    await queryRunner.query(`INSERT INTO reserva_laboratorio (id, "pedidoId", "laboratorioId", fecha, jornada) VALUES (2, 2, 3, '2026-06-20', 'Tarde')`);
    await queryRunner.query(`INSERT INTO reserva_laboratorio (id, "pedidoId", "laboratorioId", fecha, jornada) VALUES (3, 4, 3, '2026-06-17', 'Noche')`);
    await queryRunner.query(`INSERT INTO reserva_laboratorio (id, "pedidoId", "laboratorioId", fecha, jornada) VALUES (4, 5, 1, '2026-06-18', 'Tarde')`);
    await queryRunner.query(`INSERT INTO reserva_laboratorio (id, "pedidoId", "laboratorioId", fecha, jornada) VALUES (5, 7, 2, '2026-06-19', 'Tarde')`);
    await queryRunner.query(`INSERT INTO reserva_laboratorio (id, "pedidoId", "laboratorioId", fecha, jornada) VALUES (6, 6, 3, '2026-06-19', 'Mañana')`);
    await queryRunner.query(`INSERT INTO reserva_laboratorio (id, "pedidoId", "laboratorioId", fecha, jornada) VALUES (7, 8, 3, '2026-06-18', 'Mañana')`);
    await queryRunner.query(`INSERT INTO reserva_laboratorio (id, "pedidoId", "laboratorioId", fecha, jornada) VALUES (8, 9, 3, '2026-06-18', 'Tarde')`);
    await queryRunner.query(`INSERT INTO reserva_laboratorio (id, "pedidoId", "laboratorioId", fecha, jornada) VALUES (9, 10, 3, '2026-06-18', 'Tarde')`);
    await queryRunner.query(`INSERT INTO reserva_laboratorio (id, "pedidoId", "laboratorioId", fecha, jornada) VALUES (10, 11, 3, '2026-06-19', 'Tarde')`);
    await queryRunner.query(`INSERT INTO reserva_laboratorio (id, "pedidoId", "laboratorioId", fecha, jornada) VALUES (11, 12, 3, '2026-06-20', 'Tarde')`);
    console.log('Reservas laboratorio created');

    // ============================================================
    // RESERVA_RECURSO
    // ============================================================
    await queryRunner.query(`INSERT INTO reserva_recurso (id, "pedidoId", "recursoId", cantidad, fecha, jornada) VALUES (1, 1, 6, 16, '2026-06-17', 'Tarde')`);
    await queryRunner.query(`INSERT INTO reserva_recurso (id, "pedidoId", "recursoId", cantidad, fecha, jornada) VALUES (2, 1, 12, 2.5, '2026-06-17', 'Tarde')`);
    await queryRunner.query(`INSERT INTO reserva_recurso (id, "pedidoId", "recursoId", cantidad, fecha, jornada) VALUES (3, 2, 7, 10, '2026-06-20', 'Tarde')`);
    await queryRunner.query(`INSERT INTO reserva_recurso (id, "pedidoId", "recursoId", cantidad, fecha, jornada) VALUES (4, 2, 13, 1, '2026-06-20', 'Tarde')`);
    await queryRunner.query(`INSERT INTO reserva_recurso (id, "pedidoId", "recursoId", cantidad, fecha, jornada) VALUES (5, 4, 8, 4, '2026-06-17', 'Noche')`);
    await queryRunner.query(`INSERT INTO reserva_recurso (id, "pedidoId", "recursoId", cantidad, fecha, jornada) VALUES (6, 4, 9, 9, '2026-06-17', 'Noche')`);
    await queryRunner.query(`INSERT INTO reserva_recurso (id, "pedidoId", "recursoId", cantidad, fecha, jornada) VALUES (7, 4, 12, 2, '2026-06-17', 'Noche')`);
    await queryRunner.query(`INSERT INTO reserva_recurso (id, "pedidoId", "recursoId", cantidad, fecha, jornada) VALUES (8, 5, 10, 20, '2026-06-18', 'Tarde')`);
    await queryRunner.query(`INSERT INTO reserva_recurso (id, "pedidoId", "recursoId", cantidad, fecha, jornada) VALUES (9, 5, 11, 6, '2026-06-18', 'Tarde')`);
    await queryRunner.query(`INSERT INTO reserva_recurso (id, "pedidoId", "recursoId", cantidad, fecha, jornada) VALUES (10, 7, 7, 41, '2026-06-19', 'Tarde')`);
    await queryRunner.query(`INSERT INTO reserva_recurso (id, "pedidoId", "recursoId", cantidad, fecha, jornada) VALUES (11, 7, 14, 3, '2026-06-19', 'Tarde')`);
    await queryRunner.query(`INSERT INTO reserva_recurso (id, "pedidoId", "recursoId", cantidad, fecha, jornada) VALUES (12, 6, 7, 18, '2026-06-19', 'Mañana')`);
    await queryRunner.query(`INSERT INTO reserva_recurso (id, "pedidoId", "recursoId", cantidad, fecha, jornada) VALUES (13, 6, 14, 4, '2026-06-19', 'Mañana')`);
    await queryRunner.query(`INSERT INTO reserva_recurso (id, "pedidoId", "recursoId", cantidad, fecha, jornada) VALUES (14, 6, 11, 1, '2026-06-19', 'Mañana')`);
    await queryRunner.query(`INSERT INTO reserva_recurso (id, "pedidoId", "recursoId", cantidad, fecha, jornada) VALUES (15, 7, 9, 10, '2026-06-19', 'Tarde')`);
    await queryRunner.query(`INSERT INTO reserva_recurso (id, "pedidoId", "recursoId", cantidad, fecha, jornada) VALUES (16, 7, 6, 16, '2026-06-19', 'Tarde')`);
    // Reservas para recursos agregados durante evaluacion
    await queryRunner.query(`INSERT INTO reserva_recurso (id, "pedidoId", "recursoId", cantidad, fecha, jornada) VALUES (17, 1, 7, 10, '2026-06-17', 'Tarde')`);
    await queryRunner.query(`INSERT INTO reserva_recurso (id, "pedidoId", "recursoId", cantidad, fecha, jornada) VALUES (18, 1, 13, 1, '2026-06-17', 'Tarde')`);
    await queryRunner.query(`INSERT INTO reserva_recurso (id, "pedidoId", "recursoId", cantidad, fecha, jornada) VALUES (19, 2, 6, 20, '2026-06-20', 'Tarde')`);
    await queryRunner.query(`INSERT INTO reserva_recurso (id, "pedidoId", "recursoId", cantidad, fecha, jornada) VALUES (20, 2, 12, 2.5, '2026-06-20', 'Tarde')`);
    await queryRunner.query(`INSERT INTO reserva_recurso (id, "pedidoId", "recursoId", cantidad, fecha, jornada) VALUES (21, 6, 9, 10, '2026-06-19', 'Mañana')`);
    console.log('Reservas recurso created');

    // ============================================================
    // RESERVA_EQUIPO
    // ============================================================
    await queryRunner.query(`INSERT INTO reserva_equipo (id, "pedidoId", "equipoId", fecha, jornada) VALUES (1, 1, 13, '2026-06-17', 'Tarde')`);
    await queryRunner.query(`INSERT INTO reserva_equipo (id, "pedidoId", "equipoId", fecha, jornada) VALUES (2, 2, 5, '2026-06-20', 'Tarde')`);
    await queryRunner.query(`INSERT INTO reserva_equipo (id, "pedidoId", "equipoId", fecha, jornada) VALUES (3, 2, 6, '2026-06-20', 'Tarde')`);
    await queryRunner.query(`INSERT INTO reserva_equipo (id, "pedidoId", "equipoId", fecha, jornada) VALUES (4, 4, 12, '2026-06-17', 'Noche')`);
    await queryRunner.query(`INSERT INTO reserva_equipo (id, "pedidoId", "equipoId", fecha, jornada) VALUES (5, 5, 1, '2026-06-18', 'Tarde')`);
    await queryRunner.query(`INSERT INTO reserva_equipo (id, "pedidoId", "equipoId", fecha, jornada) VALUES (6, 5, 2, '2026-06-18', 'Tarde')`);
    await queryRunner.query(`INSERT INTO reserva_equipo (id, "pedidoId", "equipoId", fecha, jornada) VALUES (7, 7, 7, '2026-06-19', 'Tarde')`);
    await queryRunner.query(`INSERT INTO reserva_equipo (id, "pedidoId", "equipoId", fecha, jornada) VALUES (8, 7, 8, '2026-06-19', 'Tarde')`);
    await queryRunner.query(`INSERT INTO reserva_equipo (id, "pedidoId", "equipoId", fecha, jornada) VALUES (9, 6, 3, '2026-06-19', 'Mañana')`);
    await queryRunner.query(`INSERT INTO reserva_equipo (id, "pedidoId", "equipoId", fecha, jornada) VALUES (10, 6, 4, '2026-06-19', 'Mañana')`);
    await queryRunner.query(`INSERT INTO reserva_equipo (id, "pedidoId", "equipoId", fecha, jornada) VALUES (11, 6, 5, '2026-06-19', 'Mañana')`);
    await queryRunner.query(`INSERT INTO reserva_equipo (id, "pedidoId", "equipoId", fecha, jornada) VALUES (12, 6, 11, '2026-06-19', 'Mañana')`);
    await queryRunner.query(`INSERT INTO reserva_equipo (id, "pedidoId", "equipoId", fecha, jornada) VALUES (13, 6, 12, '2026-06-19', 'Mañana')`);
    // Reservas para equipos agregados durante evaluacion
    await queryRunner.query(`INSERT INTO reserva_equipo (id, "pedidoId", "equipoId", fecha, jornada) VALUES (16, 1, 5, '2026-06-17', 'Tarde')`);
    await queryRunner.query(`INSERT INTO reserva_equipo (id, "pedidoId", "equipoId", fecha, jornada) VALUES (17, 1, 6, '2026-06-17', 'Tarde')`);
    await queryRunner.query(`INSERT INTO reserva_equipo (id, "pedidoId", "equipoId", fecha, jornada) VALUES (18, 2, 13, '2026-06-20', 'Tarde')`);
    await queryRunner.query(`INSERT INTO reserva_equipo (id, "pedidoId", "equipoId", fecha, jornada) VALUES (19, 4, 13, '2026-06-17', 'Noche')`);
    await queryRunner.query(`INSERT INTO reserva_equipo (id, "pedidoId", "equipoId", fecha, jornada) VALUES (20, 5, 13, '2026-06-18', 'Tarde')`);
    await queryRunner.query(`INSERT INTO reserva_equipo (id, "pedidoId", "equipoId", fecha, jornada) VALUES (21, 6, 13, '2026-06-19', 'Mañana')`);
    await queryRunner.query(`INSERT INTO reserva_equipo (id, "pedidoId", "equipoId", fecha, jornada) VALUES (22, 7, 13, '2026-06-19', 'Tarde')`);
    await queryRunner.query(`INSERT INTO reserva_equipo (id, "pedidoId", "equipoId", fecha, jornada) VALUES (23, 10, 14, '2026-06-18', 'Tarde')`);
    await queryRunner.query(`INSERT INTO reserva_equipo (id, "pedidoId", "equipoId", fecha, jornada) VALUES (24, 11, 15, '2026-06-19', 'Tarde')`);
    await queryRunner.query(`INSERT INTO reserva_equipo (id, "pedidoId", "equipoId", fecha, jornada) VALUES (25, 12, 13, '2026-06-20', 'Tarde')`);
    console.log('Reservas equipo created');

// ============================================================
    // HISTORIAL_EQUIPOS
    // ============================================================
    await queryRunner.query(`INSERT INTO historial_equipos (id, "equipoId", "pedidoId", "estadoNuevo", tipo, comentario, "usosRestantes", "createdAt", "updatedAt") VALUES (1, 5, NULL, 'disponible', 'ingreso', 'Ingreso del equipo', 10, '2026-06-17 16:48:13.794381', '2026-06-17 16:48:13.794381')`);
    await queryRunner.query(`INSERT INTO historial_equipos (id, "equipoId", "pedidoId", "estadoNuevo", tipo, comentario, "usosRestantes", "createdAt", "updatedAt") VALUES (2, 6, NULL, 'disponible', 'ingreso', 'Ingreso del equipo', 10, '2026-06-17 16:48:13.807399', '2026-06-17 16:48:13.807399')`);
    await queryRunner.query(`INSERT INTO historial_equipos (id, "equipoId", "pedidoId", "estadoNuevo", tipo, comentario, "usosRestantes", "createdAt", "updatedAt") VALUES (3, 7, NULL, 'disponible', 'ingreso', 'Ingreso del equipo', 8, '2026-06-17 16:48:13.808653', '2026-06-17 16:48:13.808653')`);
    await queryRunner.query(`INSERT INTO historial_equipos (id, "equipoId", "pedidoId", "estadoNuevo", tipo, comentario, "usosRestantes", "createdAt", "updatedAt") VALUES (4, 8, NULL, 'disponible', 'ingreso', 'Ingreso del equipo', 8, '2026-06-17 16:48:13.809953', '2026-06-17 16:48:13.809953')`);
    await queryRunner.query(`INSERT INTO historial_equipos (id, "equipoId", "pedidoId", "estadoNuevo", tipo, comentario, "usosRestantes", "createdAt", "updatedAt") VALUES (5, 9, NULL, 'disponible', 'ingreso', 'Ingreso del equipo', 8, '2026-06-17 16:48:13.811053', '2026-06-17 16:48:13.811053')`);
    await queryRunner.query(`INSERT INTO historial_equipos (id, "equipoId", "pedidoId", "estadoNuevo", tipo, comentario, "usosRestantes", "createdAt", "updatedAt") VALUES (6, 10, NULL, 'disponible', 'ingreso', 'Ingreso del equipo', 8, '2026-06-17 16:48:13.811935', '2026-06-17 16:48:13.811935')`);
    await queryRunner.query(`INSERT INTO historial_equipos (id, "equipoId", "pedidoId", "estadoNuevo", tipo, comentario, "usosRestantes", "createdAt", "updatedAt") VALUES (7, 12, NULL, 'disponible', 'ingreso', 'Ingreso del equipo', 15, '2026-06-17 16:48:13.812777', '2026-06-17 16:48:13.812777')`);
    await queryRunner.query(`INSERT INTO historial_equipos (id, "equipoId", "pedidoId", "estadoNuevo", tipo, comentario, "usosRestantes", "createdAt", "updatedAt") VALUES (8, 19, NULL, 'disponible', 'ingreso', 'Ingreso del equipo', 10, '2026-06-17 16:48:13.813571', '2026-06-17 16:48:13.813571')`);
    await queryRunner.query(`INSERT INTO historial_equipos (id, "equipoId", "pedidoId", "estadoNuevo", tipo, comentario, "usosRestantes", "createdAt", "updatedAt") VALUES (9, 1, NULL, 'disponible', 'ingreso', 'Ingreso del equipo', 10, '2026-06-17 16:48:13.814341', '2026-06-17 16:48:13.814341')`);
    await queryRunner.query(`INSERT INTO historial_equipos (id, "equipoId", "pedidoId", "estadoNuevo", tipo, comentario, "usosRestantes", "createdAt", "updatedAt") VALUES (10, 2, NULL, 'disponible', 'ingreso', 'Ingreso del equipo', 10, '2026-06-17 16:48:13.81514', '2026-06-17 16:48:13.81514')`);
    await queryRunner.query(`INSERT INTO historial_equipos (id, "equipoId", "pedidoId", "estadoNuevo", tipo, comentario, "usosRestantes", "createdAt", "updatedAt") VALUES (11, 3, NULL, 'disponible', 'ingreso', 'Ingreso del equipo', 10, '2026-06-17 16:48:13.815924', '2026-06-17 16:48:13.815924')`);
    await queryRunner.query(`INSERT INTO historial_equipos (id, "equipoId", "pedidoId", "estadoNuevo", tipo, comentario, "usosRestantes", "createdAt", "updatedAt") VALUES (12, 4, NULL, 'disponible', 'ingreso', 'Ingreso del equipo', 10, '2026-06-17 16:48:13.816699', '2026-06-17 16:48:13.816699')`);
    await queryRunner.query(`INSERT INTO historial_equipos (id, "equipoId", "pedidoId", "estadoNuevo", tipo, comentario, "usosRestantes", "createdAt", "updatedAt") VALUES (13, 16, NULL, 'disponible', 'ingreso', 'Ingreso del equipo', 10, '2026-06-17 16:48:13.81749', '2026-06-17 16:48:13.81749')`);
    await queryRunner.query(`INSERT INTO historial_equipos (id, "equipoId", "pedidoId", "estadoNuevo", tipo, comentario, "usosRestantes", "createdAt", "updatedAt") VALUES (14, 17, NULL, 'disponible', 'ingreso', 'Ingreso del equipo', 10, '2026-06-17 16:48:13.818252', '2026-06-17 16:48:13.818252')`);
    await queryRunner.query(`INSERT INTO historial_equipos (id, "equipoId", "pedidoId", "estadoNuevo", tipo, comentario, "usosRestantes", "createdAt", "updatedAt") VALUES (15, 18, NULL, 'disponible', 'ingreso', 'Ingreso del equipo', 10, '2026-06-17 16:48:13.819025', '2026-06-17 16:48:13.819025')`);
    await queryRunner.query(`INSERT INTO historial_equipos (id, "equipoId", "pedidoId", "estadoNuevo", tipo, comentario, "usosRestantes", "createdAt", "updatedAt") VALUES (16, 11, NULL, 'disponible', 'ingreso', 'Ingreso del equipo', 15, '2026-06-17 16:48:13.819803', '2026-06-17 16:48:13.819803')`);
    await queryRunner.query(`INSERT INTO historial_equipos (id, "equipoId", "pedidoId", "estadoNuevo", tipo, comentario, "usosRestantes", "createdAt", "updatedAt") VALUES (17, 13, NULL, 'disponible', 'ingreso', 'Ingreso del equipo', 8, '2026-06-17 16:48:13.820663', '2026-06-17 16:48:13.820663')`);
    await queryRunner.query(`INSERT INTO historial_equipos (id, "equipoId", "pedidoId", "estadoNuevo", tipo, comentario, "usosRestantes", "createdAt", "updatedAt") VALUES (18, 14, NULL, 'disponible', 'ingreso', 'Ingreso del equipo', 8, '2026-06-17 16:48:13.821465', '2026-06-17 16:48:13.821465')`);
    await queryRunner.query(`INSERT INTO historial_equipos (id, "equipoId", "pedidoId", "estadoNuevo", tipo, comentario, "usosRestantes", "createdAt", "updatedAt") VALUES (19, 15, NULL, 'disponible', 'ingreso', 'Ingreso del equipo', 8, '2026-06-17 16:48:13.822234', '2026-06-17 16:48:13.822234')`);
    await queryRunner.query(`INSERT INTO historial_equipos (id, "equipoId", "pedidoId", "estadoNuevo", tipo, "usosRestantes", "createdAt", "updatedAt") VALUES (20, 13, 1, 'disponible', 'uso', 7, '2026-06-17 18:16:32.994527', '2026-06-17 18:16:32.994527')`);
    await queryRunner.query(`INSERT INTO historial_equipos (id, "equipoId", "pedidoId", "estadoNuevo", tipo, "usosRestantes", "createdAt", "updatedAt") VALUES (21, 12, 4, 'disponible', 'uso', 14, '2026-06-17 18:48:44.256098', '2026-06-17 18:48:44.256098')`);
    await queryRunner.query(`INSERT INTO historial_equipos (id, "equipoId", "pedidoId", "estadoNuevo", tipo, "usosRestantes", "createdAt", "updatedAt") VALUES (22, 13, 2, 'disponible', 'uso', 6, '2026-06-18 10:00:00.000000', '2026-06-18 10:00:00.000000')`);
    await queryRunner.query(`INSERT INTO historial_equipos (id, "equipoId", "pedidoId", "estadoNuevo", tipo, "usosRestantes", "createdAt", "updatedAt") VALUES (23, 13, 4, 'disponible', 'uso', 5, '2026-06-18 14:00:00.000000', '2026-06-18 14:00:00.000000')`);
    await queryRunner.query(`INSERT INTO historial_equipos (id, "equipoId", "pedidoId", "estadoNuevo", tipo, "usosRestantes", "createdAt", "updatedAt") VALUES (24, 13, 5, 'disponible', 'uso', 4, '2026-06-19 09:00:00.000000', '2026-06-19 09:00:00.000000')`);
    await queryRunner.query(`INSERT INTO historial_equipos (id, "equipoId", "pedidoId", "estadoNuevo", tipo, "usosRestantes", "createdAt", "updatedAt") VALUES (25, 13, 6, 'disponible', 'uso', 3, '2026-06-19 11:00:00.000000', '2026-06-19 11:00:00.000000')`);
    await queryRunner.query(`INSERT INTO historial_equipos (id, "equipoId", "pedidoId", "estadoNuevo", tipo, "usosRestantes", "createdAt", "updatedAt") VALUES (26, 13, 7, 'disponible', 'uso', 2, '2026-06-19 15:00:00.000000', '2026-06-19 15:00:00.000000')`);
    // Pedido 10: uso Centrífuga #14
    await queryRunner.query(`INSERT INTO historial_equipos (id, "equipoId", "pedidoId", "estadoNuevo", tipo, "usosRestantes", "createdAt", "updatedAt") VALUES (27, 14, 10, 'disponible', 'uso', 7, '2026-06-18 14:00:00.000000', '2026-06-18 14:00:00.000000')`);
    // Pedido 11: uso Centrífuga #15
    await queryRunner.query(`INSERT INTO historial_equipos (id, "equipoId", "pedidoId", "estadoNuevo", tipo, "usosRestantes", "createdAt", "updatedAt") VALUES (28, 15, 11, 'disponible', 'uso', 7, '2026-06-19 14:00:00.000000', '2026-06-19 14:00:00.000000')`);

    await queryRunner.query(`INSERT INTO historial_equipos (id, "equipoId", "pedidoId", "estadoNuevo", tipo, "usosRestantes", "createdAt", "updatedAt") VALUES (29, 13, 12, 'disponible', 'uso', 1, '2026-06-20 12:00:00.000000', '2026-06-20 12:00:00.000000')`);
    // Centrífugas #14 y #15: fuera de servicio tras uso
    await queryRunner.query(`INSERT INTO historial_equipos (id, "equipoId", "pedidoId", "estadoNuevo", tipo, comentario, "usosRestantes", "createdAt", "updatedAt") VALUES (30, 14, NULL, 'fuera_servicio', 'desperfecto', 'Equipo fuera de servicio', 7, '2026-06-20 10:00:00.000000', '2026-06-20 10:00:00.000000')`);
    await queryRunner.query(`INSERT INTO historial_equipos (id, "equipoId", "pedidoId", "estadoNuevo", tipo, comentario, "usosRestantes", "createdAt", "updatedAt") VALUES (31, 15, NULL, 'fuera_servicio', 'desperfecto', 'Equipo fuera de servicio', 7, '2026-06-20 10:00:00.000000', '2026-06-20 10:00:00.000000')`);
    console.log('Historial de equipos created');

    // ============================================================
    // SEQUENCE RESETS
    // ============================================================
await queryRunner.query(`SELECT pg_catalog.setval('public.docente_id_seq', 5, true)`);
    await queryRunner.query(`SELECT pg_catalog.setval('public.edificio_id_seq', 2, true)`);
    await queryRunner.query(`SELECT pg_catalog.setval('public.equipo_id_seq', 19, true)`);
    await queryRunner.query(`SELECT pg_catalog.setval('public.historial_equipos_id_seq', 31, true)`);
    await queryRunner.query(`SELECT pg_catalog.setval('public.historial_pedido_id_seq', 74, true)`);
    await queryRunner.query(`SELECT pg_catalog.setval('public.laboratorio_id_seq', 6, true)`);
    await queryRunner.query(`SELECT pg_catalog.setval('public.movimiento_stock_id_seq', 53, true)`);
    await queryRunner.query(`SELECT pg_catalog.setval('public.pedido_id_seq', 12, true)`);
    await queryRunner.query(`SELECT pg_catalog.setval('public.pedido_recurso_id_seq', 43, true)`);
    await queryRunner.query(`SELECT pg_catalog.setval('public.personal_mantenimiento_id_seq', 5, true)`);
    await queryRunner.query(`SELECT pg_catalog.setval('public.reactivo_sustancia_id_seq', 3, true)`);
    await queryRunner.query(`SELECT pg_catalog.setval('public.recurso_id_seq', 18, true)`);
    await queryRunner.query(`SELECT pg_catalog.setval('public.reserva_equipo_id_seq', 25, true)`);
    await queryRunner.query(`SELECT pg_catalog.setval('public.reserva_laboratorio_id_seq', 11, true)`);
    await queryRunner.query(`SELECT pg_catalog.setval('public.reserva_recurso_id_seq', 21, true)`);
    await queryRunner.query(`SELECT pg_catalog.setval('public.stock_id_seq', 23, true)`);
    await queryRunner.query(`SELECT pg_catalog.setval('public.tarea_id_seq', 49, true)`);
    await queryRunner.query(`SELECT pg_catalog.setval('public.tipo_recurso_id_seq', 4, true)`);
    await queryRunner.query(`SELECT pg_catalog.setval('public.usuarios_id_seq', 11, true)`);
    await queryRunner.query(`SELECT pg_catalog.setval('public.actividad_id_seq', 11, true)`);
    await queryRunner.query(`SELECT pg_catalog.setval('public.actividad_recurso_id_seq', 42, true)`);

    console.log('Seed completed!');
  } finally {
    await queryRunner.release();
    await dataSource.destroy();
  }
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
