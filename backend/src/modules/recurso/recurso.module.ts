import { Module, MiddlewareConsumer, RequestMethod, Injectable } from '@nestjs/common';
import { TypeOrmModule, InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Recurso } from './recurso.entity';
import { TipoRecurso } from '../tipo-recurso/tipo-recurso.entity';
import { RecursoService } from './recurso.service';
import { RecursoController } from './recurso.controller';
import { ValidateRecursoForeignKeyMiddleware } from './validate-recurso-fk.middleware';
import { ValidateEntityExistsMiddleware } from '../../common/middlewares/validate-entity-exists.middleware';

@Injectable()
export class RecursosExistsMiddleware extends ValidateEntityExistsMiddleware {
  constructor(
    @InjectRepository(Recurso) recursoRepository: Repository<Recurso>,
  ) {
    super(recursoRepository, 'Recurso');
  }
}

@Module({
  imports: [TypeOrmModule.forFeature([Recurso, TipoRecurso])],
  providers: [
    RecursoService,
    RecursosExistsMiddleware,
    ValidateRecursoForeignKeyMiddleware,
  ],
  controllers: [RecursoController],
  exports: [RecursoService],
})
export class RecursoModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(ValidateRecursoForeignKeyMiddleware)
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