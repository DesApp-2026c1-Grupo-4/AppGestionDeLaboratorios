import { Injectable, NestMiddleware, NotFoundException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Pedido } from './pedido.entity';
import { Recurso } from '../recurso/recurso.entity';
import { RecursoPedidoDto } from './dto/pedido.dto';

@Injectable()
export class ValidatePedidoRelationsMiddleware implements NestMiddleware {
  constructor(
    @InjectRepository(Pedido)
    private pedidoRepository: Repository<Pedido>,
    @InjectRepository(Recurso)
    private recursoRepository: Repository<Recurso>,
  ) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const { method, body, params } = req;
    const id = params.id;

    if (id && (method === 'GET' || method === 'PUT' || method === 'DELETE')) {
      await this.validatePedidoExists(+id);
    }

    if (method === 'POST' || method === 'PUT') {
      const allRecursos = [
        ...(body.equipos || []),
        ...(body.materiales || []),
        ...(body.reactivos || []),
      ];
      if (allRecursos.length > 0) {
        await this.validateRecursosExists(allRecursos);
      }
    }

    next();
  }

  private async validatePedidoExists(id: number): Promise<void> {
    const exists = await this.pedidoRepository.findOneBy({ id });
    if (!exists) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Pedido con ID ${id} no encontrado`,
        error: 'Not Found',
      });
    }
  }

  private async validateRecursosExists(recursos: RecursoPedidoDto[]): Promise<void> {
    for (const r of recursos) {
      const exists = await this.recursoRepository.findOneBy({ id: r.recursoId });
      if (!exists) {
        throw new NotFoundException({
          statusCode: 404,
          message: `Recurso con ID ${r.recursoId} no encontrado`,
          error: 'Not Found',
        });
      }
    }
  }
}