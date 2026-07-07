import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Actividad } from './actividad.entity';
import { ActividadRecurso } from './actividad-recurso.entity';
import { CreateActividadDto, UpdateActividadDto } from './dto/actividad.dto';
import { StockService } from '../stock/stock.service';

@Injectable()
export class ActividadService {
  constructor(
    @InjectRepository(Actividad)
    private actividadRepository: Repository<Actividad>,
    @InjectRepository(ActividadRecurso)
    private actividadRecursoRepository: Repository<ActividadRecurso>,
    private stockService: StockService,
  ) {}

  private async validarStockRecursos(recursos: { recursoId: number; cantidad: number }[]): Promise<void> {
    for (const r of recursos) {
      const disponible = await this.stockService.getCantidadDisponible(r.recursoId);
      if (disponible < r.cantidad) {
        throw new BadRequestException(
          `Stock insuficiente para el recurso ID ${r.recursoId}. Disponible: ${disponible}, requerido: ${r.cantidad}`,
        );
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
    await this.validarStockRecursos(data.recursos);
    const actividad = this.actividadRepository.create({
      nombre: data.nombre,
      descripcion: data.descripcion,
      laboratorioId: data.laboratorioId,
      recursos: data.recursos.map(r => ({
        recursoId: r.recursoId,
        tipoId: r.tipoId,
        cantidad: r.cantidad,
      })),
    });
    return this.actividadRepository.save(actividad);
  }

  async update(id: number, data: UpdateActividadDto): Promise<Actividad> {
    if (data.recursos) {
      await this.validarStockRecursos(data.recursos);
    }
    const actividad = await this.findOne(id);
    if (data.nombre !== undefined) actividad.nombre = data.nombre;
    if (data.descripcion !== undefined) actividad.descripcion = data.descripcion;
    actividad.laboratorioId = data.laboratorioId;

    if (data.recursos !== undefined) {
      if (actividad.recursos?.length) {
        await this.actividadRecursoRepository.remove(actividad.recursos);
      }
      actividad.recursos = data.recursos.map(r => ({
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
}
