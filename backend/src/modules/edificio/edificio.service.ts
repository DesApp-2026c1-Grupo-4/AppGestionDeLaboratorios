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

  async findOne(id: number): Promise<Edificio> {
    const edificio = await this.edificioRepository.findOneBy({ id });
    if (!edificio) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Edificio con ID ${id} no encontrado`,
        error: 'Not Found',
      });
    }
    return edificio;
  }

  async create(data: Partial<Edificio>): Promise<Edificio> {
    const edificio = this.edificioRepository.create(data);
    return this.edificioRepository.save(edificio);
  }

  async update(id: number, data: Partial<Edificio>): Promise<Edificio> {
    const exists = await this.edificioRepository.findOneBy({ id });
    if (!exists) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Edificio con ID ${id} no encontrado`,
        error: 'Not Found',
      });
    }
    await this.edificioRepository.update(id, data);
    return this.findOne(id);
  }

  async delete(id: number): Promise<void> {
    const exists = await this.edificioRepository.findOneBy({ id });
    if (!exists) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Edificio con ID ${id} no encontrado`,
        error: 'Not Found',
      });
    }
    await this.edificioRepository.delete(id);
  }
}