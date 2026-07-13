import {
  Module,
  MiddlewareConsumer,
  RequestMethod,
  Injectable,
  forwardRef,
} from '@nestjs/common';
import { TypeOrmModule, InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Pedido } from './pedido.entity';
import { PedidoRecurso } from '../pedido-recurso/pedido-recurso.entity';
import { Recurso } from '../recurso/recurso.entity';
import { Docente } from '../docente/docente.entity';
import { Laboratorio } from '../laboratorio/laboratorio.entity';
import { ReactivoSustancia } from '../reactivo-sustancia/reactivo-sustancia.entity';
import { PersonalMantenimiento } from '../personal-mantenimiento/personal-mantenimiento.entity';
import { Usuario } from '../usuario/usuario.entity';
import { Stock } from '../stock/stock.entity';
import { StockModule } from '../stock/stock.module';
import { HistorialModule } from '../historial/historial.module';
import { ReservaModule } from '../reserva/reserva.module';
import { TareaModule } from '../tarea/tarea.module';
import { ActividadModule } from '../actividad/actividad.module';
import { ReservaEquipo } from '../reserva/entities/reserva-equipo.entity';
import { EquipoModule } from '../equipo/equipo.module';
import { PedidoService } from './pedido.service';
import { PedidoController } from './pedido.controller';
import { ValidateForeignKeyMiddleware } from '../../common/middlewares/validate-foreign-key.middleware';
import { ValidatePedidoExistsMiddleware } from './pedido.middlewares';
import { ValidatePedidoEditableMiddleware } from './pedido.middlewares';
import { ValidateTransicionEstadoMiddleware } from './pedido.middlewares';
import { ValidateRecursosMiddleware } from './pedido.middlewares';

@Injectable()
export class PedidoDocenteIdMiddleware extends ValidateForeignKeyMiddleware<Docente> {
  constructor(
    @InjectRepository(Docente) docenteRepository: Repository<Docente>,
  ) {
    super(docenteRepository, 'docenteId', 'Docente');
  }
}

@Injectable()
export class PedidoLaboratorioIdMiddleware extends ValidateForeignKeyMiddleware<Laboratorio> {
  constructor(
    @InjectRepository(Laboratorio)
    laboratorioRepository: Repository<Laboratorio>,
  ) {
    super(laboratorioRepository, 'laboratorioId', 'Laboratorio');
  }
}

@Module({
  imports: [
    TypeOrmModule.forFeature([Pedido]),
    TypeOrmModule.forFeature([PedidoRecurso]),
    TypeOrmModule.forFeature([Recurso]),
    TypeOrmModule.forFeature([Docente]),
    TypeOrmModule.forFeature([Laboratorio]),
    TypeOrmModule.forFeature([PersonalMantenimiento]),
    TypeOrmModule.forFeature([ReactivoSustancia]),
    TypeOrmModule.forFeature([Stock]),
    TypeOrmModule.forFeature([Usuario]),
    TypeOrmModule.forFeature([ReservaEquipo]),
    StockModule,
    forwardRef(() => HistorialModule),
    forwardRef(() => ReservaModule),
    forwardRef(() => TareaModule),
    ActividadModule,
    forwardRef(() => EquipoModule),
  ],
  providers: [
    PedidoService,
    PedidoDocenteIdMiddleware,
    PedidoLaboratorioIdMiddleware,
  ],
  controllers: [PedidoController],
  exports: [PedidoService],
})
export class PedidoModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(PedidoDocenteIdMiddleware)
      .forRoutes(
        { path: 'pedidos', method: RequestMethod.POST },
        { path: 'pedidos/:id', method: RequestMethod.PUT },
      )
      .apply(PedidoLaboratorioIdMiddleware)
      .forRoutes(
        { path: 'pedidos', method: RequestMethod.POST },
        { path: 'pedidos/:id', method: RequestMethod.PUT },
      )
      .apply(ValidateRecursosMiddleware)
      .forRoutes(
        { path: 'pedidos', method: RequestMethod.POST },
        { path: 'pedidos/:id', method: RequestMethod.PUT },
      )
      .apply(ValidatePedidoExistsMiddleware)
      .forRoutes(
        { path: 'pedidos/:id', method: RequestMethod.GET },
        { path: 'pedidos/:id', method: RequestMethod.PUT },
        { path: 'pedidos/:id', method: RequestMethod.PATCH },
        { path: 'pedidos/:id', method: RequestMethod.DELETE },
      )
      .apply(ValidatePedidoEditableMiddleware)
      .forRoutes({ path: 'pedidos/:id', method: RequestMethod.PUT })
      .apply(ValidateTransicionEstadoMiddleware)
      .forRoutes({ path: 'pedidos/:id/estado', method: RequestMethod.PATCH });
  }
}
