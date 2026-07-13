import {
  Injectable,
  NotFoundException,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOptionsWhere } from 'typeorm';
import { Tarea } from './tarea.entity';
import { Pedido } from '../pedido/pedido.entity';
import { Recurso } from '../recurso/recurso.entity';
import { HistorialService } from '../historial/historial.service';
import { EventoTarea } from '../historial/historial-pedido.entity';
import {
  CreateTareaDto,
  CreateTareaBatchDto,
  UpdateTareaDto,
  UpdateTareasBatchEstadoDto,
  EstadoTarea,
} from './dto/tarea.dto';
import { EquipoService } from '../equipo/equipo.service';
import { ReservaEquipo } from '../reserva/entities/reserva-equipo.entity';
import { MovimientoStock } from '../stock/movimiento-stock.entity';
import { ReactivoSustancia } from '../reactivo-sustancia/reactivo-sustancia.entity';

export interface ProgresoTareas {
  total: number;
  completadas: number;
  pendientes: number;
  porcentaje: number;
}

@Injectable()
export class TareaService {
  constructor(
    @InjectRepository(Tarea)
    private readonly tareaRepository: Repository<Tarea>,
    @InjectRepository(Pedido)
    private readonly pedidoRepository: Repository<Pedido>,
    @InjectRepository(Recurso)
    private readonly recursoRepository: Repository<Recurso>,
    @InjectRepository(ReservaEquipo)
    private readonly reservaEquipoRepository: Repository<ReservaEquipo>,
    @InjectRepository(MovimientoStock)
    private readonly movimientoStockRepository: Repository<MovimientoStock>,
    @InjectRepository(ReactivoSustancia)
    private readonly reactivoSustanciaRepository: Repository<ReactivoSustancia>,
    @Inject(forwardRef(() => HistorialService))
    private readonly historialService: HistorialService,
    private readonly equipoService: EquipoService,
  ) {}

  private excludeKeys<T, K extends keyof T>(obj: T, keys: K[]): Omit<T, K> {
    if (!obj) return obj;
    const result = { ...obj };
    keys.forEach((key) => delete result[key]);
    return result;
  }

  private excludeTareaKeys(tarea: Tarea): Tarea {
    return this.excludeKeys(tarea, ['pedidoId']) as unknown as Tarea;
  }

  async findByPedido(pedidoId: number): Promise<Tarea[]> {
    const pedido = await this.pedidoRepository.findOneBy({ id: pedidoId });
    if (!pedido) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Pedido con ID ${pedidoId} no encontrado`,
        error: 'Not Found',
      });
    }

    const tareas = await this.tareaRepository.find({
      where: { pedidoId },
      relations: ['recurso', 'recurso.tipo'],
      order: { creadoEn: 'ASC' },
    });

    return tareas.map((t) => this.excludeTareaKeys(t));
  }

  async findByPedidoAndTipo(pedidoId: number, tipo: string): Promise<Tarea[]> {
    const pedido = await this.pedidoRepository.findOneBy({ id: pedidoId });
    if (!pedido) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Pedido con ID ${pedidoId} no encontrado`,
        error: 'Not Found',
      });
    }

    const tareas = await this.tareaRepository.find({
      where: { pedidoId, tipo },
      relations: ['recurso', 'recurso.tipo'],
      order: { creadoEn: 'ASC' },
    });

    return tareas.map((t) => this.excludeTareaKeys(t));
  }

  async create(createDto: CreateTareaDto): Promise<Tarea> {
    const pedido = await this.pedidoRepository.findOneBy({
      id: createDto.pedidoId,
    });
    if (!pedido) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Pedido con ID ${createDto.pedidoId} no encontrado`,
        error: 'Not Found',
      });
    }

    const tarea = this.tareaRepository.create({
      pedidoId: createDto.pedidoId,
      descripcion: createDto.descripcion,
      estado: EstadoTarea.PENDIENTE,
      recursoId: createDto.recursoId,
      tipo: createDto.tipo || 'pre-clase',
    });

    const savedTarea = await this.tareaRepository.save(tarea);

    await this.historialService.registrarCambio(
      createDto.pedidoId,
      EventoTarea.CREACION,
      `Tarea creada: ${createDto.descripcion}.`,
    );

    return this.excludeTareaKeys(savedTarea);
  }

  async createBatch(createBatchDto: CreateTareaBatchDto): Promise<Tarea[]> {
    const pedido = await this.pedidoRepository.findOneBy({
      id: createBatchDto.pedidoId,
    });
    if (!pedido) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Pedido con ID ${createBatchDto.pedidoId} no encontrado`,
        error: 'Not Found',
      });
    }

    const tareas = createBatchDto.tareas.map((t) =>
      this.tareaRepository.create({
        pedidoId: createBatchDto.pedidoId,
        descripcion: t.descripcion,
        estado: EstadoTarea.PENDIENTE,
        recursoId: t.recursoId,
        tipo: t.tipo || 'pre-clase',
      }),
    );

    const savedTareas = await this.tareaRepository.save(tareas);

    await this.historialService.registrarCambio(
      createBatchDto.pedidoId,
      EventoTarea.CREACION,
      `${savedTareas.length} tareas creadas en batch.`,
    );

    return savedTareas.map((t) => this.excludeTareaKeys(t));
  }

  async findOne(id: number): Promise<Tarea> {
    const tarea = await this.tareaRepository.findOne({
      where: { id },
      relations: ['pedido'],
    });
    if (!tarea) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Tarea con ID ${id} no encontrada`,
        error: 'Not Found',
      });
    }
    return this.excludeTareaKeys(tarea);
  }

  async update(id: number, updateDto: UpdateTareaDto): Promise<Tarea> {
    const tarea = await this.tareaRepository.findOne({ where: { id } });
    if (!tarea) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Tarea con ID ${id} no encontrada`,
        error: 'Not Found',
      });
    }

    const estadoAnterior = tarea.estado as EstadoTarea;

    if (updateDto.descripcion) {
      tarea.descripcion = updateDto.descripcion;
    }
    if (updateDto.estado) {
      tarea.estado = updateDto.estado;
    }
    if (updateDto.tipo) {
      tarea.tipo = updateDto.tipo;
    }

    const updatedTarea = await this.tareaRepository.save(tarea);

    if (updateDto.estado && updateDto.estado !== estadoAnterior) {
      await this.historialService.registrarCambio(
        tarea.pedidoId,
        EventoTarea.CAMBIO_ESTADO,
        `Tarea "${tarea.descripcion}" cambiada de ${estadoAnterior} a ${updateDto.estado}.`,
      );

      if (
        updateDto.estado === EstadoTarea.COMPLETADA &&
        tarea.recursoId &&
        tarea.tipo !== 'post-clase'
      ) {
        const recurso = await this.recursoRepository.findOne({
          where: { id: tarea.recursoId },
          relations: ['tipo'],
        });
        if (recurso?.tipo?.nombre?.toLowerCase() === 'equipo') {
          await this.decrementarEquiposPorTarea(tarea);
        }
      } else if (
        estadoAnterior === EstadoTarea.COMPLETADA &&
        updateDto.estado !== EstadoTarea.COMPLETADA &&
        tarea.recursoId &&
        tarea.tipo !== 'post-clase'
      ) {
        const recurso = await this.recursoRepository.findOne({
          where: { id: tarea.recursoId },
          relations: ['tipo'],
        });
        if (recurso?.tipo?.nombre?.toLowerCase() === 'equipo') {
          await this.incrementarEquiposPorTarea(tarea);
        }
      }
    }

    return this.excludeTareaKeys(updatedTarea);
  }

  async updateEstado(id: number, estado: EstadoTarea): Promise<Tarea> {
    const tarea = await this.tareaRepository.findOne({ where: { id } });
    if (!tarea) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Tarea con ID ${id} no encontrada`,
        error: 'Not Found',
      });
    }

    const estadoAnterior = tarea.estado as EstadoTarea;
    tarea.estado = estado;

    const updatedTarea = await this.tareaRepository.save(tarea);

    await this.historialService.registrarCambio(
      tarea.pedidoId,
      EventoTarea.CAMBIO_ESTADO,
      `Tarea "${tarea.descripcion}" cambiada de ${estadoAnterior} a ${estado}.`,
    );

    if (
      estado === EstadoTarea.COMPLETADA &&
      estadoAnterior !== EstadoTarea.COMPLETADA &&
      tarea.recursoId &&
      tarea.tipo !== 'post-clase'
    ) {
      const recurso = await this.recursoRepository.findOne({
        where: { id: tarea.recursoId },
        relations: ['tipo'],
      });
      if (recurso?.tipo?.nombre?.toLowerCase() === 'equipo') {
        await this.decrementarEquiposPorTarea(tarea);
      }
    } else if (
      estadoAnterior === EstadoTarea.COMPLETADA &&
      estado !== EstadoTarea.COMPLETADA &&
      tarea.recursoId &&
      tarea.tipo !== 'post-clase'
    ) {
      const recurso = await this.recursoRepository.findOne({
        where: { id: tarea.recursoId },
        relations: ['tipo'],
      });
      if (recurso?.tipo?.nombre?.toLowerCase() === 'equipo') {
        await this.incrementarEquiposPorTarea(tarea);
      }
    }

    return this.excludeTareaKeys(updatedTarea);
  }

  async delete(id: number): Promise<void> {
    const tarea = await this.tareaRepository.findOne({ where: { id } });
    if (!tarea) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Tarea con ID ${id} no encontrada`,
        error: 'Not Found',
      });
    }

    await this.historialService.registrarCambio(
      tarea.pedidoId,
      EventoTarea.ELIMINACION,
      `Tarea eliminada: ${tarea.descripcion}.`,
    );

    const result = await this.tareaRepository.softDelete(id);
    if (result.affected === 0) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Tarea con ID ${id} no encontrada`,
        error: 'Not Found',
      });
    }
  }

  async hardDeleteByPedido(pedidoId: number): Promise<number> {
    const result = await this.tareaRepository.delete({ pedidoId });
    return result.affected ?? 0;
  }

  async updateBatchEstado(
    pedidoId: number,
    updateDto: UpdateTareasBatchEstadoDto,
    tipo?: string,
  ): Promise<{ actualizadas: number }> {
    const pedido = await this.pedidoRepository.findOneBy({ id: pedidoId });
    if (!pedido) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Pedido con ID ${pedidoId} no encontrado`,
        error: 'Not Found',
      });
    }

    const tareas = await this.tareaRepository.find({
      where: { pedidoId },
      relations: ['recurso', 'recurso.tipo'],
    });

    const nuevoEstado = updateDto.estado;

    const tareasFiltradas = tipo
      ? tareas.filter((t) => t.tipo === tipo)
      : tareas;

    for (const tarea of tareasFiltradas) {
      if (!tarea.recursoId) continue;
      const recurso = tarea.recurso;
      if (recurso?.tipo?.nombre?.toLowerCase() !== 'equipo') continue;

      if (
        nuevoEstado === EstadoTarea.COMPLETADA &&
        (tarea.estado as EstadoTarea) !== EstadoTarea.COMPLETADA &&
        tarea.tipo !== 'post-clase'
      ) {
        await this.decrementarEquiposPorTarea(tarea);
      } else if (
        (tarea.estado as EstadoTarea) === EstadoTarea.COMPLETADA &&
        nuevoEstado !== EstadoTarea.COMPLETADA &&
        tarea.tipo !== 'post-clase'
      ) {
        await this.incrementarEquiposPorTarea(tarea);
      }
    }

    const where: FindOptionsWhere<Tarea> = { pedidoId };
    if (tipo) where.tipo = tipo;

    const result = await this.tareaRepository.update(where, {
      estado: nuevoEstado,
    });

    await this.historialService.registrarCambio(
      pedidoId,
      EventoTarea.CAMBIO_ESTADO,
      `${result.affected} tareas actualizadas a estado ${nuevoEstado}${tipo ? ` (tipo: ${tipo})` : ''}.`,
    );

    return { actualizadas: result.affected || 0 };
  }

  async getProgreso(pedidoId: number): Promise<ProgresoTareas> {
    const tareas = await this.tareaRepository.find({ where: { pedidoId } });

    const total = tareas.length;
    const completadas = tareas.filter(
      (t) => (t.estado as EstadoTarea) === EstadoTarea.COMPLETADA,
    ).length;
    const pendientes = total - completadas;
    const porcentaje = total > 0 ? Math.round((completadas / total) * 100) : 0;

    return { total, completadas, pendientes, porcentaje };
  }

  async getProgresoPorTipo(
    pedidoId: number,
    tipo: string,
  ): Promise<ProgresoTareas> {
    const tareas = await this.tareaRepository.find({
      where: { pedidoId, tipo },
    });

    const total = tareas.length;
    const completadas = tareas.filter(
      (t) => (t.estado as EstadoTarea) === EstadoTarea.COMPLETADA,
    ).length;
    const pendientes = total - completadas;
    const porcentaje = total > 0 ? Math.round((completadas / total) * 100) : 0;

    return { total, completadas, pendientes, porcentaje };
  }

  async createFromPedido(pedidoId: number): Promise<Tarea[]> {
    const pedido = await this.pedidoRepository.findOne({
      where: { id: pedidoId },
      relations: [
        'pedidoRecursos',
        'pedidoRecursos.recurso',
        'pedidoRecursos.recurso.tipo',
      ],
    });

    if (!pedido) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Pedido con ID ${pedidoId} no encontrado`,
        error: 'Not Found',
      });
    }

    if (!pedido.pedidoRecursos || pedido.pedidoRecursos.length === 0) {
      return [];
    }

    const reservasEquipo = await this.reservaEquipoRepository.find({
      where: { pedidoId },
      relations: [
        'equipo',
        'equipo.laboratorio',
        'equipo.laboratorio.edificio',
      ],
    });

    const movimientosPedido = await this.movimientoStockRepository.find({
      where: { pedidoId },
      relations: ['edificio'],
    });

    const tareasData: {
      descripcion: string;
      recursoId?: number;
      tipo: string;
    }[] = [];

    for (const pedidoRecurso of pedido.pedidoRecursos) {
      const recurso = pedidoRecurso.recurso;
      if (!recurso) continue;

      const tipoRecurso = recurso.tipo?.nombre?.toLowerCase() || '';
      if (!tipoRecurso) continue;

      if (tipoRecurso === 'equipo') {
        const reservas = reservasEquipo.filter(
          (r) => r.equipo?.recursoId === recurso.id,
        );
        const porLab = new Map<
          string,
          { lab: string; edif: string; count: number }
        >();
        for (const r of reservas) {
          if (r.equipo?.laboratorioId === pedido.laboratorioId) continue;
          const lab = r.equipo?.laboratorio;
          const edif = lab?.edificio;
          const key = `${edif?.id ?? 0}-${lab?.id ?? 0}`;
          if (!porLab.has(key)) {
            porLab.set(key, {
              lab: lab?.nombre || '',
              edif: edif?.nombre || '',
              count: 0,
            });
          }
          const entry = porLab.get(key)!;
          entry.count++;
        }
        const mismaLabCount = reservas.filter(
          (r) => r.equipo?.laboratorioId === pedido.laboratorioId,
        ).length;
        if (mismaLabCount > 0) {
          tareasData.push({
            descripcion: `Preparar ${recurso.nombre} (${mismaLabCount} unidades)`,
            recursoId: recurso.id,
            tipo: 'pre-clase',
          });
        }
        for (const [, info] of porLab) {
          tareasData.push({
            descripcion: `Recoger de ${info.lab} (${info.edif}) ${recurso.nombre} (${info.count} unidades)`,
            recursoId: recurso.id,
            tipo: 'pre-clase',
          });
        }
        for (const [, info] of porLab) {
          tareasData.push({
            descripcion: `Devolver ${recurso.nombre} (${info.count} unidades) a ${info.lab} (${info.edif})`,
            recursoId: recurso.id,
            tipo: 'post-clase',
          });
        }
      } else if (
        tipoRecurso === 'reactivo' ||
        tipoRecurso === 'sustancia_basica'
      ) {
        if (tipoRecurso === 'reactivo' && recurso.requierePreparacion) {
          tareasData.push({
            descripcion: `Preparar ${recurso.nombre} (${pedidoRecurso.cantidad} ${recurso.unidad || 'unidades'})`,
            recursoId: recurso.id,
            tipo: 'pre-clase',
          });
        } else {
          const movs = movimientosPedido.filter(
            (m) => m.recursoId === recurso.id,
          );
          if (movs.length === 0) {
            tareasData.push({
              descripcion: `Recoger ${recurso.nombre} (${pedidoRecurso.cantidad} ${recurso.unidad || 'unidades'})`,
              recursoId: recurso.id,
              tipo: 'pre-clase',
            });
          } else {
            for (const m of movs) {
              tareasData.push({
                descripcion: `Recoger ${recurso.nombre} (${m.cantidad} ${recurso.unidad || 'unidades'}) del deposito de ${m.edificio?.nombre || 'Desconocido'}`,
                recursoId: recurso.id,
                tipo: 'pre-clase',
              });
            }
          }
        }

        if (tipoRecurso === 'reactivo' && recurso.requierePreparacion) {
          const vinculos = await this.reactivoSustanciaRepository.find({
            where: { reactivoId: recurso.id },
            relations: ['sustancia'],
          });
          for (const v of vinculos) {
            const sustancia = v.sustancia;
            if (!sustancia) continue;
            const cantidadNecesaria =
              Number(pedidoRecurso.cantidad) * Number(v.cantidad);
            const movsSustancia = movimientosPedido.filter(
              (m) => m.recursoId === sustancia.id,
            );
            if (movsSustancia.length === 0) {
              tareasData.push({
                descripcion: `Recoger ${sustancia.nombre} (${cantidadNecesaria} ${sustancia.unidad || 'unidades'})`,
                recursoId: sustancia.id,
                tipo: 'pre-clase',
              });
            } else {
              for (const m of movsSustancia) {
                tareasData.push({
                  descripcion: `Recoger ${sustancia.nombre} (${m.cantidad} ${sustancia.unidad || 'unidades'}) del deposito de ${m.edificio?.nombre || 'Desconocido'}`,
                  recursoId: sustancia.id,
                  tipo: 'pre-clase',
                });
              }
            }
          }
        }
      } else if (tipoRecurso === 'material') {
        const movs = movimientosPedido.filter(
          (m) => m.recursoId === recurso.id,
        );
        if (recurso.esReutilizable) {
          if (movs.length === 0) {
            tareasData.push({
              descripcion: `Recoger ${recurso.nombre} (${pedidoRecurso.cantidad} ${recurso.unidad || 'unidades'})`,
              recursoId: recurso.id,
              tipo: 'pre-clase',
            });
            tareasData.push({
              descripcion: `Devolver ${recurso.nombre} (${pedidoRecurso.cantidad} ${recurso.unidad || 'unidades'})`,
              recursoId: recurso.id,
              tipo: 'post-clase',
            });
          } else {
            for (const m of movs) {
              tareasData.push({
                descripcion: `Recoger ${recurso.nombre} (${m.cantidad} ${recurso.unidad || 'unidades'}) del deposito de ${m.edificio?.nombre || 'Desconocido'}`,
                recursoId: recurso.id,
                tipo: 'pre-clase',
              });
              tareasData.push({
                descripcion: `Devolver ${recurso.nombre} (${m.cantidad} ${recurso.unidad || 'unidades'}) del deposito de ${m.edificio?.nombre || 'Desconocido'}`,
                recursoId: recurso.id,
                tipo: 'post-clase',
              });
            }
          }
        } else {
          if (movs.length === 0) {
            tareasData.push({
              descripcion: `Recoger ${recurso.nombre} (${pedidoRecurso.cantidad} ${recurso.unidad || 'unidades'})`,
              recursoId: recurso.id,
              tipo: 'pre-clase',
            });
          } else {
            for (const m of movs) {
              tareasData.push({
                descripcion: `Recoger ${recurso.nombre} (${m.cantidad} ${recurso.unidad || 'unidades'}) del deposito de ${m.edificio?.nombre || 'Desconocido'}`,
                recursoId: recurso.id,
                tipo: 'pre-clase',
              });
            }
          }
        }
      }
    }

    if (tareasData.length === 0) {
      return [];
    }

    const tareas = tareasData.map((t) =>
      this.tareaRepository.create({
        pedidoId,
        descripcion: t.descripcion,
        estado: EstadoTarea.PENDIENTE,
        recursoId: t.recursoId,
        tipo: t.tipo,
      }),
    );

    const savedTareas = await this.tareaRepository.save(tareas);

    await this.historialService.registrarCambio(
      pedidoId,
      EventoTarea.CREACION,
      `${savedTareas.length} tareas de preparación generadas automáticamente.`,
    );

    return savedTareas.map((t) => this.excludeTareaKeys(t));
  }

  private async decrementarEquiposPorTarea(tarea: Tarea): Promise<void> {
    const reservas = await this.reservaEquipoRepository.find({
      where: { pedidoId: tarea.pedidoId },
      relations: ['equipo'],
    });

    const equiposAfectados = reservas.filter(
      (r) => r.equipo?.recursoId === tarea.recursoId,
    );

    for (const reserva of equiposAfectados) {
      await this.equipoService.decrementarUsos(
        reserva.equipoId,
        tarea.pedidoId,
      );
    }
  }

  private async incrementarEquiposPorTarea(tarea: Tarea): Promise<void> {
    const reservas = await this.reservaEquipoRepository.find({
      where: { pedidoId: tarea.pedidoId },
      relations: ['equipo'],
    });

    const equiposAfectados = reservas.filter(
      (r) => r.equipo?.recursoId === tarea.recursoId,
    );

    for (const reserva of equiposAfectados) {
      await this.equipoService.incrementarUsos(
        reserva.equipoId,
        tarea.pedidoId,
      );
    }
  }
}
