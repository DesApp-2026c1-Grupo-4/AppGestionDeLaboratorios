import { Module, MiddlewareConsumer, RequestMethod, Injectable } from '@nestjs/common';
import { TypeOrmModule, InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Laboratorio } from './laboratorio.entity';
import { Edificio } from '../edificio/edificio.entity';
import { LaboratorioService } from './laboratorio.service';
import { LaboratorioController } from './laboratorio.controller';
import { ValidateLaboratorioForeignKeyMiddleware } from './validate-laboratorio-fk.middleware';
import { ValidateEntityExistsMiddleware } from '../../common/middlewares/validate-entity-exists.middleware';

@Injectable()
export class LaboratoriosExistsMiddleware extends ValidateEntityExistsMiddleware {
  constructor(
    @InjectRepository(Laboratorio) laboratorioRepository: Repository<Laboratorio>,
  ) {
    super(laboratorioRepository, 'Laboratorio');
  }
}

@Module({
  imports: [TypeOrmModule.forFeature([Laboratorio, Edificio])],
  providers: [
    LaboratorioService,
    LaboratoriosExistsMiddleware,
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
      .apply(LaboratoriosExistsMiddleware)
      .forRoutes(
        { path: 'laboratorios/:id', method: RequestMethod.GET },
        { path: 'laboratorios/:id', method: RequestMethod.PUT },
        { path: 'laboratorios/:id', method: RequestMethod.DELETE },
      );
  }
}