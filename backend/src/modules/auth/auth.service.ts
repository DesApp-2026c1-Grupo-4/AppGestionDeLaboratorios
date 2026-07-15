import {
  Injectable,
  UnauthorizedException,
  NotFoundException,
} from '@nestjs/common';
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

  async validateUser(
    email: string,
    pass: string,
  ): Promise<Omit<Usuario, 'password'>> {
    const user = await this.usuarioService.findByEmailWithPassword(email);
    if (!user) {
      console.log(
        `[Auth] Login fallido: email "${email}" no encontrado en la BD`,
      );
      throw new UnauthorizedException('Credenciales inválidas');
    }
    if (!user.activo) {
      console.log(`[Auth] Login fallido: usuario "${email}" está inactivo`);
      throw new UnauthorizedException('Credenciales inválidas');
    }
    const isPasswordValid = bcrypt.compareSync(pass, user.password);
    if (!isPasswordValid) {
      console.log(
        `[Auth] Login fallido: contraseña incorrecta para "${email}"`,
      );
      throw new UnauthorizedException('Credenciales inválidas');
    }
    console.log(`[Auth] Login exitoso: "${email}" rol=${user.rol}`);
    const { password, ...result } = user;
    void password;
    return result;
  }

  login(user: Omit<Usuario, 'password'>) {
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

  async resetPassword(
    email: string,
    newPassword: string,
  ): Promise<{ message: string }> {
    const user = await this.usuarioService.findByEmail(email);
    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }
    await this.usuarioService.update(user.id, {
      password: newPassword,
    });
    return { message: 'Contraseña actualizada correctamente' };
  }
}
