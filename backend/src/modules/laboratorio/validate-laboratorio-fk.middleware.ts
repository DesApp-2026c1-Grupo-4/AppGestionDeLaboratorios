import { Injectable, NestMiddleware, NotFoundException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Edificio } from '../edificio/edificio.entity';

@Injectable()
export class ValidateLaboratorioForeignKeyMiddleware implements NestMiddleware {
  constructor(
    @InjectRepository(Edificio)
    private edificioRepository: Repository<Edificio>,
  ) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const { method, body } = req;

    if (body.edificioId && (method === 'POST' || method === 'PUT')) {
      await this.validateEdificioExists(body.edificioId);
    }

    next();
  }

  private async validateEdificioExists(edificioId: number): Promise<void> {
    const exists = await this.edificioRepository.findOneBy({ id: edificioId });
    if (!exists) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Edificio con ID ${edificioId} no encontrado`,
        error: 'Not Found',
      });
    }
  }
}