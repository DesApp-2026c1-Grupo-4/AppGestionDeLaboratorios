import { Module, MiddlewareConsumer, RequestMethod } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Recurso } from './recurso.entity';
import { TipoRecurso } from '../tipo-recurso/tipo-recurso.entity';
import { RecursoService } from './recurso.service';
import { RecursoController } from './recurso.controller';
import { ValidateRecursoExistsMiddleware } from './validate-recurso.middleware';
import { ValidateRecursoForeignKeyMiddleware } from './validate-recurso-fk.middleware';

@Module({
  imports: [TypeOrmModule.forFeature([Recurso, TipoRecurso])],
  providers: [
    RecursoService,
    ValidateRecursoExistsMiddleware,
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
      .apply(ValidateRecursoExistsMiddleware)
      .forRoutes(
        { path: 'recursos/:id', method: RequestMethod.GET },
        { path: 'recursos/:id', method: RequestMethod.PUT },
        { path: 'recursos/:id', method: RequestMethod.DELETE },
      );
  }
}