import { Injectable, NotFoundException } from '@nestjs/common';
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

  async findOne(id: number): Promise<Recurso> {
    const recurso = await this.recursoRepository.findOne({
      where: { id },
      relations: ['tipo'],
    });
    if (!recurso) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Recurso con ID ${id} no encontrado`,
        error: 'Not Found',
      });
    }
    return recurso;
  }

  async create(data: Partial<Recurso>): Promise<Recurso> {
    const recurso = this.recursoRepository.create(data);
    return this.recursoRepository.save(recurso);
  }

  async update(id: number, data: Partial<Recurso>): Promise<Recurso> {
    const exists = await this.recursoRepository.findOneBy({ id });
    if (!exists) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Recurso con ID ${id} no encontrado`,
        error: 'Not Found',
      });
    }
    await this.recursoRepository.update(id, data);
    return this.findOne(id);
  }

  async delete(id: number): Promise<void> {
    const exists = await this.recursoRepository.findOneBy({ id });
    if (!exists) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Recurso con ID ${id} no encontrado`,
        error: 'Not Found',
      });
    }
    await this.recursoRepository.delete(id);
  }
}