import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Equipo, EstadoEquipo } from './equipo.entity';
import { Recurso } from '../recurso/recurso.entity';
import { Laboratorio } from '../laboratorio/laboratorio.entity';
import { ReservaService } from '../reserva/reserva.service';

@Injectable()
export class EquipoService {
  constructor(
    @InjectRepository(Equipo)
    private equipoRepository: Repository<Equipo>,
    @InjectRepository(Recurso)
    private recursoRepository: Repository<Recurso>,
    @InjectRepository(Laboratorio)
    private laboratorioRepository: Repository<Laboratorio>,
    private reservaService: ReservaService,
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

  async findByEdificio(edificioId: number, incluirMovibles: boolean): Promise<any[]> {
    const equipos = await this.equipoRepository.find({
      where: { estado: EstadoEquipo.DISPONIBLE },
      relations: ['recurso', 'laboratorio', 'laboratorio.edificio'],
    });

    const filtered = equipos.filter(eq => {
      const equipoEdificioId = eq.recurso?.edificioId;
      
      if (incluirMovibles) {
        if (eq.esMovible) {
          return true;
        }
        return equipoEdificioId === edificioId;
      } else {
        return !eq.esMovible && equipoEdificioId === edificioId;
      }
    });

    return filtered.map(e => ({
      id: e.id,
      estado: e.estado,
      esMovible: e.esMovible,
      recurso: e.recurso ? {
        id: e.recurso.id,
        nombre: e.recurso.nombre,
      } : undefined,
      laboratorio: e.laboratorio ? {
        id: e.laboratorio.id,
        edificio: e.laboratorio.edificio ? {
          id: e.laboratorio.edificio.id,
          nombre: e.laboratorio.edificio.nombre,
        } : undefined,
      } : undefined,
    }));
  }

  async findOne(id: number): Promise<Equipo | null> {
    if (!id || isNaN(id)) {
      return null;
    }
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

  async verificarDisponibilidadPorEdificio(
    laboratorioId: number,
    recursoId: number,
    cantidadSolicitada: number,
  ): Promise<{ disponible: boolean; mensaje?: string; edificios?: string[] }> {
    const laboratorio = await this.laboratorioRepository.findOne({
      where: { id: laboratorioId },
      relations: ['edificio'],
    });

    if (!laboratorio) {
      throw new NotFoundException(`Laboratorio con ID ${laboratorioId} no encontrado`);
    }

    if (!laboratorio.edificioId) {
      return {
        disponible: false,
        mensaje: 'El laboratorio no tiene edificio asignado',
      };
    }

    const equipos = await this.equipoRepository.find({
      where: { recursoId },
      relations: ['recurso', 'recurso.edificio'],
    });

    if (equipos.length === 0) {
      return {
        disponible: false,
        mensaje: 'No existen equipos físicos para el recurso solicitado',
        edificios: [],
      };
    }

    const equiposDisponibles = equipos.filter(e => e.estado === EstadoEquipo.DISPONIBLE);

    if (equiposDisponibles.length === 0) {
      const edificios = [...new Set(equipos.map(e => e.recurso?.edificio?.nombre).filter(Boolean))];
      return {
        disponible: false,
        mensaje: 'No hay equipos disponibles del recurso solicitado',
        edificios,
      };
    }

    const equiposEnEdificio = equiposDisponibles.filter(
      e => e.recurso?.edificioId === laboratorio.edificioId || e.esMovible
    );

    if (equiposEnEdificio.length >= cantidadSolicitada) {
      return { disponible: true };
    }

    const edificios = [...new Set(equipos.map(e => e.recurso?.edificio?.nombre).filter(Boolean))];
    return {
      disponible: false,
      mensaje: `No hay suficientes equipos disponibles en el edificio (${equiposEnEdificio.length}) para la cantidad solicitada (${cantidadSolicitada})`,
      edificios,
    };
  }

  async getDetallado(): Promise<any[]> {
    const equipos = await this.equipoRepository.find({
      relations: ['recurso', 'recurso.tipo', 'laboratorio', 'laboratorio.edificio'],
    });

    return equipos.map(e => ({
      id: e.id,
      estado: e.estado,
      esMovible: e.esMovible,
      recurso: e.recurso ? {
        id: e.recurso.id,
        nombre: e.recurso.nombre,
        tipo: e.recurso.tipo ? {
          id: e.recurso.tipo.id,
          nombre: e.recurso.tipo.nombre,
        } : undefined,
      } : undefined,
laboratorio: e.laboratorio ? {
          id: e.laboratorio.id,
          nombre: e.laboratorio.nombre,
          edificio: e.laboratorio.edificio ? {
            id: e.laboratorio.edificio.id,
            nombre: e.laboratorio.edificio.nombre,
          } : undefined,
        } : undefined,
    }));
  }

  async validarEquipoEnFecha(
    laboratorioId: number,
    recursoId: number,
    cantidad: number,
    fecha: string,
    jornada: string
  ): Promise<{ valido: boolean; disponible: number; mensaje: string | null }> {
    const laboratorio = await this.laboratorioRepository.findOne({
      where: { id: laboratorioId },
      relations: ['edificio'],
    });

    if (!laboratorio) {
      throw new NotFoundException(`Laboratorio con ID ${laboratorioId} no encontrado`);
    }

    const equiposDisp = await this.reservaService.getEquiposDisponibles(fecha, jornada);
    const equipoInfo = equiposDisp.equipos.find(e => e.recursoId === recursoId);

    if (!equipoInfo) {
      return { valido: false, disponible: 0, mensaje: 'No existen equipos disponibles para el recurso solicitado' };
    }

    const disponible = equipoInfo.cantidadDisponible;
    const valido = disponible >= cantidad;

    let mensaje: string | null = null;
    if (!valido) {
      mensaje = `Solo hay ${disponible} equipos disponibles, pero se solicitaron ${cantidad}`;
    }

    return { valido, disponible, mensaje };
  }
}