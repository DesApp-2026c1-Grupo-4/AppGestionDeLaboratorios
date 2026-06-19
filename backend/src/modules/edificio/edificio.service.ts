import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Edificio } from './edificio.entity';

@Injectable()
export class EdificioService {
  constructor(
    @InjectRepository(Edificio)
    private edificioRepository: Repository<Edificio>,
  ) {}

  async findAll(): Promise<Edificio[]> {
    return this.edificioRepository.find({ relations: ['laboratorios'] });
  }

  async findOne(id: number): Promise<Edificio | null> {
    return this.edificioRepository.findOneBy({ id });
  }

  async create(data: Partial<Edificio>): Promise<Edificio> {
    const edificio = this.edificioRepository.create(data);
    return this.edificioRepository.save(edificio);
  }

  async update(id: number, data: Partial<Edificio>): Promise<Edificio> {
    const entity = await this.findOne(id);
    if (!entity) {
      throw new NotFoundException(`Edificio con ID ${id} no encontrado`);
    }
    await this.edificioRepository.update(id, data);
    return (await this.findOne(id))!;
  }

  async delete(id: number): Promise<void> {
    const result = await this.edificioRepository.softDelete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Edificio con ID ${id} no encontrado`);
    }
  }
}
