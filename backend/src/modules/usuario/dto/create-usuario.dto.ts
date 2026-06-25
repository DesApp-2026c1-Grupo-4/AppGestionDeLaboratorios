import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsEmail,
  IsIn,
  MinLength,
} from 'class-validator';
import type { UsuarioRol } from '../usuario.entity';

export class CreateUsuarioDto {
  @ApiProperty({ description: 'Nombre del usuario', example: 'Juan' })
  @IsString()
  @IsNotEmpty()
  nombre!: string;

  @ApiProperty({ description: 'Apellido del usuario', example: 'Pérez' })
  @IsString()
  @IsNotEmpty()
  apellido!: string;

  @ApiProperty({
    description: 'Email del usuario',
    example: 'juan.perez@unahur.edu.ar',
  })
  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @ApiProperty({ description: 'Contraseña del usuario', example: '123456' })
  @IsString()
  @MinLength(6)
  @IsNotEmpty()
  password!: string;

  @ApiProperty({
    description: 'Rol del usuario',
    enum: ['Docente', 'Mantenimiento', 'Gestor'],
  })
  @IsString()
  @IsIn(['Docente', 'Mantenimiento', 'Gestor'])
  @IsNotEmpty()
  rol!: UsuarioRol;
}
