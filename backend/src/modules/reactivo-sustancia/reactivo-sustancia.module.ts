import {
  Module,
  NestModule,
  MiddlewareConsumer,
  RequestMethod,
  Injectable,
} from '@nestjs/common';
import { TypeOrmModule, InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ReactivoSustancia } from './reactivo-sustancia.entity';
import { Recurso } from '../recurso/recurso.entity';
import { ReactivoSustanciaService } from './reactivo-sustancia.service';
import { ReactivoSustanciaController } from './reactivo-sustancia.controller';
import { ValidateEntityExistsMiddleware } from '../../common/middlewares/validate-entity-exists.middleware';
import { ValidateForeignKeyMiddleware } from '../../common/middlewares/validate-foreign-key.middleware';

@Injectable()
export class ReactivoSustanciaExistsMiddleware extends ValidateEntityExistsMiddleware<ReactivoSustancia> {
  constructor(
    @InjectRepository(ReactivoSustancia)
    reactivoSustanciaRepository: Repository<ReactivoSustancia>,
  ) {
    super(reactivoSustanciaRepository, 'ReactivoSustancia');
  }
}

@Injectable()
export class ReactivoSustanciaReactivoFKMiddleware extends ValidateForeignKeyMiddleware<Recurso> {
  constructor(
    @InjectRepository(Recurso) recursoRepository: Repository<Recurso>,
  ) {
    super(recursoRepository, 'reactivoId', 'Recurso');
  }
}

@Injectable()
export class ReactivoSustanciaSustanciaFKMiddleware extends ValidateForeignKeyMiddleware<Recurso> {
  constructor(
    @InjectRepository(Recurso) recursoRepository: Repository<Recurso>,
  ) {
    super(recursoRepository, 'sustanciaId', 'Recurso');
  }
}

@Module({
  imports: [TypeOrmModule.forFeature([ReactivoSustancia, Recurso])],
  providers: [
    ReactivoSustanciaService,
    ReactivoSustanciaExistsMiddleware,
    ReactivoSustanciaReactivoFKMiddleware,
    ReactivoSustanciaSustanciaFKMiddleware,
  ],
  controllers: [ReactivoSustanciaController],
  exports: [ReactivoSustanciaService],
})
export class ReactivoSustanciaModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(ReactivoSustanciaExistsMiddleware)
      .forRoutes(
        { path: 'reactivos-sustancias/:id', method: RequestMethod.GET },
        { path: 'reactivos-sustancias/:id', method: RequestMethod.PUT },
        { path: 'reactivos-sustancias/:id', method: RequestMethod.DELETE },
      )
      .apply(ReactivoSustanciaReactivoFKMiddleware)
      .forRoutes({ path: 'reactivos-sustancias', method: RequestMethod.POST })
      .apply(ReactivoSustanciaSustanciaFKMiddleware)
      .forRoutes({ path: 'reactivos-sustancias', method: RequestMethod.POST });
  }
}
