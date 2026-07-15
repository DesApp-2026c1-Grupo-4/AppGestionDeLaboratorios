import {
  Module,
  MiddlewareConsumer,
  RequestMethod,
  Injectable,
  forwardRef,
} from '@nestjs/common';
import { TypeOrmModule, InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Equipo } from './equipo.entity';
import { Recurso } from '../recurso/recurso.entity';
import { Laboratorio } from '../laboratorio/laboratorio.entity';
import { Stock } from '../stock/stock.entity';
import { EquipoService } from './equipo.service';
import { EquipoController } from './equipo.controller';
import { HistorialEquipoModule } from '../historial-equipo/historial-equipo.module';
import { PedidoModule } from '../pedido/pedido.module';
import { ValidateEntityExistsMiddleware } from '../../common/middlewares/validate-entity-exists.middleware';
import { ValidateForeignKeyMiddleware } from '../../common/middlewares/validate-foreign-key.middleware';

@Injectable()
export class EquiposExistsMiddleware extends ValidateEntityExistsMiddleware<Equipo> {
  constructor(@InjectRepository(Equipo) equipoRepository: Repository<Equipo>) {
    super(equipoRepository, 'Equipo');
  }
}

@Injectable()
export class EquipoRecursoIdMiddleware extends ValidateForeignKeyMiddleware<Recurso> {
  constructor(
    @InjectRepository(Recurso) recursoRepository: Repository<Recurso>,
  ) {
    super(recursoRepository, 'recursoId', 'Recurso');
  }
}

@Injectable()
export class EquipoLaboratorioIdMiddleware extends ValidateForeignKeyMiddleware<Laboratorio> {
  constructor(
    @InjectRepository(Laboratorio)
    laboratorioRepository: Repository<Laboratorio>,
  ) {
    super(laboratorioRepository, 'laboratorioId', 'Laboratorio');
  }
}

@Module({
  imports: [
    TypeOrmModule.forFeature([Equipo, Recurso, Laboratorio, Stock]),
    HistorialEquipoModule,
    forwardRef(() => PedidoModule),
  ],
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
        { path: 'equipos/detallado', method: RequestMethod.GET },
        { path: 'equipos/edificio/:edificioId', method: RequestMethod.GET },
        { path: 'equipos/disponibilidad', method: RequestMethod.GET },
        { path: 'equipos/historial', method: RequestMethod.GET },
        { path: 'equipos/historial', method: RequestMethod.POST },
        { path: 'equipos/historial/:id', method: RequestMethod.PUT },
        { path: 'equipos/:equipoId/historial', method: RequestMethod.GET },
      )
      .forRoutes(
        { path: 'equipos/:id', method: RequestMethod.GET },
        { path: 'equipos/:id', method: RequestMethod.PUT },
        { path: 'equipos/:id', method: RequestMethod.DELETE },
      );
  }
}
