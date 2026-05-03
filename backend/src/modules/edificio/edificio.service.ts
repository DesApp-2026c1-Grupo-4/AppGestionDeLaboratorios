import { Injectable } from '@nestjs/common';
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
    await this.edificioRepository.update(id, data);
    return (await this.findOne(id))!;
  }

  async delete(id: number): Promise<void> {
    await this.edificioRepository.delete(id);
  }
}