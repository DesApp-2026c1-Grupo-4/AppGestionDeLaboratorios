import { Injectable, NestMiddleware, NotFoundException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TipoRecurso } from '../tipo-recurso/tipo-recurso.entity';

@Injectable()
export class ValidateRecursoForeignKeyMiddleware implements NestMiddleware {
  constructor(
    @InjectRepository(TipoRecurso)
    private tipoRecursoRepository: Repository<TipoRecurso>,
  ) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const { method, body } = req;

    if (body.tipoId && (method === 'POST' || method === 'PUT')) {
      await this.validateTipoRecursoExists(body.tipoId);
    }

    next();
  }

  private async validateTipoRecursoExists(tipoId: number): Promise<void> {
    const exists = await this.tipoRecursoRepository.findOneBy({ id: tipoId });
    if (!exists) {
      throw new NotFoundException({
        statusCode: 404,
        message: `TipoRecurso con ID ${tipoId} no encontrado`,
        error: 'Not Found',
      });
    }
  }
}