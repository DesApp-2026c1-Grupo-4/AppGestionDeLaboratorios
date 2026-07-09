import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNumber,
  IsOptional,
  IsEnum,
  IsBoolean,
  IsNotEmpty,
  IsString,
} from 'class-validator';
import { Type } from 'class-transformer';
import { EstadoEquipo } from '../equipo.entity';

export class QueryEquipoDto {
  @ApiPropertyOptional({ description: 'Página para paginación', example: 1 })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  page?: number;

  @ApiPropertyOptional({ description: 'Límite de resultados', example: 10 })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  limit?: number;
}

export class CreateEquipoDto {
  @ApiProperty({ description: 'ID del recurso asociado', example: 1 })
  @IsNumber()
  recursoId!: number;

  @ApiProperty({
    description: 'Estado del equipo',
    enum: EstadoEquipo,
    example: EstadoEquipo.DISPONIBLE,
  })
  @IsEnum(EstadoEquipo)
  estado?: EstadoEquipo;

  @ApiProperty({
    description: 'ID del laboratorio donde está asignado',
    required: false,
    example: 1,
  })
  @IsOptional()
  @IsNumber()
  laboratorioId?: number;

  @ApiProperty({
    description: 'Indica si el equipo es movible',
    required: false,
    example: false,
  })
  @IsOptional()
  @IsBoolean()
  esMovible?: boolean;

  @ApiProperty({
    description: 'Cantidad total de usos del equipo',
    example: 10,
  })
  @IsNumber()
  @IsNotEmpty()
  cantidadUsos!: number;
}
export class UpdateEquipoDto {
  @ApiProperty({
    description: 'ID del recurso asociado',
    required: false,
    example: 1,
  })
  @IsOptional()
  @IsNumber()
  recursoId?: number;

  @ApiProperty({
    description: 'Estado del equipo',
    enum: EstadoEquipo,
    required: false,
    example: EstadoEquipo.MANTENIMIENTO,
  })
  @IsOptional()
  @IsEnum(EstadoEquipo)
  estado?: EstadoEquipo;

  @ApiProperty({
    description: 'ID del laboratorio donde está asignado',
    required: false,
    example: 1,
  })
  @IsOptional()
  @IsNumber()
  laboratorioId?: number;

  @ApiProperty({
    description: 'Indica si el equipo es movible',
    required: false,
    example: false,
  })
  @IsOptional()
  @IsBoolean()
  esMovible?: boolean;
}
