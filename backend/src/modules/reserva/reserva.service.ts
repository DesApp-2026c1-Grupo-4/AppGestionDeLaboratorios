import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { ReservaLaboratorio } from './entities/reserva-laboratorio.entity';
import { ReservaRecurso } from './entities/reserva-recurso.entity';
import { ReservaEquipo } from './entities/reserva-equipo.entity';
import {
  CreateReservaDto,
  ReservaResponseDto,
  ReservaPorPedidoResponseDto,
  CreateReservaResponseDto,
  DeleteReservaResponseDto,
  AgendaResponseDto,
  OcupacionFechaDto,
  OcupacionJornadaDto,
} from './dto/reserva.dto';
import { Pedido } from '../pedido/pedido.entity';
import { Equipo, EstadoEquipo } from '../equipo/equipo.entity';
import { Recurso } from '../recurso/recurso.entity';
import { Stock } from '../stock/stock.entity';
import { Laboratorio } from '../laboratorio/laboratorio.entity';
import { StockService } from '../stock/stock.service';

@Injectable()
export class ReservaService {
  constructor(
    @InjectRepository(ReservaLaboratorio)
    private reservaLaboratorioRepo: Repository<ReservaLaboratorio>,
    @InjectRepository(ReservaRecurso)
    private reservaRecursoRepo: Repository<ReservaRecurso>,
    @InjectRepository(ReservaEquipo)
    private reservaEquipoRepo: Repository<ReservaEquipo>,
    @InjectRepository(Pedido)
    private pedidoRepository: Repository<Pedido>,
    @InjectRepository(Equipo)
    private equipoRepository: Repository<Equipo>,
    @InjectRepository(Recurso)
    private recursoRepository: Repository<Recurso>,
    @InjectRepository(Stock)
    private stockRepository: Repository<Stock>,
    @InjectRepository(Laboratorio)
    private laboratorioRepository: Repository<Laboratorio>,
    private stockService: StockService,
  ) {}

  private calcularDisponibilidadStock(
    stockActual: number,
    comprometido: number,
    esReutilizable: boolean,
  ): number {
    if (!esReutilizable) {
      return stockActual;
    }

    return Math.max(0, stockActual - comprometido);
  }

  async verificarDisponibilidadLaboratorio(
    laboratorioId: number,
    fecha: string,
    jornada: string,
  ): Promise<boolean> {
    const existente = await this.reservaLaboratorioRepo.findOne({
      where: { laboratorioId, fecha, jornada },
    });
    return !!existente;
  }

  async findByFecha(fecha: string): Promise<ReservaResponseDto[]> {
    const reservas = await this.reservaLaboratorioRepo.find({
      where: { fecha },
      relations: [
        'laboratorio',
        'laboratorio.edificio',
        'pedido',
        'pedido.docente',
      ],
      order: { jornada: 'ASC' },
    });

    const result: ReservaResponseDto[] = [];

    for (const reserva of reservas) {
      const recursos = await this.reservaRecursoRepo.find({
        where: { pedidoId: reserva.pedidoId },
        relations: ['recurso', 'recurso.tipo'],
      });

      const equipos = await this.reservaEquipoRepo.find({
        where: { pedidoId: reserva.pedidoId },
        relations: ['equipo', 'equipo.recurso', 'equipo.laboratorio'],
      });

      result.push({
        id: reserva.id,
        pedidoId: reserva.pedidoId,
        fecha: reserva.fecha,
        jornada: reserva.jornada,
        actividad: reserva.pedido?.actividad || '',
        cantidadAlumnos: reserva.pedido?.cantidadAlumnos || 0,
        laboratorio: {
          id: reserva.laboratorio?.id || 0,
          nombre: reserva.laboratorio?.nombre || '',
          edificio: reserva.laboratorio?.edificio?.nombre || '',
        },
        docente: {
          id: reserva.pedido?.docente?.id || 0,
          nombre: reserva.pedido?.docente?.nombre || '',
        },
        recursos: recursos.map((r) => ({
          nombre: r.recurso?.nombre || '',
          tipo: r.recurso?.tipo?.nombre || '',
          cantidad: r.cantidad,
          unidad: r.recurso?.unidad || '',
        })),
        equipos: equipos.map((e) => ({
          id: e.equipo?.id || 0,
          nombre: e.equipo?.recurso?.nombre || '',
          estado: e.equipo?.estado || '',
        })),
      });
    }

    return result;
  }

  async findByFechaDetallada(fecha: string): Promise<any[]> {
    const reservas = await this.reservaLaboratorioRepo.find({
      where: { fecha },
      relations: [
        'laboratorio',
        'laboratorio.edificio',
        'pedido',
        'pedido.docente',
      ],
      order: { jornada: 'ASC' },
    });

    const result: any[] = [];

    for (const reserva of reservas) {
      const recursos = await this.reservaRecursoRepo.find({
        where: { pedidoId: reserva.pedidoId },
        relations: ['recurso', 'recurso.tipo'],
      });

      const equipos = await this.reservaEquipoRepo.find({
        where: { pedidoId: reserva.pedidoId },
        relations: ['equipo', 'equipo.recurso', 'equipo.laboratorio'],
      });

      const equiposAgrupados = new Map<
        string,
        { nombre: string; cantidad: number; estado: string }
      >();
      for (const e of equipos) {
        const nombre = e.equipo?.recurso?.nombre || '';
        const estado = e.equipo?.estado || '';
        const existing = equiposAgrupados.get(nombre);
        if (existing) {
          existing.cantidad += 1;
        } else {
          equiposAgrupados.set(nombre, { nombre, cantidad: 1, estado });
        }
      }

      result.push({
        id: reserva.id,
        pedidoId: reserva.pedidoId,
        fecha: reserva.fecha,
        jornada: reserva.jornada,
        laboratorio: {
          id: reserva.laboratorio?.id || 0,
          nombre: reserva.laboratorio?.nombre || '',
          edificio: reserva.laboratorio?.edificio?.nombre || '',
        },
        docente: {
          id: reserva.pedido?.docente?.id || 0,
          nombre: reserva.pedido?.docente?.nombre || '',
        },
        actividad: reserva.pedido?.actividad || '',
        cantidadAlumnos: reserva.pedido?.cantidadAlumnos || 0,
        recursos: recursos.map((r) => ({
          nombre: r.recurso?.nombre || '',
          tipo: r.recurso?.tipo?.nombre || '',
          cantidad: r.cantidad,
        })),
        equipos: Array.from(equiposAgrupados.values()),
      });
    }

    return result;
  }

  async findByRango(
    fechaInicio: string,
    fechaFin: string,
  ): Promise<ReservaResponseDto[]> {
    const reservas = await this.reservaLaboratorioRepo
      .createQueryBuilder('reserva')
      .innerJoinAndSelect('reserva.laboratorio', 'laboratorio')
      .leftJoinAndSelect('laboratorio.edificio', 'edificio')
      .innerJoinAndSelect('reserva.pedido', 'pedido')
      .leftJoinAndSelect('pedido.docente', 'docente')
      .where('reserva.fecha >= :fechaInicio', { fechaInicio })
      .andWhere('reserva.fecha <= :fechaFin', { fechaFin })
      .orderBy('reserva.fecha', 'ASC')
      .addOrderBy('reserva.jornada', 'ASC')
      .getMany();

    const result: ReservaResponseDto[] = [];

    for (const reserva of reservas) {
      const recursos = await this.reservaRecursoRepo.find({
        where: { pedidoId: reserva.pedidoId },
        relations: ['recurso', 'recurso.tipo'],
      });

      const equipos = await this.reservaEquipoRepo.find({
        where: { pedidoId: reserva.pedidoId },
        relations: ['equipo', 'equipo.recurso', 'equipo.laboratorio'],
      });

      result.push({
        id: reserva.id,
        pedidoId: reserva.pedidoId,
        fecha: reserva.fecha,
        jornada: reserva.jornada,
        actividad: reserva.pedido?.actividad || '',
        cantidadAlumnos: reserva.pedido?.cantidadAlumnos || 0,
        laboratorio: {
          id: reserva.laboratorio?.id || 0,
          nombre: reserva.laboratorio?.nombre || '',
          edificio: reserva.laboratorio?.edificio?.nombre || '',
        },
        docente: {
          id: reserva.pedido?.docente?.id || 0,
          nombre: reserva.pedido?.docente?.nombre || '',
        },
        recursos: recursos.map((r) => ({
          nombre: r.recurso?.nombre || '',
          tipo: r.recurso?.tipo?.nombre || '',
          cantidad: r.cantidad,
          unidad: r.recurso?.unidad || '',
        })),
        equipos: equipos.map((e) => ({
          id: e.equipo?.id || 0,
          nombre: e.equipo?.recurso?.nombre || '',
          estado: e.equipo?.estado || '',
        })),
      });
    }

    return result;
  }

  async findByPedido(
    pedidoId: number,
  ): Promise<ReservaPorPedidoResponseDto | null> {
    const reservaLaboratorio = await this.reservaLaboratorioRepo.findOne({
      where: { pedidoId },
      relations: ['laboratorio', 'laboratorio.edificio'],
    });

    if (!reservaLaboratorio) {
      return null;
    }

    const recursos = await this.reservaRecursoRepo.find({
      where: { pedidoId },
      relations: ['recurso', 'recurso.tipo'],
    });

    const equipos = await this.reservaEquipoRepo.find({
      where: { pedidoId },
      relations: ['equipo', 'equipo.recurso', 'equipo.laboratorio'],
    });

    return {
      laboratorio: {
        id: reservaLaboratorio.id,
        pedidoId: reservaLaboratorio.pedidoId,
        laboratorioId: reservaLaboratorio.laboratorioId,
        laboratorio: {
          id: reservaLaboratorio.laboratorio?.id || 0,
          nombre: reservaLaboratorio.laboratorio?.nombre || '',
          capacidad: reservaLaboratorio.laboratorio?.capacidad || 0,
          edificio: {
            id: reservaLaboratorio.laboratorio?.edificio?.id || 0,
            nombre: reservaLaboratorio.laboratorio?.edificio?.nombre || '',
          },
        },
        fecha: reservaLaboratorio.fecha,
      },
      recursos: recursos.map((r) => ({
        id: r.id,
        pedidoId: r.pedidoId,
        recursoId: r.recursoId,
        recurso: {
          id: r.recurso?.id || 0,
          nombre: r.recurso?.nombre || '',
          tipo: {
            id: r.recurso?.tipo?.id || 0,
            nombre: r.recurso?.tipo?.nombre || '',
          },
          unidad: r.recurso?.unidad || '',
        },
        cantidad: r.cantidad,
      })),
      equipos: equipos.map((e) => ({
        id: e.id,
        pedidoId: e.pedidoId,
        equipoId: e.equipoId,
        equipo: {
          id: e.equipo?.id || 0,
          recurso: {
            id: e.equipo?.recurso?.id || 0,
            nombre: e.equipo?.recurso?.nombre || '',
          },
          estado: e.equipo?.estado || '',
          laboratorio: {
            id: e.equipo?.laboratorio?.id || 0,
            nombre: e.equipo?.laboratorio?.nombre || '',
          },
          esMovible: e.equipo?.esMovible || false,
        },
      })),
    };
  }

  async create(dto: CreateReservaDto): Promise<CreateReservaResponseDto> {
    const pedido = await this.pedidoRepository.findOne({
      where: { id: dto.pedidoId },
      relations: ['laboratorio'],
    });

    if (!pedido) {
      throw new NotFoundException(
        `Pedido con ID ${dto.pedidoId} no encontrado`,
      );
    }

    if (!pedido.laboratorioId) {
      throw new Error('El pedido no tiene laboratorio asignado');
    }

    const reservaLaboratorio = this.reservaLaboratorioRepo.create({
      pedidoId: dto.pedidoId,
      laboratorioId: pedido.laboratorioId,
      fecha: pedido.fecha,
      jornada: dto.jornada,
    });
    await this.reservaLaboratorioRepo.save(reservaLaboratorio);

    const pedidoRecursos = await this.pedidoRepository
      .createQueryBuilder('pedido')
      .leftJoinAndSelect('pedido.pedidoRecursos', 'pr')
      .leftJoinAndSelect('pr.recurso', 'recurso')
      .leftJoinAndSelect('recurso.tipo', 'tipo')
      .andWhere('pedido.deletedAt IS NULL')
      .andWhere('pedido.id = :pedidoId', { pedidoId: dto.pedidoId })
      .getOne();

    const recursosIds: number[] = [];

    if (pedidoRecursos?.pedidoRecursos) {
      for (const pr of pedidoRecursos.pedidoRecursos) {
        const tipoNombreReserva = pr.recurso?.tipo?.nombre?.toLowerCase();
        if (
          tipoNombreReserva === 'material' ||
          tipoNombreReserva === 'reactivo'
        ) {
          const reservaRecurso = this.reservaRecursoRepo.create({
            pedidoId: dto.pedidoId,
            recursoId: pr.recursoId,
            cantidad: pr.cantidad,
            fecha: pedido.fecha,
            jornada: dto.jornada,
          });
          await this.reservaRecursoRepo.save(reservaRecurso);
          recursosIds.push(reservaRecurso.id);
        }
      }
    }

    const equiposIds: number[] = [];

    const equipos = await this.equipoRepository.find({
      where: {
        estado: 'disponible' as any,
        esMovible: true,
      },
      relations: ['laboratorio'],
    });

    for (const equipo of equipos) {
      if (
        equipo.laboratorioId === pedido.laboratorioId ||
        !equipo.laboratorioId
      ) {
        const reservaEquipo = this.reservaEquipoRepo.create({
          pedidoId: dto.pedidoId,
          equipoId: equipo.id,
          fecha: pedido.fecha,
          jornada: dto.jornada,
        });
        await this.reservaEquipoRepo.save(reservaEquipo);
        equiposIds.push(reservaEquipo.id);
      }
    }

    return {
      success: true,
      mensaje: 'Reservas creadas correctamente',
      reservas: {
        laboratorio: { id: reservaLaboratorio.id },
        recursos: recursosIds.map((id) => ({ id })),
        equipos: equiposIds.map((id) => ({ id })),
      },
    };
  }

  async createFromPedido(pedidoId: number): Promise<void> {
    const pedido = await this.pedidoRepository.findOne({
      where: { id: pedidoId },
      relations: ['laboratorio'],
    });

    if (!pedido) {
      throw new NotFoundException(`Pedido con ID ${pedidoId} no encontrado`);
    }

    if (!pedido.laboratorioId) {
      throw new Error('El pedido no tiene laboratorio asignado');
    }

    const reservaLaboratorio = this.reservaLaboratorioRepo.create({
      pedidoId,
      laboratorioId: pedido.laboratorioId,
      fecha: pedido.fecha,
      jornada: pedido.jornada,
    });
    await this.reservaLaboratorioRepo.save(reservaLaboratorio);

    const pedidoCompleto = await this.pedidoRepository.findOne({
      where: { id: pedidoId },
      relations: [
        'pedidoRecursos',
        'pedidoRecursos.recurso',
        'pedidoRecursos.recurso.tipo',
      ],
    });

    if (pedidoCompleto?.pedidoRecursos) {
      for (const pr of pedidoCompleto.pedidoRecursos) {
        const tipoNombreReserva = pr.recurso?.tipo?.nombre?.toLowerCase();
        if (
          tipoNombreReserva === 'material' ||
          tipoNombreReserva === 'reactivo'
        ) {
          const reservaRecurso = this.reservaRecursoRepo.create({
            pedidoId,
            recursoId: pr.recursoId,
            cantidad: pr.cantidad,
            fecha: pedido.fecha,
            jornada: pedido.jornada,
          });
          await this.reservaRecursoRepo.save(reservaRecurso);
        }
      }
    }

    const pedidoRecursos = await this.pedidoRepository.findOne({
      where: { id: pedidoId },
      relations: [
        'pedidoRecursos',
        'pedidoRecursos.recurso',
        'pedidoRecursos.recurso.tipo',
      ],
    });

    if (pedidoRecursos?.pedidoRecursos) {
      const equiposRecursos = pedidoRecursos.pedidoRecursos.filter(
        (pr) => pr.recurso?.tipo?.nombre === 'equipo',
      );

      for (const er of equiposRecursos) {
        const equiposDisponibles = await this.equipoRepository.find({
          where: {
            recursoId: er.recursoId,
            estado: 'disponible' as any,
          },
          take: er.cantidad,
        });

        for (const equipo of equiposDisponibles) {
          const reservaEquipo = this.reservaEquipoRepo.create({
            pedidoId,
            equipoId: equipo.id,
            fecha: pedido.fecha,
            jornada: pedido.jornada,
          });
          await this.reservaEquipoRepo.save(reservaEquipo);
        }
      }
    }
  }

  async deleteByPedido(pedidoId: number): Promise<DeleteReservaResponseDto> {
    const reservasEquipo = await this.reservaEquipoRepo.find({
      where: { pedidoId },
    });

    for (const re of reservasEquipo) {
      await this.equipoRepository.update(re.equipoId, {
        laboratorioId: undefined,
      });
    }

    await this.reservaRecursoRepo.delete({ pedidoId });
    await this.reservaEquipoRepo.delete({ pedidoId });
    await this.reservaLaboratorioRepo.delete({ pedidoId });

    return {
      success: true,
      mensaje: 'Reservas eliminadas correctamente',
    };
  }

  async getAgenda(): Promise<AgendaResponseDto> {
    const pedidos = await this.pedidoRepository
      .createQueryBuilder('pedido')
      .innerJoinAndSelect('pedido.laboratorio', 'laboratorio')
      .andWhere('pedido.deletedAt IS NULL')
      .andWhere('pedido.estado = :estado', { estado: 'Aceptado' })
      .orderBy('pedido.fecha', 'ASC')
      .addOrderBy('pedido.jornada', 'ASC')
      .getMany();

    const agenda: AgendaResponseDto = {};

    for (const pedido of pedidos) {
      const fecha = pedido.fecha;
      if (!agenda[fecha]) {
        agenda[fecha] = [];
      }
      agenda[fecha].push({
        id: pedido.id,
        actividad: pedido.actividad,
        jornada: pedido.jornada,
        laboratorio: pedido.laboratorio?.nombre || '',
      });
    }

    return agenda;
  }

  async getEquiposDisponibles(
    fecha: string,
    jornada: string,
    edificioId?: number,
  ) {
    const jornadasValidas = ['Mañana', 'Tarde', 'Noche'];
    if (!jornadasValidas.includes(jornada)) {
      throw new Error(
        `Jornada inválida: ${jornada}. Debe ser Mañana, Tarde o Noche`,
      );
    }

    const equiposComprometidos = await this.reservaEquipoRepo
      .createQueryBuilder('re')
      .innerJoinAndSelect('re.equipo', 'equipo')
      .where('re.fecha = :fecha', { fecha })
      .andWhere('re.jornada = :jornada', { jornada })
      .getMany();

    const comprometidosPorRecurso = new Map<number, number>();
    for (const rc of equiposComprometidos) {
      const recursoId = rc.equipo?.recursoId;
      if (recursoId) {
        comprometidosPorRecurso.set(
          recursoId,
          (comprometidosPorRecurso.get(recursoId) || 0) + 1,
        );
      }
    }

    const recursosConEquipos = await this.pedidoRepository.manager
      .createQueryBuilder('recurso', 'recurso')
      .innerJoin('recurso.tipo', 'tipo')
      .leftJoinAndSelect('recurso.equipos', 'equipo')
      .leftJoinAndSelect('equipo.laboratorio', 'laboratorio')
      .andWhere('recurso.deletedAt IS NULL')
      .andWhere('tipo.nombre = :tipo', { tipo: 'equipo' })
      .getMany();

    const equiposPorRecurso = new Map<number, number>();
    for (const recurso of recursosConEquipos) {
      const disponibles = (recurso.equipos ?? []).filter((e: any) => {
        if (e.estado !== EstadoEquipo.DISPONIBLE) return false;
        if (!edificioId) return true;
        if (e.esMovible) return true;
        return e.laboratorio?.edificioId === edificioId;
      }).length;
      equiposPorRecurso.set(recurso.id, disponibles);
    }

    const result: {
      recursoId: number;
      nombre: string;
      cantidadTotal: number;
      cantidadComprometida: number;
      cantidadDisponible: number;
    }[] = [];
    for (const recurso of recursosConEquipos) {
      const cantidadTotal = equiposPorRecurso.get(recurso.id) || 0;
      if (cantidadTotal === 0) continue;

      const cantidadComprometida = comprometidosPorRecurso.get(recurso.id) || 0;
      const cantidadDisponible = cantidadTotal - cantidadComprometida;

      result.push({
        recursoId: recurso.id,
        nombre: recurso.nombre,
        cantidadTotal,
        cantidadComprometida,
        cantidadDisponible,
      });
    }

    return {
      fecha,
      jornada,
      equipos: result,
    };
  }

  async getMaterialesDisponibles(
    fecha: string,
    jornada: string,
    edificioId?: number,
  ) {
    const jornadasValidas = ['Mañana', 'Tarde', 'Noche'];
    if (!jornadasValidas.includes(jornada)) {
      throw new Error(
        `Jornada inválida: ${jornada}. Debe ser Mañana, Tarde o Noche`,
      );
    }

    const recursosComprometidos = await this.reservaRecursoRepo
      .createQueryBuilder('rr')
      .innerJoin('rr.recurso', 'recurso')
      .innerJoin('recurso.tipo', 'tipo')
      .where('tipo.nombre = :tipo', { tipo: 'material' })
      .andWhere('rr.fecha = :fecha', { fecha })
      .andWhere('rr.jornada = :jornada', { jornada })
      .getMany();

    const comprometidosPorRecurso = new Map<number, number>();
    for (const rc of recursosComprometidos) {
      const recursoId = rc.recursoId;
      if (recursoId) {
        comprometidosPorRecurso.set(
          recursoId,
          (comprometidosPorRecurso.get(recursoId) || 0) + rc.cantidad,
        );
      }
    }

    const recursosMateriales = await this.recursoRepository
      .createQueryBuilder('recurso')
      .innerJoin('recurso.tipo', 'tipo')
      .andWhere('recurso.deletedAt IS NULL')
      .andWhere('tipo.nombre = :tipo', { tipo: 'material' })
      .getMany();

    const stocks = edificioId
      ? await this.stockRepository.find({ where: { edificioId } })
      : await this.stockRepository.find();

    const stockPorRecurso = new Map<number, number>();
    for (const s of stocks) {
      stockPorRecurso.set(
        s.recursoId,
        (stockPorRecurso.get(s.recursoId) || 0) + Number(s.cantidadActual),
      );
    }

    const result: {
      recursoId: number;
      nombre: string;
      stockActual: number;
      comprometido: number;
      disponible: number;
    }[] = [];

    for (const recurso of recursosMateriales) {
      const stockActual = stockPorRecurso.get(recurso.id) || 0;
      const comprometido = comprometidosPorRecurso.get(recurso.id) || 0;
      const disponible = this.calcularDisponibilidadStock(
        stockActual,
        comprometido,
        recurso.esReutilizable ?? true,
      );

      result.push({
        recursoId: recurso.id,
        nombre: recurso.nombre,
        stockActual,
        comprometido,
        disponible: Math.max(0, disponible),
      });
    }

    return {
      fecha,
      jornada,
      materiales: result,
    };
  }

  async getReactivosDisponibles(
    fecha: string,
    jornada: string,
    edificioId?: number,
  ) {
    const jornadasValidas = ['Mañana', 'Tarde', 'Noche'];
    if (!jornadasValidas.includes(jornada)) {
      throw new Error(
        `Jornada inválida: ${jornada}. Debe ser Mañana, Tarde o Noche`,
      );
    }

    const recursosComprometidos = await this.reservaRecursoRepo
      .createQueryBuilder('rr')
      .innerJoin('rr.recurso', 'recurso')
      .innerJoin('recurso.tipo', 'tipo')
      .where('tipo.nombre = :tipo', { tipo: 'reactivo' })
      .andWhere('rr.fecha = :fecha', { fecha })
      .andWhere('rr.jornada = :jornada', { jornada })
      .getMany();

    const comprometidosPorRecurso = new Map<number, number>();
    for (const rc of recursosComprometidos) {
      const recursoId = rc.recursoId;
      if (recursoId) {
        comprometidosPorRecurso.set(
          recursoId,
          (comprometidosPorRecurso.get(recursoId) || 0) + rc.cantidad,
        );
      }
    }

    const recursosReactivos = await this.recursoRepository
      .createQueryBuilder('recurso')
      .innerJoin('recurso.tipo', 'tipo')
      .addSelect('recurso.requierePreparacion')
      .andWhere('recurso.deletedAt IS NULL')
      .andWhere('tipo.nombre = :tipo', { tipo: 'reactivo' })
      .getMany();

    const stocks = edificioId
      ? await this.stockRepository.find({ where: { edificioId } })
      : await this.stockRepository.find();

    const stockPorRecurso = new Map<number, number>();
    for (const s of stocks) {
      stockPorRecurso.set(
        s.recursoId,
        (stockPorRecurso.get(s.recursoId) || 0) + Number(s.cantidadActual),
      );
    }

    const result: {
      recursoId: number;
      nombre: string;
      stockActual: number;
      comprometido: number;
      disponible: number;
    }[] = [];

    for (const recurso of recursosReactivos) {
      const stockActual = (recurso as any).requierePreparacion
        ? await this.stockService.getCantidadDisponible(recurso.id)
        : stockPorRecurso.get(recurso.id) || 0;
      const comprometido = comprometidosPorRecurso.get(recurso.id) || 0;
      const disponible = this.calcularDisponibilidadStock(
        stockActual,
        comprometido,
        recurso.esReutilizable ?? true,
      );

      result.push({
        recursoId: recurso.id,
        nombre: recurso.nombre,
        stockActual,
        comprometido,
        disponible: Math.max(0, disponible),
      });
    }

    return {
      fecha,
      jornada,
      reactivos: result,
    };
  }

  async getOcupacion(fecha: string): Promise<OcupacionFechaDto> {
    const totalLabs = await this.laboratorioRepository.count();
    const jornadas = ['Mañana', 'Tarde', 'Noche'];
    const numJornadas = jornadas.length;
    const totalCapacidad = totalLabs * numJornadas;

    const reservas = await this.reservaLaboratorioRepo.find({
      where: { fecha },
      relations: ['pedido'],
    });

    const detallePorJornada: OcupacionJornadaDto[] = [];
    let totalOcupados = 0;

    for (const jornada of jornadas) {
      const reservasJornada = reservas.filter(
        (r) => r.jornada === jornada && r.pedido?.estado === 'Aceptado',
      );
      const ocupadosJornada = new Set(
        reservasJornada.map((r) => r.laboratorioId),
      );
      totalOcupados += ocupadosJornada.size;

      detallePorJornada.push({
        jornada,
        laboratoriosOcupados: ocupadosJornada.size,
        ocupacion:
          totalLabs > 0
            ? Math.round((ocupadosJornada.size / totalLabs) * 100 * 100) / 100
            : 0,
      });
    }

    const laboratoriosLibres = totalCapacidad - totalOcupados;

    return {
      fecha,
      totalLaboratorios: totalCapacidad,
      laboratoriosOcupados: totalOcupados,
      laboratoriosLibres,
      ocupacion:
        totalCapacidad > 0
          ? Math.round((totalOcupados / totalCapacidad) * 100 * 100) / 100
          : 0,
      detallePorJornada,
    };
  }

  async getLaboratoriosDisponibles(
    fecha: string,
    jornada: string,
    pedidoId?: number,
  ) {
    const jornadasValidas = ['Mañana', 'Tarde', 'Noche'];
    if (!jornadasValidas.includes(jornada)) {
      throw new Error(
        `Jornada inválida: ${jornada}. Debe ser Mañana, Tarde o Noche`,
      );
    }

    const laboratorios = await this.laboratorioRepository.find({
      relations: ['edificio'],
    });

    const reservasOcupadas = await this.reservaLaboratorioRepo
      .createQueryBuilder('rl')
      .innerJoin('rl.pedido', 'pedido')
      .where('rl.fecha = :fecha', { fecha })
      .andWhere('rl.jornada = :jornada', { jornada })
      .andWhere('pedido.deletedAt IS NULL')
      .andWhere('pedido.estado = :estado', { estado: 'Aceptado' })
      .select('rl.laboratorioId')
      .getMany();

    const laboratoriosOcupados = new Set(
      reservasOcupadas.map((r) => r.laboratorioId),
    );

    let result = laboratorios.map((lab) => ({
      id: lab.id,
      nombre: lab.nombre,
      capacidad: lab.capacidad,
      edificio: {
        id: lab.edificio?.id || 0,
        nombre: lab.edificio?.nombre || '',
      },
      disponible: !laboratoriosOcupados.has(lab.id),
    }));

    if (pedidoId) {
      const pedido = await this.pedidoRepository.findOne({
        where: { id: pedidoId },
        relations: [
          'pedidoRecursos',
          'pedidoRecursos.recurso',
          'pedidoRecursos.recurso.tipo',
        ],
      });

      if (pedido) {
        const equipoRecursos = (pedido.pedidoRecursos || []).filter(
          (pr) => pr.recurso?.tipo?.nombre === 'equipo',
        );

        if (equipoRecursos.length > 0) {
          const recursoIds = equipoRecursos.map((pr) => pr.recursoId);

          const allEquipos = await this.equipoRepository.find({
            where: {
              recursoId: In(recursoIds),
              estado: EstadoEquipo.DISPONIBLE,
            },
            relations: ['laboratorio', 'laboratorio.edificio'],
          });

          const equiposPorRecurso = new Map<number, typeof allEquipos>();
          for (const eq of allEquipos) {
            const list = equiposPorRecurso.get(eq.recursoId) || [];
            list.push(eq);
            equiposPorRecurso.set(eq.recursoId, list);
          }

          result = result.filter((lab) =>
            equipoRecursos.every((pr) => {
              const equipos = equiposPorRecurso.get(pr.recursoId) || [];
              const compatibles = equipos.filter(
                (eq) =>
                  eq.esMovible ||
                  eq.laboratorio?.edificio?.id === lab.edificio.id,
              );
              return compatibles.length >= pr.cantidad;
            }),
          );
        }
      }
    }

    return {
      fecha,
      jornada,
      laboratorios: result,
    };
  }
}
