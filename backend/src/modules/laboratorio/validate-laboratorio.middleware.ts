import { Injectable, NestMiddleware, NotFoundException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Laboratorio } from './laboratorio.entity';

@Injectable()
export class ValidateLaboratorioExistsMiddleware implements NestMiddleware {
  constructor(
    @InjectRepository(Laboratorio)
    private laboratorioRepository: Repository<Laboratorio>,
  ) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const { method, params } = req;
    const id = params.id;

    if (id && (method === 'GET' || method === 'PUT' || method === 'DELETE')) {
      await this.validateLaboratorioExists(+id);
    }

    next();
  }

  private async validateLaboratorioExists(id: number): Promise<void> {
    const exists = await this.laboratorioRepository.findOneBy({ id });
    if (!exists) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Laboratorio con ID ${id} no encontrado`,
        error: 'Not Found',
      });
    }
  }
}