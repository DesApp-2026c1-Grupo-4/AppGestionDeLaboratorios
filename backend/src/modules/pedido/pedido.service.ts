import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Pedido } from './pedido.entity';
import { PedidoRecurso } from '../pedido-recurso/pedido-recurso.entity';
import { Recurso } from '../recurso/recurso.entity';
import { CreatePedidoDto, UpdatePedidoDto, QueryPedidoDto, RecursoPedidoDto } from './dto/pedido.dto';
import { EstadoPedido } from './pedido.entity';

@Injectable()
export class PedidoService {
  constructor(
    @InjectRepository(Pedido)
    private pedidoRepository: Repository<Pedido>,
    @InjectRepository(PedidoRecurso)
    private pedidoRecursoRepository: Repository<PedidoRecurso>,
    @InjectRepository(Recurso)
    private recursoRepository: Repository<Recurso>,
  ) {}

  private excludeKeys(obj: any, keys: string[]): any {
    if (!obj) return obj;
    const result = { ...obj };
    keys.forEach(key => delete result[key]);
    return result;
  }

  private excludePedidoKeys(pedido: any): any {
    return this.excludeKeys(pedido, ['docenteId', 'laboratorioId']);
  }

  private excludePedidoRecursoKeys(pedidoRecurso: any): any {
    return this.excludeKeys(pedidoRecurso, ['recursoId', 'tipoId', 'pedidoId']);
  }

  async create(createPedidoDto: CreatePedidoDto): Promise<Pedido> {
    const { equipos, materiales, reactivos, ...pedidoData } = createPedidoDto;
    
    const pedido = this.pedidoRepository.create({
      ...pedidoData,
      estado: EstadoPedido.PENDIENTE,
    });
    const savedPedido = await this.pedidoRepository.save(pedido);

    await this.savePedidoRecursos(savedPedido.id, equipos || []);
    await this.savePedidoRecursos(savedPedido.id, materiales || []);
    await this.savePedidoRecursos(savedPedido.id, reactivos || []);

    return (await this.findOne(savedPedido.id))!;
  }

  private async savePedidoRecursos(pedidoId: number, recursos: RecursoPedidoDto[]) {
    if (recursos && recursos.length > 0) {
      for (const r of recursos) {
        const recurso = await this.recursoRepository.findOneBy({ id: r.recursoId });
        const pedidoRecurso = this.pedidoRecursoRepository.create({
          pedidoId,
          recursoId: r.recursoId,
          cantidad: r.cantidad,
          tipoId: recurso?.tipoId,
        });
        await this.pedidoRecursoRepository.save(pedidoRecurso);
      }
    }
  }

  async findAll(query: QueryPedidoDto) {
    const { page = 1, limit = 10, estado, fecha } = query;
    const skip = (page - 1) * limit;

    const qb = this.pedidoRepository
      .createQueryBuilder('pedido')
      .leftJoinAndSelect('pedido.docente', 'docente')
      .leftJoinAndSelect('pedido.laboratorio', 'laboratorio')
      .leftJoinAndSelect('pedido.pedidoRecursos', 'pedidoRecurso')
      .leftJoinAndSelect('pedidoRecurso.recurso', 'recurso')
      .leftJoinAndSelect('recurso.tipo', 'tipo');

    if (estado) {
      qb.andWhere('pedido.estado = :estado', { estado });
    }

    if (fecha) {
      qb.andWhere('pedido.fecha = :fecha', { fecha });
    }

    const [pedidos, total] = await qb.skip(skip).take(limit).orderBy('pedido.creadoEn', 'DESC').getManyAndCount();

    const data = pedidos.map(p => {
      const cleaned = this.excludePedidoKeys(p);
      if (cleaned.pedidoRecursos) {
        cleaned.pedidoRecursos = cleaned.pedidoRecursos.map((pr: any) => this.excludePedidoRecursoKeys(pr));
      }
      return cleaned;
    });

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: number): Promise<Pedido | null> {
    const pedido = await this.pedidoRepository.findOne({
      where: { id },
      relations: [
        'docente',
        'laboratorio',
        'pedidoRecursos',
        'pedidoRecursos.recurso',
        'pedidoRecursos.recurso.tipo',
      ],
    });
    if (!pedido) return null;
    
    const cleaned = this.excludePedidoKeys(pedido);
    if (cleaned.pedidoRecursos) {
      cleaned.pedidoRecursos = cleaned.pedidoRecursos.map((pr: any) => this.excludePedidoRecursoKeys(pr));
    }
    return cleaned;
  }

  async update(id: number, updatePedidoDto: UpdatePedidoDto): Promise<Pedido> {
    const pedido = await this.findOne(id);

    if (!pedido) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Pedido con ID ${id} no encontrado`,
        error: 'Not Found',
      });
    }

    if (pedido.estado === EstadoPedido.ACEPTADO || pedido.estado === EstadoPedido.RECHAZADO) {
      throw new BadRequestException({
        statusCode: 400,
        message: 'No se puede editar un pedido que ya fue aceptado o rechazado',
        error: 'Bad Request',
      });
    }

    const { equipos, materiales, reactivos, ...pedidoData } = updatePedidoDto;

    if (equipos) {
      for (const r of equipos) {
        const exists = await this.recursoRepository.findOneBy({ id: r.recursoId });
        if (!exists) {
          throw new NotFoundException({
            statusCode: 404,
            message: `Recurso con ID ${r.recursoId} no encontrado`,
            error: 'Not Found',
          });
        }
      }
    }

    await this.pedidoRepository.update(id, pedidoData);

    if (equipos || materiales || reactivos) {
      await this.pedidoRecursoRepository.delete({ pedidoId: id });
      await this.savePedidoRecursos(id, equipos || []);
      await this.savePedidoRecursos(id, materiales || []);
      await this.savePedidoRecursos(id, reactivos || []);
    }

    const updated = await this.findOne(id);
    if (!updated) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Pedido con ID ${id} no encontrado`,
        error: 'Not Found',
      });
    }
    return updated;
  }

  async delete(id: number): Promise<void> {
    await this.pedidoRepository.delete(id);
  }

  async updateEstado(id: number, estado: string): Promise<Pedido> {
    const pedido = await this.findOne(id);

    if (!pedido) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Pedido con ID ${id} no encontrado`,
        error: 'Not Found',
      });
    }

    const estadoActual = pedido.estado;
    const nuevoEstado = estado;

    switch (estadoActual) {
      case EstadoPedido.PENDIENTE:
        if (nuevoEstado !== EstadoPedido.EN_CURSO) {
          throw new BadRequestException({
            statusCode: 400,
            message: 'Desde Pendiente solo se puede pasar a En Curso',
            error: 'Bad Request',
          });
        }
        break;

      case EstadoPedido.EN_CURSO:
        if (nuevoEstado !== EstadoPedido.ACEPTADO && nuevoEstado !== EstadoPedido.RECHAZADO) {
          throw new BadRequestException({
            statusCode: 400,
            message: 'Desde En Curso solo se puede aceptar o rechazar',
            error: 'Bad Request',
          });
        }
        break;

      default:
        throw new BadRequestException({
          statusCode: 400,
          message: `No se puede cambiar el estado desde ${estadoActual}`,
          error: 'Bad Request',
        });
    }

    await this.pedidoRepository.update(id, { estado: nuevoEstado });
    const updated = await this.findOne(id);
    if (!updated) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Pedido con ID ${id} no encontrado`,
        error: 'Not Found',
      });
    }
    return updated;
  }
}