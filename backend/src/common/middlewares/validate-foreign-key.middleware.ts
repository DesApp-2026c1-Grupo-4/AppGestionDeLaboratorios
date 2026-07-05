import { Injectable, NestMiddleware, NotFoundException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { Repository, FindOptionsWhere } from 'typeorm';

@Injectable()
export class ValidateForeignKeyMiddleware<
  Entity extends { id: number },
> implements NestMiddleware {
  constructor(
    private repository: Repository<Entity>,
    private fieldName: string,
    private entityName: string,
  ) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const method = req.method;
    const bodyTyped = req.body as Record<string, unknown>;

    if (method === 'POST' || method === 'PUT') {
      const fieldValue = bodyTyped[this.fieldName];
      if (fieldValue != null) {
        const exists = await this.repository.findOneBy({
          id: fieldValue as number,
        } as FindOptionsWhere<Entity>);
        if (!exists) {
          throw new NotFoundException({
            statusCode: 404,
            message: `${this.entityName} con ID ${String(Number(fieldValue))} no encontrado`,
            error: 'Not Found',
          });
        }
      }
    }

    next();
  }
}
