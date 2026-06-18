import { Injectable, NestMiddleware, NotFoundException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { Repository } from 'typeorm';

@Injectable()
export class ValidateEntityExistsMiddleware implements NestMiddleware {
  constructor(
    private repository: Repository<any>,
    private entityName: string,
  ) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const { method, params } = req;
    const id = params.id;

    if (id) {
      const numericId = Number(id);
      if (isNaN(numericId)) {
        return next();
      }
      if (method === 'GET' || method === 'PUT' || method === 'DELETE') {
        const exists = await this.repository.findOneBy({ id: numericId });
        if (!exists) {
          throw new NotFoundException({
            statusCode: 404,
            message: `${this.entityName} con ID ${id} no encontrado`,
            error: 'Not Found',
          });
        }
      }
    }

    next();
  }
}
