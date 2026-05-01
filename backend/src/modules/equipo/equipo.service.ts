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

  private excludeKeys(obj: any, keys: string[]): any {
    const result = { ...obj };
    keys.forEach(key => delete result[key]);
    return result;
  }

  async findAll(): Promise<Equipo[]> {
    const equipos = await this.equipoRepository.find({ 
      relations: ['recurso', 'laboratorio'] 
    });
    return equipos.map(e => this.excludeKeys(e, ['recursoId', 'laboratorioId']));
  }

  async findOne(id: number): Promise<Equipo | null> {
    const equipo = await this.equipoRepository.findOne({
      where: { id },
      relations: ['recurso', 'laboratorio'],
    });
    if (!equipo) return null;
    return this.excludeKeys(equipo, ['recursoId', 'laboratorioId']);
  }

  async create(data: Partial<Equipo>): Promise<Equipo> {
    const equipo = this.equipoRepository.create(data);
    const saved = await this.equipoRepository.save(equipo);
    return this.excludeKeys(saved, ['recursoId', 'laboratorioId']);
  }

  async update(id: number, data: Partial<Equipo>): Promise<Equipo> {
    await this.equipoRepository.update(id, data);
    return (await this.findOne(id))!;
  }

  async delete(id: number): Promise<void> {
    await this.equipoRepository.delete(id);
  }
}