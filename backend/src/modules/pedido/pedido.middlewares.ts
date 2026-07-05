import {
  Injectable,
  NestMiddleware,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Pedido } from './pedido.entity';
import { EstadoPedido } from './pedido.entity';
import { Recurso } from '../recurso/recurso.entity';

interface RequestWithPedido extends Request {
  pedido?: Pedido;
}

@Injectable()
export class ValidatePedidoExistsMiddleware implements NestMiddleware {
  constructor(
    @InjectRepository(Pedido)
    private pedidoRepository: Repository<Pedido>,
  ) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const { method, params } = req;
    const id = params.id;

    if (
      id &&
      (method === 'GET' ||
        method === 'PUT' ||
        method === 'DELETE' ||
        method === 'PATCH')
    ) {
      const exists = await this.pedidoRepository.findOneBy({ id: Number(id) });
      if (!exists) {
        throw new NotFoundException({
          statusCode: 404,
          message: `Pedido con ID ${String(id)} no encontrado`,
          error: 'Not Found',
        });
      }
      (req as RequestWithPedido).pedido = exists;
    }

    next();
  }
}

@Injectable()
export class ValidatePedidoEditableMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const { method } = req;
    const pedido = (req as RequestWithPedido).pedido;

    if (method === 'PUT' && pedido) {
      const estado = pedido.estado as EstadoPedido;
      if (
        estado === EstadoPedido.ACEPTADO ||
        estado === EstadoPedido.RECHAZADO
      ) {
        throw new BadRequestException({
          statusCode: 400,
          message:
            'No se puede editar un pedido que ya fue aceptado o rechazado',
          error: 'Bad Request',
        });
      }
    }

    next();
  }
}

@Injectable()
export class ValidateTransicionEstadoMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const method = req.method;
    const body = req.body as Record<string, unknown>;
    const pedido = (req as RequestWithPedido).pedido;

    if (method === 'PATCH' && req.path.includes('estado') && pedido) {
      const estadoActual = pedido.estado as EstadoPedido;
      const nuevoEstado = body.estado as EstadoPedido | undefined;

      switch (estadoActual) {
        case EstadoPedido.PENDIENTE:
          if (nuevoEstado !== EstadoPedido.EN_CURSO) {
            throw new BadRequestException({
              statusCode: 400,
              message: 'Desde Pendiente solo se puede pasar a En Curso',
              error: 'Bad Request',
            });
          }
          break;

        case EstadoPedido.EN_CURSO:
          if (
            nuevoEstado !== EstadoPedido.ACEPTADO &&
            nuevoEstado !== EstadoPedido.RECHAZADO
          ) {
            throw new BadRequestException({
              statusCode: 400,
              message: 'Desde En Curso solo se puede aceptar o rechazar',
              error: 'Bad Request',
            });
          }
          break;

        default:
          throw new BadRequestException({
            statusCode: 400,
            message: `No se puede cambiar el estado desde ${estadoActual}`,
            error: 'Bad Request',
          });
      }
    }

    next();
  }
}

@Injectable()
export class ValidateRecursosMiddleware implements NestMiddleware {
  constructor(
    @InjectRepository(Recurso)
    private recursoRepository: Repository<Recurso>,
  ) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const method = req.method;
    const body = req.body as Record<string, unknown>;

    if (method === 'POST' || method === 'PUT') {
      const equipos = (body.equipos as Array<Record<string, unknown>>) || [];
      const materiales =
        (body.materiales as Array<Record<string, unknown>>) || [];
      const reactivos =
        (body.reactivos as Array<Record<string, unknown>>) || [];
      const allRecursos = [...equipos, ...materiales, ...reactivos];

      for (const r of allRecursos) {
        const recursoId = r.recursoId as number | undefined;
        if (!recursoId) continue;
        const exists = await this.recursoRepository.findOneBy({
          id: recursoId,
        });
        if (!exists) {
          throw new NotFoundException({
            statusCode: 404,
            message: `Recurso con ID ${String(recursoId)} no encontrado`,
            error: 'Not Found',
          });
        }
      }
    }

    next();
  }
}
