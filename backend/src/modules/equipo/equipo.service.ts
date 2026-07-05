import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Equipo, EstadoEquipo } from './equipo.entity';
import { Laboratorio } from '../laboratorio/laboratorio.entity';
import { Stock } from '../stock/stock.entity';
import { HistorialEquipoService } from '../historial-equipo/historial-equipo.service';

@Injectable()
export class EquipoService {
  constructor(
    @InjectRepository(Equipo)
    private equipoRepository: Repository<Equipo>,
    @InjectRepository(Laboratorio)
    private laboratorioRepository: Repository<Laboratorio>,
    @InjectRepository(Stock)
    private stockRepository: Repository<Stock>,
    private historialEquipoService: HistorialEquipoService,
  ) {}

  private excludeKeys(obj: any, keys: string[]): any {
    const result = { ...obj };
    keys.forEach((key) => delete result[key]);
    return result;
  }

  async findAll(): Promise<Equipo[]> {
    const equipos = await this.equipoRepository.find({
      relations: ['recurso', 'laboratorio'],
    });
    equipos.sort((a, b) =>
      (a.recurso?.nombre || '').localeCompare(b.recurso?.nombre || ''),
    );
    return equipos.map((e) =>
      this.excludeKeys(e, ['recursoId', 'laboratorioId']),
    );
  }

  async findByEdificio(
    edificioId: number,
    incluirMovibles: boolean,
  ): Promise<any[]> {
    const equipos = await this.equipoRepository.find({
      where: { estado: EstadoEquipo.DISPONIBLE },
      relations: ['recurso', 'laboratorio', 'laboratorio.edificio'],
    });
    // Regla: incluir todos los equipos cuyo laboratorio pertenece al edificio
    // (movibles y no movibles). Además incluir equipos movibles que pertenezcan
    // a otros edificios si `incluirMovibles` es true.
    const filtered = equipos.filter((eq) => {
      const eqEdificioId = eq.laboratorio?.edificio?.id;
      if (eqEdificioId === edificioId) return true;
      if (eq.esMovible && incluirMovibles) return true;
      return false;
    });

    filtered.sort((a, b) =>
      (a.recurso?.nombre || '').localeCompare(b.recurso?.nombre || ''),
    );

    return filtered.map((e) => ({
      id: e.id,
      estado: e.estado,
      esMovible: e.esMovible,
      recurso: e.recurso
        ? {
            id: e.recurso.id,
            nombre: e.recurso.nombre,
          }
        : undefined,
      laboratorio: e.laboratorio
        ? {
            id: e.laboratorio.id,
            edificio: e.laboratorio.edificio
              ? {
                  id: e.laboratorio.edificio.id,
                  nombre: e.laboratorio.edificio.nombre,
                }
              : undefined,
          }
        : undefined,
    }));
  }

  private async tieneStockEnEdificio(
    recursoId: number,
    edificioId: number,
  ): Promise<boolean> {
    const stocks = await this.stockRepository.find({
      where: { recursoId, edificioId },
    });
    return stocks.some((s) => s.cantidadActual > 0);
  }

  async contarDisponibles(
    recursoId: number,
    edificioId?: number,
  ): Promise<number> {
    const equipos = await this.equipoRepository.find({
      where: { recursoId, estado: EstadoEquipo.DISPONIBLE },
      relations: ['laboratorio', 'laboratorio.edificio'],
    });

    return equipos.filter((eq) => {
      if (!edificioId) return true;
      if (eq.esMovible) return true;
      return eq.laboratorio?.edificio?.id === edificioId;
    }).length;
  }

  async findOne(id: number): Promise<Equipo | null> {
    if (!id || isNaN(id)) {
      return null;
    }
    const equipo = await this.equipoRepository.findOne({
      where: { id },
      relations: ['recurso', 'laboratorio'],
    });
    if (!equipo) return null;
    return this.excludeKeys(equipo, ['recursoId', 'laboratorioId']);
  }

  async create(data: Partial<Equipo>): Promise<Equipo> {
    const equipo = this.equipoRepository.create({
      ...data,
      usosRestantes: data.cantidadUsos,
    });
    const saved = await this.equipoRepository.save(equipo);
    return this.excludeKeys(saved, ['recursoId', 'laboratorioId']);
  }

  async decrementarUsos(equipoId: number, pedidoId?: number): Promise<void> {
    const equipo = await this.equipoRepository.findOneBy({ id: equipoId });
    if (!equipo || equipo.usosRestantes <= 0) return;
    equipo.usosRestantes -= 1;
    await this.equipoRepository.save(equipo);
    if (pedidoId) {
      await this.historialEquipoService.deleteUso(equipoId, pedidoId);
      await this.historialEquipoService.createUso(
        equipoId,
        equipo.usosRestantes,
        pedidoId,
      );
    }
    if (equipo.usosRestantes === 0) {
      equipo.estado = EstadoEquipo.MANTENIMIENTO;
      await this.historialEquipoService.createAutomatico(equipoId);
    }
  }

  async incrementarUsos(equipoId: number): Promise<void> {
    const equipo = await this.equipoRepository.findOneBy({ id: equipoId });
    if (!equipo || equipo.usosRestantes >= equipo.cantidadUsos) return;
    equipo.usosRestantes += 1;
    if (
      equipo.estado === EstadoEquipo.MANTENIMIENTO &&
      equipo.usosRestantes > 0
    ) {
      equipo.estado = EstadoEquipo.DISPONIBLE;
    }
    await this.equipoRepository.save(equipo);
  }

  async arreglarEquipo(equipoId: number): Promise<Equipo> {
    const equipo = await this.equipoRepository.findOne({
      where: { id: equipoId },
      relations: ['recurso', 'laboratorio'],
    });
    if (!equipo) {
      throw new NotFoundException(`Equipo con ID ${equipoId} no encontrado`);
    }
    if (equipo.estado !== EstadoEquipo.FUERA_SERVICIO) {
      throw new BadRequestException(
        'El equipo no está en estado fuera de servicio',
      );
    }

    equipo.estado = EstadoEquipo.DISPONIBLE;
    equipo.usosRestantes = equipo.cantidadUsos;
    const saved = await this.equipoRepository.save(equipo);

    await this.historialEquipoService.create({
      equipoId,
      estadoNuevo: EstadoEquipo.DISPONIBLE,
      comentario: 'Equipo reparado y vuelto a disponible',
      tipo: 'arreglo',
    });

    return this.excludeKeys(saved, [
      'recursoId',
      'laboratorioId',
    ]) as unknown as Equipo;
  }

  async completarMantenimiento(
    equipoId: number,
    pedidoId?: number,
  ): Promise<Equipo> {
    const equipo = await this.equipoRepository.findOne({
      where: { id: equipoId },
      relations: ['recurso', 'laboratorio'],
    });
    if (!equipo) {
      throw new NotFoundException(`Equipo con ID ${equipoId} no encontrado`);
    }
    if (equipo.estado !== EstadoEquipo.MANTENIMIENTO) {
      throw new BadRequestException(
        'El equipo no está en estado mantenimiento',
      );
    }

    equipo.estado = EstadoEquipo.DISPONIBLE;
    equipo.usosRestantes = equipo.cantidadUsos;
    const saved = await this.equipoRepository.save(equipo);

    await this.historialEquipoService.create({
      equipoId,
      ...(pedidoId && { pedidoId }),
      estadoNuevo: EstadoEquipo.DISPONIBLE,
      comentario: 'Mantenimiento completado',
      tipo: 'mantenimiento',
    });

    return this.excludeKeys(saved, ['recursoId', 'laboratorioId']);
  }

  async update(id: number, data: Partial<Equipo>): Promise<Equipo> {
    const entity = await this.findOne(id);
    if (!entity) {
      throw new NotFoundException(`Equipo con ID ${id} no encontrado`);
    }
    await this.equipoRepository.update(id, data);
    return (await this.findOne(id))!;
  }

  async delete(id: number): Promise<void> {
    const result = await this.equipoRepository.softDelete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Equipo con ID ${id} no encontrado`);
    }
  }

  async verificarDisponibilidadPorEdificio(
    laboratorioId: number,
    recursoId: number,
    cantidadSolicitada: number,
  ): Promise<{ disponible: boolean; mensaje?: string; edificios?: string[] }> {
    const laboratorio = await this.laboratorioRepository.findOne({
      where: { id: laboratorioId },
      relations: ['edificio'],
    });

    if (!laboratorio) {
      throw new NotFoundException(
        `Laboratorio con ID ${laboratorioId} no encontrado`,
      );
    }

    if (!laboratorio.edificioId) {
      return {
        disponible: false,
        mensaje: 'El laboratorio no tiene edificio asignado',
      };
    }

    const equipos = await this.equipoRepository.find({
      where: { recursoId },
      relations: ['recurso'],
    });

    if (equipos.length === 0) {
      return {
        disponible: false,
        mensaje: 'No existen equipos físicos para el recurso solicitado',
        edificios: [],
      };
    }

    const equiposDisponibles = equipos.filter(
      (e) => e.estado === EstadoEquipo.DISPONIBLE,
    );

    if (equiposDisponibles.length === 0) {
      return {
        disponible: false,
        mensaje: 'No hay equipos disponibles del recurso solicitado',
        edificios: [],
      };
    }

    const tieneStockEnEdificio = await this.tieneStockEnEdificio(
      recursoId,
      laboratorio.edificioId,
    );

    const equiposEnEdificio = equiposDisponibles.filter(
      (e) => tieneStockEnEdificio || e.esMovible,
    );

    if (equiposEnEdificio.length >= cantidadSolicitada) {
      return { disponible: true };
    }

    return {
      disponible: false,
      mensaje: `No hay suficientes equipos disponibles en el edificio (${equiposEnEdificio.length}) para la cantidad solicitada (${cantidadSolicitada})`,
      edificios: [],
    };
  }

  async getDetallado(): Promise<any[]> {
    const equipos = await this.equipoRepository.find({
      relations: [
        'recurso',
        'recurso.tipo',
        'laboratorio',
        'laboratorio.edificio',
      ],
    });

    equipos.sort((a, b) =>
      (a.recurso?.nombre || '').localeCompare(b.recurso?.nombre || ''),
    );

    return equipos.map((e) => ({
      id: e.id,
      estado: e.estado,
      esMovible: e.esMovible,
      usosRestantes: e.usosRestantes,
      recurso: e.recurso
        ? {
            id: e.recurso.id,
            nombre: e.recurso.nombre,
            tipo: e.recurso.tipo
              ? {
                  id: e.recurso.tipo.id,
                  nombre: e.recurso.tipo.nombre,
                }
              : undefined,
          }
        : undefined,
      laboratorio: e.laboratorio
        ? {
            id: e.laboratorio.id,
            nombre: e.laboratorio.nombre,
            edificio: e.laboratorio.edificio
              ? {
                  id: e.laboratorio.edificio.id,
                  nombre: e.laboratorio.edificio.nombre,
                }
              : undefined,
          }
        : undefined,
    }));
  }
}
