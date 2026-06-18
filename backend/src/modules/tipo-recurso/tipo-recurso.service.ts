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

  async findOne(id: number): Promise<TipoRecurso | null> {
    return this.tipoRecursoRepository.findOneBy({ id });
  }

  async create(data: Partial<TipoRecurso>): Promise<TipoRecurso> {
    const tipoRecurso = this.tipoRecursoRepository.create(data);
    return this.tipoRecursoRepository.save(tipoRecurso);
  }

  async update(id: number, data: Partial<TipoRecurso>): Promise<TipoRecurso> {
    const entity = await this.findOne(id);
    if (!entity) {
      throw new NotFoundException(`Tipo de recurso con ID ${id} no encontrado`);
    }
    await this.tipoRecursoRepository.update(id, data);
    return (await this.findOne(id))!;
  }

  async delete(id: number): Promise<void> {
    const result = await this.tipoRecursoRepository.softDelete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Tipo de recurso con ID ${id} no encontrado`);
    }
  }
}
