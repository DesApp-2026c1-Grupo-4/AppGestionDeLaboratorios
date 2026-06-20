import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsEmail, IsIn, IsOptional, IsInt } from 'class-validator';
import type { UsuarioRol } from '../usuario.entity';

export class CreateUsuarioDto {
  @ApiProperty({ description: 'Email del usuario', example: 'juan.perez@unahur.edu.ar' })
  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @ApiProperty({ description: 'Contraseña del usuario', example: '123456' })
  @IsString()
  @IsNotEmpty()
  password!: string;

  @ApiProperty({ description: 'Rol del usuario', enum: ['Docente', 'Mantenimiento', 'Gestor'] })
  @IsString()
  @IsIn(['Docente', 'Mantenimiento', 'Gestor'])
  @IsNotEmpty()
  rol!: UsuarioRol;

  @ApiProperty({ description: 'ID del docente asociado', required: false })
  @IsInt()
  @IsOptional()
  docenteId?: number;

  @ApiProperty({ description: 'ID del personal de mantenimiento asociado', required: false })
  @IsInt()
  @IsOptional()
  personalMantenimientoId?: number;

  @ApiProperty({ description: 'Nombre del gestor', required: false })
  @IsString()
  @IsOptional()
  gestorNombre?: string;
}
