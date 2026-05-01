import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Laboratorio } from './laboratorio.entity';

@Injectable()
export class LaboratorioService {
  constructor(
    @InjectRepository(Laboratorio)
    private laboratorioRepository: Repository<Laboratorio>,
  ) {}

  async findAll(): Promise<Laboratorio[]> {
    return this.laboratorioRepository.find({ relations: ['edificio'] });
  }

  async findOne(id: number): Promise<Laboratorio | null> {
    return this.laboratorioRepository.findOne({
      where: { id },
      relations: ['edificio'],
    });
  }

  async create(data: Partial<Laboratorio>): Promise<Laboratorio> {
    const laboratorio = this.laboratorioRepository.create(data);
    return this.laboratorioRepository.save(laboratorio);
  }

  async update(id: number, data: Partial<Laboratorio>): Promise<Laboratorio> {
    await this.laboratorioRepository.update(id, data);
    return (await this.findOne(id))!;
  }

  async delete(id: number): Promise<void> {
    await this.laboratorioRepository.delete(id);
  }
}