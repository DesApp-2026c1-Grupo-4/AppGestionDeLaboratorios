import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { Actividad } from './actividad.entity';
import { ActividadRecurso } from './actividad-recurso.entity';
import { CreateActividadDto, UpdateActividadDto } from './dto/actividad.dto';
import { StockService } from '../stock/stock.service';
import { Recurso } from '../recurso/recurso.entity';
import { Equipo } from '../equipo/equipo.entity';

@Injectable()
export class ActividadService {
  constructor(
    @InjectRepository(Actividad)
    private actividadRepository: Repository<Actividad>,
    @InjectRepository(ActividadRecurso)
    private actividadRecursoRepository: Repository<ActividadRecurso>,
    @InjectRepository(Recurso)
    private recursoRepository: Repository<Recurso>,
    @InjectRepository(Equipo)
    private equipoRepository: Repository<Equipo>,
    private stockService: StockService,
  ) {}

  private async validarRecursosExisten(
    recursos: { recursoId: number }[],
  ): Promise<void> {
    for (const r of recursos) {
      const recurso = await this.recursoRepository.findOne({
        where: { id: r.recursoId },
      });
      if (!recurso) {
        throw new NotFoundException(`Recurso ID ${r.recursoId} no encontrado`);
      }
    }
  }

  async findAll(): Promise<Actividad[]> {
    return this.actividadRepository.find({
      relations: ['recursos', 'laboratorio'],
    });
  }

  async findOne(id: number): Promise<Actividad> {
    const actividad = await this.actividadRepository.findOne({
      where: { id },
      relations: ['recursos', 'laboratorio'],
    });
    if (!actividad) {
      throw new NotFoundException(`Actividad con ID ${id} no encontrada`);
    }
    return actividad;
  }

  async create(data: CreateActividadDto): Promise<Actividad> {
    await this.validarRecursosExisten(data.recursos);
    const actividad = this.actividadRepository.create({
      nombre: data.nombre,
      descripcion: data.descripcion,
      laboratorioId: data.laboratorioId,
      recursos: data.recursos.map((r) => ({
        recursoId: r.recursoId,
        tipoId: r.tipoId,
        cantidad: r.cantidad,
      })),
    });
    return this.actividadRepository.save(actividad);
  }

  async update(id: number, data: UpdateActividadDto): Promise<Actividad> {
    if (data.recursos) {
      await this.validarRecursosExisten(data.recursos);
    }
    const actividad = await this.findOne(id);
    if (data.nombre !== undefined) actividad.nombre = data.nombre;
    if (data.descripcion !== undefined)
      actividad.descripcion = data.descripcion;
    actividad.laboratorioId = data.laboratorioId;
    actividad.laboratorio = undefined;

    if (data.recursos !== undefined) {
      if (actividad.recursos?.length) {
        await this.actividadRecursoRepository.remove(actividad.recursos);
      }
      actividad.recursos = data.recursos.map((r) => ({
        recursoId: r.recursoId,
        tipoId: r.tipoId,
        cantidad: r.cantidad,
      })) as ActividadRecurso[];
    }
    return this.actividadRepository.save(actividad);
  }

  async softDelete(id: number): Promise<void> {
    const actividad = await this.findOne(id);
    await this.actividadRepository.softRemove(actividad);
  }

  async getRecursosPorEdificio(edificioId: number): Promise<{
    equipos: Recurso[];
    materiales: Recurso[];
    reactivos: Recurso[];
  }> {
    const [equipoRecursoIdsEdificio, equipoRecursoIdsMovibles] =
      await Promise.all([
        this.equipoRepository
          .createQueryBuilder('eq')
          .innerJoin('eq.laboratorio', 'lab')
          .where('lab.edificioId = :edificioId', { edificioId })
          .select('DISTINCT eq.recursoId', 'recursoId')
          .getRawMany<{ recursoId: string }>()
          .then((rows) => rows.map((r) => Number(r.recursoId))),
        this.equipoRepository
          .createQueryBuilder('eq')
          .where('eq.esMovible = :movible', { movible: true })
          .select('DISTINCT eq.recursoId', 'recursoId')
          .getRawMany<{ recursoId: string }>()
          .then((rows) => rows.map((r) => Number(r.recursoId))),
      ]);

    const allRecursos = await this.recursoRepository.find({
      where: { deletedAt: IsNull() },
      relations: ['tipo'],
    });

    const equipoIdsSet = new Set([
      ...equipoRecursoIdsEdificio,
      ...equipoRecursoIdsMovibles,
    ]);

    return {
      equipos: allRecursos.filter(
        (r) => r.tipo?.nombre === 'equipo' && equipoIdsSet.has(r.id),
      ),
      materiales: allRecursos.filter((r) => r.tipo?.nombre === 'material'),
      reactivos: allRecursos.filter((r) => r.tipo?.nombre === 'reactivo'),
    };
  }
}
