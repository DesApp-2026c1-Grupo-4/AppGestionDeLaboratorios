import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DocenteModule } from './modules/docente/docente.module';
import { EdificioModule } from './modules/edificio/edificio.module';
import { LaboratorioModule } from './modules/laboratorio/laboratorio.module';
import { TipoRecursoModule } from './modules/tipo-recurso/tipo-recurso.module';
import { RecursoModule } from './modules/recurso/recurso.module';
import { PedidoModule } from './modules/pedido/pedido.module';
import { EquipoModule } from './modules/equipo/equipo.module';
import { StockModule } from './modules/stock/stock.module';
import { HistorialModule } from './modules/historial/historial.module';
import { TareaModule } from './modules/tarea/tarea.module';
import { ReservaModule } from './modules/reserva/reserva.module';
import { PersonalMantenimientoModule } from './modules/personal-mantenimiento/personal-mantenimiento.module';
import { UsuarioModule } from './modules/usuario/usuario.module';
import { AuthModule } from './modules/auth/auth.module';
import { HistorialEquipoModule } from './modules/historial-equipo/historial-equipo.module';
import { ReactivoSustanciaModule } from './modules/reactivo-sustancia/reactivo-sustancia.module';
import { ActividadModule } from './modules/actividad/actividad.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DATABASE_HOST || 'localhost',
      port: Number(process.env.DATABASE_PORT) || 5432,
      username: process.env.DATABASE_USER || 'postgres',
      password: process.env.DATABASE_PASSWORD || 'root',
      database: process.env.DATABASE_NAME || 'gestionlabs',
      ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : false,
      autoLoadEntities: true,
      synchronize: true,
    }),
    HistorialEquipoModule,
    AuthModule,
    UsuarioModule,
    DocenteModule,
    EdificioModule,
    LaboratorioModule,
    TipoRecursoModule,
    RecursoModule,
    PedidoModule,
    EquipoModule,
    StockModule,
    HistorialModule,
    TareaModule,
    ReservaModule,
    PersonalMantenimientoModule,
    ReactivoSustanciaModule,
    ActividadModule,
  ],
})
export class AppModule {}
