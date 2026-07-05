import {
  IsNumber,
  IsString,
  IsOptional,
  IsArray,
  ValidateNested,
  IsEnum,
  MaxLength,
  MinLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';
import { Type } from 'class-transformer';

export enum EstadoTarea {
  PENDIENTE = 'pendiente',
  COMPLETADA = 'completada',
}

export class CreateTareaDto {
  @ApiProperty({ description: 'ID del pedido asociado', example: 42 })
  @IsNumber()
  @IsNotEmpty()
  pedidoId!: number;

  @ApiProperty({
    description: 'Descripción de la tarea',
    example: 'Preparar solución de ácido salicílico (50 mL)',
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(300)
  descripcion!: string;

  @ApiPropertyOptional({ description: 'ID del recurso equipo asociado' })
  @IsOptional()
  @IsNumber()
  recursoId?: number;

  @ApiPropertyOptional({
    description: 'Tipo de tarea: pre-clase o post-clase',
    enum: ['pre-clase', 'post-clase'],
  })
  @IsOptional()
  @IsString()
  tipo?: 'pre-clase' | 'post-clase';
}

export class CreateTareaBatchDto {
  @ApiProperty({ description: 'ID del pedido asociado', example: 42 })
  @IsNumber()
  @IsNotEmpty()
  pedidoId!: number;

  @ApiProperty({
    description: 'Lista de tareas a crear',
    example: [
      { descripcion: 'Tarea 1' },
      { descripcion: 'Tarea 2' },
      { descripcion: 'Tarea 3' },
    ],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TareaDescripcionDto)
  tareas!: TareaDescripcionDto[];
}

export class TareaDescripcionDto {
  @ApiProperty({ description: 'Descripción de la tarea' })
  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(300)
  descripcion!: string;

  @ApiPropertyOptional({ description: 'ID del recurso asociado' })
  @IsOptional()
  @IsNumber()
  recursoId?: number;

  @ApiPropertyOptional({
    description: 'Tipo de tarea: pre-clase o post-clase',
    enum: ['pre-clase', 'post-clase'],
  })
  @IsOptional()
  @IsString()
  tipo?: 'pre-clase' | 'post-clase';
}

export class UpdateTareaDto {
  @ApiPropertyOptional({ description: 'Nueva descripción de la tarea' })
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(300)
  descripcion?: string;

  @ApiPropertyOptional({
    description: 'Estado de la tarea',
    enum: EstadoTarea,
    example: 'completada',
  })
  @IsOptional()
  @IsString()
  @IsEnum(EstadoTarea)
  estado?: EstadoTarea;

  @ApiPropertyOptional({
    description: 'Tipo de tarea: pre-clase o post-clase',
    enum: ['pre-clase', 'post-clase'],
  })
  @IsOptional()
  @IsString()
  tipo?: 'pre-clase' | 'post-clase';
}

export class UpdateEstadoTareaDto {
  @ApiProperty({
    description: 'Nuevo estado de la tarea',
    enum: EstadoTarea,
    example: 'completada',
  })
  @IsString()
  @IsEnum(EstadoTarea)
  estado!: EstadoTarea;
}

export class UpdateTareasBatchEstadoDto {
  @ApiProperty({
    description: 'Nuevo estado para todas las tareas',
    enum: EstadoTarea,
    example: 'completada',
  })
  @IsString()
  @IsEnum(EstadoTarea)
  estado!: EstadoTarea;

  @ApiPropertyOptional({
    description: 'Tipo de tarea a filtrar: pre-clase o post-clase',
    enum: ['pre-clase', 'post-clase'],
  })
  @IsOptional()
  @IsString()
  tipo?: 'pre-clase' | 'post-clase';
}
