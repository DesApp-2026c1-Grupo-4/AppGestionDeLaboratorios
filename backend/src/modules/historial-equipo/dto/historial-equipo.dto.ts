import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNumber,
  IsOptional,
  IsString,
  IsNotEmpty,
  IsIn,
} from 'class-validator';

const TIPOS_HISTORIAL = [
  'uso',
  'desperfecto',
  'mantenimiento',
  'arreglo',
  'ingreso',
  'cambio_laboratorio',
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
    example: 'mantenimiento',
  })
  @IsString()
  @IsNotEmpty()
  estadoNuevo!: string;

  @ApiPropertyOptional({
    description: 'Tipo de cambio',
    enum: ['uso', 'desperfecto', 'mantenimiento', 'arreglo', 'ingreso', 'cambio_laboratorio'],
    example: 'desperfecto',
  })
  @IsOptional()
  @IsString()
  @IsIn(TIPOS_HISTORIAL)
  tipo?: 'uso' | 'desperfecto' | 'mantenimiento' | 'arreglo' | 'ingreso' | 'cambio_laboratorio';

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

  @ApiProperty({
    description: 'Total de registros de tipo cambio_laboratorio',
    example: 0,
  })
  cambio_laboratorio!: number;
}

export class UpdateEquipoHistorialDto {
  @ApiPropertyOptional({
    description: 'Nuevo estado del equipo',
    example: 'disponible',
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  estadoNuevo?: string;

  @ApiPropertyOptional({
    description: 'Tipo de cambio',
    enum: ['uso', 'desperfecto', 'mantenimiento', 'arreglo', 'ingreso', 'cambio_laboratorio'],
    example: 'mantenimiento',
  })
  @IsOptional()
  @IsString()
  @IsIn(TIPOS_HISTORIAL)
  tipo?: 'uso' | 'desperfecto' | 'mantenimiento' | 'arreglo' | 'ingreso' | 'cambio_laboratorio';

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
