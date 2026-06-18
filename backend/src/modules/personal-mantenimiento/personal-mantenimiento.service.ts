import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PersonalMantenimiento } from './personal-mantenimiento.entity';

@Injectable()
export class PersonalMantenimientoService {
  constructor(
    @InjectRepository(PersonalMantenimiento)
    private personalMantenimientoRepository: Repository<PersonalMantenimiento>,
  ) {}

  async findAll(): Promise<PersonalMantenimiento[]> {
    return this.personalMantenimientoRepository.find();
  }

  async findOne(id: number): Promise<PersonalMantenimiento | null> {
    return this.personalMantenimientoRepository.findOneBy({ id });
  }

  async create(
    data: Partial<PersonalMantenimiento>,
  ): Promise<PersonalMantenimiento> {
    const entity = this.personalMantenimientoRepository.create(data);
    return this.personalMantenimientoRepository.save(entity);
  }

  async update(
    id: number,
    data: Partial<PersonalMantenimiento>,
  ): Promise<PersonalMantenimiento> {
    const entity = await this.findOne(id);
    if (!entity) {
      throw new NotFoundException(
        `Personal de mantenimiento con ID ${id} no encontrado`,
      );
    }
    await this.personalMantenimientoRepository.update(id, data);
    return (await this.findOne(id))!;
  }

  async delete(id: number): Promise<void> {
    const result = await this.personalMantenimientoRepository.softDelete(id);
    if (result.affected === 0) {
      throw new NotFoundException(
        `Personal de mantenimiento con ID ${id} no encontrado`,
      );
    }
  }
}
