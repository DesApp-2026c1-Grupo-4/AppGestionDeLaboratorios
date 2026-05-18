import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsEnum, IsBoolean, IsString } from 'class-validator';
import { EstadoEquipo } from '../equipo.entity';

export class CreateEquipoDto {
  @ApiProperty({ description: 'ID del recurso asociado', example: 1 })
  @IsNumber()
  recursoId!: number;

  @ApiProperty({ description: 'Estado del equipo', enum: EstadoEquipo, example: EstadoEquipo.DISPONIBLE })
  @IsEnum(EstadoEquipo)
  estado?: EstadoEquipo;

  @ApiProperty({ description: 'ID del laboratorio donde está asignado', required: false, example: 1 })
  @IsOptional()
  @IsNumber()
  laboratorioId?: number;

@ApiProperty({ description: 'Indica si el equipo es movible', required: false, example: false })
  @IsOptional()
  @IsBoolean()
  esMovible?: boolean;
}

export class ValidarEquipoDto {
  @ApiProperty({ description: 'ID del laboratorio', example: 1 })
  @IsNumber()
  laboratorioId!: number;

  @ApiProperty({ description: 'ID del recurso (tipo de equipo)', example: 5 })
  @IsNumber()
  recursoId!: number;

  @ApiProperty({ description: 'Cantidad solicitada', example: 2 })
  @IsNumber()
  cantidad!: number;

  @ApiProperty({ description: 'Fecha en formato YYYY-MM-DD', example: '2026-05-15' })
  @IsString()
  fecha!: string;

  @ApiProperty({ description: 'Jornada: Mañana, Tarde o Noche', example: 'Mañana' })
  @IsString()
  jornada!: string;
}

export class UpdateEquipoDto {
  @ApiProperty({ description: 'ID del recurso asociado', required: false, example: 1 })
  @IsOptional()
  @IsNumber()
  recursoId?: number;

  @ApiProperty({ description: 'Estado del equipo', enum: EstadoEquipo, required: false, example: EstadoEquipo.MANTENIMIENTO })
  @IsOptional()
  @IsEnum(EstadoEquipo)
  estado?: EstadoEquipo;

  @ApiProperty({ description: 'ID del laboratorio donde está asignado', required: false, example: 1 })
  @IsOptional()
  @IsNumber()
  laboratorioId?: number;

  @ApiProperty({ description: 'Indica si el equipo es movible', required: false, example: false })
  @IsOptional()
  @IsBoolean()
  esMovible?: boolean;
}