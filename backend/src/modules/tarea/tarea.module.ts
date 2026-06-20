import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Tarea } from './tarea.entity';
import { TareaService } from './tarea.service';
import { TareaController } from './tarea.controller';
import { Pedido } from '../pedido/pedido.entity';
import { Recurso } from '../recurso/recurso.entity';
import { TipoRecurso } from '../tipo-recurso/tipo-recurso.entity';
import { HistorialModule } from '../historial/historial.module';
import { HistorialService } from '../historial/historial.service';
import { EquipoModule } from '../equipo/equipo.module';
import { ReservaEquipo } from '../reserva/entities/reserva-equipo.entity';
import { MovimientoStock } from '../stock/movimiento-stock.entity';
import { ReactivoSustancia } from '../reactivo-sustancia/reactivo-sustancia.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Tarea,
      Pedido,
      Recurso,
      TipoRecurso,
      ReservaEquipo,
      MovimientoStock,
      ReactivoSustancia,
    ]),
    forwardRef(() => HistorialModule),
    forwardRef(() => EquipoModule),
  ],
  providers: [TareaService],
  controllers: [TareaController],
  exports: [TareaService],
})
export class TareaModule {}
