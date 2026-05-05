import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Tarea } from './tarea.entity';
import { TareaService } from './tarea.service';
import { TareaController } from './tarea.controller';
import { Pedido } from '../pedido/pedido.entity';
import { HistorialModule } from '../historial/historial.module';
import { HistorialService } from '../historial/historial.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Tarea, Pedido]),
    forwardRef(() => HistorialModule),
  ],
  providers: [TareaService],
  controllers: [TareaController],
  exports: [TareaService],
})
export class TareaModule {}