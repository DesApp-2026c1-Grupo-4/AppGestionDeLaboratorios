import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Docente } from './docente.entity';

@Injectable()
export class DocenteService {
  constructor(
    @InjectRepository(Docente)
    private docenteRepository: Repository<Docente>,
  ) {}

  async findAll(): Promise<Docente[]> {
    return this.docenteRepository.find();
  }

  async findOne(id: number): Promise<Docente | null> {
    return this.docenteRepository.findOneBy({ id });
  }
}
