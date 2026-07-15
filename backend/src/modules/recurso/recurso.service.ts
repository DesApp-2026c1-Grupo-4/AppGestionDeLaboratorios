import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Recurso } from './recurso.entity';
import { ReactivoSustancia } from '../reactivo-sustancia/reactivo-sustancia.entity';

@Injectable()
export class RecursoService {
  constructor(
    @InjectRepository(Recurso)
    private recursoRepository: Repository<Recurso>,
    @InjectRepository(ReactivoSustancia)
    private reactivoSustanciaRepository: Repository<ReactivoSustancia>,
  ) {}

  private excludeKeys<T, K extends keyof T>(obj: T, keys: K[]): Omit<T, K> {
    const result = { ...obj };
    keys.forEach((key) => delete result[key]);
    return result;
  }

  async findAll(query?: { page?: number; limit?: number }): Promise<{
    data: Recurso[];
    meta: { total: number; page: number; limit: number; totalPages: number };
  }> {
    const { page = 1, limit = 10 } = query || {};
    const skip = (page - 1) * limit;

    const [recursos, total] = await this.recursoRepository
      .createQueryBuilder('recurso')
      .leftJoinAndSelect('recurso.tipo', 'tipo')
      .where('recurso.deletedAt IS NULL')
      .skip(skip)
      .take(limit)
      .orderBy('recurso.nombre', 'ASC')
      .getManyAndCount();

    const data = recursos.map((r) =>
      this.excludeKeys(r, ['tipoId']),
    ) as unknown as Recurso[];

    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(id: number): Promise<Recurso | null> {
    const recurso = await this.recursoRepository.findOne({
      where: { id },
      relations: ['tipo'],
    });
    if (!recurso) return null;
    return this.excludeKeys(recurso, ['tipoId']) as unknown as Recurso;
  }

  async create(data: Partial<Recurso> & { tipoId: number }): Promise<Recurso> {
    const existente = await this.recursoRepository
      .createQueryBuilder('recurso')
      .where('recurso.nombre = :nombre', { nombre: data.nombre })
      .andWhere('recurso.deletedAt IS NULL')
      .getOne();
    if (existente) {
      throw new ConflictException(
        `Ya existe un recurso con el nombre "${data.nombre}".`,
      );
    }
    const recurso = this.recursoRepository.create(data);
    try {
      return await this.recursoRepository.save(recurso);
    } catch (err: unknown) {
      if ((err as { code?: string })?.code === '23505') {
        throw new ConflictException(
          `Ya existe un recurso con el nombre "${data.nombre}".`,
        );
      }
      throw err;
    }
  }

  async update(id: number, data: Partial<Recurso>): Promise<Recurso> {
    const entity = await this.findOne(id);
    if (!entity) {
      throw new NotFoundException(`Recurso con ID ${id} no encontrado`);
    }

    if (data.nombre && data.nombre !== entity.nombre) {
      const existente = await this.recursoRepository
        .createQueryBuilder('recurso')
        .where('recurso.nombre = :nombre', { nombre: data.nombre })
        .andWhere('recurso.deletedAt IS NULL')
        .andWhere('recurso.id != :id', { id })
        .getOne();
      if (existente) {
        throw new ConflictException(
          `Ya existe un recurso con el nombre "${data.nombre}".`,
        );
      }
    }

    if (data.requierePreparacion === true) {
      const reactivo = await this.recursoRepository.findOne({
        where: { id },
        relations: ['tipo'],
      });
      if (reactivo?.tipo?.nombre?.toLowerCase() === 'reactivo') {
        const vinculos = await this.reactivoSustanciaRepository.count({
          where: { reactivoId: id },
        });
        if (vinculos === 0) {
          throw new BadRequestException(
            'No se puede activar requierePreparacion sin sustancias básicas vinculadas. Agregue sustancias primero.',
          );
        }
      }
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
    sustanciasBasicas: Recurso[];
  }> {
    const recursos = await this.recursoRepository.find({
      relations: ['tipo'],
      order: { nombre: 'ASC' },
    });

    const equipos: Recurso[] = [];
    const materiales: Recurso[] = [];
    const reactivos: Recurso[] = [];
    const sustanciasBasicas: Recurso[] = [];

    for (const recurso of recursos) {
      const mapped = this.excludeKeys(recurso, [
        'tipoId',
      ]) as unknown as Recurso;
      const tipoNombre = recurso.tipo?.nombre;
      if (tipoNombre === 'equipo') {
        equipos.push(mapped);
      } else if (tipoNombre === 'material') {
        materiales.push(mapped);
      } else if (tipoNombre === 'reactivo') {
        reactivos.push(mapped);
      } else if (tipoNombre === 'sustancia_basica') {
        sustanciasBasicas.push(mapped);
      }
    }

    equipos.sort((a, b) => a.nombre.localeCompare(b.nombre));
    materiales.sort((a, b) => a.nombre.localeCompare(b.nombre));
    reactivos.sort((a, b) => a.nombre.localeCompare(b.nombre));
    sustanciasBasicas.sort((a, b) => a.nombre.localeCompare(b.nombre));

    return { equipos, materiales, reactivos, sustanciasBasicas };
  }
}
