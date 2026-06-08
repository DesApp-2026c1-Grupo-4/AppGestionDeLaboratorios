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
      const existing = await this.historialRepository.findOneBy({
        equipoId: dto.equipoId,
        pedidoId: dto.pedidoId,
      });
      if (existing) {
        throw new ConflictException(
          `Ya existe un registro de historial para el equipo ${dto.equipoId} en el pedido ${dto.pedidoId}`,
        );
      }
    }

    const record = this.historialRepository.create(dto);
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
      await this.actualizarEstadoEquipo(record.equipoId, dto.estadoNuevo);
    }

    return (await this.historialRepository.findOneBy({ id }))!;
  }

  async findByPedido(pedidoId: number): Promise<EquipoHistorial[]> {
    return this.historialRepository.find({
      where: { pedidoId },
      relations: ['equipo', 'equipo.recurso'],
    });
  }

  async findByEquipo(equipoId: number): Promise<EquipoHistorial[]> {
    return this.historialRepository.find({
      where: { equipoId },
      order: { createdAt: 'DESC' },
    });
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
