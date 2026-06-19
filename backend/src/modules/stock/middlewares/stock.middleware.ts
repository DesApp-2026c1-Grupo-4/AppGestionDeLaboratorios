import {
  Injectable,
  NestMiddleware,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Stock } from '../stock.entity';
import { MovimientoStock } from '../movimiento-stock.entity';
import { Recurso } from '../../recurso/recurso.entity';
import { Pedido } from '../../pedido/pedido.entity';

const ERROR_MESSAGES = {
  RECURSO_NO_EXISTE: 'El recurso no existe en el sistema',
  STOCK_NO_CONFIGURADO:
    'El recurso no tiene stock configurado en este edificio',
  CANTIDAD_INVALIDA: 'La cantidad debe ser mayor a 0',
  TIPO_INVALIDO:
    'El tipo de movimiento debe ser: ingreso, en_uso, desecho, rotura o expirado',
  STOCK_INSUFICIENTE: 'Stock insuficiente para realizar el movimiento',
  PEDIDO_NO_EXISTE: 'El pedido no existe en el sistema',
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

    const recurso = await this.recursoRepository.findOneBy({
      id: Number(recursoId),
    });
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
    const edificioId = req.body.edificioId;

    if (!recursoId) return next();

    const recurso = await this.recursoRepository.findOne({
      where: { id: Number(recursoId) },
      relations: ['tipo'],
    });
    if (!recurso) {
      throw new NotFoundException(ERROR_MESSAGES.RECURSO_NO_EXISTE);
    }

    if (
      tipo === 'ingreso' &&
      recurso.tipo?.nombre?.toLowerCase() === 'reactivo' &&
      recurso.requierePreparacion
    ) {
      throw new BadRequestException(
        `No se puede ingresar stock de "${recurso.nombre}" porque requiere preparación. Su stock se deriva de las sustancias básicas vinculadas.`,
      );
    }

    const where: any = { recursoId: Number(recursoId) };
    if (edificioId) where.edificioId = Number(edificioId);
    const stock = await this.stockRepository.findOneBy(where);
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

    if (req.method === 'POST') {
      if (!tipo || !TIPOS_VALIDOS.includes(tipo)) {
        throw new BadRequestException(ERROR_MESSAGES.TIPO_INVALIDO);
      }
    } else if (tipo && !TIPOS_VALIDOS.includes(tipo)) {
      throw new BadRequestException(ERROR_MESSAGES.TIPO_INVALIDO);
    }

    next();
  }
}

@Injectable()
export class MovimientoStockExistsMiddleware implements NestMiddleware {
  constructor(
    @InjectRepository(MovimientoStock)
    private movimientoRepository: Repository<MovimientoStock>,
  ) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const id = req.params.id;
    if (!id) return next();

    const numericId = Number(id);
    if (isNaN(numericId)) return next();

    const exists = await this.movimientoRepository.findOneBy({ id: numericId });
    if (!exists) {
      throw new NotFoundException(`Movimiento con ID ${id} no encontrado`);
    }

    next();
  }
}

@Injectable()
export class ValidatePedidoIdMiddleware implements NestMiddleware {
  constructor(
    @InjectRepository(Pedido) private pedidoRepository: Repository<Pedido>,
  ) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const pedidoId = req.body.pedidoId;
    if (pedidoId == null) return next();

    const pedido = await this.pedidoRepository.findOneBy({
      id: Number(pedidoId),
    });
    if (!pedido) {
      throw new NotFoundException(ERROR_MESSAGES.PEDIDO_NO_EXISTE);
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
    const edificioId = req.body.edificioId;
    const pedidoId = req.body.pedidoId;

    if (!recursoId || !cantidad || !tipo) return next();

    const esIngreso = tipo === 'ingreso';
    if (esIngreso) return next();

    const esConsumo =
      tipo === 'en_uso' ||
      tipo === 'desecho' ||
      tipo === 'rotura' ||
      tipo === 'expirado';
    if (!esConsumo) return next();

    const esRoturaOExpirado = tipo === 'rotura' || tipo === 'expirado';
    if (esRoturaOExpirado && pedidoId != null) return next();

    const where: any = { recursoId: Number(recursoId) };
    if (edificioId) where.edificioId = Number(edificioId);
    const stock = await this.stockRepository.findOneBy(where);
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
    @InjectRepository(Recurso) private recursoRepository: Repository<Recurso>,
  ) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const { recursoId } = req.params;
    if (!recursoId) return next();

    const numericId = Number(recursoId);
    if (isNaN(numericId)) {
      return next();
    }

    const stocks = await this.stockRepository.findBy({ recursoId: numericId });
    if (stocks.length === 0) {
      const recurso = await this.recursoRepository.findOne({
        where: { id: numericId },
        relations: ['tipo'],
      });
      if (
        recurso?.tipo?.nombre?.toLowerCase() === 'reactivo' &&
        recurso.requierePreparacion
      ) {
        return next();
      }
      throw new NotFoundException('Stock no encontrado para este recurso');
    }

    next();
  }
}
