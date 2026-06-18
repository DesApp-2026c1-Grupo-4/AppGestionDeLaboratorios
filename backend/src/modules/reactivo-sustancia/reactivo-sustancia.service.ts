import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ReactivoSustancia } from './reactivo-sustancia.entity';
import { Recurso } from '../recurso/recurso.entity';

@Injectable()
export class ReactivoSustanciaService {
  constructor(
    @InjectRepository(ReactivoSustancia)
    private reactivoSustanciaRepository: Repository<ReactivoSustancia>,
    @InjectRepository(Recurso)
    private recursoRepository: Repository<Recurso>,
  ) {}

  async findAll(): Promise<ReactivoSustancia[]> {
    return this.reactivoSustanciaRepository.find({
      relations: ['reactivo', 'reactivo.tipo', 'sustancia', 'sustancia.tipo'],
    });
  }

  async findOne(id: number): Promise<ReactivoSustancia | null> {
    return this.reactivoSustanciaRepository.findOne({
      where: { id },
      relations: ['reactivo', 'reactivo.tipo', 'sustancia', 'sustancia.tipo'],
    });
  }

  async findByReactivo(reactivoId: number): Promise<ReactivoSustancia[]> {
    return this.reactivoSustanciaRepository.find({
      where: { reactivoId },
      relations: ['sustancia', 'sustancia.tipo'],
    });
  }

  async create(data: {
    reactivoId: number;
    sustanciaId: number;
    cantidad: number;
  }): Promise<ReactivoSustancia> {
    const reactivo = await this.recursoRepository.findOne({
      where: { id: data.reactivoId },
      relations: ['tipo'],
    });
    if (!reactivo) {
      throw new NotFoundException(
        `Recurso con ID ${data.reactivoId} no encontrado`,
      );
    }
    if (reactivo.tipo?.nombre !== 'reactivo') {
      throw new BadRequestException(
        `El recurso con ID ${data.reactivoId} no es de tipo reactivo`,
      );
    }

    const sustancia = await this.recursoRepository.findOne({
      where: { id: data.sustanciaId },
      relations: ['tipo'],
    });
    if (!sustancia) {
      throw new NotFoundException(
        `Recurso con ID ${data.sustanciaId} no encontrado`,
      );
    }
    if (sustancia.tipo?.nombre !== 'sustancia_basica') {
      throw new BadRequestException(
        `El recurso con ID ${data.sustanciaId} no es de tipo sustancia_basica`,
      );
    }

    const existing = await this.reactivoSustanciaRepository.findOne({
      where: { reactivoId: data.reactivoId, sustanciaId: data.sustanciaId },
    });
    if (existing) {
      throw new ConflictException(
        'Esta sustancia ya está vinculada al reactivo',
      );
    }

    const entity = this.reactivoSustanciaRepository.create(data);
    return this.reactivoSustanciaRepository.save(entity);
  }

  async update(
    id: number,
    data: { cantidad: number },
  ): Promise<ReactivoSustancia> {
    const entity = await this.findOne(id);
    if (!entity) {
      throw new NotFoundException(`Vínculo con ID ${id} no encontrado`);
    }
    entity.cantidad = data.cantidad;
    return this.reactivoSustanciaRepository.save(entity);
  }

  async delete(id: number): Promise<void> {
    const entity = await this.findOne(id);
    if (!entity) {
      throw new NotFoundException(`Vínculo con ID ${id} no encontrado`);
    }
    await this.reactivoSustanciaRepository.remove(entity);
  }
}
