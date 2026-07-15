import {
  Module,
  MiddlewareConsumer,
  RequestMethod,
  forwardRef,
} from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Equipo } from '../equipo/equipo.entity';
import { Pedido } from '../pedido/pedido.entity';
import { EquipoHistorial } from './historial-equipo.entity';
import { HistorialEquipoService } from './historial-equipo.service';
import { HistorialEquipoController } from './historial-equipo.controller';
import { PedidoModule } from '../pedido/pedido.module';
import {
  ValidateEquipoExistsMiddleware,
  ValidatePedidoExistsMiddleware,
  HistorialEquipoExistsMiddleware,
  EquipoExistsMiddleware,
} from './historial-equipo.middleware';

@Module({
  imports: [
    TypeOrmModule.forFeature([EquipoHistorial, Equipo, Pedido]),
    forwardRef(() => PedidoModule),
  ],
  providers: [
    HistorialEquipoService,
    ValidateEquipoExistsMiddleware,
    ValidatePedidoExistsMiddleware,
    HistorialEquipoExistsMiddleware,
    EquipoExistsMiddleware,
  ],
  controllers: [HistorialEquipoController],
  exports: [HistorialEquipoService],
})
export class HistorialEquipoModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(ValidateEquipoExistsMiddleware, ValidatePedidoExistsMiddleware)
      .forRoutes({ path: 'equipos/historial', method: RequestMethod.POST })
      .apply(HistorialEquipoExistsMiddleware)
      .forRoutes({ path: 'equipos/historial/:id', method: RequestMethod.PUT })
      .apply(ValidatePedidoExistsMiddleware)
      .forRoutes({ path: 'equipos/historial', method: RequestMethod.GET })
      .apply(EquipoExistsMiddleware)
      .forRoutes({
        path: 'equipos/:equipoId/historial',
        method: RequestMethod.GET,
      });
  }
}
