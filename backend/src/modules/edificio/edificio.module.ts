import {
  Module,
  NestModule,
  MiddlewareConsumer,
  RequestMethod,
  Injectable,
} from '@nestjs/common';
import { TypeOrmModule, InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Edificio } from './edificio.entity';
import { EdificioService } from './edificio.service';
import { EdificioController } from './edificio.controller';
import { ValidateEntityExistsMiddleware } from '../../common/middlewares/validate-entity-exists.middleware';

@Injectable()
export class EdificiosExistsMiddleware extends ValidateEntityExistsMiddleware<Edificio> {
  constructor(
    @InjectRepository(Edificio) edificioRepository: Repository<Edificio>,
  ) {
    super(edificioRepository, 'Edificio');
  }
}

@Module({
  imports: [TypeOrmModule.forFeature([Edificio])],
  providers: [EdificioService, EdificiosExistsMiddleware],
  controllers: [EdificioController],
  exports: [EdificioService],
})
export class EdificioModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(EdificiosExistsMiddleware)
      .forRoutes(
        { path: 'edificios/:id', method: RequestMethod.GET },
        { path: 'edificios/:id', method: RequestMethod.PUT },
        { path: 'edificios/:id', method: RequestMethod.DELETE },
      );
  }
}
