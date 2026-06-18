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
import { PersonalMantenimiento } from './personal-mantenimiento.entity';
import { PersonalMantenimientoService } from './personal-mantenimiento.service';
import { PersonalMantenimientoController } from './personal-mantenimiento.controller';
import { ValidateEntityExistsMiddleware } from '../../common/middlewares/validate-entity-exists.middleware';

@Injectable()
export class PersonalMantenimientoExistsMiddleware extends ValidateEntityExistsMiddleware {
  constructor(
    @InjectRepository(PersonalMantenimiento)
    personalMantenimientoRepository: Repository<PersonalMantenimiento>,
  ) {
    super(personalMantenimientoRepository, 'PersonalMantenimiento');
  }
}

@Module({
  imports: [TypeOrmModule.forFeature([PersonalMantenimiento])],
  providers: [
    PersonalMantenimientoService,
    PersonalMantenimientoExistsMiddleware,
  ],
  controllers: [PersonalMantenimientoController],
  exports: [PersonalMantenimientoService],
})
export class PersonalMantenimientoModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(PersonalMantenimientoExistsMiddleware)
      .forRoutes(
        { path: 'personal-mantenimiento/:id', method: RequestMethod.GET },
        { path: 'personal-mantenimiento/:id', method: RequestMethod.PUT },
        { path: 'personal-mantenimiento/:id', method: RequestMethod.DELETE },
      );
  }
}
