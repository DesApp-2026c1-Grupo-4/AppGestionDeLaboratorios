import { Module, MiddlewareConsumer, RequestMethod } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Laboratorio } from './laboratorio.entity';
import { Edificio } from '../edificio/edificio.entity';
import { LaboratorioService } from './laboratorio.service';
import { LaboratorioController } from './laboratorio.controller';
import { ValidateLaboratorioExistsMiddleware } from './validate-laboratorio.middleware';
import { ValidateLaboratorioForeignKeyMiddleware } from './validate-laboratorio-fk.middleware';

@Module({
  imports: [TypeOrmModule.forFeature([Laboratorio, Edificio])],
  providers: [
    LaboratorioService,
    ValidateLaboratorioExistsMiddleware,
    ValidateLaboratorioForeignKeyMiddleware,
  ],
  controllers: [LaboratorioController],
  exports: [LaboratorioService],
})
export class LaboratorioModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(ValidateLaboratorioForeignKeyMiddleware)
      .forRoutes(
        { path: 'laboratorios', method: RequestMethod.POST },
        { path: 'laboratorios/:id', method: RequestMethod.PUT },
      )
      .apply(ValidateLaboratorioExistsMiddleware)
      .forRoutes(
        { path: 'laboratorios/:id', method: RequestMethod.GET },
        { path: 'laboratorios/:id', method: RequestMethod.PUT },
        { path: 'laboratorios/:id', method: RequestMethod.DELETE },
      );
  }
}