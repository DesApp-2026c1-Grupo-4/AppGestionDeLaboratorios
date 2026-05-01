import { Injectable, NestMiddleware, NotFoundException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Laboratorio } from '../laboratorio/laboratorio.entity';

@Injectable()
export class ValidatePedidoLaboratorioMiddleware implements NestMiddleware {
  constructor(
    @InjectRepository(Laboratorio)
    private laboratorioRepository: Repository<Laboratorio>,
  ) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const { method, body } = req;

    if (body.laboratorioId && (method === 'POST' || method === 'PUT')) {
      await this.validateLaboratorioExists(body.laboratorioId);
    }

    next();
  }

  private async validateLaboratorioExists(laboratorioId: number): Promise<void> {
    const exists = await this.laboratorioRepository.findOneBy({ id: laboratorioId });
    if (!exists) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Laboratorio con ID ${laboratorioId} no encontrado`,
        error: 'Not Found',
      });
    }
  }
}