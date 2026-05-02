import { DataSource } from 'typeorm';

const dataSource = new DataSource({
  type: 'postgres',
  host: 'localhost',
  port: 5432,
  username: 'postgres',
  password: 'root',
  database: 'gestionlabs',
});

async function initDatabase() {
  try {
    await dataSource.initialize();
    console.log('Ya conectada a gestionLabs');
    await dataSource.destroy();
  } catch (error: unknown) {
    const err = error as { code?: string; detail?: string };
    if (err.code === '3D000' || err.detail?.includes('does not exist')) {
      console.log('Base de datos gestionlabs no existe. Creando...');
      const adminConn = new DataSource({
        type: 'postgres',
        host: 'localhost',
        port: 5432,
        username: 'postgres',
        password: 'root',
        database: 'postgres',
      });
      await adminConn.initialize();
      await adminConn.query('CREATE DATABASE gestionlabs');
      console.log('Base de datos gestionLabs creada');
      await adminConn.destroy();
    } else {
      throw error;
    }
  }
}

initDatabase();