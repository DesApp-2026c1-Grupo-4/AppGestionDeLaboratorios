import { DataSource } from 'typeorm';

async function fixSequences() {
  const dataSource = new DataSource({
    type: 'postgres',
    host: 'localhost',
    port: 5432,
    username: 'postgres',
    password: 'root',
    database: 'gestionlabs',
  });

  await dataSource.initialize();
  console.log('Conectado a gestionlabs');

  const sequences = [
    'actividad_id_seq',
    'docente_id_seq',
    'edificio_id_seq',
    'equipo_id_seq',
    'historial_equipos_id_seq',
    'historial_pedido_id_seq',
    'laboratorio_id_seq',
    'movimiento_stock_id_seq',
    'pedido_id_seq',
    'pedido_recurso_id_seq',
    'personal_mantenimiento_id_seq',
    'reactivo_sustancia_id_seq',
    'recurso_id_seq',
    'reserva_equipo_id_seq',
    'reserva_laboratorio_id_seq',
    'reserva_recurso_id_seq',
    'stock_id_seq',
    'tarea_id_seq',
    'tipo_recurso_id_seq',
    'usuarios_id_seq',
  ];

  for (const seq of sequences) {
    const tableName = seq.replace('_id_seq', '');

    try {
      await dataSource.query(
        `SELECT pg_catalog.setval('public.${seq}', COALESCE((SELECT MAX(id) FROM public.${tableName}), 1))`,
      );
      console.log(`  OK  ${seq}`);
    } catch (err) {
      console.error(`  ERR ${seq}: ${err instanceof Error ? err.message : err}`);
    }
  }

  await dataSource.destroy();
  console.log('Secuencias actualizadas correctamente');
}

fixSequences().catch((err) => {
  console.error(err);
  process.exit(1);
});
