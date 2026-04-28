import { Injectable, NotFoundException } from '@nestjs/common';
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

  async findOne(id: number): Promise<Docente> {
    const docente = await this.docenteRepository.findOneBy({ id });
    if (!docente) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Docente con ID ${id} no encontrado`,
        error: 'Not Found',
      });
    }
    return docente;
  }

  async create(data: Partial<Docente>): Promise<Docente> {
    const docente = this.docenteRepository.create(data);
    return this.docenteRepository.save(docente);
  }

  async update(id: number, data: Partial<Docente>): Promise<Docente> {
    const exists = await this.docenteRepository.findOneBy({ id });
    if (!exists) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Docente con ID ${id} no encontrado`,
        error: 'Not Found',
      });
    }
    await this.docenteRepository.update(id, data);
    return this.findOne(id);
  }

  async delete(id: number): Promise<void> {
    const exists = await this.docenteRepository.findOneBy({ id });
    if (!exists) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Docente con ID ${id} no encontrado`,
        error: 'Not Found',
      });
    }
    await this.docenteRepository.delete(id);
  }
}