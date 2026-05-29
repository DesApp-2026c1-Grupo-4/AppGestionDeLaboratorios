import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Stock } from './stock.entity';
import { MovimientoStock, TipoMovimiento } from './movimiento-stock.entity';
import { CreateMovimientoStockDto } from './dto/stock.dto';
import { Recurso } from '../recurso/recurso.entity';
import { TipoRecurso } from '../tipo-recurso/tipo-recurso.entity';
import { Edificio } from '../edificio/edificio.entity';

@Injectable()
export class StockService {
  constructor(
    @InjectRepository(Stock)
    private stockRepository: Repository<Stock>,
    @InjectRepository(MovimientoStock)
    private movimientoStockRepository: Repository<MovimientoStock>,
    @InjectRepository(Recurso)
    private recursoRepository: Repository<Recurso>,
  ) {}

  private excludeKeys(obj: any, keys: string[]): any {
    const result = { ...obj };
    keys.forEach(key => delete result[key]);
    return result;
  }

  async findAll(): Promise<Stock[]> {
    return this.stockRepository.find({
      relations: ['recurso', 'recurso.tipo', 'recurso.edificio'],
    });
  }

  async findByRecursoId(recursoId: number): Promise<Stock | null> {
    return this.stockRepository.findOne({
      where: { recursoId },
      relations: ['recurso', 'recurso.tipo'],
    });
  }

  async getCantidadDisponible(recursoId: number): Promise<number> {
    const stock = await this.findByRecursoId(recursoId);
    return stock?.cantidadActual ?? 0;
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
      .andWhere('recurso.deletedAt IS NULL')
      .andWhere('tipo.nombre = :tipo', { tipo: tipo.toLowerCase() })
      .getMany();
  }

  async createMovimiento(dto: CreateMovimientoStockDto): Promise<MovimientoStock> {
    const recurso = await this.recursoRepository.findOneBy({ id: dto.recursoId });
    if (!recurso) {
      throw new NotFoundException(`Recurso con ID ${dto.recursoId} no encontrado`);
    }

    let stock = await this.findByRecursoId(dto.recursoId);
    if (!stock) {
      stock = this.stockRepository.create({ recursoId: dto.recursoId, cantidadActual: 0 });
      await this.stockRepository.save(stock);
    }

    const tipoEnum = dto.tipo as TipoMovimiento;
    const cantidadAnterior = stock.cantidadActual;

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
      cantidad: dto.cantidad,
      tipo: tipoEnum,
    });

    await this.stockRepository.save(stock);
    return this.movimientoStockRepository.save(movimiento);
  }

  async getHistorial(recursoId: number): Promise<MovimientoStock[]> {
    return this.movimientoStockRepository.find({
      where: { recursoId },
      order: { fecha: 'DESC' },
    });
  }

  async getStockConDetalles(recursoId: number) {
    const stock = await this.stockRepository.findOne({
      where: { recursoId },
      relations: ['recurso', 'recurso.tipo'],
    });
    if (!stock) return null;
    return this.excludeKeys(stock, ['recursoId']);
  }

  async getStockWithRelations(): Promise<any[]> {
    const stocks = await this.stockRepository.find({
      relations: ['recurso', 'recurso.tipo', 'recurso.edificio'],
    });
    return stocks.map(s => ({
      recursoId: s.recursoId,
      cantidadActual: s.cantidadActual,
      recurso: s.recurso ? {
        id: s.recurso.id,
        nombre: s.recurso.nombre,
        tipo: s.recurso.tipo ? { id: s.recurso.tipo.id, nombre: s.recurso.tipo.nombre } : undefined,
        edificio: s.recurso.edificio ? { id: s.recurso.edificio.id, nombre: s.recurso.edificio.nombre } : undefined,
      } : undefined,
    }));
  }

  async getEstadisticasPorTipo(): Promise<Record<string, number>> {
    const rows = await this.movimientoStockRepository
      .createQueryBuilder('ms')
      .select('ms.tipo', 'tipo')
      .addSelect('SUM(ms.cantidad)', 'total')
      .groupBy('ms.tipo')
      .getRawMany();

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

  async getEstadisticasPorRecurso(tipo?: string): Promise<any[]> {
    this.validateTipoMovimiento(tipo);

    const query = this.movimientoStockRepository
      .createQueryBuilder('ms')
      .innerJoin(Recurso, 'r', 'r.id = ms.recursoId')
      .select('ms.recursoId', 'recursoId')
      .addSelect('r.nombre', 'recurso');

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

    query.groupBy('ms.recursoId').addGroupBy('r.nombre').orderBy('r.nombre');

    const rows = await query.getRawMany();

    return rows.map((row: any) => {
      const item: any = { recursoId: parseInt(row.recursoId, 10), recurso: row.recurso };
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

  async getEstadisticasPorRecursoEdificio(tipo?: string): Promise<any[]> {
    this.validateTipoMovimiento(tipo);

    const query = this.movimientoStockRepository
      .createQueryBuilder('ms')
      .innerJoin(Recurso, 'r', 'r.id = ms.recursoId')
      .leftJoin(Edificio, 'e', 'e.id = r.edificioId')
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

    const materiales: any[] = [];
    const reactivos: any[] = [];

    for (const stock of stocks) {
      const item = {
        recursoId: stock.recursoId,
        recurso: stock.recurso ? {
          nombre: stock.recurso.nombre,
        } : undefined,
        cantidadActual: stock.cantidadActual,
      };

      if (stock.recurso?.tipo?.nombre === 'material') {
        materiales.push(item);
      } else if (stock.recurso?.tipo?.nombre === 'reactivo') {
        reactivos.push(item);
      }
    }

    return { materiales, reactivos };
  }
}