import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Stock } from './stock.entity';
import { MovimientoStock, TipoMovimiento } from './movimiento-stock.entity';
import { CreateMovimientoStockDto, UpdateMovimientoStockDto } from './dto/stock.dto';
import { Recurso } from '../recurso/recurso.entity';
import { TipoRecurso } from '../tipo-recurso/tipo-recurso.entity';
import { Edificio } from '../edificio/edificio.entity';
import { Pedido } from '../pedido/pedido.entity';

@Injectable()
export class StockService {
  constructor(
    @InjectRepository(Stock)
    private stockRepository: Repository<Stock>,
    @InjectRepository(MovimientoStock)
    private movimientoStockRepository: Repository<MovimientoStock>,
    @InjectRepository(Recurso)
    private recursoRepository: Repository<Recurso>,
    @InjectRepository(Pedido)
    private pedidoRepository: Repository<Pedido>,
  ) {}

  async findAll(): Promise<any[]> {
    const stocks = await this.stockRepository.find({
      relations: ['recurso', 'recurso.tipo'],
    });

    const grouped = new Map<number, any>();
    for (const s of stocks) {
      const existing = grouped.get(s.recursoId);
      if (existing) {
        existing.cantidadActual += s.cantidadActual;
      } else {
        grouped.set(s.recursoId, {
          recursoId: s.recursoId,
          cantidadActual: s.cantidadActual,
          recurso: s.recurso ? {
            id: s.recurso.id,
            nombre: s.recurso.nombre,
            tipo: s.recurso.tipo ? { id: s.recurso.tipo.id, nombre: s.recurso.tipo.nombre } : undefined,
          } : undefined,
        });
      }
    }

    return Array.from(grouped.values());
  }

  async findByRecursoId(recursoId: number, edificioId?: number): Promise<Stock[]> {
    const where: any = { recursoId };
    if (edificioId !== undefined) {
      where.edificioId = edificioId;
    }
    return this.stockRepository.find({
      where,
      relations: ['recurso', 'recurso.tipo', 'edificio'],
    });
  }

  async getCantidadDisponible(recursoId: number, edificioId?: number): Promise<number> {
    const stocks = await this.findByRecursoId(recursoId, edificioId);
    return stocks.reduce((sum, s) => sum + s.cantidadActual, 0);
  }

  async findByTipo(tipo: string): Promise<Stock[]> {
    const tiposValidos = ['material', 'reactivo'];
    if (!tiposValidos.includes(tipo.toLowerCase())) {
      return [];
    }

    return this.stockRepository
      .createQueryBuilder('stock')
      .innerJoinAndSelect('stock.recurso', 'recurso')
      .innerJoinAndSelect('recurso.tipo', 'tipo')
      .leftJoinAndSelect('stock.edificio', 'edificio')
      .andWhere('recurso.deletedAt IS NULL')
      .andWhere('tipo.nombre = :tipo', { tipo: tipo.toLowerCase() })
      .getMany();
  }

  async createMovimiento(dto: CreateMovimientoStockDto): Promise<MovimientoStock> {
    const recurso = await this.recursoRepository.findOneBy({ id: dto.recursoId });
    if (!recurso) {
      throw new NotFoundException(`Recurso con ID ${dto.recursoId} no encontrado`);
    }

    if (dto.pedidoId) {
      const pedido = await this.pedidoRepository.findOneBy({ id: dto.pedidoId });
      if (!pedido) {
        throw new NotFoundException(`Pedido con ID ${dto.pedidoId} no encontrado`);
      }
    }

    const stocks = await this.findByRecursoId(dto.recursoId, dto.edificioId);
    let stock = stocks.length > 0 ? stocks[0] : null;
    if (!stock) {
      stock = this.stockRepository.create({
        recursoId: dto.recursoId,
        edificioId: dto.edificioId,
        cantidadActual: 0,
      });
      await this.stockRepository.save(stock);
    }

    const tipoEnum = dto.tipo as TipoMovimiento;

    if ((tipoEnum === TipoMovimiento.ROTURA || tipoEnum === TipoMovimiento.EXPIRADO) && dto.pedidoId) {
      const where: any = {
        recursoId: dto.recursoId,
        pedidoId: dto.pedidoId,
        tipo: tipoEnum,
      };
      if (dto.edificioId !== undefined) {
        where.edificioId = dto.edificioId;
      }
      const existingMovimiento = await this.movimientoStockRepository.findOne({ where });

      if (existingMovimiento) {
        const diferencia = dto.cantidad - existingMovimiento.cantidad;
        if (diferencia > 0 && stock.cantidadActual < diferencia) {
          throw new BadRequestException('Stock insuficiente para actualizar el movimiento');
        }
        if (diferencia > 0) {
          stock.cantidadActual = Math.max(0, stock.cantidadActual - diferencia);
        } else if (diferencia < 0) {
          stock.cantidadActual += Math.abs(diferencia);
        }
        existingMovimiento.cantidad = dto.cantidad;
        await this.stockRepository.save(stock);
        return this.movimientoStockRepository.save(existingMovimiento);
      }
    }

    switch (tipoEnum) {
      case TipoMovimiento.INGRESO:
        stock.cantidadActual += dto.cantidad;
        break;
      case TipoMovimiento.EN_USO:
        break;
      case TipoMovimiento.DESECHO:
      case TipoMovimiento.ROTURA:
      case TipoMovimiento.EXPIRADO:
        stock.cantidadActual = Math.max(0, stock.cantidadActual - dto.cantidad);
        break;
    }

    const movimiento = this.movimientoStockRepository.create({
      recursoId: dto.recursoId,
      edificioId: dto.edificioId,
      cantidad: dto.cantidad,
      tipo: tipoEnum,
      pedidoId: dto.pedidoId,
    });

    await this.stockRepository.save(stock);
    return this.movimientoStockRepository.save(movimiento);
  }

  async getMovimientosByPedido(pedidoId: number, tipo?: string): Promise<MovimientoStock[]> {
    const where: any = { pedidoId };
    if (tipo) {
      where.tipo = tipo;
    }
    return this.movimientoStockRepository.find({
      where,
      relations: ['edificio', 'recurso'],
      order: { fecha: 'DESC' },
    });
  }

  async updateMovimiento(id: number, dto: UpdateMovimientoStockDto): Promise<MovimientoStock> {
    const movimiento = await this.movimientoStockRepository.findOneBy({ id });
    if (!movimiento) {
      throw new NotFoundException(`Movimiento con ID ${id} no encontrado`);
    }

    if (!movimiento.pedidoId) {
      throw new BadRequestException('Solo se puede actualizar movimientos asociados a un pedido');
    }

    const diferencia = dto.cantidad - movimiento.cantidad;
    const stocks = await this.findByRecursoId(movimiento.recursoId, movimiento.edificioId);
    const stock = stocks.length > 0 ? stocks[0] : null;

    if (stock) {
      const tipoEnum = movimiento.tipo as TipoMovimiento;
      if (tipoEnum === TipoMovimiento.INGRESO) {
        stock.cantidadActual += diferencia;
      } else if (tipoEnum === TipoMovimiento.EN_USO) {
        // en_uso no modifica stock
      } else {
        // desecho, rotura, expirado
        if (diferencia > 0 && stock.cantidadActual < diferencia) {
          throw new BadRequestException('Stock insuficiente para actualizar el movimiento');
        }
        stock.cantidadActual = Math.max(0, stock.cantidadActual - diferencia);
      }
      await this.stockRepository.save(stock);
    }

    movimiento.cantidad = dto.cantidad;
    return this.movimientoStockRepository.save(movimiento);
  }

  async deleteMovimiento(id: number): Promise<{ success: boolean }> {
    const movimiento = await this.movimientoStockRepository.findOneBy({ id });
    if (!movimiento) {
      throw new NotFoundException(`Movimiento con ID ${id} no encontrado`);
    }

    const stocks = await this.findByRecursoId(movimiento.recursoId, movimiento.edificioId);
    const stock = stocks.length > 0 ? stocks[0] : null;

    if (stock) {
      const tipoEnum = movimiento.tipo as TipoMovimiento;
      switch (tipoEnum) {
        case TipoMovimiento.INGRESO:
          stock.cantidadActual = Math.max(0, stock.cantidadActual - movimiento.cantidad);
          break;
        case TipoMovimiento.EN_USO:
          break;
        case TipoMovimiento.DESECHO:
        case TipoMovimiento.ROTURA:
        case TipoMovimiento.EXPIRADO:
          stock.cantidadActual += movimiento.cantidad;
          break;
      }
      await this.stockRepository.save(stock);
    }

    await this.movimientoStockRepository.remove(movimiento);
    return { success: true };
  }

  async getHistorial(recursoId: number, edificioId?: number): Promise<MovimientoStock[]> {
    const where: any = { recursoId };
    if (edificioId !== undefined) {
      where.edificioId = edificioId;
    }
    return this.movimientoStockRepository.find({
      where,
      order: { fecha: 'DESC' },
    });
  }

  async getStockConDetalles(recursoId: number, edificioId?: number) {
    const where: any = { recursoId };
    if (edificioId !== undefined) {
      where.edificioId = edificioId;
    }
    const stocks = await this.stockRepository.find({
      where,
      relations: ['recurso', 'recurso.tipo', 'edificio'],
    });
    if (stocks.length === 0) return [];
    return stocks.map(s => ({
      recursoId: s.recursoId,
      edificioId: s.edificioId,
      cantidadActual: s.cantidadActual,
      edificio: s.edificio ? { id: s.edificio.id, nombre: s.edificio.nombre } : undefined,
      recurso: s.recurso ? {
        id: s.recurso.id,
        nombre: s.recurso.nombre,
        tipo: s.recurso.tipo ? { id: s.recurso.tipo.id, nombre: s.recurso.tipo.nombre } : undefined,
      } : undefined,
    }));
  }

  async getStockWithRelations(): Promise<any[]> {
    const stocks = await this.stockRepository.find({
      relations: ['recurso', 'recurso.tipo'],
    });

    const grouped = new Map<number, any>();
    for (const s of stocks) {
      const existing = grouped.get(s.recursoId);
      if (existing) {
        existing.cantidadActual += s.cantidadActual;
      } else {
        grouped.set(s.recursoId, {
          recursoId: s.recursoId,
          cantidadActual: s.cantidadActual,
          recurso: s.recurso ? {
            id: s.recurso.id,
            nombre: s.recurso.nombre,
            tipo: s.recurso.tipo ? { id: s.recurso.tipo.id, nombre: s.recurso.tipo.nombre } : undefined,
          } : undefined,
        });
      }
    }

    return Array.from(grouped.values());
  }

  async getEstadisticasPorTipo(edificioId?: number): Promise<Record<string, number>> {
    const query = this.movimientoStockRepository
      .createQueryBuilder('ms')
      .select('ms.tipo', 'tipo')
      .addSelect('SUM(ms.cantidad)', 'total');

    if (edificioId !== undefined) {
      query.where('ms.edificioId = :edificioId', { edificioId });
    }

    query.groupBy('ms.tipo');

    const rows = await query.getRawMany();

    const result: Record<string, number> = {};
    for (const t of Object.values(TipoMovimiento)) {
      result[t] = 0;
    }
    for (const row of rows) {
      result[row.tipo] = parseInt(row.total, 10) || 0;
    }
    return result;
  }

  private validateTipoMovimiento(tipo?: string): void {
    if (tipo && !Object.values(TipoMovimiento).includes(tipo as TipoMovimiento)) {
      throw new BadRequestException(
        `Tipo inválido. Debe ser: ${Object.values(TipoMovimiento).join(', ')}`,
      );
    }
  }

  async getEstadisticasPorRecurso(tipo?: string, edificioId?: number): Promise<any[]> {
    this.validateTipoMovimiento(tipo);

    const query = this.movimientoStockRepository
      .createQueryBuilder('ms')
      .innerJoin(Recurso, 'r', 'r.id = ms.recursoId')
      .innerJoin(TipoRecurso, 'tr', 'tr.id = r.tipoId')
      .select('ms.recursoId', 'recursoId')
      .addSelect('r.nombre', 'nombre')
      .addSelect('tr.nombre', 'tipo')
      .addSelect('ms.edificioId', 'edificioId')
      .addSelect('e.nombre', 'edificio')
      .addSelect('SUM(ms.cantidad)', 'total')
      .leftJoin(Edificio, 'e', 'e.id = ms.edificioId');

    if (tipo) {
      query.where('ms.tipo = :tipo', { tipo });
    }
    if (edificioId !== undefined) {
      query.andWhere('ms.edificioId = :edificioId', { edificioId });
    }

    query
      .groupBy('ms.recursoId')
      .addGroupBy('r.nombre')
      .addGroupBy('tr.nombre')
      .addGroupBy('ms.edificioId')
      .addGroupBy('e.nombre')
      .orderBy('r.nombre');

    const rows = await query.getRawMany();

    const recursoMap = new Map<number, any>();
    for (const row of rows) {
      const recursoId = parseInt(row.recursoId, 10);
      if (!recursoMap.has(recursoId)) {
        recursoMap.set(recursoId, {
          recursoId,
          nombre: row.nombre,
          tipo: row.tipo,
          total: 0,
          porEdificio: [],
        });
      }
      const item = recursoMap.get(recursoId);
      const edificioTotal = parseInt(row.total, 10) || 0;
      item.total += edificioTotal;
      if (row.edificioId !== null) {
        item.porEdificio.push({
          edificioId: parseInt(row.edificioId, 10),
          edificio: row.edificio || null,
          total: edificioTotal,
        });
      }
    }

    return Array.from(recursoMap.values());
  }

  async getEstadisticasPorRecursoEdificio(tipo?: string, edificioId?: number): Promise<any[]> {
    this.validateTipoMovimiento(tipo);

    const query = this.movimientoStockRepository
      .createQueryBuilder('ms')
      .innerJoin(Recurso, 'r', 'r.id = ms.recursoId')
      .leftJoin(Edificio, 'e', 'e.id = ms.edificioId')
      .select('ms.recursoId', 'recursoId')
      .addSelect('r.nombre', 'recurso')
      .addSelect('e.id', 'edificioId')
      .addSelect('e.nombre', 'edificio');

    if (tipo) {
      query.addSelect('SUM(ms.cantidad)', tipo);
      query.where('ms.tipo = :tipo', { tipo });
    } else {
      for (const t of Object.values(TipoMovimiento)) {
        const param = `tipo_${t}`;
        query.addSelect(
          `SUM(CASE WHEN ms.tipo = :${param} THEN ms.cantidad ELSE 0 END)`,
          t,
        );
        query.setParameter(param, t);
      }
    }

    if (edificioId !== undefined) {
      query.andWhere('ms.edificioId = :edificioId', { edificioId });
    }

    query
      .groupBy('ms.recursoId')
      .addGroupBy('r.nombre')
      .addGroupBy('e.id')
      .addGroupBy('e.nombre')
      .orderBy('r.nombre');

    const rows = await query.getRawMany();

    return rows.map((row: any) => {
      const item: any = {
        recursoId: parseInt(row.recursoId, 10),
        recurso: row.recurso,
        edificioId: row.edificioId ? parseInt(row.edificioId, 10) : null,
        edificio: row.edificio || null,
      };
      if (tipo) {
        item[tipo] = parseInt(row[tipo], 10) || 0;
      } else {
        for (const t of Object.values(TipoMovimiento)) {
          item[t] = parseInt(row[t], 10) || 0;
        }
      }
      return item;
    });
  }

  async getAgrupadosPorTipo(): Promise<{
    materiales: any[];
    reactivos: any[];
  }> {
    const stocks = await this.stockRepository.find({
      relations: ['recurso', 'recurso.tipo'],
    });

    const grouped = new Map<number, { recursoId: number; nombre: string | undefined; cantidadActual: number; tipo: string }>();
    for (const stock of stocks) {
      const existing = grouped.get(stock.recursoId);
      if (existing) {
        existing.cantidadActual += stock.cantidadActual;
      } else {
        grouped.set(stock.recursoId, {
          recursoId: stock.recursoId,
          nombre: stock.recurso?.nombre,
          cantidadActual: stock.cantidadActual,
          tipo: stock.recurso?.tipo?.nombre || '',
        });
      }
    }

    const materiales: any[] = [];
    const reactivos: any[] = [];

    for (const item of grouped.values()) {
      const entry = {
        recursoId: item.recursoId,
        recurso: { nombre: item.nombre },
        cantidadActual: item.cantidadActual,
      };
      if (item.tipo === 'material') {
        materiales.push(entry);
      } else if (item.tipo === 'reactivo') {
        reactivos.push(entry);
      }
    }

    return { materiales, reactivos };
  }
}