import { Injectable, NestMiddleware, BadRequestException, NotFoundException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Stock } from '../stock.entity';
import { Recurso } from '../../recurso/recurso.entity';

const ERROR_MESSAGES = {
  RECURSO_NO_EXISTE: 'El recurso no existe en el sistema',
  STOCK_NO_CONFIGURADO: 'El recurso no tiene stock configurado',
  CANTIDAD_INVALIDA: 'La cantidad debe ser mayor a 0',
  TIPO_INVALIDO: 'El tipo de movimiento debe ser: ingreso, en_uso, desecho, rotura o expirado',
  STOCK_INSUFICIENTE: 'Stock insuficiente para realizar el movimiento',
};

const TIPOS_VALIDOS = ['ingreso', 'en_uso', 'desecho', 'rotura', 'expirado'];

@Injectable()
export class RecursoExistsMiddleware implements NestMiddleware {
  constructor(
    @InjectRepository(Recurso) private recursoRepository: Repository<Recurso>,
  ) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const recursoId = req.params.recursoId;
    if (!recursoId) return next();

    const recurso = await this.recursoRepository.findOneBy({ id: Number(recursoId) });
    if (!recurso) {
      throw new NotFoundException(ERROR_MESSAGES.RECURSO_NO_EXISTE);
    }

    next();
  }
}

@Injectable()
export class ValidateStockRecursoMiddleware implements NestMiddleware {
  constructor(
    @InjectRepository(Recurso) private recursoRepository: Repository<Recurso>,
    @InjectRepository(Stock) private stockRepository: Repository<Stock>,
  ) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const recursoId = req.body.recursoId || req.params.recursoId;
    const tipo = req.body.tipo;

    if (!recursoId) return next();

    const recurso = await this.recursoRepository.findOneBy({ id: Number(recursoId) });
    if (!recurso) {
      throw new NotFoundException(ERROR_MESSAGES.RECURSO_NO_EXISTE);
    }

    const stock = await this.stockRepository.findOneBy({ recursoId: Number(recursoId) });
    const esIngreso = tipo === 'ingreso';
    const tieneStock = stock !== null;

    if (!tieneStock && !esIngreso) {
      throw new BadRequestException(ERROR_MESSAGES.STOCK_NO_CONFIGURADO);
    }

    next();
  }
}

@Injectable()
export class ValidateMovimientoStockMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const { cantidad, tipo } = req.body;

    if (!cantidad || cantidad <= 0) {
      throw new BadRequestException(ERROR_MESSAGES.CANTIDAD_INVALIDA);
    }

    if (!tipo || !TIPOS_VALIDOS.includes(tipo)) {
      throw new BadRequestException(ERROR_MESSAGES.TIPO_INVALIDO);
    }

    next();
  }
}

@Injectable()
export class ValidateStockSuficienteMiddleware implements NestMiddleware {
  constructor(
    @InjectRepository(Stock) private stockRepository: Repository<Stock>,
  ) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const recursoId = req.body.recursoId;
    const cantidad = req.body.cantidad;
    const tipo = req.body.tipo;

    if (!recursoId || !cantidad || !tipo) return next();

    const esIngreso = tipo === 'ingreso';
    if (esIngreso) return next();

    const esConsumo = tipo === 'en_uso' || tipo === 'desecho' || tipo === 'rotura' || tipo === 'expirado';
    if (!esConsumo) return next();

    const stock = await this.stockRepository.findOneBy({ recursoId: Number(recursoId) });
    if (!stock || stock.cantidadActual < cantidad) {
      throw new BadRequestException(ERROR_MESSAGES.STOCK_INSUFICIENTE);
    }

    next();
  }
}

@Injectable()
export class ValidateStockExistsMiddleware implements NestMiddleware {
  constructor(
    @InjectRepository(Stock) private stockRepository: Repository<Stock>,
  ) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const { recursoId } = req.params;
    if (!recursoId) return next();

    const numericId = Number(recursoId);
    if (isNaN(numericId)) {
      return next();
    }

    const stock = await this.stockRepository.findOneBy({ recursoId: numericId });
    if (!stock) {
      throw new NotFoundException('Stock no encontrado para este recurso');
    }

    next();
  }
}