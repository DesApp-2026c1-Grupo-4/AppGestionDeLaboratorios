import { DataSource } from 'typeorm';

const TARGET_MAP: Record<string, string> = {
  Pendiente: 'cambio_estado_pendiente',
  'En Curso': 'cambio_estado_en_curso',
  Aceptado: 'cambio_estado_aceptado',
  Rechazado: 'cambio_estado_rechazado',
};

function determinarTipo(descripcion: string): string | null {
  const match = descripcion.match(/→\s*(.+?)\./);
  if (match) {
    const target = match[1].trim();
    if (TARGET_MAP[target]) return TARGET_MAP[target];
    if (target.startsWith('Rechazado')) return 'cambio_estado_rechazado';
  }

  const lower = descripcion.toLowerCase();
  if (lower.includes('aprobado')) return 'cambio_estado_aceptado';
  if (lower.includes('rechazado')) return 'cambio_estado_rechazado';
  if (lower.includes('en curso')) return 'cambio_estado_en_curso';
  if (lower.includes('pendiente')) return 'cambio_estado_pendiente';

  return null;
}

async function migrate() {
  const dataSource = new DataSource({
    type: 'postgres',
    host: 'localhost',
    port: 5432,
    username: 'postgres',
    password: 'root',
    database: 'gestionlabs',
  });

  try {
    await dataSource.initialize();
    console.log('Conectado a gestionlabs');

    const rows = await dataSource.query(
      `SELECT id, descripcion FROM historial_pedido WHERE "tipoCambio" = 'cambio_estado'`,
    );

    console.log(`Encontrados ${rows.length} registros para migrar.`);

    let actualizados = 0;
    let noMapeados = 0;

    for (const row of rows) {
      const nuevoTipo = determinarTipo(row.descripcion);
      if (nuevoTipo) {
        await dataSource.query(
          'UPDATE historial_pedido SET "tipoCambio" = $1 WHERE id = $2',
          [nuevoTipo, row.id],
        );
        actualizados++;
        console.log(`  OK #${row.id}: "${row.descripcion}" → ${nuevoTipo}`);
      } else {
        noMapeados++;
        console.warn(`  ?? #${row.id}: no se pudo mapear "${row.descripcion}"`);
      }
    }

    console.log(`\nMigración completada: ${actualizados} actualizados, ${noMapeados} sin mapear.`);
  } finally {
    await dataSource.destroy();
  }
}

void migrate();
