import { Injectable, NestMiddleware, NotFoundException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { Repository } from 'typeorm';

@Injectable()
export class ValidateForeignKeyMiddleware implements NestMiddleware {
  constructor(
    private repository: Repository<any>,
    private fieldName: string,
    private entityName: string,
  ) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const { method, body } = req;

    if (method === 'POST' || method === 'PUT') {
      const fieldValue = body[this.fieldName];
      if (fieldValue != null) {
        const exists = await this.repository.findOneBy({ id: fieldValue });
        if (!exists) {
          throw new NotFoundException({
            statusCode: 404,
            message: `${this.entityName} con ID ${fieldValue} no encontrado`,
            error: 'Not Found',
          });
        }
      }
    }

    next();
  }
}
