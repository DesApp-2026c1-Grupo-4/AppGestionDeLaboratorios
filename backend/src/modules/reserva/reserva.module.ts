import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReservaLaboratorio } from './entities/reserva-laboratorio.entity';
import { ReservaRecurso } from './entities/reserva-recurso.entity';
import { ReservaEquipo } from './entities/reserva-equipo.entity';
import { ReservaService } from './reserva.service';
import { ReservaController } from './reserva.controller';
import { Pedido } from '../pedido/pedido.entity';
import { Equipo } from '../equipo/equipo.entity';
import { Recurso } from '../recurso/recurso.entity';
import { Stock } from '../stock/stock.entity';
import { Laboratorio } from '../laboratorio/laboratorio.entity';
import { StockModule } from '../stock/stock.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ReservaLaboratorio,
      ReservaRecurso,
      ReservaEquipo,
      Pedido,
      Equipo,
      Recurso,
      Stock,
      Laboratorio,
    ]),
    StockModule,
  ],
  providers: [ReservaService],
  controllers: [ReservaController],
  exports: [ReservaService],
})
export class ReservaModule {}
