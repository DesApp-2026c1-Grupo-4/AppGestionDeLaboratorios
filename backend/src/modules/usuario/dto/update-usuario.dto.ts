import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsEmail,
  IsIn,
  IsBoolean,
  MinLength,
} from 'class-validator';
import type { UsuarioRol } from '../usuario.entity';

export class UpdateUsuarioDto {
  @ApiProperty({ description: 'Nombre del usuario', required: false })
  @IsString()
  @IsOptional()
  nombre?: string;

  @ApiProperty({ description: 'Apellido del usuario', required: false })
  @IsString()
  @IsOptional()
  apellido?: string;

  @ApiProperty({ description: 'Email del usuario', required: false })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiProperty({
    description: 'Rol del usuario',
    enum: ['Docente', 'Mantenimiento', 'Gestor'],
    required: false,
  })
  @IsString()
  @IsIn(['Docente', 'Mantenimiento', 'Gestor'])
  @IsOptional()
  rol?: UsuarioRol;

  @ApiProperty({ description: 'Estado del usuario', required: false })
  @IsBoolean()
  @IsOptional()
  activo?: boolean;

  @ApiProperty({ description: 'Nueva contraseña del usuario', required: false })
  @IsString()
  @MinLength(6)
  @IsOptional()
  password?: string;
}
