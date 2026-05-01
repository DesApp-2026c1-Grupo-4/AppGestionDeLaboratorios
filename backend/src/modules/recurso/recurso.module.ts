import { Module, MiddlewareConsumer, RequestMethod, Injectable } from '@nestjs/common';
import { TypeOrmModule, InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Recurso } from './recurso.entity';
import { TipoRecurso } from '../tipo-recurso/tipo-recurso.entity';
import { Edificio } from '../edificio/edificio.entity';
import { RecursoService } from './recurso.service';
import { RecursoController } from './recurso.controller';
import { ValidateEntityExistsMiddleware } from '../../common/middlewares/validate-entity-exists.middleware';
import { ValidateForeignKeyMiddleware } from '../../common/middlewares/validate-foreign-key.middleware';

@Injectable()
export class RecursosExistsMiddleware extends ValidateEntityExistsMiddleware {
  constructor(
    @InjectRepository(Recurso) recursoRepository: Repository<Recurso>,
  ) {
    super(recursoRepository, 'Recurso');
  }
}

@Injectable()
export class RecursoTipoIdMiddleware extends ValidateForeignKeyMiddleware {
  constructor(
    @InjectRepository(TipoRecurso) tipoRecursoRepository: Repository<TipoRecurso>,
  ) {
    super(tipoRecursoRepository, 'tipoId', 'TipoRecurso');
  }
}

@Injectable()
export class RecursoEdificioIdMiddleware extends ValidateForeignKeyMiddleware {
  constructor(
    @InjectRepository(Edificio) edificioRepository: Repository<Edificio>,
  ) {
    super(edificioRepository, 'edificioId', 'Edificio');
  }
}

@Module({
  imports: [TypeOrmModule.forFeature([Recurso, TipoRecurso, Edificio])],
  providers: [
    RecursoService,
    RecursosExistsMiddleware,
    RecursoTipoIdMiddleware,
    RecursoEdificioIdMiddleware,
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
      .apply(RecursoEdificioIdMiddleware)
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