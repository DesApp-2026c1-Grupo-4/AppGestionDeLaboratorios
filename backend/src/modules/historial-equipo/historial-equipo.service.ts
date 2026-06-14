import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EquipoHistorial } from './historial-equipo.entity';
import { Equipo, EstadoEquipo } from '../equipo/equipo.entity';
import { CreateEquipoHistorialDto, UpdateEquipoHistorialDto } from './dto/historial-equipo.dto';

@Injectable()
export class HistorialEquipoService {
  constructor(
    @InjectRepository(EquipoHistorial)
    private historialRepository: Repository<EquipoHistorial>,
    @InjectRepository(Equipo)
    private equipoRepository: Repository<Equipo>,
  ) {}

  async create(dto: CreateEquipoHistorialDto): Promise<EquipoHistorial> {
    if (dto.pedidoId != null) {
      const esReporte = dto.estadoNuevo === EstadoEquipo.MANTENIMIENTO || dto.estadoNuevo === EstadoEquipo.FUERA_SERVICIO;
      const esCompletado = dto.estadoNuevo === EstadoEquipo.DISPONIBLE;

      if (esReporte) {
        const existing = await this.historialRepository.findOne({
          where: [
            { equipoId: dto.equipoId, pedidoId: dto.pedidoId, estadoNuevo: EstadoEquipo.MANTENIMIENTO },
            { equipoId: dto.equipoId, pedidoId: dto.pedidoId, estadoNuevo: EstadoEquipo.FUERA_SERVICIO },
          ],
        });
        if (existing) {
          throw new ConflictException(
            `Ya existe un reporte para el equipo ${dto.equipoId} en el pedido ${dto.pedidoId}`,
          );
        }
      }

      if (esCompletado) {
        const existing = await this.historialRepository.findOneBy({
          equipoId: dto.equipoId,
          pedidoId: dto.pedidoId,
          estadoNuevo: EstadoEquipo.DISPONIBLE,
        });
        if (existing) {
          throw new ConflictException(
            `Ya se completó el mantenimiento del equipo ${dto.equipoId} en el pedido ${dto.pedidoId}`,
          );
        }
      }
    }

    const equipo = await this.equipoRepository.findOneBy({ id: dto.equipoId });
    const usosActual = equipo?.usosRestantes;

    const record = this.historialRepository.create({
      ...dto,
      usosRestantes: dto.usosRestantes ?? usosActual,
    });
    const saved = await this.historialRepository.save(record);

    await this.actualizarEstadoEquipo(dto.equipoId, dto.estadoNuevo);

    return saved;
  }

  async createAutomatico(equipoId: number): Promise<EquipoHistorial | null> {
    const equipo = await this.equipoRepository.findOneBy({ id: equipoId });
    if (!equipo) {
      throw new NotFoundException(`Equipo con ID ${equipoId} no encontrado`);
    }

    if (equipo.usosRestantes > 0) return null;

    const record = this.historialRepository.create({
      equipoId,
      pedidoId: undefined,
      estadoNuevo: EstadoEquipo.MANTENIMIENTO,
      usosRestantes: 0,
    });
    const saved = await this.historialRepository.save(record);

    equipo.estado = EstadoEquipo.MANTENIMIENTO;
    equipo.usosRestantes = equipo.cantidadUsos;
    await this.equipoRepository.save(equipo);

    return saved;
  }

  async update(id: number, dto: UpdateEquipoHistorialDto): Promise<EquipoHistorial> {
    const record = await this.historialRepository.findOneBy({ id });
    if (!record) {
      throw new NotFoundException(`Historial de equipo con ID ${id} no encontrado`);
    }

    await this.historialRepository.update(id, dto);

    if (dto.estadoNuevo) {
      const equipo = await this.equipoRepository.findOneBy({ id: record.equipoId });
      await this.historialRepository.update(id, {
        usosRestantes: equipo?.usosRestantes ?? record.usosRestantes,
      });
      await this.actualizarEstadoEquipo(record.equipoId, dto.estadoNuevo);
    }

    return (await this.historialRepository.findOneBy({ id }))!;
  }

  async findByPedido(pedidoId: number): Promise<EquipoHistorial[]> {
    return this.historialRepository.find({
      where: { pedidoId },
      relations: ['equipo', 'equipo.recurso'],
      order: { createdAt: 'DESC' },
    });
  }

  async findByEquipo(equipoId: number): Promise<EquipoHistorial[]> {
    return this.historialRepository.find({
      where: { equipoId },
      order: { createdAt: 'DESC' },
    });
  }

  async remove(id: number): Promise<{ success: boolean }> {
    const record = await this.historialRepository.findOneBy({ id });
    if (!record) {
      throw new NotFoundException(`Historial de equipo con ID ${id} no encontrado`);
    }

    const equipo = await this.equipoRepository.findOneBy({ id: record.equipoId });
    if (equipo) {
      if (record.estadoNuevo === EstadoEquipo.DISPONIBLE && record.pedidoId != null) {
        const report = await this.historialRepository.findOne({
          where: [
            { equipoId: record.equipoId, pedidoId: record.pedidoId, estadoNuevo: EstadoEquipo.MANTENIMIENTO },
            { equipoId: record.equipoId, pedidoId: record.pedidoId, estadoNuevo: EstadoEquipo.FUERA_SERVICIO },
          ],
        });
        if (report) {
          equipo.estado = report.estadoNuevo as EstadoEquipo;
          equipo.usosRestantes = report.usosRestantes ?? equipo.cantidadUsos;
        } else {
          equipo.estado = EstadoEquipo.DISPONIBLE;
          equipo.usosRestantes = record.usosRestantes ?? equipo.cantidadUsos;
        }
      } else {
        equipo.estado = EstadoEquipo.DISPONIBLE;
        equipo.usosRestantes = record.usosRestantes ?? equipo.cantidadUsos;
      }
      await this.equipoRepository.save(equipo);
    }

    await this.historialRepository.remove(record);
    return { success: true };
  }

  private async actualizarEstadoEquipo(equipoId: number, estadoNuevo: string): Promise<void> {
    const equipo = await this.equipoRepository.findOneBy({ id: equipoId });
    if (equipo) {
      equipo.estado = estadoNuevo as EstadoEquipo;
      equipo.usosRestantes = equipo.cantidadUsos;
      await this.equipoRepository.save(equipo);
    }
  }
}
