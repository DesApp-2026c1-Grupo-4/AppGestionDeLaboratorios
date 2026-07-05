import {
  Module,
  MiddlewareConsumer,
  RequestMethod,
  Injectable,
} from '@nestjs/common';
import { TypeOrmModule, InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Recurso } from './recurso.entity';
import { TipoRecurso } from '../tipo-recurso/tipo-recurso.entity';
import { ReactivoSustancia } from '../reactivo-sustancia/reactivo-sustancia.entity';
import { RecursoService } from './recurso.service';
import { RecursoController } from './recurso.controller';
import { ValidateEntityExistsMiddleware } from '../../common/middlewares/validate-entity-exists.middleware';
import { ValidateForeignKeyMiddleware } from '../../common/middlewares/validate-foreign-key.middleware';

@Injectable()
export class RecursosExistsMiddleware extends ValidateEntityExistsMiddleware<Recurso> {
  constructor(
    @InjectRepository(Recurso) recursoRepository: Repository<Recurso>,
  ) {
    super(recursoRepository, 'Recurso');
  }
}

@Injectable()
export class RecursoTipoIdMiddleware extends ValidateForeignKeyMiddleware<TipoRecurso> {
  constructor(
    @InjectRepository(TipoRecurso)
    tipoRecursoRepository: Repository<TipoRecurso>,
  ) {
    super(tipoRecursoRepository, 'tipoId', 'TipoRecurso');
  }
}

@Module({
  imports: [
    TypeOrmModule.forFeature([Recurso, TipoRecurso, ReactivoSustancia]),
  ],
  providers: [
    RecursoService,
    RecursosExistsMiddleware,
    RecursoTipoIdMiddleware,
  ],
  controllers: [RecursoController],
  exports: [RecursoService],
})
export class RecursoModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(RecursoTipoIdMiddleware)
      .forRoutes(
        { path: 'recursos', method: RequestMethod.POST },
        { path: 'recursos/:id', method: RequestMethod.PUT },
      )
      .apply(RecursosExistsMiddleware)
      .forRoutes(
        { path: 'recursos/:id', method: RequestMethod.GET },
        { path: 'recursos/:id', method: RequestMethod.PUT },
        { path: 'recursos/:id', method: RequestMethod.DELETE },
      );
  }
}
