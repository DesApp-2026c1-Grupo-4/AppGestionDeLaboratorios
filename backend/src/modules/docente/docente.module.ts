import {
  Module,
  NestModule,
  MiddlewareConsumer,
  RequestMethod,
  Inject,
  Injectable,
} from '@nestjs/common';
import { TypeOrmModule, InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Docente } from './docente.entity';
import { DocenteService } from './docente.service';
import { DocenteController } from './docente.controller';
import { ValidateEntityExistsMiddleware } from '../../common/middlewares/validate-entity-exists.middleware';

@Injectable()
export class DocentesExistsMiddleware extends ValidateEntityExistsMiddleware {
  constructor(
    @InjectRepository(Docente) docenteRepository: Repository<Docente>,
  ) {
    super(docenteRepository, 'Docente');
  }
}

@Module({
  imports: [TypeOrmModule.forFeature([Docente])],
  providers: [DocenteService, DocentesExistsMiddleware],
  controllers: [DocenteController],
  exports: [DocenteService],
})
export class DocenteModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(DocentesExistsMiddleware)
      .forRoutes(
        { path: 'docentes/:id', method: RequestMethod.GET },
        { path: 'docentes/:id', method: RequestMethod.PUT },
        { path: 'docentes/:id', method: RequestMethod.DELETE },
      );
  }
}
