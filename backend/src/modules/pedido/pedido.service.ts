import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Pedido } from './pedido.entity';
import { PedidoRecurso } from '../pedido-recurso/pedido-recurso.entity';
import { CreatePedidoDto, UpdatePedidoDto, QueryPedidoDto } from './dto/pedido.dto';
import { EstadoPedido } from './pedido.entity';
import { Recurso } from '../recurso/recurso.entity';
import { RecursoService } from '../recurso/recurso.service';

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

  async create(createPedidoDto: CreatePedidoDto): Promise<Pedido> {
    const { recursos, ...pedidoData } = createPedidoDto;
    
    if (recursos && recursos.length > 0) {
      for (const r of recursos) {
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
    
    const pedido = this.pedidoRepository.create({
      ...pedidoData,
      estado: EstadoPedido.PENDIENTE,
    });
    const savedPedido = await this.pedidoRepository.save(pedido);

    if (recursos && recursos.length > 0) {
      const pedidoRecursos = recursos.map((r) =>
        this.pedidoRecursoRepository.create({
          pedidoId: savedPedido.id,
          recursoId: r.recursoId,
          cantidad: r.cantidad,
        }),
      );
      await this.pedidoRecursoRepository.save(pedidoRecursos);
    }

    return this.findOne(savedPedido.id);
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

    return {
      data: pedidos,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: number): Promise<Pedido> {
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

    if (!pedido) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Pedido con ID ${id} no encontrado`,
        error: 'Not Found',
      });
    }

    return pedido;
  }

  async update(id: number, updatePedidoDto: UpdatePedidoDto): Promise<Pedido> {
    const pedido = await this.findOne(id);

    if (pedido.estado === EstadoPedido.ACEPTADO || pedido.estado === EstadoPedido.RECHAZADO) {
      throw new BadRequestException({
        statusCode: 400,
        message: 'No se puede editar un pedido que ya fue aceptado o rechazado',
        error: 'Bad Request',
      });
    }

    const { recursos, ...pedidoData } = updatePedidoDto;

    if (recursos) {
      for (const r of recursos) {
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

    if (recursos) {
      await this.pedidoRecursoRepository.delete({ pedidoId: id });
      
      const pedidoRecursos = recursos.map((r) =>
        this.pedidoRecursoRepository.create({
          pedidoId: id,
          recursoId: r.recursoId,
          cantidad: r.cantidad,
        }),
      );
      await this.pedidoRecursoRepository.save(pedidoRecursos);
    }

    return this.findOne(id);
  }

  async delete(id: number): Promise<void> {
    await this.findOne(id);
    await this.pedidoRepository.delete(id);
  }

  async updateEstado(id: number, estado: string): Promise<Pedido> {
    const pedido = await this.findOne(id);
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
    return this.findOne(id);
  }
}