import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Stock } from './stock.entity';
import { MovimientoStock, TipoMovimiento } from './movimiento-stock.entity';
import {
  CreateMovimientoStockDto,
  UpdateMovimientoStockDto,
} from './dto/stock.dto';
import { Recurso } from '../recurso/recurso.entity';
import { ReactivoSustancia } from '../reactivo-sustancia/reactivo-sustancia.entity';
import { TipoRecurso } from '../tipo-recurso/tipo-recurso.entity';
import { Edificio } from '../edificio/edificio.entity';
import { Pedido } from '../pedido/pedido.entity';

export interface StockGroupedItem {
  recursoId: number;
  cantidadActual: number;
  recurso?: {
    id: number;
    nombre: string;
    tipo?: { id: number; nombre: string };
  };
}

interface RawEstadisticaRow {
  recursoId: string;
  nombre: string;
  tipo: string;
  edificioId: string | null;
  edificio: string | null;
  total: string;
}

interface RawEstadisticaEdificioRow {
  recursoId: string;
  recurso: string;
  edificioId: string | null;
  edificio: string | null;
  [key: string]: string | null | undefined;
}

export interface EstadisticaRecursoItem {
  recursoId: number;
  nombre: string;
  tipo: string;
  total: number;
  porEdificio: Array<{
    edificioId: number;
    edificio: string | null;
    total: number;
  }>;
}

export interface EstadisticaRecursoEdificioItem {
  recursoId: number;
  recurso: string;
  edificioId: number | null;
  edificio: string | null;
  [key: string]: number | string | null | undefined;
}

export interface AgrupadoItem {
  recursoId: number;
  recurso: { nombre: string | undefined };
  cantidadActual: number;
}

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
    @InjectRepository(ReactivoSustancia)
    private reactivoSustanciaRepository: Repository<ReactivoSustancia>,
  ) {}

  async findAll(): Promise<StockGroupedItem[]> {
    const stocks = await this.stockRepository.find({
      relations: ['recurso', 'recurso.tipo'],
    });

    const grouped = new Map<number, StockGroupedItem>();
    for (const s of stocks) {
      const existing = grouped.get(s.recursoId);
      if (existing) {
        existing.cantidadActual += Number(s.cantidadActual);
      } else {
        grouped.set(s.recursoId, {
          recursoId: s.recursoId,
          cantidadActual: Number(s.cantidadActual),
          recurso: s.recurso
            ? {
                id: s.recurso.id,
                nombre: s.recurso.nombre,
                tipo: s.recurso.tipo
                  ? { id: s.recurso.tipo.id, nombre: s.recurso.tipo.nombre }
                  : undefined,
              }
            : undefined,
        });
      }
    }

    for (const entry of grouped.values()) {
      const tipo = entry.recurso?.tipo?.nombre?.toLowerCase();
      if (tipo === 'equipo' || tipo === 'material') {
        entry.cantidadActual = Math.floor(entry.cantidadActual);
      }
    }

    const { map: derivedMap, recursos: derivedRecursos } =
      await this.getDerivedStockData();
    for (const [id, cantidad] of derivedMap) {
      if (grouped.has(id)) {
        grouped.get(id)!.cantidadActual = cantidad;
      } else {
        const r = derivedRecursos.find((rr) => rr.id === id);
        grouped.set(id, {
          recursoId: id,
          cantidadActual: cantidad,
          recurso: r || { id, nombre: `Recurso ${id}`, tipo: undefined },
        });
      }
    }

    return Array.from(grouped.values());
  }

  async findByRecursoId(
    recursoId: number,
    edificioId?: number,
  ): Promise<Stock[]> {
    const where: { recursoId: number; edificioId?: number } = { recursoId };
    if (edificioId !== undefined) {
      where.edificioId = edificioId;
    }
    return this.stockRepository.find({
      where,
      relations: ['recurso', 'recurso.tipo', 'edificio'],
    });
  }

  async getCantidadDisponible(
    recursoId: number,
    edificioId?: number,
  ): Promise<number> {
    const recurso = await this.recursoRepository.findOne({
      where: { id: recursoId },
      relations: ['tipo'],
    });
    if (
      recurso?.tipo?.nombre?.toLowerCase() === 'reactivo' &&
      recurso.requierePreparacion
    ) {
      return this.getCantidadDerivadaReactivo(recursoId);
    }
    const stocks = await this.findByRecursoId(recursoId, edificioId);
    return stocks.reduce((sum, s) => sum + Number(s.cantidadActual), 0);
  }

  private async getCantidadDerivadaReactivo(
    reactivoId: number,
  ): Promise<number> {
    const vinculos = await this.reactivoSustanciaRepository.find({
      where: { reactivoId },
    });
    if (vinculos.length === 0) return 0;

    let minStock = Infinity;
    for (const v of vinculos) {
      const stockSustancia = await this.getCantidadDisponible(v.sustanciaId);
      minStock = Math.min(minStock, stockSustancia / v.cantidad);
    }
    return minStock === Infinity ? 0 : minStock;
  }

  private async getDerivedStockData(): Promise<{
    map: Map<number, number>;
    recursos: {
      id: number;
      nombre: string;
      tipo: { id: number; nombre: string };
    }[];
  }> {
    const reactivosPrep = await this.recursoRepository.find({
      where: { requierePreparacion: true },
      relations: ['tipo'],
    });
    const map = new Map<number, number>();
    const recursos: {
      id: number;
      nombre: string;
      tipo: { id: number; nombre: string };
    }[] = [];
    for (const r of reactivosPrep) {
      if (r.tipo?.nombre?.toLowerCase() === 'reactivo') {
        map.set(r.id, await this.getCantidadDerivadaReactivo(r.id));
        recursos.push({
          id: r.id,
          nombre: r.nombre,
          tipo: { id: r.tipo.id, nombre: r.tipo.nombre },
        });
      }
    }
    return { map, recursos };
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

  async createMovimiento(
    dto: CreateMovimientoStockDto,
  ): Promise<MovimientoStock> {
    const recurso = await this.recursoRepository.findOne({
      where: { id: dto.recursoId },
      relations: ['tipo'],
    });
    if (!recurso) {
      throw new NotFoundException(
        `Recurso con ID ${dto.recursoId} no encontrado`,
      );
    }

    if (dto.pedidoId) {
      const pedido = await this.pedidoRepository.findOneBy({
        id: dto.pedidoId,
      });
      if (!pedido) {
        throw new NotFoundException(
          `Pedido con ID ${dto.pedidoId} no encontrado`,
        );
      }
    }
    const tipoRecurso = recurso.tipo?.nombre?.toLowerCase();
    if (tipoRecurso === 'equipo' || tipoRecurso === 'material') {
      if (dto.cantidad % 1 !== 0) {
        throw new BadRequestException(
          `La cantidad para "${recurso.nombre}" (${tipoRecurso}) debe ser un número entero`,
        );
      }
    }

    if (
      dto.tipo === 'ingreso' &&
      tipoRecurso === 'reactivo' &&
      recurso.requierePreparacion
    ) {
      throw new BadRequestException(
        `No se puede ingresar stock de "${recurso.nombre}" porque requiere preparación. Su stock se deriva de las sustancias básicas vinculadas.`,
      );
    }

    const esReactivoPreparacion =
      tipoRecurso === 'reactivo' && recurso.requierePreparacion;
    const stocks = await this.findByRecursoId(dto.recursoId, dto.edificioId);
    let stock = stocks.length > 0 ? stocks[0] : null;
    if (!stock && !esReactivoPreparacion) {
      stock = this.stockRepository.create({
        recursoId: dto.recursoId,
        edificioId: dto.edificioId,
        cantidadActual: 0,
      });
      stock = await this.stockRepository.save(stock);
      stock.cantidadActual = Number(stock.cantidadActual) || 0;
    }

    const tipoEnum = dto.tipo as TipoMovimiento;

    if (
      (tipoEnum === TipoMovimiento.ROTURA ||
        tipoEnum === TipoMovimiento.EXPIRADO) &&
      dto.pedidoId
    ) {
      const where: {
        recursoId: number;
        pedidoId: number;
        tipo: TipoMovimiento;
        edificioId?: number;
      } = {
        recursoId: dto.recursoId,
        pedidoId: dto.pedidoId,
        tipo: tipoEnum,
      };
      if (dto.edificioId !== undefined) {
        where.edificioId = dto.edificioId;
      }
      const existingMovimiento = await this.movimientoStockRepository.findOne({
        where,
      });

      if (existingMovimiento) {
        const diferencia = dto.cantidad - existingMovimiento.cantidad;
        if (stock) {
          if (diferencia > 0 && Number(stock.cantidadActual) < diferencia) {
            throw new BadRequestException(
              'Stock insuficiente para actualizar el movimiento',
            );
          }
          if (diferencia > 0) {
            stock.cantidadActual = Math.max(
              0,
              Number(stock.cantidadActual) - diferencia,
            );
          } else if (diferencia < 0) {
            stock.cantidadActual =
              Number(stock.cantidadActual) + Math.abs(diferencia);
          }
          await this.stockRepository.save(stock);
        }
        existingMovimiento.cantidad = dto.cantidad;
        return this.movimientoStockRepository.save(existingMovimiento);
      }
    }

    if (stock) {
      switch (tipoEnum) {
        case TipoMovimiento.INGRESO:
          stock.cantidadActual = Number(stock.cantidadActual) + Number(dto.cantidad);
          break;
        case TipoMovimiento.EN_USO:
          break;
        case TipoMovimiento.DESECHO:
        case TipoMovimiento.ROTURA:
        case TipoMovimiento.EXPIRADO:
          stock.cantidadActual = Math.max(
            0,
            Number(stock.cantidadActual) - Number(dto.cantidad),
          );
          break;
      }
    }

    const movimiento = this.movimientoStockRepository.create({
      recursoId: dto.recursoId,
      edificioId: dto.edificioId,
      cantidad: dto.cantidad,
      tipo: tipoEnum,
      pedidoId: dto.pedidoId,
    });

    if (stock) {
      await this.stockRepository.save(stock);
    }
    return this.movimientoStockRepository.save(movimiento);
  }

  async getMovimientosByPedido(
    pedidoId: number,
    tipo?: string,
  ): Promise<MovimientoStock[]> {
    const where: { pedidoId: number; tipo?: TipoMovimiento } = { pedidoId };
    if (tipo) {
      where.tipo = tipo as TipoMovimiento;
    }
    return this.movimientoStockRepository.find({
      where,
      relations: ['edificio', 'recurso'],
      order: { fecha: 'DESC' },
    });
  }

  async updateMovimiento(
    id: number,
    dto: UpdateMovimientoStockDto,
  ): Promise<MovimientoStock> {
    const movimiento = await this.movimientoStockRepository.findOneBy({ id });
    if (!movimiento) {
      throw new NotFoundException(`Movimiento con ID ${id} no encontrado`);
    }

    if (!movimiento.pedidoId) {
      throw new BadRequestException(
        'Solo se puede actualizar movimientos asociados a un pedido',
      );
    }

    const recurso = await this.recursoRepository.findOne({
      where: { id: movimiento.recursoId },
      relations: ['tipo'],
    });
    if (recurso) {
      const tipoRecurso = recurso.tipo?.nombre?.toLowerCase();
      if (tipoRecurso === 'equipo' || tipoRecurso === 'material') {
      if (Number(dto.cantidad) % 1 !== 0) {
          throw new BadRequestException(
            `La cantidad para "${recurso.nombre}" (${tipoRecurso}) debe ser un número entero`,
          );
        }
      }
    }

    const diferencia = dto.cantidad - movimiento.cantidad;
    const stocks = await this.findByRecursoId(
      movimiento.recursoId,
      movimiento.edificioId,
    );
    const stock = stocks.length > 0 ? stocks[0] : null;

    if (stock) {
      const tipoEnum = movimiento.tipo;
      if (tipoEnum === TipoMovimiento.INGRESO) {
        stock.cantidadActual = Number(stock.cantidadActual) + diferencia;
      } else if (tipoEnum === TipoMovimiento.EN_USO) {
        // en_uso no modifica stock
      } else {
        // desecho, rotura, expirado
        if (diferencia > 0 && Number(stock.cantidadActual) < diferencia) {
          throw new BadRequestException(
            'Stock insuficiente para actualizar el movimiento',
          );
        }
        stock.cantidadActual = Math.max(
          0,
          Number(stock.cantidadActual) - diferencia,
        );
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

    const stocks = await this.findByRecursoId(
      movimiento.recursoId,
      movimiento.edificioId,
    );
    const stock = stocks.length > 0 ? stocks[0] : null;

    if (stock) {
      const tipoEnum = movimiento.tipo;
      switch (tipoEnum) {
        case TipoMovimiento.INGRESO:
          stock.cantidadActual = Math.max(
            0,
            Number(stock.cantidadActual) - movimiento.cantidad,
          );
          break;
        case TipoMovimiento.EN_USO:
          break;
        case TipoMovimiento.DESECHO:
        case TipoMovimiento.ROTURA:
        case TipoMovimiento.EXPIRADO:
          stock.cantidadActual =
            Number(stock.cantidadActual) + Number(movimiento.cantidad);
          break;
      }
      await this.stockRepository.save(stock);
    }

    await this.movimientoStockRepository.remove(movimiento);
    return { success: true };
  }

  async eliminarRegistroMovimiento(id: number): Promise<{ success: boolean }> {
    const movimiento = await this.movimientoStockRepository.findOneBy({ id });
    if (!movimiento) {
      throw new NotFoundException(`Movimiento con ID ${id} no encontrado`);
    }
    await this.movimientoStockRepository.remove(movimiento);
    return { success: true };
  }

  async getHistorial(
    recursoId: number,
    edificioId?: number,
  ): Promise<MovimientoStock[]> {
    const where: { recursoId: number; edificioId?: number } = { recursoId };
    if (edificioId !== undefined) {
      where.edificioId = edificioId;
    }
    return this.movimientoStockRepository.find({
      where,
      order: { fecha: 'DESC' },
    });
  }

  async getStockConDetalles(recursoId: number, edificioId?: number) {
    const where: { recursoId: number; edificioId?: number } = { recursoId };
    if (edificioId !== undefined) {
      where.edificioId = edificioId;
    }
    const stocks = await this.stockRepository.find({
      where,
      relations: ['recurso', 'recurso.tipo', 'edificio'],
    });

    const stocksActivos = stocks.filter((s) => s.recurso !== null);

    if (stocksActivos.length === 0) {
      return [];
    }

    const recurso = stocksActivos[0].recurso;
    if (
      recurso.tipo?.nombre?.toLowerCase() === 'reactivo' &&
      recurso.requierePreparacion
    ) {
      const vinculos = await this.reactivoSustanciaRepository.find({
        where: { reactivoId: recursoId },
        relations: ['sustancia', 'sustancia.tipo'],
      });
      return [
        {
          recursoId,
          edificioId: undefined,
          cantidadActual: await this.getCantidadDerivadaReactivo(recursoId),
          esDerivado: true,
          sustancias: await Promise.all(
            vinculos.map(async (v) => {
              const stockSustancia = await this.getCantidadDisponible(
                v.sustanciaId,
              );
              return {
                sustanciaId: v.sustanciaId,
                nombre: v.sustancia?.nombre,
                cantidadPorUnidad: v.cantidad,
                unidad: v.sustancia?.unidad ?? 'unidades',
                stockActual: stockSustancia,
              };
            }),
          ),
          recurso: {
            id: recurso.id,
            nombre: recurso.nombre,
            tipo: recurso.tipo
              ? { id: recurso.tipo.id, nombre: recurso.tipo.nombre }
              : undefined,
          },
        },
      ];
    }

    return stocksActivos.map((s) => ({
      recursoId: s.recursoId,
      edificioId: s.edificioId,
      cantidadActual: Number(s.cantidadActual),
      edificio: s.edificio
        ? { id: s.edificio.id, nombre: s.edificio.nombre }
        : undefined,
      recurso: {
        id: s.recurso.id,
        nombre: s.recurso.nombre,
        tipo: s.recurso.tipo
          ? { id: s.recurso.tipo.id, nombre: s.recurso.tipo.nombre }
          : undefined,
      },
    }));
  }

  async getStockWithRelations(): Promise<StockGroupedItem[]> {
    const stocks = await this.stockRepository.find({
      relations: ['recurso', 'recurso.tipo'],
    });

    const stocksActivos = stocks.filter((s) => s.recurso !== null);
    const grouped = new Map<number, StockGroupedItem>();
    for (const s of stocksActivos) {
      const existing = grouped.get(s.recursoId);
      if (existing) {
        existing.cantidadActual += Number(s.cantidadActual);
      } else {
        grouped.set(s.recursoId, {
          recursoId: s.recursoId,
          cantidadActual: Number(s.cantidadActual),
          recurso: s.recurso
            ? {
                id: s.recurso.id,
                nombre: s.recurso.nombre,
                tipo: s.recurso.tipo
                  ? { id: s.recurso.tipo.id, nombre: s.recurso.tipo.nombre }
                  : undefined,
              }
            : undefined,
        });
      }
    }

    for (const entry of grouped.values()) {
      const tipo = entry.recurso?.tipo?.nombre?.toLowerCase();
      if (tipo === 'equipo' || tipo === 'material') {
        entry.cantidadActual = Math.floor(entry.cantidadActual);
      }
    }

    const { map: derivedMap, recursos: derivedRecursos } =
      await this.getDerivedStockData();
    for (const [id, cantidad] of derivedMap) {
      if (grouped.has(id)) {
        grouped.get(id)!.cantidadActual = cantidad;
      } else {
        const r = derivedRecursos.find((rr) => rr.id === id);
        grouped.set(id, {
          recursoId: id,
          cantidadActual: cantidad,
          recurso: r || { id, nombre: `Recurso ${id}`, tipo: undefined },
        });
      }
    }

    return Array.from(grouped.values());
  }

  async getEstadisticasPorTipo(
    edificioId?: number,
  ): Promise<Record<string, number>> {
    const query = this.movimientoStockRepository
      .createQueryBuilder('ms')
      .select('ms.tipo', 'tipo')
      .addSelect('SUM(ms.cantidad)', 'total');

    if (edificioId !== undefined) {
      query.where('ms.edificioId = :edificioId', { edificioId });
    }

    query.groupBy('ms.tipo');

    const rows: Array<{ tipo: string; total: string }> =
      await query.getRawMany();

    const result: Record<string, number> = {};
    for (const t of Object.values(TipoMovimiento)) {
      result[t] = 0;
    }
    for (const row of rows) {
      result[row.tipo] = Number(row.total) || 0;
    }
    return result;
  }

  private validateTipoMovimiento(tipo?: string): void {
    if (
      tipo &&
      !Object.values(TipoMovimiento).includes(tipo as TipoMovimiento)
    ) {
      throw new BadRequestException(
        `Tipo inválido. Debe ser: ${Object.values(TipoMovimiento).join(', ')}`,
      );
    }
  }

  async getEstadisticasPorRecurso(
    tipo?: string,
    edificioId?: number,
  ): Promise<EstadisticaRecursoItem[]> {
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

    const rows: RawEstadisticaRow[] = await query.getRawMany();

    const recursoMap = new Map<number, EstadisticaRecursoItem>();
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
      const item = recursoMap.get(recursoId)!;
      const edificioTotal = Number(row.total) || 0;
      item.total += edificioTotal;
      if (row.edificioId !== null) {
        const edificioIdNum = parseInt(row.edificioId, 10);
        item.porEdificio.push({
          edificioId: isNaN(edificioIdNum) ? 0 : edificioIdNum,
          edificio: row.edificio || null,
          total: edificioTotal,
        });
      }
    }

    return Array.from(recursoMap.values());
  }

  async getEstadisticasPorRecursoEdificio(
    tipo?: string,
    edificioId?: number,
  ): Promise<EstadisticaRecursoEdificioItem[]> {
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

    const rows: RawEstadisticaEdificioRow[] = await query.getRawMany();

    return rows.map((row: RawEstadisticaEdificioRow) => {
      const item: EstadisticaRecursoEdificioItem = {
        recursoId: parseInt(row.recursoId, 10),
        recurso: row.recurso,
        edificioId: row.edificioId ? parseInt(row.edificioId, 10) : null,
        edificio: row.edificio || null,
      };
      if (tipo) {
        item[tipo] = Number(row[tipo]) || 0;
      } else {
        for (const t of Object.values(TipoMovimiento)) {
          item[t] = Number(row[t]) || 0;
        }
      }
      return item;
    });
  }

  async getRecursoIdsByEdificio(edificioId: number): Promise<number[]> {
    const stocks = await this.stockRepository
      .createQueryBuilder('stock')
      .where('stock.edificioId = :edificioId', { edificioId })
      .select('DISTINCT stock.recursoId', 'recursoId')
      .getRawMany<{ recursoId: string }>();
    return stocks.map((s) => Number(s.recursoId));
  }

  async getAgrupadosPorTipo(): Promise<{
    materiales: AgrupadoItem[];
    reactivos: AgrupadoItem[];
    sustanciasBasicas: AgrupadoItem[];
  }> {
    const stocks = await this.stockRepository.find({
      relations: ['recurso', 'recurso.tipo'],
    });

    const stocksActivos = stocks.filter((s) => s.recurso !== null);
    const grouped = new Map<
      number,
      {
        recursoId: number;
        nombre: string | undefined;
        cantidadActual: number;
        tipo: string;
      }
    >();
    for (const stock of stocksActivos) {
      const existing = grouped.get(stock.recursoId);
      if (existing) {
        existing.cantidadActual += Number(stock.cantidadActual);
      } else {
        grouped.set(stock.recursoId, {
          recursoId: stock.recursoId,
          nombre: stock.recurso?.nombre,
          cantidadActual: Number(stock.cantidadActual),
          tipo: stock.recurso?.tipo?.nombre || '',
        });
      }
    }

    const materiales: AgrupadoItem[] = [];
    const reactivos: AgrupadoItem[] = [];
    const sustanciasBasicas: AgrupadoItem[] = [];

    const { map: derivedMap, recursos: derivedRecursos } =
      await this.getDerivedStockData();
    for (const [id, cantidad] of derivedMap) {
      if (grouped.has(id)) {
        grouped.get(id)!.cantidadActual = cantidad;
        grouped.get(id)!.tipo = 'reactivo';
      } else {
        const r = derivedRecursos.find((rr) => rr.id === id);
        grouped.set(id, {
          recursoId: id,
          nombre: r?.nombre || `Recurso ${id}`,
          cantidadActual: cantidad,
          tipo: 'reactivo',
        });
      }
    }

    for (const item of grouped.values()) {
      const entry = {
        recursoId: item.recursoId,
        recurso: { nombre: item.nombre },
        cantidadActual:
          item.tipo === 'reactivo' || item.tipo === 'sustancia_basica'
            ? item.cantidadActual
            : Math.floor(item.cantidadActual),
      };
      if (item.tipo === 'material') {
        materiales.push(entry);
      } else if (item.tipo === 'reactivo') {
        reactivos.push(entry);
      } else if (item.tipo === 'sustancia_basica') {
        sustanciasBasicas.push(entry);
      }
    }

    return { materiales, reactivos, sustanciasBasicas };
  }
}
