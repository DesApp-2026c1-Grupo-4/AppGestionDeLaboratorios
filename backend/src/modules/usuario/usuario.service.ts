import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Usuario } from './usuario.entity';
import { Docente } from '../docente/docente.entity';
import { PersonalMantenimiento } from '../personal-mantenimiento/personal-mantenimiento.entity';
import { CreateUsuarioDto } from './dto/create-usuario.dto';

@Injectable()
export class UsuarioService {
  constructor(
    @InjectRepository(Usuario)
    private usuarioRepository: Repository<Usuario>,
    @InjectRepository(Docente)
    private docenteRepository: Repository<Docente>,
    @InjectRepository(PersonalMantenimiento)
    private personalMantenimientoRepository: Repository<PersonalMantenimiento>,
  ) {}

  async findAll(): Promise<Usuario[]> {
    return this.usuarioRepository.find({
      order: { apellido: 'ASC', nombre: 'ASC' },
    });
  }

  async findOne(id: number): Promise<Usuario | null> {
    return this.usuarioRepository.findOneBy({ id });
  }

  async findByEmail(email: string): Promise<Usuario | null> {
    return this.usuarioRepository.findOneBy({ email });
  }

  async findByEmailWithPassword(email: string): Promise<Usuario | null> {
    return this.usuarioRepository.findOne({
      where: { email },
      relations: ['personalMantenimiento'],
      select: [
        'id',
        'email',
        'password',
        'rol',
        'nombre',
        'apellido',
        'activo',
        'docenteId',
        'personalMantenimientoId',
        'gestorNombre',
        'creadoEn',
      ],
    });
  }

  async create(dto: CreateUsuarioDto): Promise<Usuario> {
    const existing = await this.usuarioRepository.findOneBy({
      email: dto.email,
    });
    if (existing) {
      throw new ConflictException(
        'Ya existe un usuario con ese correo electrónico.',
      );
    }

    const hashedPassword = bcrypt.hashSync(dto.password, 10);
    const createData: Partial<Usuario> = {
      nombre: dto.nombre,
      apellido: dto.apellido,
      email: dto.email,
      password: hashedPassword,
      rol: dto.rol,
    };

    if (dto.rol === 'Docente') {
      const docente = await this.docenteRepository.save(
        this.docenteRepository.create({
          nombre: `${dto.nombre} ${dto.apellido}`,
        }),
      );
      createData.docenteId = docente.id;
    } else if (dto.rol === 'Mantenimiento') {
      const pm = await this.personalMantenimientoRepository.save(
        this.personalMantenimientoRepository.create({
          nombre: `${dto.nombre} ${dto.apellido}`,
        }),
      );
      createData.personalMantenimientoId = pm.id;
    } else if (dto.rol === 'Gestor') {
      createData.gestorNombre = `${dto.nombre} ${dto.apellido}`;
    }

    const usuario = this.usuarioRepository.create(createData);
    return this.usuarioRepository.save(usuario);
  }

  async update(id: number, data: Partial<Usuario>): Promise<Usuario> {
    const entity = await this.findOne(id);
    if (!entity) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }

    if (data.email && data.email !== entity.email) {
      const existing = await this.usuarioRepository.findOneBy({
        email: data.email,
      });
      if (existing) {
        throw new ConflictException(
          'Ya existe un usuario con ese correo electrónico.',
        );
      }
    }

    if (data.password) {
      data.password = bcrypt.hashSync(data.password, 10);
    }

    if (data.rol && data.rol !== entity.rol) {
      if (entity.docenteId) {
        await this.docenteRepository.delete(entity.docenteId);
      }
      if (entity.personalMantenimientoId) {
        await this.personalMantenimientoRepository.delete(
          entity.personalMantenimientoId,
        );
      }

      if (data.rol === 'Docente') {
        const docente = await this.docenteRepository.save(
          this.docenteRepository.create({
            nombre: `${data.nombre || entity.nombre} ${data.apellido || entity.apellido}`,
          }),
        );
        data.docenteId = docente.id;
        data.personalMantenimientoId = null as any;
        data.gestorNombre = null as any;
      } else if (data.rol === 'Mantenimiento') {
        const pm = await this.personalMantenimientoRepository.save(
          this.personalMantenimientoRepository.create({
            nombre: `${data.nombre || entity.nombre} ${data.apellido || entity.apellido}`,
          }),
        );
        data.personalMantenimientoId = pm.id;
        data.docenteId = null as any;
        data.gestorNombre = null as any;
      } else if (data.rol === 'Gestor') {
        data.gestorNombre = `${data.nombre || entity.nombre} ${data.apellido || entity.apellido}`;
        data.docenteId = null as any;
        data.personalMantenimientoId = null as any;
      }
    }

    await this.usuarioRepository.update(id, data);
    return (await this.findOne(id))!;
  }

  async delete(id: number): Promise<void> {
    const result = await this.usuarioRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }
  }

  async updateStatus(id: number, activo: boolean): Promise<Usuario> {
    const user = await this.findOne(id);
    if (!user) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }
    await this.usuarioRepository.update(id, { activo });
    return (await this.findOne(id))!;
  }
}
