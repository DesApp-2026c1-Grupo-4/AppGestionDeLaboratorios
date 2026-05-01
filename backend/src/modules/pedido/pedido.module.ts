import { Module, MiddlewareConsumer, RequestMethod } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Pedido } from './pedido.entity';
import { PedidoRecurso } from '../pedido-recurso/pedido-recurso.entity';
import { Recurso } from '../recurso/recurso.entity';
import { Docente } from '../docente/docente.entity';
import { Laboratorio } from '../laboratorio/laboratorio.entity';
import { PedidoService } from './pedido.service';
import { PedidoController } from './pedido.controller';
import { ValidatePedidoRelationsMiddleware } from './validate-pedido-relations.middleware';
import { ValidatePedidoDocenteMiddleware } from './validate-pedido-docente.middleware';
import { ValidatePedidoLaboratorioMiddleware } from './validate-pedido-laboratorio.middleware';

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
    ValidatePedidoDocenteMiddleware,
    ValidatePedidoLaboratorioMiddleware,
  ],
  controllers: [PedidoController],
  exports: [PedidoService],
})
export class PedidoModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(ValidatePedidoDocenteMiddleware)
      .forRoutes(
        { path: 'pedidos', method: RequestMethod.POST },
        { path: 'pedidos/:id', method: RequestMethod.PUT },
      )
      .apply(ValidatePedidoLaboratorioMiddleware)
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