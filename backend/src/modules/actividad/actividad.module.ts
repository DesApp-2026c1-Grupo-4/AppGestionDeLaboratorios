import {
  Module,
  MiddlewareConsumer,
  RequestMethod,
  Injectable,
} from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Actividad } from './actividad.entity';
import { ActividadRecurso } from './actividad-recurso.entity';
import { Laboratorio } from '../laboratorio/laboratorio.entity';
import { Recurso } from '../recurso/recurso.entity';
import { Equipo } from '../equipo/equipo.entity';
import { ActividadService } from './actividad.service';
import { ActividadController } from './actividad.controller';
import { StockModule } from '../stock/stock.module';
import { ValidateEntityExistsMiddleware } from '../../common/middlewares/validate-entity-exists.middleware';
import { ValidateForeignKeyMiddleware } from '../../common/middlewares/validate-foreign-key.middleware';

@Injectable()
export class ActividadExistsMiddleware extends ValidateEntityExistsMiddleware<Actividad> {
  constructor(
    @InjectRepository(Actividad) actividadRepository: Repository<Actividad>,
  ) {
    super(actividadRepository, 'Actividad');
  }
}

@Injectable()
export class ActividadLaboratorioIdMiddleware extends ValidateForeignKeyMiddleware<Laboratorio> {
  constructor(
    @InjectRepository(Laboratorio)
    laboratorioRepository: Repository<Laboratorio>,
  ) {
    super(laboratorioRepository, 'laboratorioId', 'Laboratorio');
  }
}

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Actividad,
      ActividadRecurso,
      Laboratorio,
      Recurso,
      Equipo,
    ]),
    StockModule,
  ],
  providers: [
    ActividadService,
    ActividadExistsMiddleware,
    ActividadLaboratorioIdMiddleware,
  ],
  controllers: [ActividadController],
  exports: [ActividadService],
})
export class ActividadModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(ActividadLaboratorioIdMiddleware)
      .forRoutes(
        { path: 'actividades', method: RequestMethod.POST },
        { path: 'actividades/:id', method: RequestMethod.PUT },
      )
      .apply(ActividadExistsMiddleware)
      .forRoutes(
        { path: 'actividades/:id', method: RequestMethod.PUT },
        { path: 'actividades/:id', method: RequestMethod.DELETE },
      );
  }
}
