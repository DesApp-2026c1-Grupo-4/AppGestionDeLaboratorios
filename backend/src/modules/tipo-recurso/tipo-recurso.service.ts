import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TipoRecurso } from './tipo-recurso.entity';

@Injectable()
export class TipoRecursoService {
  constructor(
    @InjectRepository(TipoRecurso)
    private tipoRecursoRepository: Repository<TipoRecurso>,
  ) {}

  async findAll(): Promise<TipoRecurso[]> {
    return this.tipoRecursoRepository.find();
  }

  async findOne(id: number): Promise<TipoRecurso> {
    const tipoRecurso = await this.tipoRecursoRepository.findOneBy({ id });
    if (!tipoRecurso) {
      throw new NotFoundException({
        statusCode: 404,
        message: `TipoRecurso con ID ${id} no encontrado`,
        error: 'Not Found',
      });
    }
    return tipoRecurso;
  }

  async create(data: Partial<TipoRecurso>): Promise<TipoRecurso> {
    const tipoRecurso = this.tipoRecursoRepository.create(data);
    return this.tipoRecursoRepository.save(tipoRecurso);
  }

  async update(id: number, data: Partial<TipoRecurso>): Promise<TipoRecurso> {
    const exists = await this.tipoRecursoRepository.findOneBy({ id });
    if (!exists) {
      throw new NotFoundException({
        statusCode: 404,
        message: `TipoRecurso con ID ${id} no encontrado`,
        error: 'Not Found',
      });
    }
    await this.tipoRecursoRepository.update(id, data);
    return this.findOne(id);
  }

  async delete(id: number): Promise<void> {
    const exists = await this.tipoRecursoRepository.findOneBy({ id });
    if (!exists) {
      throw new NotFoundException({
        statusCode: 404,
        message: `TipoRecurso con ID ${id} no encontrado`,
        error: 'Not Found',
      });
    }
    await this.tipoRecursoRepository.delete(id);
  }
}