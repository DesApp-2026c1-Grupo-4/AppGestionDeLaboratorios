import {
  Module,
  NestModule,
  MiddlewareConsumer,
  RequestMethod,
  Injectable,
} from '@nestjs/common';
import { TypeOrmModule, InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TipoRecurso } from './tipo-recurso.entity';
import { TipoRecursoService } from './tipo-recurso.service';
import { TipoRecursoController } from './tipo-recurso.controller';
import { ValidateEntityExistsMiddleware } from '../../common/middlewares/validate-entity-exists.middleware';

@Injectable()
export class TiposRecursoExistsMiddleware extends ValidateEntityExistsMiddleware {
  constructor(
    @InjectRepository(TipoRecurso)
    tipoRecursoRepository: Repository<TipoRecurso>,
  ) {
    super(tipoRecursoRepository, 'Tipo de Recurso');
  }
}

@Module({
  imports: [TypeOrmModule.forFeature([TipoRecurso])],
  providers: [TipoRecursoService, TiposRecursoExistsMiddleware],
  controllers: [TipoRecursoController],
  exports: [TipoRecursoService],
})
export class TipoRecursoModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(TiposRecursoExistsMiddleware)
      .forRoutes(
        { path: 'tipos-recurso/:id', method: RequestMethod.GET },
        { path: 'tipos-recurso/:id', method: RequestMethod.PUT },
        { path: 'tipos-recurso/:id', method: RequestMethod.DELETE },
      );
  }
}
