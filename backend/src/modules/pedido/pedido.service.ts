import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Pedido } from './pedido.entity';
import { PedidoRecurso } from '../pedido-recurso/pedido-recurso.entity';
import { Recurso } from '../recurso/recurso.entity';
import { ReactivoSustancia } from '../reactivo-sustancia/reactivo-sustancia.entity';
import { Laboratorio } from '../laboratorio/laboratorio.entity';
import { Stock } from '../stock/stock.entity';
import { Usuario } from '../usuario/usuario.entity';
import { StockService } from '../stock/stock.service';
import { HistorialService } from '../historial/historial.service';
import { ReservaService } from '../reserva/reserva.service';
import { TareaService } from '../tarea/tarea.service';
import { ActividadService } from '../actividad/actividad.service';
import { EquipoService } from '../equipo/equipo.service';
import { EventoPedido } from '../historial/historial-pedido.entity';
import { ReservaEquipo } from '../reserva/entities/reserva-equipo.entity';
import {
  CreatePedidoDto,
  UpdatePedidoDto,
  QueryPedidoDto,
  RecursoEquipoDto,
  RecursoMaterialDto,
  RecursoReactivoDto,
} from './dto/pedido.dto';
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
    @InjectRepository(ReactivoSustancia)
    private reactivoSustanciaRepository: Repository<ReactivoSustancia>,
    @InjectRepository(Laboratorio)
    private laboratorioRepository: Repository<Laboratorio>,
    @InjectRepository(Stock)
    private stockRepository: Repository<Stock>,
    @InjectRepository(Usuario)
    private usuarioRepository: Repository<Usuario>,
    @InjectRepository(ReservaEquipo)
    private reservaEquipoRepo: Repository<ReservaEquipo>,
    private stockService: StockService,
    @Inject(forwardRef(() => HistorialService))
    private historialService: HistorialService,
    @Inject(forwardRef(() => ReservaService))
    private reservaService: ReservaService,
    @Inject(forwardRef(() => TareaService))
    private tareaService: TareaService,
    private actividadService: ActividadService,
    @Inject(forwardRef(() => EquipoService))
    private equipoService: EquipoService,
  ) {}

  private excludeKeys<T, K extends keyof T>(obj: T, keys: K[]): Omit<T, K> {
    if (!obj) return obj;
    const result = { ...obj };
    keys.forEach((key) => delete result[key]);
    return result;
  }

  private excludePedidoKeys(
    pedido: Pedido,
  ): Omit<Pedido, 'docenteId' | 'laboratorioId' | 'actividadId'> {
    return this.excludeKeys(pedido, [
      'docenteId',
      'laboratorioId',
      'actividadId',
    ]);
  }

  private excludePedidoRecursoKeys(
    pedidoRecurso: PedidoRecurso,
  ): PedidoRecurso {
    return this.excludeKeys(pedidoRecurso, [
      'recursoId',
      'tipoId',
      'pedidoId',
    ]) as unknown as PedidoRecurso;
  }

  async create(createPedidoDto: CreatePedidoDto): Promise<Pedido> {
    const { equipos, materiales, reactivos, ...pedidoData } = createPedidoDto;

    if (pedidoData.actividadId) {
      await this.actividadService.findOne(pedidoData.actividadId);
    }

    const pedido = this.pedidoRepository.create({
      ...pedidoData,
      estado: EstadoPedido.PENDIENTE,
    });
    const savedPedido = await this.pedidoRepository.save(pedido);

    await this.savePedidoRecursos(savedPedido.id, equipos || []);
    await this.savePedidoRecursos(savedPedido.id, materiales || []);
    await this.savePedidoRecursos(savedPedido.id, reactivos || []);

    const pedidoCompleto = await this.findOne(savedPedido.id);

    const agruparRecursos = async (
      recursos: (RecursoEquipoDto | RecursoMaterialDto | RecursoReactivoDto)[],
      tipo: string,
    ): Promise<string[]> => {
      const nombres: string[] = [];
      for (const r of recursos) {
        const recurso = await this.recursoRepository.findOneBy({
          id: r.recursoId,
        });
        if (recurso) {
          nombres.push(`- ${recurso.nombre}: ${r.cantidad}`);
        }
      }
      return nombres.length > 0 ? [tipo, ...nombres] : [];
    };

    const descripcionRecursos: string[] = [
      `Pedido creado por ${pedidoCompleto?.docente?.nombre || 'Usuario'}.`,
      ...(await agruparRecursos(equipos || [], 'Equipos:')),
      '',
      ...(await agruparRecursos(materiales || [], 'Materiales:')),
      '',
      ...(await agruparRecursos(reactivos || [], 'Reactivos:')),
    ];

    if (descripcionRecursos.length === 1) {
      descripcionRecursos.push('Sin recursos solicitados.');
    }

    await this.historialService.registrarCambio(
      savedPedido.id,
      EventoPedido.CREACION,
      descripcionRecursos.join('\n'),
    );

    return pedidoCompleto!;
  }

  private async savePedidoRecursos(
    pedidoId: number,
    recursos: (RecursoEquipoDto | RecursoMaterialDto | RecursoReactivoDto)[],
  ) {
    if (recursos && recursos.length > 0) {
      for (const r of recursos) {
        const recurso = await this.recursoRepository.findOneBy({
          id: r.recursoId,
        });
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

  private async autoExpiarVencidos(): Promise<void> {
    const hoy = new Date().toLocaleDateString('en-CA');

    const vencidos = await this.pedidoRepository.find({
      where: [
        { estado: EstadoPedido.PENDIENTE },
        { estado: EstadoPedido.EN_CURSO },
      ],
    });

    for (const pedido of vencidos) {
      if (pedido.fecha < hoy) {
        const estadoAnterior = pedido.estado;
        await this.pedidoRepository.update(pedido.id, {
          estado: EstadoPedido.RECHAZADO,
          justificacion: 'Rechazado automáticamente por fecha vencida',
        });

        await this.historialService.registrarCambio(
          pedido.id,
          EventoPedido.CAMBIO_ESTADO_RECHAZADO,
          `Estado cambiado de ${estadoAnterior} → Rechazado (fecha vencida).`,
        );
      }
    }
  }

  async findAll(query: QueryPedidoDto) {
    await this.autoExpiarVencidos();
    const {
      page = 1,
      limit = 10,
      estado,
      fecha,
      docenteId,
      personalMantenimientoId,
    } = query;
    const skip = (page - 1) * limit;

    const qb = this.pedidoRepository
      .createQueryBuilder('pedido')
      .leftJoinAndSelect('pedido.docente', 'docente')
      .leftJoinAndSelect('pedido.laboratorio', 'laboratorio')
      .leftJoinAndSelect('pedido.actividadRef', 'actividadRef')
      .leftJoinAndSelect('pedido.pedidoRecursos', 'pedidoRecurso')
      .leftJoinAndSelect('pedidoRecurso.recurso', 'recurso')
      .leftJoinAndSelect('recurso.tipo', 'tipo')
      .andWhere('pedido.deletedAt IS NULL');

    if (estado) {
      qb.andWhere('pedido.estado = :estado', { estado });
    }

    if (fecha) {
      qb.andWhere('pedido.fecha = :fecha', { fecha });
    }

    if (docenteId) {
      qb.andWhere('pedido.docenteId = :docenteId', { docenteId });
    }

    if (personalMantenimientoId) {
      qb.andWhere('pedido.personalMantenimientoId = :personalMantenimientoId', {
        personalMantenimientoId,
      });
    }

    const [pedidos, total] = await qb
      .skip(skip)
      .take(limit)
      .orderBy('pedido.creadoEn', 'DESC')
      .getManyAndCount();

    const data = pedidos.map((p) => {
      const cleaned = this.excludePedidoKeys(p);
      if (cleaned.pedidoRecursos) {
        cleaned.pedidoRecursos = cleaned.pedidoRecursos.map(
          (pr: PedidoRecurso) => this.excludePedidoRecursoKeys(pr),
        );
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
        'actividadRef',
        'pedidoRecursos',
        'pedidoRecursos.recurso',
        'pedidoRecursos.recurso.tipo',
      ],
    });
    if (!pedido) return null;

    const cleaned = this.excludePedidoKeys(pedido);

    const usuario = pedido.docente?.id
      ? await this.usuarioRepository.findOne({ where: { docenteId: pedido.docente.id } })
      : null;
    (cleaned as Record<string, unknown>).docenteEmail = usuario?.email ?? null;

    if (cleaned.pedidoRecursos) {
      cleaned.pedidoRecursos = cleaned.pedidoRecursos.map((pr: PedidoRecurso) =>
        this.excludePedidoRecursoKeys(pr),
      );
    }
    return cleaned as unknown as Pedido;
  }

  async update(id: number, updatePedidoDto: UpdatePedidoDto): Promise<Pedido> {
    const { equipos, materiales, reactivos, ...pedidoData } = updatePedidoDto;

    if (equipos) {
      for (const r of equipos) {
        const exists = await this.recursoRepository.findOneBy({
          id: r.recursoId,
        });
        if (!exists) {
          throw new NotFoundException({
            statusCode: 404,
            message: `Recurso con ID ${r.recursoId} no encontrado`,
            error: 'Not Found',
          });
        }
      }
    }

    const pedidoActual = await this.pedidoRepository.findOne({
      where: { id },
      relations: [
        'pedidoRecursos',
        'pedidoRecursos.recurso',
        'pedidoRecursos.recurso.tipo',
        'laboratorio',
      ],
    });
    if (!pedidoActual) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Pedido con ID ${id} no encontrado`,
        error: 'Not Found',
      });
    }

    const cambios: string[] = [];

    if (
      pedidoData.fecha !== undefined &&
      pedidoData.fecha !== pedidoActual.fecha
    ) {
      cambios.push(`• Fecha: ${pedidoActual.fecha} → ${pedidoData.fecha}`);
    }
    if (
      pedidoData.jornada !== undefined &&
      pedidoData.jornada !== pedidoActual.jornada
    ) {
      cambios.push(
        `• Jornada: ${pedidoActual.jornada} → ${pedidoData.jornada}`,
      );
    }
    if (
      pedidoData.actividad !== undefined &&
      pedidoData.actividad !== pedidoActual.actividad
    ) {
      cambios.push(
        `• Actividad: "${pedidoActual.actividad}" → "${pedidoData.actividad}"`,
      );
    }
    if (
      pedidoData.cantidadAlumnos !== undefined &&
      pedidoData.cantidadAlumnos !== pedidoActual.cantidadAlumnos
    ) {
      cambios.push(
        `• Alumnos: ${pedidoActual.cantidadAlumnos} → ${pedidoData.cantidadAlumnos}`,
      );
    }
    if (
      pedidoData.comentarios !== undefined &&
      pedidoData.comentarios !== (pedidoActual.comentarios || '')
    ) {
      cambios.push(`• Comentarios actualizados`);
    }
    if (
      pedidoData.laboratorioId !== undefined &&
      pedidoData.laboratorioId !== pedidoActual.laboratorio?.id
    ) {
      const labAnterior = pedidoActual.laboratorio?.nombre || 'Sin laboratorio';
      const labNuevo =
        (
          await this.laboratorioRepository.findOneBy({
            id: pedidoData.laboratorioId,
          })
        )?.nombre || `ID ${pedidoData.laboratorioId}`;
      cambios.push(`• Laboratorio: ${labAnterior} → ${labNuevo}`);
    }
    if (
      pedidoData.actividadId !== undefined &&
      pedidoData.actividadId !== pedidoActual.actividadId
    ) {
      if (pedidoData.actividadId) {
        await this.actividadService.findOne(pedidoData.actividadId);
      }
      const nombreAnterior = pedidoActual.actividad || 'Sin actividad';
      const nombreNuevo = pedidoData.actividadId
        ? (await this.actividadService.findOne(pedidoData.actividadId)).nombre
        : 'Sin actividad';
      cambios.push(
        `• Actividad predefinida: ${nombreAnterior} → ${nombreNuevo}`,
      );
    }

    await this.pedidoRepository.update(id, pedidoData);

    if (equipos || materiales || reactivos) {
      const recursosAnteriores = pedidoActual.pedidoRecursos || [];
      const newMap = new Map<string, { recursoId: number; cantidad: number }>();
      for (const r of equipos || [])
        newMap.set(`equipo-${r.recursoId}`, { ...r, recursoId: r.recursoId });
      for (const r of materiales || [])
        newMap.set(`material-${r.recursoId}`, { ...r, recursoId: r.recursoId });
      for (const r of reactivos || [])
        newMap.set(`reactivo-${r.recursoId}`, { ...r, recursoId: r.recursoId });

      const oldMap = new Map<
        string,
        { recursoId: number; cantidad: number; nombre: string }
      >();
      for (const pr of recursosAnteriores) {
        const tipo = pr.recurso?.tipo?.nombre?.toLowerCase() || 'desconocido';
        oldMap.set(`${tipo}-${pr.recursoId}`, {
          recursoId: pr.recursoId,
          cantidad: Number(pr.cantidad),
          nombre: pr.recurso?.nombre || `Recurso ${pr.recursoId}`,
        });
      }

      const recursosAgregados: string[] = [];
      const recursosEliminados: string[] = [];
      const recursosModificados: string[] = [];

      for (const [key, nuevo] of newMap) {
        const anterior = oldMap.get(key);
        if (!anterior) {
          recursosAgregados.push(`${nuevo.recursoId}`);
        } else if (anterior.cantidad !== nuevo.cantidad) {
          recursosModificados.push(
            `${anterior.nombre}: ${anterior.cantidad} → ${nuevo.cantidad}`,
          );
        }
      }
      for (const [key, anterior] of oldMap) {
        if (!newMap.has(key)) {
          recursosEliminados.push(anterior.nombre);
        }
      }

      if (recursosAgregados.length > 0) {
        const nombres = await Promise.all(
          recursosAgregados.map(async (id) => {
            const r = await this.recursoRepository.findOneBy({
              id: Number(id),
            });
            return r?.nombre || `Recurso ${id}`;
          }),
        );
        cambios.push(`• Recursos agregados: ${nombres.join(', ')}`);
      }
      if (recursosEliminados.length > 0) {
        cambios.push(`• Recursos eliminados: ${recursosEliminados.join(', ')}`);
      }
      if (recursosModificados.length > 0) {
        cambios.push(
          `• Cantidades modificadas: ${recursosModificados.join(', ')}`,
        );
      }

      await this.pedidoRecursoRepository.delete({ pedidoId: id });
      await this.savePedidoRecursos(id, equipos || []);
      await this.savePedidoRecursos(id, materiales || []);
      await this.savePedidoRecursos(id, reactivos || []);
    }

    if (cambios.length > 0) {
      await this.historialService.registrarCambio(
        id,
        EventoPedido.EDICION,
        `Pedido editado:\n${cambios.join('\n')}`,
      );
    }

    return (await this.findOne(id))!;
  }

  async delete(id: number): Promise<void> {
    const result = await this.pedidoRepository.softDelete(id);
    if (result.affected === 0) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Pedido con ID ${id} no encontrado`,
        error: 'Not Found',
      });
    }
  }

  async updateEstado(id: number, estado: EstadoPedido): Promise<Pedido> {
    const pedido = await this.findOne(id);
    if (!pedido) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Pedido con ID ${id} no encontrado`,
        error: 'Not Found',
      });
    }

    if (estado === EstadoPedido.ACEPTADO && !pedido.personalMantenimientoId) {
      throw new BadRequestException({
        statusCode: 400,
        message:
          'No se puede cambiar a "Aceptado" sin asignar un personal de mantenimiento. Use el endpoint de aprobación.',
        error: 'Bad Request',
      });
    }

    const estadoAnterior = pedido.estado as EstadoPedido;
    await this.pedidoRepository.update(id, { estado });

    const estadoEventMap: Record<string, EventoPedido> = {
      [EstadoPedido.PENDIENTE]: EventoPedido.CAMBIO_ESTADO_PENDIENTE,
      [EstadoPedido.EN_CURSO]: EventoPedido.CAMBIO_ESTADO_EN_CURSO,
      [EstadoPedido.ACEPTADO]: EventoPedido.CAMBIO_ESTADO_ACEPTADO,
      [EstadoPedido.RECHAZADO]: EventoPedido.CAMBIO_ESTADO_RECHAZADO,
    };

    // Registrar primero el cambio de estado para que aparezca antes
    // de la creación automática de reservas/tareas en el historial.
    await this.historialService.registrarCambio(
      id,
      estadoEventMap[estado] ?? EventoPedido.CAMBIO_ESTADO_EN_CURSO,
      `Estado cambiado de ${estadoAnterior} → ${estado}.`,
    );

    if (
      estado === EstadoPedido.ACEPTADO &&
      estadoAnterior !== EstadoPedido.ACEPTADO
    ) {
      await this.reservaService.createFromPedido(id);
      await this.tareaService.createFromPedido(id);
    } else if (
      estadoAnterior === EstadoPedido.ACEPTADO &&
      estado !== EstadoPedido.ACEPTADO
    ) {
      await this.reservaService.deleteByPedido(id);
    }

    return (await this.findOne(id))!;
  }

  async updateLaboratorio(
    id: number,
    laboratorioId: number,
  ): Promise<{
    success: boolean;
    laboratorio: { id: number; nombre: string; capacidad: number };
  }> {
    const pedido = await this.findOne(id);
    if (!pedido) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Pedido con ID ${id} no encontrado`,
        error: 'Not Found',
      });
    }

    const laboratorio = await this.laboratorioRepository.findOne({
      where: { id: laboratorioId },
      relations: ['edificio'],
    });
    if (!laboratorio) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Laboratorio con ID ${laboratorioId} no encontrado`,
        error: 'Not Found',
      });
    }

    await this.pedidoRepository.update(id, { laboratorioId });

    await this.historialService.registrarCambio(
      id,
      EventoPedido.CAMBIO_LABORATORIO,
      `Laboratorio asignado: ${laboratorio.nombre} – ${laboratorio.edificio?.nombre || 'Edificio'}.`,
    );

    return {
      success: true,
      laboratorio: {
        id: laboratorio.id,
        nombre: laboratorio.nombre,
        capacidad: laboratorio.capacidad,
      },
    };
  }

  async updateCantidadRecurso(
    id: number,
    recursoId: number,
    cantidad: number,
    tipoRecurso: string,
  ): Promise<{
    success: boolean;
    recurso: { id: number; nombre: string; cantidad: number };
  }> {
    const pedido = await this.findOne(id);
    if (!pedido) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Pedido con ID ${id} no encontrado`,
        error: 'Not Found',
      });
    }

    const recurso = await this.recursoRepository.findOne({
      where: { id: recursoId },
      relations: ['tipo'],
    });
    if (!recurso) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Recurso con ID ${recursoId} no encontrado`,
        error: 'Not Found',
      });
    }

    if (cantidad <= 0) {
      throw new BadRequestException({
        statusCode: 400,
        message: `La cantidad debe ser mayor a 0`,
        error: 'Bad Request',
      });
    }

    if (tipoRecurso === 'equipo' || tipoRecurso === 'material') {
      if (cantidad % 1 !== 0) {
        throw new BadRequestException({
          statusCode: 400,
          message: `La cantidad para ${tipoRecurso} debe ser un número entero`,
          error: 'Bad Request',
        });
      }
    }

    const stockDisponible =
      await this.stockService.getCantidadDisponible(recursoId);
    if (cantidad > stockDisponible) {
      throw new BadRequestException({
        statusCode: 400,
        message: `Cantidad solicitada (${cantidad}) excede el stock disponible total (${stockDisponible})`,
        error: 'Bad Request',
      });
    }

    const pedidoRecurso = await this.pedidoRecursoRepository.findOne({
      where: { pedidoId: id, recursoId },
    });

    if (!pedidoRecurso) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Recurso no encontrado en el pedido`,
        error: 'Not Found',
      });
    }

    await this.pedidoRecursoRepository.update(pedidoRecurso.id, { cantidad });

    await this.historialService.registrarCambio(
      id,
      EventoPedido.CAMBIO_RECURSOS,
      `Recursos actualizados: ${recurso.nombre} - cantidad: ${cantidad}.`,
    );

    return {
      success: true,
      recurso: {
        id: recurso.id,
        nombre: recurso.nombre,
        cantidad,
      },
    };
  }

  async agregarRecursoToPedido(
    id: number,
    recursoId: number,
    cantidad: number,
    tipoRecurso: string,
  ): Promise<{
    success: boolean;
    recurso: { id: number; nombre: string; cantidad: number };
  }> {
    const pedido = await this.findOne(id);
    if (!pedido) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Pedido con ID ${id} no encontrado`,
        error: 'Not Found',
      });
    }

    const recurso = await this.recursoRepository.findOne({
      where: { id: recursoId },
      relations: ['tipo'],
    });
    if (!recurso) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Recurso con ID ${recursoId} no encontrado`,
        error: 'Not Found',
      });
    }

    const tipoRecursoNombre = recurso.tipo?.nombre?.toLowerCase();
    if (tipoRecursoNombre !== tipoRecurso.toLowerCase()) {
      throw new BadRequestException({
        statusCode: 400,
        message: `El recurso "${recurso.nombre}" es de tipo "${tipoRecursoNombre}", no se puede agregar desde /evaluacion/${tipoRecurso}`,
        error: 'Bad Request',
      });
    }

    if (cantidad <= 0) {
      throw new BadRequestException({
        statusCode: 400,
        message: `La cantidad debe ser mayor a 0`,
        error: 'Bad Request',
      });
    }

    if (tipoRecurso === 'equipo' || tipoRecurso === 'material') {
      if (cantidad % 1 !== 0) {
        throw new BadRequestException({
          statusCode: 400,
          message: `La cantidad para ${tipoRecurso} debe ser un número entero`,
          error: 'Bad Request',
        });
      }
    }

    const existente = await this.pedidoRecursoRepository.findOne({
      where: { pedidoId: id, recursoId },
    });
    if (existente) {
      throw new BadRequestException({
        statusCode: 400,
        message: `El recurso "${recurso.nombre}" ya existe en el pedido`,
        error: 'Bad Request',
      });
    }

    const stockDisponible =
      await this.stockService.getCantidadDisponible(recursoId);
    if (cantidad > stockDisponible) {
      throw new BadRequestException({
        statusCode: 400,
        message: `Cantidad solicitada (${cantidad}) excede el stock disponible total (${stockDisponible})`,
        error: 'Bad Request',
      });
    }

    const pedidoRecurso = this.pedidoRecursoRepository.create({
      pedidoId: id,
      recursoId,
      cantidad,
      tipoId: recurso.tipoId,
    });
    await this.pedidoRecursoRepository.save(pedidoRecurso);

    await this.historialService.registrarCambio(
      id,
      EventoPedido.CAMBIO_RECURSOS,
      `Recursos actualizados: se agregó ${recurso.nombre} - cantidad: ${cantidad}.`,
    );

    return {
      success: true,
      recurso: {
        id: recurso.id,
        nombre: recurso.nombre,
        cantidad,
      },
    };
  }

  async eliminarRecurso(
    id: number,
    recursoId: number,
    tipoEsperado: string,
  ): Promise<{ success: boolean; message: string }> {
    const pedido = await this.findOne(id);
    if (!pedido) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Pedido con ID ${id} no encontrado`,
        error: 'Not Found',
      });
    }

    const recurso = await this.recursoRepository.findOne({
      where: { id: recursoId },
      relations: ['tipo'],
    });

    if (!recurso) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Recurso con ID ${recursoId} no encontrado`,
        error: 'Not Found',
      });
    }

    const tipoRecurso = recurso.tipo?.nombre?.toLowerCase();
    if (tipoRecurso !== tipoEsperado.toLowerCase()) {
      throw new BadRequestException({
        statusCode: 400,
        message: `El recurso "${recurso.nombre}" es de tipo "${tipoRecurso}", no se puede eliminar desde /evaluacion/${tipoEsperado}`,
        error: 'Bad Request',
      });
    }

    const pedidoRecurso = await this.pedidoRecursoRepository.findOne({
      where: { pedidoId: id, recursoId },
    });

    if (!pedidoRecurso) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Recurso no encontrado en el pedido`,
        error: 'Not Found',
      });
    }

    await this.pedidoRecursoRepository.delete(pedidoRecurso.id);

    await this.historialService.registrarCambio(
      id,
      EventoPedido.CAMBIO_RECURSOS,
      `Recursos actualizados: se eliminó ${recurso.nombre}.`,
    );

    return {
      success: true,
      message: 'Recurso eliminado del pedido',
    };
  }

  async updateJustificacion(
    id: number,
    justificacion: string,
  ): Promise<{ success: boolean; justificacion: string }> {
    const pedido = await this.findOne(id);
    if (!pedido) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Pedido con ID ${id} no encontrado`,
        error: 'Not Found',
      });
    }

    await this.pedidoRepository.update(id, { justificacion });

    return {
      success: true,
      justificacion,
    };
  }

  async aprobar(id: number, personalMantenimientoId?: number): Promise<Pedido> {
    const pedido = await this.findOne(id);
    if (!pedido) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Pedido con ID ${id} no encontrado`,
        error: 'Not Found',
      });
    }

    if ((pedido.estado as EstadoPedido) !== EstadoPedido.EN_CURSO) {
      throw new BadRequestException({
        statusCode: 400,
        message: `El pedido debe estar en estado "En Curso" para ser aprobado. Estado actual: "${pedido.estado}"`,
        error: 'Bad Request',
      });
    }

    if (!personalMantenimientoId) {
      throw new BadRequestException({
        statusCode: 400,
        message:
          'Debe asignar un personal de mantenimiento para aprobar el pedido.',
        error: 'Bad Request',
      });
    }

    const edificioIdLab = pedido.laboratorio?.edificioId;

    const pedidoRecursos = await this.pedidoRecursoRepository.find({
      where: { pedidoId: id },
      relations: ['recurso', 'recurso.tipo'],
    });

    const recursosSinStock: string[] = [];
    const movimientosPorRecurso: {
      recursoId: number;
      cantidad: number;
      tipo: string;
      nombre: string;
      edificioId?: number;
    }[] = [];

    for (const pr of pedidoRecursos) {
      const tipoRecurso = pr.recurso?.tipo?.nombre?.toLowerCase();
      const requierePrep = pr.recurso?.requierePreparacion;

      if (tipoRecurso === 'reactivo' && requierePrep) {
        const stockTotal = await this.stockService.getCantidadDisponible(
          pr.recursoId,
        );
        if (pr.cantidad > stockTotal) {
          recursosSinStock.push(
            `${pr.recurso?.nombre} (solicitado: ${pr.cantidad}, disponible derivado: ${stockTotal.toFixed(3)})`,
          );
        }

        const vinculos = await this.reactivoSustanciaRepository.find({
          where: { reactivoId: pr.recursoId },
          relations: ['sustancia'],
        });

        for (const v of vinculos) {
          const cantidadNecesaria = pr.cantidad * v.cantidad;
          const stockSustancia = await this.stockService.getCantidadDisponible(
            v.sustanciaId,
          );
          if (cantidadNecesaria > stockSustancia) {
            recursosSinStock.push(
              `${v.sustancia?.nombre} (necesario: ${cantidadNecesaria} para preparar ${pr.cantidad} de ${pr.recurso?.nombre}, disponible: ${stockSustancia.toFixed(3)})`,
            );
          }

          const stocks = await this.stockService.findByRecursoId(v.sustanciaId);
          stocks.sort((a, b) => {
            if (a.edificioId === edificioIdLab) return -1;
            if (b.edificioId === edificioIdLab) return 1;
            return (b.cantidadActual ?? 0) - (a.cantidadActual ?? 0);
          });

          let remaining = cantidadNecesaria;
          for (const stock of stocks) {
            if (remaining <= 0) break;
            const deduct = Math.min(remaining, Number(stock.cantidadActual));
            if (deduct > 0) {
              movimientosPorRecurso.push({
                recursoId: v.sustanciaId,
                edificioId: stock.edificioId,
                cantidad: deduct,
                tipo: 'desecho',
                nombre: v.sustancia?.nombre || `Sustancia ${v.sustanciaId}`,
              });
              remaining -= deduct;
            }
          }
        }

        const tipoMovimientoPrep = pr.recurso?.esReutilizable
          ? 'en_uso'
          : 'desecho';
        movimientosPorRecurso.push({
          recursoId: pr.recursoId,
          edificioId: edificioIdLab,
          cantidad: pr.cantidad,
          tipo: tipoMovimientoPrep,
          nombre: pr.recurso?.nombre || `Recurso ${pr.recursoId}`,
        });
      } else {
        const stockTotal = await this.stockService.getCantidadDisponible(
          pr.recursoId,
        );
        if (pr.cantidad > stockTotal) {
          recursosSinStock.push(
            `${pr.recurso?.nombre} (solicitado: ${pr.cantidad}, disponible total: ${stockTotal})`,
          );
        }

        let tipoMovimiento: string;
        if (tipoRecurso === 'equipo') {
          tipoMovimiento = 'en_uso';
        } else if (tipoRecurso === 'material' || tipoRecurso === 'reactivo') {
          tipoMovimiento = pr.recurso?.esReutilizable ? 'en_uso' : 'desecho';
        } else {
          tipoMovimiento = 'desecho';
        }

        if (tipoRecurso === 'material' || tipoRecurso === 'reactivo') {
          const stocks = await this.stockService.findByRecursoId(pr.recursoId);
          stocks.sort((a, b) => {
            if (a.edificioId === edificioIdLab) return -1;
            if (b.edificioId === edificioIdLab) return 1;
            return (b.cantidadActual ?? 0) - (a.cantidadActual ?? 0);
          });

          let remaining = pr.cantidad;
          for (const stock of stocks) {
            if (remaining <= 0) break;
            const deduct = Math.min(remaining, Number(stock.cantidadActual));
            if (deduct > 0) {
              movimientosPorRecurso.push({
                recursoId: pr.recursoId,
                edificioId: stock.edificioId,
                cantidad: deduct,
                tipo: tipoMovimiento,
                nombre: pr.recurso?.nombre || `Recurso ${pr.recursoId}`,
              });
              remaining -= deduct;
            }
          }
        } else {
          movimientosPorRecurso.push({
            recursoId: pr.recursoId,
            edificioId: edificioIdLab,
            cantidad: pr.cantidad,
            tipo: tipoMovimiento,
            nombre: pr.recurso?.nombre || `Recurso ${pr.recursoId}`,
          });
        }
      }
    }

    if (recursosSinStock.length > 0) {
      throw new BadRequestException({
        statusCode: 400,
        message: `Stock insuficiente para los siguientes recursos: ${recursosSinStock.join(', ')}`,
        error: 'Bad Request',
      });
    }

    for (const mov of movimientosPorRecurso) {
      await this.stockService.createMovimiento({
        recursoId: mov.recursoId,
        edificioId: mov.edificioId,
        cantidad: mov.cantidad,
        tipo: mov.tipo,
        pedidoId: id,
      });
    }

    await this.pedidoRepository.update(id, { personalMantenimientoId });

    // Actualizamos el estado en la base sin invocar updateEstado
    // para controlar el orden de los registros en el historial.
    const estadoAnterior = pedido.estado;
    await this.pedidoRepository.update(id, { estado: EstadoPedido.ACEPTADO });

    // Registrar el cambio de estado y el mensaje de aprobación antes
    // de crear reservas y tareas para que los registros aparezcan en orden.
    await this.historialService.registrarCambio(
      id,
      EventoPedido.CAMBIO_ESTADO_ACEPTADO,
      `Estado cambiado de ${estadoAnterior} → ${EstadoPedido.ACEPTADO}.`,
    );

    await this.historialService.registrarCambio(
      id,
      EventoPedido.CAMBIO_ESTADO_ACEPTADO,
      `Pedido aprobado. Stock actualizado automáticamente.`,
    );

    // Ahora creamos reservas y tareas (estas operaciones añadirán sus propios registros de historial)
    await this.reservaService.createFromPedido(id);
    await this.tareaService.createFromPedido(id);

    return (await this.findOne(id))!;
  }

  async rechazar(id: number, justificacion: string): Promise<Pedido> {
    const pedido = await this.findOne(id);
    if (!pedido) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Pedido con ID ${id} no encontrado`,
        error: 'Not Found',
      });
    }

    if ((pedido.estado as EstadoPedido) !== EstadoPedido.EN_CURSO) {
      throw new BadRequestException({
        statusCode: 400,
        message: `El pedido debe estar en estado "En Curso" para ser rechazado. Estado actual: "${pedido.estado}"`,
        error: 'Bad Request',
      });
    }

    if (!justificacion || justificacion.trim().length === 0) {
      throw new BadRequestException({
        statusCode: 400,
        message: 'La justificación es requerida para rechazar el pedido',
        error: 'Bad Request',
      });
    }

    await this.pedidoRepository.update(id, {
      justificacion: justificacion.trim(),
    });
    await this.updateEstado(id, EstadoPedido.RECHAZADO);

    await this.historialService.registrarCambio(
      id,
      EventoPedido.CAMBIO_ESTADO_RECHAZADO,
      `Pedido rechazado. Justificación: ${justificacion.trim()}`,
    );

    return (await this.findOne(id))!;
  }

  async reportarProblema(
    id: number,
    descripcion: string,
  ): Promise<Pedido> {
    const pedido = await this.findOne(id);
    if (!pedido) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Pedido con ID ${id} no encontrado`,
        error: 'Not Found',
      });
    }

    if ((pedido.estado as EstadoPedido) !== EstadoPedido.ACEPTADO) {
      throw new BadRequestException({
        statusCode: 400,
        message: `El pedido debe estar en estado "Aceptado" para reportar un problema. Estado actual: "${pedido.estado}"`,
        error: 'Bad Request',
      });
    }

    if (!descripcion || descripcion.trim().length < 5) {
      throw new BadRequestException({
        statusCode: 400,
        message: 'La descripción del problema debe tener al menos 5 caracteres',
        error: 'Bad Request',
      });
    }

    // 1. Revertir stock: deleteMovimiento restaura stock en desecho, solo borra registro en en_uso
    const movimientos = await this.stockService.getMovimientosByPedido(id);
    for (const mov of movimientos) {
      await this.stockService.deleteMovimiento(mov.id);
    }

    // 2. Eliminar reservas
    await this.reservaService.deleteByPedido(id);

    // 3. Borrar tareas físicamente
    await this.tareaService.hardDeleteByPedido(id);

    // 4. Desasignar personal de mantenimiento y volver a Pendiente
    await this.pedidoRepository.update(id, {
      personalMantenimientoId: null as unknown as undefined,
      estado: EstadoPedido.PENDIENTE,
    });

    // 5. Registrar en historial
    await this.historialService.registrarCambio(
      id,
      EventoPedido.REPORTE_PROBLEMA,
      `Problema reportado por mantenimiento: ${descripcion.trim()}.`,
    );

    return (await this.findOne(id))!;
  }

  async reportarProblemasPorEquipoFueraDeServicio(
    equipoId: number,
    pedidoActualId?: number,
  ): Promise<{ pedidosAfectados: number }> {
    const equipo = await this.equipoService.findOne(equipoId);
    if (!equipo) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Equipo con ID ${equipoId} no encontrado`,
        error: 'Not Found',
      });
    }
    const nombreEquipo = (equipo as any).recurso?.nombre || `Equipo #${equipoId}`;

    const reservas = await this.reservaEquipoRepo.find({
      where: { equipoId },
    });

    if (reservas.length === 0) return { pedidosAfectados: 0 };

    const pedidoIds = [...new Set(reservas.map((r) => r.pedidoId))];
    const today = new Date().toISOString().split('T')[0];
    const ordenJornada: Record<string, number> = {
      Mañana: 0,
      Tarde: 1,
      Noche: 2,
    };

    let jornadaActual: string | undefined;
    if (pedidoActualId) {
      const pedidoActual = await this.pedidoRepository.findOne({
        where: { id: pedidoActualId },
      });
      jornadaActual = pedidoActual?.jornada;
    }

    let afectados = 0;

    for (const pedidoId of pedidoIds) {
      if (pedidoActualId && pedidoId === pedidoActualId) continue;

      const pedido = await this.pedidoRepository.findOne({
        where: { id: pedidoId, estado: EstadoPedido.ACEPTADO },
      });

      if (!pedido) continue;
      if (pedido.fecha < today) continue;

      if (pedido.fecha === today && jornadaActual) {
        const ordenOtro = ordenJornada[pedido.jornada] ?? -1;
        const ordenActual = ordenJornada[jornadaActual] ?? -1;
        if (ordenOtro <= ordenActual) continue;
      }

      const movimientos = await this.stockService.getMovimientosByPedido(pedidoId);
      for (const mov of movimientos) {
        await this.stockService.deleteMovimiento(mov.id);
      }

      await this.reservaService.deleteByPedido(pedidoId);

      await this.tareaService.hardDeleteByPedido(pedidoId);

      await this.pedidoRepository.update(pedidoId, {
        personalMantenimientoId: null as unknown as undefined,
        estado: EstadoPedido.PENDIENTE,
      });

      await this.historialService.registrarCambio(
        pedidoId,
        EventoPedido.REPORTE_PROBLEMA,
        `El equipo ${nombreEquipo} se encuentra fuera de servicio.`,
      );

      afectados++;
    }

    return { pedidosAfectados: afectados };
  }

  async getRecursosConStock(pedidoId: number): Promise<{
    pedidoId: number;
    recursos: {
      recursoId: number;
      nombre: string;
      tipo: string;
      cantidadSolicitada: number;
      stockActual: number;
      tipoMovimiento: string;
    }[];
  }> {
    const pedido = await this.findOne(pedidoId);
    if (!pedido) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Pedido con ID ${pedidoId} no encontrado`,
        error: 'Not Found',
      });
    }

    const recursos: {
      recursoId: number;
      nombre: string;
      tipo: string;
      cantidadSolicitada: number;
      stockActual: number;
      tipoMovimiento: string;
    }[] = [];

    for (const pr of pedido.pedidoRecursos || []) {
      const tipoRecurso = pr.recurso?.tipo?.nombre?.toLowerCase() || 'desecho';
      let tipoMovimiento: string;

      if (tipoRecurso === 'equipo') {
        tipoMovimiento = 'en_uso';
      } else if (tipoRecurso === 'material' || tipoRecurso === 'reactivo') {
        tipoMovimiento = pr.recurso?.esReutilizable ? 'en_uso' : 'desecho';
      } else {
        tipoMovimiento = 'desecho';
      }

      const stockActual = await this.stockService.getCantidadDisponible(
        pr.recursoId,
      );

      recursos.push({
        recursoId: pr.recursoId,
        nombre: pr.recurso?.nombre || `Recurso ${pr.recursoId}`,
        tipo: tipoRecurso,
        cantidadSolicitada: pr.cantidad,
        stockActual,
        tipoMovimiento,
      });
    }

    return { pedidoId, recursos };
  }

  async getPrevistaStock(pedidoId: number): Promise<{
    pedidoId: number;
    movimientos: {
      recurso: string;
      cantidad: number;
      tipo: string;
      accion: string;
    }[];
    resumen: {
      totalEquipos: number;
      totalMateriales: number;
      totalReactivos: number;
    };
  }> {
    const pedido = await this.findOne(pedidoId);
    if (!pedido) {
      throw new NotFoundException({
        statusCode: 404,
        message: `Pedido con ID ${pedidoId} no encontrado`,
        error: 'Not Found',
      });
    }

    const movimientos: {
      recurso: string;
      cantidad: number;
      tipo: string;
      accion: string;
    }[] = [];
    let totalEquipos = 0;
    let totalMateriales = 0;
    let totalReactivos = 0;

    for (const pr of pedido.pedidoRecursos || []) {
      const tipoRecurso = pr.recurso?.tipo?.nombre?.toLowerCase() || 'desecho';
      let accion: string;

      if (tipoRecurso === 'equipo') {
        accion = 'en_uso';
        totalEquipos += pr.cantidad;
      } else if (tipoRecurso === 'material') {
        accion = pr.recurso?.esReutilizable ? 'en_uso' : 'desecho';
        totalMateriales += pr.cantidad;
      } else if (tipoRecurso === 'reactivo') {
        accion = pr.recurso?.esReutilizable ? 'en_uso' : 'desecho';
        totalReactivos += pr.cantidad;
      } else {
        accion = 'desecho';
      }

      movimientos.push({
        recurso: pr.recurso?.nombre || `Recurso ${pr.recursoId}`,
        cantidad: pr.cantidad,
        tipo: tipoRecurso,
        accion,
      });
    }

    return {
      pedidoId,
      movimientos,
      resumen: { totalEquipos, totalMateriales, totalReactivos },
    };
  }

  async validarDisponibilidad(
    pedidoId: number,
    laboratorioId: number,
    fecha: string,
    jornada: string,
  ): Promise<{
    valido: boolean;
    conflictos: string[];
    recursosInsuficientes: {
      recursoId: number;
      nombre: string;
      tipo: string;
      solicitado: number;
      disponible: number;
    }[];
  }> {
    const conflictos: string[] = [];
    const recursosInsuficientes: {
      recursoId: number;
      nombre: string;
      tipo: string;
      solicitado: number;
      disponible: number;
    }[] = [];

    const pedido = await this.pedidoRepository.findOne({
      where: { id: pedidoId },
      relations: [
        'pedidoRecursos',
        'pedidoRecursos.recurso',
        'pedidoRecursos.recurso.tipo',
      ],
    });

    if (!pedido) {
      throw new NotFoundException(`Pedido con ID ${pedidoId} no encontrado`);
    }

    if ((pedido.estado as EstadoPedido) !== EstadoPedido.EN_CURSO) {
      conflictos.push(
        'El pedido debe estar en estado "En Curso" para validar disponibilidad',
      );
    }

    const hayConflictoLaboratorio =
      await this.reservaService.verificarDisponibilidadLaboratorio(
        laboratorioId,
        fecha,
        jornada,
      );
    if (hayConflictoLaboratorio) {
      conflictos.push(
        `El laboratorio está ocupado en la fecha y jornada especificadas`,
      );
    }

    const equiposDisp = await this.reservaService.getEquiposDisponibles(
      fecha,
      jornada,
    );
    const materialesDisp = await this.reservaService.getMaterialesDisponibles(
      fecha,
      jornada,
    );
    const reactivosDisp = await this.reservaService.getReactivosDisponibles(
      fecha,
      jornada,
    );

    const equiposMap = new Map(
      equiposDisp.equipos.map((e) => [e.recursoId, e.cantidadDisponible]),
    );
    const materialesMap = new Map(
      materialesDisp.materiales.map((m) => [m.recursoId, m.disponible]),
    );
    const reactivosMap = new Map(
      reactivosDisp.reactivos.map((r) => [r.recursoId, r.disponible]),
    );

    for (const pr of pedido.pedidoRecursos || []) {
      const tipoRecurso = pr.recurso?.tipo?.nombre;
      const recursoId = pr.recursoId;
      const cantidadSolicitada = pr.cantidad;
      const nombreRecurso = pr.recurso?.nombre || `Recurso ${recursoId}`;

      if (tipoRecurso === 'equipo') {
        const disponible = equiposMap.get(recursoId) || 0;
        if (cantidadSolicitada > disponible) {
          recursosInsuficientes.push({
            recursoId,
            nombre: nombreRecurso,
            tipo: 'equipo',
            solicitado: cantidadSolicitada,
            disponible,
          });
        }
      } else if (tipoRecurso === 'material') {
        const disponible = materialesMap.get(recursoId) || 0;
        if (cantidadSolicitada > disponible) {
          recursosInsuficientes.push({
            recursoId,
            nombre: nombreRecurso,
            tipo: 'material',
            solicitado: cantidadSolicitada,
            disponible,
          });
        }
      } else if (tipoRecurso === 'reactivo') {
        const disponible = reactivosMap.get(recursoId) || 0;
        if (cantidadSolicitada > disponible) {
          recursosInsuficientes.push({
            recursoId,
            nombre: nombreRecurso,
            tipo: 'reactivo',
            solicitado: cantidadSolicitada,
            disponible,
          });
        }
      }
    }

    const valido =
      conflictos.length === 0 && recursosInsuficientes.length === 0;

    return { valido, conflictos, recursosInsuficientes };
  }

  async getRecursosAgrupados(pedidoId: number): Promise<{
    id: number;
    estado: string;
    equipos: Record<string, unknown>[];
    materiales: Record<string, unknown>[];
    reactivos: Record<string, unknown>[];
  }> {
    const pedido = await this.pedidoRepository.findOne({
      where: { id: pedidoId },
      relations: [
        'pedidoRecursos',
        'pedidoRecursos.recurso',
        'pedidoRecursos.recurso.tipo',
        'reservasEquipo',
        'reservasEquipo.equipo',
      ],
    });

    if (!pedido) {
      throw new NotFoundException(`Pedido con ID ${pedidoId} no encontrado`);
    }

    const reservasEquipo = (pedido.reservasEquipo || []).reduce((map, re) => {
      const recursoId = re.equipo?.recursoId;
      if (recursoId != null) {
        if (!map.has(recursoId)) map.set(recursoId, []);
        map.get(recursoId)!.push(re.equipoId);
      }
      return map;
    }, new Map<number, number[]>());

    const equipos: Record<string, unknown>[] = [];
    const materiales: Record<string, unknown>[] = [];
    const reactivos: Record<string, unknown>[] = [];

    for (const pr of pedido.pedidoRecursos || []) {
      const item: Record<string, unknown> = {
        recursoId: pr.recursoId,
        nombre: pr.recurso?.nombre || '',
        cantidad: pr.cantidad,
      };

      const tipoRecurso = pr.recurso?.tipo?.nombre;
      if (tipoRecurso === 'equipo') {
        const equipoIds = reservasEquipo.get(pr.recursoId);
        if (equipoIds?.length) {
          item.equipoIds = equipoIds;
        }
        equipos.push(item);
      } else if (tipoRecurso === 'material') {
        materiales.push(item);
      } else if (tipoRecurso === 'reactivo') {
        reactivos.push(item);
      }
    }

    equipos.sort((a, b) =>
      (a.nombre as string).localeCompare(b.nombre as string),
    );
    materiales.sort((a, b) =>
      (a.nombre as string).localeCompare(b.nombre as string),
    );
    reactivos.sort((a, b) =>
      (a.nombre as string).localeCompare(b.nombre as string),
    );

    return {
      id: pedido.id,
      estado: pedido.estado,
      equipos,
      materiales,
      reactivos,
    };
  }

  async getStockRecursos(
    pedidoId: number,
    edificioId?: number,
  ): Promise<{
    pedidoId: number;
    stockPorRecurso: { recursoId: number; cantidadActual: number }[];
  }> {
    if (isNaN(pedidoId)) {
      throw new BadRequestException('ID de pedido inválido');
    }

    const pedido = await this.pedidoRepository.findOne({
      where: { id: pedidoId },
      relations: [
        'pedidoRecursos',
        'pedidoRecursos.recurso',
        'pedidoRecursos.recurso.tipo',
      ],
    });

    if (!pedido) {
      throw new NotFoundException(`Pedido con ID ${pedidoId} no encontrado`);
    }

    const stockPorRecurso: { recursoId: number; cantidadActual: number }[] =
      await Promise.all(
        (pedido.pedidoRecursos || []).map(async (pr) => {
          const tipoRecurso = pr.recurso?.tipo?.nombre?.toLowerCase();
          let cantidadActual: number;

          if (tipoRecurso === 'equipo') {
            cantidadActual = await this.equipoService.contarDisponibles(
              pr.recursoId,
              edificioId,
            );
          } else {
            cantidadActual = await this.stockService.getCantidadDisponible(
              pr.recursoId,
            );
          }

          return { recursoId: pr.recursoId, cantidadActual };
        }),
      );

    return { pedidoId, stockPorRecurso };
  }
}
