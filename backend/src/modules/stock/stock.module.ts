import { Module, MiddlewareConsumer, RequestMethod } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Stock } from './stock.entity';
import { MovimientoStock } from './movimiento-stock.entity';
import { Equipo } from '../equipo/equipo.entity';
import { Recurso } from '../recurso/recurso.entity';
import { ReactivoSustancia } from '../reactivo-sustancia/reactivo-sustancia.entity';
import { TipoRecurso } from '../tipo-recurso/tipo-recurso.entity';
import { Edificio } from '../edificio/edificio.entity';
import { Pedido } from '../pedido/pedido.entity';
import { StockService } from './stock.service';
import { StockController } from './stock.controller';
import {
  ValidateStockRecursoMiddleware,
  ValidateMovimientoStockMiddleware,
  ValidateStockSuficienteMiddleware,
  ValidateStockExistsMiddleware,
  RecursoExistsMiddleware,
  ValidatePedidoIdMiddleware,
  MovimientoStockExistsMiddleware,
} from './middlewares/stock.middleware';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Stock,
      MovimientoStock,
      Equipo,
      Recurso,
      ReactivoSustancia,
      TipoRecurso,
      Edificio,
      Pedido,
    ]),
  ],
  providers: [
    StockService,
    ValidateStockRecursoMiddleware,
    ValidateMovimientoStockMiddleware,
    ValidateStockSuficienteMiddleware,
    ValidateStockExistsMiddleware,
    RecursoExistsMiddleware,
    ValidatePedidoIdMiddleware,
    MovimientoStockExistsMiddleware,
  ],
  controllers: [StockController],
  exports: [StockService],
})
export class StockModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(ValidateStockRecursoMiddleware)
      .forRoutes({ path: 'stock/movimiento', method: RequestMethod.POST })
      .apply(RecursoExistsMiddleware)
      .forRoutes({
        path: 'stock/:recursoId/historial',
        method: RequestMethod.GET,
      })
      .apply(ValidateMovimientoStockMiddleware)
      .forRoutes({ path: 'stock/movimiento', method: RequestMethod.POST })
      .apply(ValidateStockSuficienteMiddleware)
      .forRoutes({ path: 'stock/movimiento', method: RequestMethod.POST })
      .apply(ValidatePedidoIdMiddleware)
      .forRoutes({ path: 'stock/movimiento', method: RequestMethod.POST })
      .apply(ValidateStockExistsMiddleware)
      .forRoutes({ path: 'stock/:recursoId', method: RequestMethod.GET })
      .apply(
        MovimientoStockExistsMiddleware,
        ValidateMovimientoStockMiddleware,
        ValidateStockSuficienteMiddleware,
      )
      .forRoutes({ path: 'stock/movimiento/:id', method: RequestMethod.PUT });
  }
}
