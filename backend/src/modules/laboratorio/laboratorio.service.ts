import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Laboratorio } from './laboratorio.entity';
import { Edificio } from '../edificio/edificio.entity';

@Injectable()
export class LaboratorioService {
  constructor(
    @InjectRepository(Laboratorio)
    private laboratorioRepository: Repository<Laboratorio>,
  ) {}

  async findAll(): Promise<Laboratorio[]> {
    return this.laboratorioRepository.find({ relations: ['edificio'] });
  }

  async findOne(id: number): Promise<Laboratorio> {
    const laboratorio = await this.laboratorioRepository.findOne({
      where: { id },
      relations: ['edificio'],
    });
    if (!laboratorio) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Laboratorio con ID ${id} no encontrado`,
        error: 'Not Found',
      });
    }
    return laboratorio;
  }

  async create(data: Partial<Laboratorio>): Promise<Laboratorio> {
    const laboratorio = this.laboratorioRepository.create(data);
    return this.laboratorioRepository.save(laboratorio);
  }

  async update(id: number, data: Partial<Laboratorio>): Promise<Laboratorio> {
    const exists = await this.laboratorioRepository.findOneBy({ id });
    if (!exists) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Laboratorio con ID ${id} no encontrado`,
        error: 'Not Found',
      });
    }
    await this.laboratorioRepository.update(id, data);
    return this.findOne(id);
  }

  async delete(id: number): Promise<void> {
    const exists = await this.laboratorioRepository.findOneBy({ id });
    if (!exists) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Laboratorio con ID ${id} no encontrado`,
        error: 'Not Found',
      });
    }
    await this.laboratorioRepository.delete(id);
  }
}