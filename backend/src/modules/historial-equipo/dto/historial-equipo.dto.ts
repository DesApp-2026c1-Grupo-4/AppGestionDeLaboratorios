import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNumber,
  IsOptional,
  IsString,
  IsNotEmpty,
  IsIn,
  IsEnum,
} from 'class-validator';
import { EstadoEquipo } from '../../equipo/equipo.entity';

const TIPOS_HISTORIAL = [
  'uso',
  'desperfecto',
  'mantenimiento',
  'arreglo',
  'ingreso',
] as const;

export class CreateEquipoHistorialDto {
  @ApiProperty({ description: 'ID del equipo', example: 1 })
  @IsNumber()
  @IsNotEmpty()
  equipoId!: number;

  @ApiPropertyOptional({
    description: 'ID del pedido (opcional para cambios automáticos)',
    example: 1,
  })
  @IsOptional()
  @IsNumber()
  pedidoId?: number;

  @ApiProperty({
    description: 'Nuevo estado del equipo',
    enum: EstadoEquipo,
    example: 'mantenimiento',
  })
  @IsString()
  @IsEnum(EstadoEquipo)
  @IsNotEmpty()
  estadoNuevo!: EstadoEquipo;

  @ApiPropertyOptional({
    description: 'Tipo de cambio',
    enum: ['uso', 'desperfecto', 'mantenimiento', 'arreglo', 'ingreso'],
    example: 'desperfecto',
  })
  @IsOptional()
  @IsString()
  @IsIn(TIPOS_HISTORIAL)
  tipo?: 'uso' | 'desperfecto' | 'mantenimiento' | 'arreglo' | 'ingreso';

  @ApiPropertyOptional({
    description: 'Comentario opcional sobre el cambio de estado',
    example: 'Equipo enviado a mantenimiento preventivo',
  })
  @IsOptional()
  @IsString()
  comentario?: string | null;

  @ApiPropertyOptional({
    description:
      'Usos restantes al momento del cambio (se captura automáticamente si no se envía)',
    example: 5,
  })
  @IsOptional()
  @IsNumber()
  usosRestantes?: number;
}

export class EstadisticasEquipoHistorialPorTipoDto {
  @ApiProperty({ description: 'Total de registros de tipo uso', example: 15 })
  uso!: number;

  @ApiProperty({
    description: 'Total de registros de tipo desperfecto',
    example: 3,
  })
  desperfecto!: number;

  @ApiProperty({
    description: 'Total de registros de tipo mantenimiento',
    example: 5,
  })
  mantenimiento!: number;

  @ApiProperty({
    description: 'Total de registros de tipo arreglo',
    example: 2,
  })
  arreglo!: number;

  @ApiProperty({
    description: 'Total de registros de tipo ingreso',
    example: 1,
  })
  ingreso!: number;
}

export class UpdateEquipoHistorialDto {
  @ApiPropertyOptional({
    description: 'Nuevo estado del equipo',
    enum: EstadoEquipo,
    example: 'disponible',
  })
  @IsOptional()
  @IsString()
  @IsEnum(EstadoEquipo)
  @IsNotEmpty()
  estadoNuevo?: EstadoEquipo;

  @ApiPropertyOptional({
    description: 'Tipo de cambio',
    enum: ['uso', 'desperfecto', 'mantenimiento', 'arreglo', 'ingreso'],
    example: 'mantenimiento',
  })
  @IsOptional()
  @IsString()
  @IsIn(TIPOS_HISTORIAL)
  tipo?: 'uso' | 'desperfecto' | 'mantenimiento' | 'arreglo' | 'ingreso';

  @ApiPropertyOptional({
    description: 'Comentario opcional sobre el cambio de estado',
    example: 'Equipo reparado y disponible',
  })
  @IsOptional()
  @IsString()
  comentario?: string | null;

  @ApiPropertyOptional({
    description:
      'Usos restantes al momento del cambio (se captura automáticamente si no se envía)',
    example: 5,
  })
  @IsOptional()
  @IsNumber()
  usosRestantes?: number;
}
