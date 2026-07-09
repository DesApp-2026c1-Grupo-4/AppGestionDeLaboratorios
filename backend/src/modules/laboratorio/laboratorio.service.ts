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

  private excludeKeys<T, K extends keyof T>(obj: T, keys: K[]): Omit<T, K> {
    const result = { ...obj };
    keys.forEach((key) => delete result[key]);
    return result;
  }

  async findAll(query?: { page?: number; limit?: number }): Promise<{
    data: Laboratorio[];
    meta: { total: number; page: number; limit: number; totalPages: number };
  }> {
    const { page = 1, limit = 10 } = query || {};
    const skip = (page - 1) * limit;

    const [labs, total] = await this.laboratorioRepository
      .createQueryBuilder('laboratorio')
      .leftJoinAndSelect('laboratorio.edificio', 'edificio')
      .skip(skip)
      .take(limit)
      .orderBy('laboratorio.nombre', 'ASC')
      .getManyAndCount();

    const data = labs.map((l) => this.excludeKeys(l, ['edificioId']));
    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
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
}
