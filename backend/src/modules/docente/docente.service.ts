import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Docente } from './docente.entity';

@Injectable()
export class DocenteService {
  constructor(
    @InjectRepository(Docente)
    private docenteRepository: Repository<Docente>,
  ) {}

  async findAll(): Promise<Docente[]> {
    return this.docenteRepository.find();
  }

  async findOne(id: number): Promise<Docente | null> {
    return this.docenteRepository.findOneBy({ id });
  }

  async create(data: Partial<Docente>): Promise<Docente> {
    const docente = this.docenteRepository.create(data);
    return this.docenteRepository.save(docente);
  }

  async update(id: number, data: Partial<Docente>): Promise<Docente> {
    const entity = await this.findOne(id);
    if (!entity) {
      throw new NotFoundException(`Docente con ID ${id} no encontrado`);
    }
    await this.docenteRepository.update(id, data);
    return (await this.findOne(id))!;
  }

  async delete(id: number): Promise<void> {
    const result = await this.docenteRepository.softDelete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Docente con ID ${id} no encontrado`);
    }
  }
}
