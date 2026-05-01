import { Module, MiddlewareConsumer, RequestMethod, Injectable } from '@nestjs/common';
import { TypeOrmModule, InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Pedido } from './pedido.entity';
import { PedidoRecurso } from '../pedido-recurso/pedido-recurso.entity';
import { Recurso } from '../recurso/recurso.entity';
import { Docente } from '../docente/docente.entity';
import { Laboratorio } from '../laboratorio/laboratorio.entity';
import { PedidoService } from './pedido.service';
import { PedidoController } from './pedido.controller';
import { ValidatePedidoRelationsMiddleware } from './validate-pedido-relations.middleware';
import { ValidateForeignKeyMiddleware } from '../../common/middlewares/validate-foreign-key.middleware';

@Injectable()
export class PedidoDocenteIdMiddleware extends ValidateForeignKeyMiddleware {
  constructor(
    @InjectRepository(Docente) docenteRepository: Repository<Docente>,
  ) {
    super(docenteRepository, 'docenteId', 'Docente');
  }
}

@Injectable()
export class PedidoLaboratorioIdMiddleware extends ValidateForeignKeyMiddleware {
  constructor(
    @InjectRepository(Laboratorio) laboratorioRepository: Repository<Laboratorio>,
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
  ],
  providers: [
    PedidoService,
    ValidatePedidoRelationsMiddleware,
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
      .apply(ValidatePedidoRelationsMiddleware)
      .forRoutes(
        { path: 'pedidos', method: RequestMethod.POST },
        { path: 'pedidos/:id', method: RequestMethod.PUT },
        { path: 'pedidos/:id', method: RequestMethod.GET },
        { path: 'pedidos/:id', method: RequestMethod.DELETE },
      );
  }
}