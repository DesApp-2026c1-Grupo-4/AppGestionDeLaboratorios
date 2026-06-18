import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PedidoRecurso } from './pedido-recurso.entity';
import { PedidoRecursoService } from './pedido-recurso.service';

@Module({
  imports: [TypeOrmModule.forFeature([PedidoRecurso])],
  providers: [PedidoRecursoService],
  exports: [PedidoRecursoService],
})
export class PedidoRecursoModule {}
