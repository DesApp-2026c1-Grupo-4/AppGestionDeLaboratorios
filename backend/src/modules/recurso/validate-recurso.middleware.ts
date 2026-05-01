import { Injectable, NestMiddleware, NotFoundException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Recurso } from './recurso.entity';

@Injectable()
export class ValidateRecursoExistsMiddleware implements NestMiddleware {
  constructor(
    @InjectRepository(Recurso)
    private recursoRepository: Repository<Recurso>,
  ) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const { method, params } = req;
    const id = params.id;

    if (id && (method === 'GET' || method === 'PUT' || method === 'DELETE')) {
      await this.validateRecursoExists(+id);
    }

    next();
  }

  private async validateRecursoExists(id: number): Promise<void> {
    const exists = await this.recursoRepository.findOneBy({ id });
    if (!exists) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Recurso con ID ${id} no encontrado`,
        error: 'Not Found',
      });
    }
  }
}