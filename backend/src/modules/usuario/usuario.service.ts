import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Usuario } from './usuario.entity';
import { CreateUsuarioDto } from './dto/create-usuario.dto';

@Injectable()
export class UsuarioService {
  constructor(
    @InjectRepository(Usuario)
    private usuarioRepository: Repository<Usuario>,
  ) {}

  async findAll(): Promise<Usuario[]> {
    return this.usuarioRepository.find({ order: { apellido: 'ASC', nombre: 'ASC' } });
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
      select: ['id', 'email', 'password', 'rol', 'nombre', 'apellido', 'activo', 'docenteId', 'personalMantenimientoId', 'gestorNombre', 'creadoEn'],
    });
  }

  async create(dto: CreateUsuarioDto): Promise<Usuario> {
    const hashedPassword = bcrypt.hashSync(dto.password, 10);
    const usuario = this.usuarioRepository.create({
      ...dto,
      password: hashedPassword,
    });
    return this.usuarioRepository.save(usuario);
  }

  async update(id: number, data: Partial<Usuario>): Promise<Usuario> {
    const entity = await this.findOne(id);
    if (!entity) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }
    if (data.password) {
      data.password = bcrypt.hashSync(data.password, 10);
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
