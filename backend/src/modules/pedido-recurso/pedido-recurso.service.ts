import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PedidoRecurso } from './pedido-recurso.entity';

@Injectable()
export class PedidoRecursoService {
  constructor(
    @InjectRepository(PedidoRecurso)
    private pedidoRecursoRepository: Repository<PedidoRecurso>,
  ) {}

  async findByPedido(pedidoId: number): Promise<PedidoRecurso[]> {
    return this.pedidoRecursoRepository.find({
      where: { pedidoId },
      relations: ['recurso', 'recurso.tipo'],
    });
  }
}
