import { Injectable, NestMiddleware, NotFoundException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Docente } from '../docente/docente.entity';

@Injectable()
export class ValidatePedidoDocenteMiddleware implements NestMiddleware {
  constructor(
    @InjectRepository(Docente)
    private docenteRepository: Repository<Docente>,
  ) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const { method, body } = req;

    if (body.docenteId && (method === 'POST' || method === 'PUT')) {
      await this.validateDocenteExists(body.docenteId);
    }

    next();
  }

  private async validateDocenteExists(docenteId: number): Promise<void> {
    const exists = await this.docenteRepository.findOneBy({ id: docenteId });
    if (!exists) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Docente con ID ${docenteId} no encontrado`,
        error: 'Not Found',
      });
    }
  }
}