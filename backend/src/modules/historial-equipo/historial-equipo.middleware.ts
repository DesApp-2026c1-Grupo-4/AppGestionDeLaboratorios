import { Injectable, NestMiddleware, NotFoundException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Equipo } from '../equipo/equipo.entity';
import { Pedido } from '../pedido/pedido.entity';
import { EquipoHistorial } from './historial-equipo.entity';

@Injectable()
export class ValidateEquipoExistsMiddleware implements NestMiddleware {
  constructor(
    @InjectRepository(Equipo) private equipoRepository: Repository<Equipo>,
  ) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const body = req.body as Record<string, unknown>;
    const equipoId = body.equipoId ?? req.params.equipoId;
    if (!equipoId) return next();

    const equipo = await this.equipoRepository.findOneBy({
      id: Number(equipoId),
    });
    if (!equipo) {
      throw new NotFoundException(
        `Equipo con ID ${String(Number(equipoId))} no encontrado`,
      );
    }
    next();
  }
}

@Injectable()
export class ValidatePedidoExistsMiddleware implements NestMiddleware {
  constructor(
    @InjectRepository(Pedido) private pedidoRepository: Repository<Pedido>,
  ) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const body = req.body as Record<string, unknown>;
    const query = req.query as Record<string, unknown>;
    const pedidoId = body?.pedidoId ?? query.pedidoId;
    if (pedidoId == null) return next();

    const pedido = await this.pedidoRepository.findOneBy({
      id: Number(pedidoId),
    });
    if (!pedido) {
      throw new NotFoundException(
        `Pedido con ID ${String(Number(pedidoId))} no encontrado`,
      );
    }
    next();
  }
}

@Injectable()
export class HistorialEquipoExistsMiddleware implements NestMiddleware {
  constructor(
    @InjectRepository(EquipoHistorial)
    private historialRepository: Repository<EquipoHistorial>,
  ) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const id = req.params.id;
    if (!id) return next();

    const numericId = Number(id);
    if (isNaN(numericId)) return next();

    const exists = await this.historialRepository.findOneBy({ id: numericId });
    if (!exists) {
      throw new NotFoundException(
        `Historial de equipo con ID ${String(id)} no encontrado`,
      );
    }
    next();
  }
}

@Injectable()
export class EquipoExistsMiddleware implements NestMiddleware {
  constructor(
    @InjectRepository(Equipo) private equipoRepository: Repository<Equipo>,
  ) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const equipoId = req.params.equipoId;
    if (!equipoId) return next();

    const equipo = await this.equipoRepository.findOneBy({
      id: Number(equipoId),
    });
    if (!equipo) {
      throw new NotFoundException(
        `Equipo con ID ${String(Number(equipoId))} no encontrado`,
      );
    }
    next();
  }
}
