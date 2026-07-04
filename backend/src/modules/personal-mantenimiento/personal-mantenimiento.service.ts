import { Injectable } from '@nestjs/common';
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
}
