import { Injectable, UnauthorizedException, NotFoundException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsuarioService } from '../usuario/usuario.service';
import { Usuario } from '../usuario/usuario.entity';

@Injectable()
export class AuthService {
  constructor(
    private usuarioService: UsuarioService,
    private jwtService: JwtService,
  ) {}

  async validateUser(email: string, pass: string): Promise<Omit<Usuario, 'password'>> {
    const user = await this.usuarioService.findByEmailWithPassword(email);
    if (!user) {
      throw new UnauthorizedException('Credenciales inválidas');
    }
    const isPasswordValid = bcrypt.compareSync(pass, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Credenciales inválidas');
    }
    const { password: _, ...result } = user;
    return result;
  }

  async login(user: Omit<Usuario, 'password'>) {
    const payload = {
      sub: user.id,
      email: user.email,
      rol: user.rol,
      docenteId: user.docenteId,
      personalMantenimientoId: user.personalMantenimientoId,
      gestorNombre: user.gestorNombre,
    };
    return {
      access_token: this.jwtService.sign(payload),
      user,
    };
  }

  async forgotPassword(email: string): Promise<{ message: string }> {
    const user = await this.usuarioService.findByEmail(email);
    if (!user) {
      return { message: 'Si el email existe, recibirás instrucciones' };
    }
    return { message: 'Si el email existe, recibirás instrucciones' };
  }

  async resetPassword(email: string, newPassword: string): Promise<{ message: string }> {
    const user = await this.usuarioService.findByEmail(email);
    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }
    await this.usuarioService.update(user.id, { password: newPassword } as Partial<Usuario>);
    return { message: 'Contraseña actualizada correctamente' };
  }
}
