import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UsuarioService } from '../usuario/usuario.service';

export interface JwtPayload {
  sub: number;
  email: string;
  rol: string;
  docenteId?: number;
  personalMantenimientoId?: number;
  gestorNombre?: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private usuarioService: UsuarioService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'jwtSecretKey',
    });
  }

  async validate(payload: JwtPayload) {
    const user = await this.usuarioService.findOne(payload.sub);
    if (!user || !user.activo) {
      throw new UnauthorizedException();
    }
    return {
      id: payload.sub,
      email: payload.email,
      rol: payload.rol,
      docenteId: payload.docenteId,
      personalMantenimientoId: payload.personalMantenimientoId,
      gestorNombre: payload.gestorNombre,
    };
  }
}
