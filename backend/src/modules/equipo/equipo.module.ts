import { Module, MiddlewareConsumer, RequestMethod, Injectable } from '@nestjs/common';
import { TypeOrmModule, InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Equipo } from './equipo.entity';
import { Recurso } from '../recurso/recurso.entity';
import { Laboratorio } from '../laboratorio/laboratorio.entity';
import { EquipoService } from './equipo.service';
import { EquipoController } from './equipo.controller';
import { ValidateEntityExistsMiddleware } from '../../common/middlewares/validate-entity-exists.middleware';
import { ValidateForeignKeyMiddleware } from '../../common/middlewares/validate-foreign-key.middleware';
import { ReservaModule } from '../reserva/reserva.module';

@Injectable()
export class EquiposExistsMiddleware extends ValidateEntityExistsMiddleware {
  constructor(
    @InjectRepository(Equipo) equipoRepository: Repository<Equipo>,
  ) {
    super(equipoRepository, 'Equipo');
  }
}

@Injectable()
export class EquipoRecursoIdMiddleware extends ValidateForeignKeyMiddleware {
  constructor(
    @InjectRepository(Recurso) recursoRepository: Repository<Recurso>,
  ) {
    super(recursoRepository, 'recursoId', 'Recurso');
  }
}

@Injectable()
export class EquipoLaboratorioIdMiddleware extends ValidateForeignKeyMiddleware {
  constructor(
    @InjectRepository(Laboratorio) laboratorioRepository: Repository<Laboratorio>,
  ) {
    super(laboratorioRepository, 'laboratorioId', 'Laboratorio');
  }
}

@Module({
  imports: [TypeOrmModule.forFeature([Equipo, Recurso, Laboratorio]), ReservaModule],
  providers: [
    EquipoService,
    EquiposExistsMiddleware,
    EquipoRecursoIdMiddleware,
    EquipoLaboratorioIdMiddleware,
  ],
  controllers: [EquipoController],
  exports: [EquipoService],
})
export class EquipoModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(EquipoRecursoIdMiddleware)
      .forRoutes(
        { path: 'equipos', method: RequestMethod.POST },
        { path: 'equipos/:id', method: RequestMethod.PUT },
      )
      .apply(EquipoLaboratorioIdMiddleware)
      .forRoutes(
        { path: 'equipos', method: RequestMethod.POST },
        { path: 'equipos/:id', method: RequestMethod.PUT },
      )
      .apply(EquiposExistsMiddleware)
      .exclude(
        { path: 'equipos/validar', method: RequestMethod.POST },
        { path: 'equipos/detallado', method: RequestMethod.GET },
        { path: 'equipos/edificio/:edificioId', method: RequestMethod.GET },
        { path: 'equipos/disponibilidad', method: RequestMethod.GET },
      )
      .forRoutes(
        { path: 'equipos/:id', method: RequestMethod.GET },
        { path: 'equipos/:id', method: RequestMethod.PUT },
        { path: 'equipos/:id', method: RequestMethod.DELETE },
      );
  }
}