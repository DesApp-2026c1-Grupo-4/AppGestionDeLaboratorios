import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Recurso } from './recurso.entity';
import { Edificio } from '../edificio/edificio.entity';

@Injectable()
export class RecursoService {
  constructor(
    @InjectRepository(Recurso)
    private recursoRepository: Repository<Recurso>,
  ) {}

  private excludeKeys(obj: any, keys: string[]): any {
    const result = { ...obj };
    keys.forEach(key => delete result[key]);
    return result;
  }

  async findAll(): Promise<Recurso[]> {
    const recursos = await this.recursoRepository.find({ 
      relations: ['tipo', 'edificio'],
      order: { nombre: 'ASC' },
    });
    return recursos.map(r => this.excludeKeys(r, ['tipoId', 'edificioId']));
  }

  async findOne(id: number): Promise<Recurso | null> {
    const recurso = await this.recursoRepository.findOne({
      where: { id },
      relations: ['tipo', 'edificio'],
    });
    if (!recurso) return null;
    return this.excludeKeys(recurso, ['tipoId', 'edificioId']);
  }

  async create(data: Partial<Recurso>): Promise<Recurso> {
    const recurso = this.recursoRepository.create(data);
    const saved = await this.recursoRepository.save(recurso);
    return this.excludeKeys(saved, ['tipoId', 'edificioId']);
  }

  async update(id: number, data: Partial<Recurso>): Promise<Recurso> {
    const entity = await this.findOne(id);
    if (!entity) {
      throw new NotFoundException(`Recurso con ID ${id} no encontrado`);
    }
    await this.recursoRepository.update(id, data);
    return (await this.findOne(id))!;
  }

  async delete(id: number): Promise<void> {
    const result = await this.recursoRepository.softDelete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Recurso con ID ${id} no encontrado`);
    }
  }

  async getAgrupadosPorTipo(): Promise<{
    equipos: Recurso[];
    materiales: Recurso[];
    reactivos: Recurso[];
  }> {
    const recursos = await this.recursoRepository.find({
      relations: ['tipo', 'edificio'],
      order: { nombre: 'ASC' },
    });

    const equipos: Recurso[] = [];
    const materiales: Recurso[] = [];
    const reactivos: Recurso[] = [];

    for (const recurso of recursos) {
      const mapped = this.excludeKeys(recurso, ['tipoId', 'edificioId']);
      if (recurso.tipo?.nombre === 'equipo') {
        equipos.push(mapped);
      } else if (recurso.tipo?.nombre === 'material') {
        materiales.push(mapped);
      } else if (recurso.tipo?.nombre === 'reactivo') {
        reactivos.push(mapped);
      }
    }

    equipos.sort((a, b) => a.nombre.localeCompare(b.nombre));
    materiales.sort((a, b) => a.nombre.localeCompare(b.nombre));
    reactivos.sort((a, b) => a.nombre.localeCompare(b.nombre));

    return { equipos, materiales, reactivos };
  }
}