import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNumber,
  IsOptional,
  IsDateString,
  IsArray,
  ValidateNested,
  IsEnum,
  IsPositive,
  IsInt,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { EstadoPedido } from '../pedido.entity';
import { IsMultiploDe025 } from '../../../common/validators/is-multiplo-de-025.validator';

export class RecursoPedidoDto {
  @ApiProperty({ description: 'ID del recurso', example: 1 })
  @IsNumber()
  recursoId!: number;

  @ApiProperty({ description: 'Cantidad solicitada', example: 5 })
  @IsNumber()
  cantidad!: number;
}

export class RecursoEquipoDto {
  @ApiProperty({ description: 'ID del recurso', example: 1 })
  @IsNumber()
  recursoId!: number;

  @ApiProperty({ description: 'Cantidad solicitada', example: 5 })
  @IsInt()
  @Min(1)
  cantidad!: number;
}

export class RecursoMaterialDto {
  @ApiProperty({ description: 'ID del recurso', example: 1 })
  @IsNumber()
  recursoId!: number;

  @ApiProperty({ description: 'Cantidad solicitada', example: 20 })
  @IsInt()
  @Min(1)
  cantidad!: number;
}

export class RecursoReactivoDto {
  @ApiProperty({ description: 'ID del recurso', example: 1 })
  @IsNumber()
  recursoId!: number;

  @ApiProperty({ description: 'Cantidad solicitada', example: 0.75 })
  @Min(0.01)
  @IsMultiploDe025()
  cantidad!: number;
}

export class CreatePedidoDto {
  @ApiProperty({ description: 'Fecha del pedido', example: '2026-05-10' })
  @IsDateString()
  fecha!: string;

  @ApiProperty({
    description: 'Jornada (Mañana/Tarde/Noche)',
    example: 'Mañana',
    enum: ['Mañana', 'Tarde', 'Noche'],
  })
  @IsString()
  jornada!: string;

  @ApiProperty({
    description: 'Descripción de la actividad',
    example: 'Práctica de Química',
  })
  @IsString()
  actividad!: string;

  @ApiProperty({ description: 'Cantidad de alumnos', example: 30 })
  @IsNumber()
  cantidadAlumnos!: number;

  @ApiProperty({
    description: 'Comentarios adicionales',
    required: false,
    example: 'Necesito materiales para experimentos',
  })
  @IsOptional()
  @IsString()
  comentarios?: string;

  @ApiProperty({ description: 'ID del docente que hace el pedido', example: 1 })
  @IsNumber()
  docenteId!: number;

  @ApiProperty({
    description: 'ID del laboratorio solicitado',
    example: 1,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  laboratorioId?: number;

  @ApiProperty({
    description: 'ID de la actividad predefinida (opcional)',
    required: false,
  })
  @IsOptional()
  @IsNumber()
  actividadId?: number;

  @ApiProperty({
    description: 'Lista de equipos solicitados',
    type: [RecursoEquipoDto],
    example: [
      { recursoId: 1, cantidad: 5 },
      { recursoId: 2, cantidad: 10 },
    ],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RecursoEquipoDto)
  equipos!: RecursoEquipoDto[];

  @ApiProperty({
    description: 'Lista de materiales solicitados',
    type: [RecursoMaterialDto],
    example: [{ recursoId: 3, cantidad: 20 }],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RecursoMaterialDto)
  materiales!: RecursoMaterialDto[];

  @ApiProperty({
    description: 'Lista de reactivos solicitados',
    type: [RecursoReactivoDto],
    example: [
      { recursoId: 4, cantidad: 0.75 },
      { recursoId: 5, cantidad: 1.5 },
    ],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RecursoReactivoDto)
  reactivos!: RecursoReactivoDto[];
}

export class UpdatePedidoDto {
  @ApiProperty({
    description: 'Fecha del pedido',
    example: '2026-05-10',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  fecha?: string;

  @ApiProperty({ description: 'Jornada', example: 'Tarde', required: false })
  @IsOptional()
  @IsString()
  jornada?: string;

  @ApiProperty({ description: 'Descripción de la actividad', required: false })
  @IsOptional()
  @IsString()
  actividad?: string;

  @ApiProperty({
    description: 'Cantidad de alumnos',
    example: 25,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  cantidadAlumnos?: number;

  @ApiProperty({ description: 'Comentarios', required: false })
  @IsOptional()
  @IsString()
  comentarios?: string;

  @ApiProperty({ description: 'ID del laboratorio', required: false })
  @IsOptional()
  @IsNumber()
  laboratorioId?: number;

  @ApiProperty({
    description: 'ID de la actividad predefinida (opcional)',
    required: false,
  })
  @IsOptional()
  @IsNumber()
  actividadId?: number;

  @ApiProperty({ description: 'Lista de equipos', required: false })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RecursoEquipoDto)
  equipos?: RecursoEquipoDto[];

  @ApiProperty({ description: 'Lista de materiales', required: false })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RecursoMaterialDto)
  materiales?: RecursoMaterialDto[];

  @ApiProperty({ description: 'Lista de reactivos', required: false })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RecursoReactivoDto)
  reactivos?: RecursoReactivoDto[];
}

export class QueryPedidoDto {
  @ApiProperty({
    description: 'Página para paginación',
    required: false,
    example: 1,
  })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  page?: number;

  @ApiProperty({
    description: 'Límite de resultados',
    required: false,
    example: 10,
  })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  limit?: number;

  @ApiProperty({
    description: 'Filtrar por estado',
    required: false,
    example: 'Pendiente',
  })
  @IsOptional()
  @IsString()
  estado?: string;

  @ApiProperty({
    description: 'Filtrar por fecha',
    required: false,
    example: '2026-05-10',
  })
  @IsOptional()
  @IsDateString()
  fecha?: string;

  @ApiProperty({
    description: 'Filtrar por ID de docente',
    required: false,
    example: 1,
  })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  docenteId?: number;

  @ApiProperty({
    description: 'Filtrar por ID de personal de mantenimiento',
    required: false,
    example: 1,
  })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  personalMantenimientoId?: number;
}

export class CantidadPedidosQueryDto {
  @ApiProperty({
    description: 'Fecha en formato YYYY-MM-DD',
    example: '2026-05-15',
  })
  @IsDateString()
  fecha!: string;

  @ApiProperty({
    description: 'Jornada: Mañana, Tarde o Noche',
    example: 'Mañana',
  })
  @IsString()
  jornada!: string;

  @ApiProperty({
    description: 'ID del personal de mantenimiento',
    required: false,
    example: 2,
  })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  personalMantenimientoId?: number;
}

export class UpdateEstadoPedidoDto {
  @ApiProperty({
    description: 'Nuevo estado del pedido',
    enum: EstadoPedido,
    example: 'En Curso',
  })
  @IsEnum(EstadoPedido)
  estado!: EstadoPedido;
}

export class UpdateLaboratorioEvaluacionDto {
  @ApiProperty({ description: 'ID del nuevo laboratorio', example: 1 })
  @IsNumber()
  laboratorioId!: number;
}

export class UpdateCantidadRecursoDto {
  @ApiProperty({
    description:
      'Nueva cantidad (debe ser mayor a 0 y múltiplo de 0.25 para reactivos)',
    example: 5,
  })
  @IsNumber()
  @IsPositive({ message: 'La cantidad debe ser un número positivo' })
  @IsMultiploDe025()
  cantidad!: number;
}

export class UpdateJustificacionDto {
  @ApiProperty({
    description: 'Justificación del evaluador',
    example: 'El laboratorio no tiene capacidad suficiente',
  })
  @IsOptional()
  @IsString()
  justificacion?: string;
}

export class EvaluacionResponseDto {
  @ApiProperty({ description: 'Indicador de éxito' })
  success!: boolean;

  @ApiProperty({ description: 'Mensaje opcional', required: false })
  message?: string;

  @ApiProperty({ description: 'Datos del laboratorio', required: false })
  laboratorio?: {
    id: number;
    nombre: string;
    capacidad: number;
  };

  @ApiProperty({ description: 'Datos del recurso', required: false })
  recurso?: {
    id: number;
    nombre: string;
    cantidad: number;
  };
}

export class AprobarPedidoDto {
  @ApiProperty({
    description: 'ID del personal de mantenimiento asignado',
    required: true,
    example: 1,
  })
  @IsNumber(
    {},
    {
      message:
        'Debe seleccionar un personal de mantenimiento para aprobar el pedido',
    },
  )
  personalMantenimientoId!: number;
}

export class ValidarDisponibilidadDto {
  @ApiProperty({ description: 'ID del laboratorio', example: 1 })
  @IsNumber()
  laboratorioId!: number;

  @ApiProperty({
    description: 'Fecha en formato YYYY-MM-DD',
    example: '2026-05-15',
  })
  @IsString()
  fecha!: string;

  @ApiProperty({
    description: 'Jornada: Mañana, Tarde o Noche',
    example: 'Mañana',
  })
  @IsString()
  jornada!: string;
}
