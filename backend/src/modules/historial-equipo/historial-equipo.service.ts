import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, LessThan } from 'typeorm';
import { EquipoHistorial } from './historial-equipo.entity';
import { Equipo, EstadoEquipo } from '../equipo/equipo.entity';
import {
  CreateEquipoHistorialDto,
  UpdateEquipoHistorialDto,
} from './dto/historial-equipo.dto';
import { PedidoService } from '../pedido/pedido.service';

@Injectable()
export class HistorialEquipoService {
  constructor(
    @InjectRepository(EquipoHistorial)
    private historialRepository: Repository<EquipoHistorial>,
    @InjectRepository(Equipo)
    private equipoRepository: Repository<Equipo>,
    @Inject(forwardRef(() => PedidoService))
    private pedidoService: PedidoService,
  ) {}

  async create(dto: CreateEquipoHistorialDto): Promise<EquipoHistorial> {
    if (!dto.tipo) {
      if (dto.pedidoId != null) {
        if (
          dto.estadoNuevo === EstadoEquipo.MANTENIMIENTO ||
          dto.estadoNuevo === EstadoEquipo.FUERA_SERVICIO
        ) {
          dto.tipo = 'desperfecto';
        } else if (dto.estadoNuevo === EstadoEquipo.DISPONIBLE) {
          dto.tipo = 'mantenimiento';
        }
      } else {
        dto.tipo = 'ingreso';
      }
    }

    if (dto.pedidoId != null) {
      const esReporte =
        dto.estadoNuevo === EstadoEquipo.MANTENIMIENTO ||
        dto.estadoNuevo === EstadoEquipo.FUERA_SERVICIO;
      const esCompletado = dto.estadoNuevo === EstadoEquipo.DISPONIBLE;

      if (esReporte) {
        const existing = await this.historialRepository.findOne({
          where: [
            {
              equipoId: dto.equipoId,
              pedidoId: dto.pedidoId,
              estadoNuevo: EstadoEquipo.MANTENIMIENTO,
            },
            {
              equipoId: dto.equipoId,
              pedidoId: dto.pedidoId,
              estadoNuevo: EstadoEquipo.FUERA_SERVICIO,
            },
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
          tipo: dto.tipo,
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

    if (dto.estadoNuevo === EstadoEquipo.FUERA_SERVICIO) {
      await this.pedidoService.reportarProblemasPorEquipoFueraDeServicio(
        dto.equipoId,
        dto.pedidoId,
      );
    }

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
      tipo: 'mantenimiento',
      usosRestantes: 0,
    });
    const saved = await this.historialRepository.save(record);

    equipo.estado = EstadoEquipo.MANTENIMIENTO;
    await this.equipoRepository.save(equipo);

    return saved;
  }

  async createUso(
    equipoId: number,
    usosRestantes: number,
    pedidoId?: number,
  ): Promise<EquipoHistorial> {
    const record = this.historialRepository.create({
      equipoId,
      pedidoId,
      estadoNuevo: EstadoEquipo.DISPONIBLE,
      tipo: 'uso',
      usosRestantes,
    });
    return this.historialRepository.save(record);
  }

  async deleteUso(equipoId: number, pedidoId: number): Promise<void> {
    await this.historialRepository.delete({
      equipoId,
      pedidoId,
      tipo: 'uso',
    });
  }

  async update(
    id: number,
    dto: UpdateEquipoHistorialDto,
  ): Promise<EquipoHistorial> {
    const record = await this.historialRepository.findOneBy({ id });
    if (!record) {
      throw new NotFoundException(
        `Historial de equipo con ID ${id} no encontrado`,
      );
    }

    await this.historialRepository.update(id, dto);

    if (dto.estadoNuevo) {
      const equipo = await this.equipoRepository.findOneBy({
        id: record.equipoId,
      });
      await this.historialRepository.update(id, {
        usosRestantes: equipo?.usosRestantes ?? record.usosRestantes,
      });
      await this.actualizarEstadoEquipo(record.equipoId, dto.estadoNuevo);

      if (
        dto.estadoNuevo === EstadoEquipo.FUERA_SERVICIO &&
        record.estadoNuevo !== EstadoEquipo.FUERA_SERVICIO
      ) {
        await this.pedidoService.reportarProblemasPorEquipoFueraDeServicio(
          record.equipoId,
          record.pedidoId,
        );
      }
    }

    return (await this.historialRepository.findOneBy({ id }))!;
  }

  async findByPedido(pedidoId: number): Promise<EquipoHistorial[]> {
    const registros = await this.historialRepository.find({
      where: [{ pedidoId }],
      relations: ['equipo', 'equipo.recurso'],
      order: { createdAt: 'DESC' },
    });

    const equipoIdsConReporte = [
      ...new Set(
        registros
          .filter((h) => h.tipo === 'desperfecto')
          .map((h) => h.equipoId),
      ),
    ];

    if (equipoIdsConReporte.length > 0) {
      const arreglos = await this.historialRepository.find({
        where: {
          equipoId: In(equipoIdsConReporte),
          tipo: 'arreglo',
        },
        relations: ['equipo', 'equipo.recurso'],
      });
      registros.push(...arreglos);
      registros.sort(
        (a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0),
      );
    }

    return registros;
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
      throw new NotFoundException(
        `Historial de equipo con ID ${id} no encontrado`,
      );
    }

    const equipoId = record.equipoId;

    const newest = await this.historialRepository.findOne({
      where: { equipoId },
      order: { createdAt: 'DESC' },
    });
    if (newest && newest.id !== id) {
      throw new BadRequestException(
        `No se puede eliminar el reporte porque hay cambios más recientes para el equipo #${equipoId}. Elimine primero el reporte más actual.`,
      );
    }

    const createdAt = record.createdAt;
    await this.historialRepository.remove(record);

    const equipo = await this.equipoRepository.findOneBy({ id: equipoId });
    if (equipo) {
      const previous = await this.historialRepository.findOne({
        where: { equipoId, createdAt: LessThan(createdAt) },
        order: { createdAt: 'DESC' },
      });

      if (previous) {
        equipo.estado = previous.estadoNuevo as EstadoEquipo;
        equipo.usosRestantes = previous.usosRestantes ?? equipo.cantidadUsos;
      } else {
        equipo.estado = EstadoEquipo.DISPONIBLE;
        equipo.usosRestantes = equipo.cantidadUsos;
      }
      await this.equipoRepository.save(equipo);
    }

    return { success: true };
  }

  async findUltimosComentariosPorEquipos(
    equipoIds: number[],
  ): Promise<Map<number, string | null>> {
    if (equipoIds.length === 0) return new Map();

    const historiales = await this.historialRepository.find({
      where: { equipoId: In(equipoIds) },
      order: { createdAt: 'DESC' },
    });

    const comentarioMap = new Map<number, string | null>();
    const seen = new Set<number>();
    for (const h of historiales) {
      if (!seen.has(h.equipoId)) {
        seen.add(h.equipoId);
        comentarioMap.set(h.equipoId, h.comentario ?? null);
      }
    }
    return comentarioMap;
  }

  async getEstadisticasPorTipo(
    equipoId: number,
  ): Promise<Record<string, number>> {
    const query = this.historialRepository
      .createQueryBuilder('eh')
      .select('eh.tipo', 'tipo')
      .addSelect('COUNT(eh.id)', 'total')
      .where('eh.equipoId = :equipoId', { equipoId })
      .groupBy('eh.tipo');

    const rows: Array<{ tipo: string; total: string }> =
      await query.getRawMany();

    const result: Record<string, number> = {
      uso: 0,
      desperfecto: 0,
      mantenimiento: 0,
      arreglo: 0,
      ingreso: 0,
    };
    for (const row of rows) {
      result[row.tipo] = Number(row.total) || 0;
    }
    return result;
  }

  private async actualizarEstadoEquipo(
    equipoId: number,
    estadoNuevo: EstadoEquipo,
  ): Promise<void> {
    const equipo = await this.equipoRepository.findOneBy({ id: equipoId });
    if (equipo) {
      equipo.estado = estadoNuevo;
      if (estadoNuevo === EstadoEquipo.DISPONIBLE) {
        equipo.usosRestantes = equipo.cantidadUsos;
      }
      await this.equipoRepository.save(equipo);
    }
  }
}
