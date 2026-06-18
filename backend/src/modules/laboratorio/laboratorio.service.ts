import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Laboratorio } from './laboratorio.entity';

@Injectable()
export class LaboratorioService {
  constructor(
    @InjectRepository(Laboratorio)
    private laboratorioRepository: Repository<Laboratorio>,
  ) {}

  private excludeKeys(obj: any, keys: string[]): any {
    const result = { ...obj };
    keys.forEach((key) => delete result[key]);
    return result;
  }

  async findAll(): Promise<Laboratorio[]> {
    const labs = await this.laboratorioRepository.find({
      relations: ['edificio'],
      order: { nombre: 'ASC' },
    });
    return labs.map((l) => this.excludeKeys(l, ['edificioId']));
  }

  async findOne(id: number): Promise<Laboratorio | null> {
    const lab = await this.laboratorioRepository.findOne({
      where: { id },
      relations: ['edificio'],
    });
    if (!lab) return null;
    return this.excludeKeys(lab, ['edificioId']);
  }

  async create(data: Partial<Laboratorio>): Promise<Laboratorio> {
    const laboratorio = this.laboratorioRepository.create(data);
    const saved = await this.laboratorioRepository.save(laboratorio);
    return this.excludeKeys(saved, ['edificioId']);
  }

  async update(id: number, data: Partial<Laboratorio>): Promise<Laboratorio> {
    const entity = await this.findOne(id);
    if (!entity) {
      throw new NotFoundException(`Laboratorio con ID ${id} no encontrado`);
    }
    await this.laboratorioRepository.update(id, data);
    return (await this.findOne(id))!;
  }

  async delete(id: number): Promise<void> {
    const result = await this.laboratorioRepository.softDelete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Laboratorio con ID ${id} no encontrado`);
    }
  }

  async getDisponiblesPorCapacidad(
    cantidadAlumnos: number,
  ): Promise<Laboratorio[]> {
    const cantidad = Number(cantidadAlumnos) || 0;
    const labs = await this.laboratorioRepository
      .createQueryBuilder('laboratorio')
      .leftJoinAndSelect('laboratorio.edificio', 'edificio')
      .where('laboratorio.capacidad >= :cantidad', { cantidad })
      .andWhere('laboratorio.deletedAt IS NULL')
      .orderBy('laboratorio.nombre', 'ASC')
      .getMany();

    return labs.map((l) => this.excludeKeys(l, ['edificioId']));
  }
}
