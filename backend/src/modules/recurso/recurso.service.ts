import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Recurso } from './recurso.entity';

@Injectable()
export class RecursoService {
  constructor(
    @InjectRepository(Recurso)
    private recursoRepository: Repository<Recurso>,
  ) {}

  async findAll(): Promise<Recurso[]> {
    return this.recursoRepository.find({ relations: ['tipo'] });
  }

  async findOne(id: number): Promise<Recurso | null> {
    return this.recursoRepository.findOne({
      where: { id },
      relations: ['tipo'],
    });
  }

  async create(data: Partial<Recurso>): Promise<Recurso> {
    const recurso = this.recursoRepository.create(data);
    return this.recursoRepository.save(recurso);
  }

  async update(id: number, data: Partial<Recurso>): Promise<Recurso> {
    await this.recursoRepository.update(id, data);
    return (await this.findOne(id))!;
  }

  async delete(id: number): Promise<void> {
    await this.recursoRepository.delete(id);
  }
}