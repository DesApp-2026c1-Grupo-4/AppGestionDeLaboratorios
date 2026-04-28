import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DocenteModule } from './modules/docente/docente.module';
import { EdificioModule } from './modules/edificio/edificio.module';
import { LaboratorioModule } from './modules/laboratorio/laboratorio.module';
import { TipoRecursoModule } from './modules/tipo-recurso/tipo-recurso.module';
import { RecursoModule } from './modules/recurso/recurso.module';
import { PedidoModule } from './modules/pedido/pedido.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: 'root',
      database: 'gestionlabs',
      autoLoadEntities: true,
      synchronize: true,
    }),
    DocenteModule,
    EdificioModule,
    LaboratorioModule,
    TipoRecursoModule,
    RecursoModule,
    PedidoModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}