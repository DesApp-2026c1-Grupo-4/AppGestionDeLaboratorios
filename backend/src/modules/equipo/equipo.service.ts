import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Equipo } from './equipo.entity';

@Injectable()
export class EquipoService {
  constructor(
    @InjectRepository(Equipo)
    private equipoRepository: Repository<Equipo>,
  ) {}

  async findAll(): Promise<Equipo[]> {
    return this.equipoRepository.find({ relations: ['recurso', 'laboratorio'] });
  }

  async findOne(id: number): Promise<Equipo | null> {
    return this.equipoRepository.findOne({
      where: { id },
      relations: ['recurso', 'laboratorio'],
    });
  }

  async create(data: Partial<Equipo>): Promise<Equipo> {
    const equipo = this.equipoRepository.create(data);
    return this.equipoRepository.save(equipo);
  }

  async update(id: number, data: Partial<Equipo>): Promise<Equipo> {
    await this.equipoRepository.update(id, data);
    return (await this.findOne(id))!;
  }

  async delete(id: number): Promise<void> {
    await this.equipoRepository.delete(id);
  }
}