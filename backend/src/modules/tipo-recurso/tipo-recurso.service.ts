import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TipoRecurso } from './tipo-recurso.entity';

@Injectable()
export class TipoRecursoService {
  constructor(
    @InjectRepository(TipoRecurso)
    private tipoRecursoRepository: Repository<TipoRecurso>,
  ) {}

  async findAll(): Promise<TipoRecurso[]> {
    return this.tipoRecursoRepository.find();
  }

  async findOne(id: number): Promise<TipoRecurso | null> {
    return this.tipoRecursoRepository.findOneBy({ id });
  }
}
