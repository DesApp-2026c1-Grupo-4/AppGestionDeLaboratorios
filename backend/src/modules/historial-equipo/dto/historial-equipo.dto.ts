import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString, IsNotEmpty, IsIn } from 'class-validator';

const TIPOS_HISTORIAL = ['uso', 'desperfecto', 'mantenimiento', 'arreglo', 'ingreso'] as const;

export class CreateEquipoHistorialDto {
  @ApiProperty({ description: 'ID del equipo', example: 1 })
  @IsNumber()
  @IsNotEmpty()
  equipoId!: number;

  @ApiPropertyOptional({ description: 'ID del pedido (opcional para cambios automáticos)', example: 1 })
  @IsOptional()
  @IsNumber()
  pedidoId?: number;

  @ApiProperty({ description: 'Nuevo estado del equipo', example: 'mantenimiento' })
  @IsString()
  @IsNotEmpty()
  estadoNuevo!: string;

  @ApiPropertyOptional({ description: 'Tipo de cambio', enum: ['uso', 'desperfecto', 'mantenimiento', 'arreglo', 'ingreso'], example: 'desperfecto' })
  @IsOptional()
  @IsString()
  @IsIn(TIPOS_HISTORIAL)
  tipo?: 'uso' | 'desperfecto' | 'mantenimiento' | 'arreglo' | 'ingreso';

  @ApiPropertyOptional({ description: 'Comentario opcional sobre el cambio de estado', example: 'Equipo enviado a mantenimiento preventivo' })
  @IsOptional()
  @IsString()
  comentario?: string | null;

  @ApiPropertyOptional({ description: 'Usos restantes al momento del cambio (se captura automáticamente si no se envía)', example: 5 })
  @IsOptional()
  @IsNumber()
  usosRestantes?: number;
}

export class UpdateEquipoHistorialDto {
  @ApiPropertyOptional({ description: 'Nuevo estado del equipo', example: 'disponible' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  estadoNuevo?: string;

  @ApiPropertyOptional({ description: 'Tipo de cambio', enum: ['uso', 'desperfecto', 'mantenimiento', 'arreglo', 'ingreso'], example: 'mantenimiento' })
  @IsOptional()
  @IsString()
  @IsIn(TIPOS_HISTORIAL)
  tipo?: 'uso' | 'desperfecto' | 'mantenimiento' | 'arreglo' | 'ingreso';

  @ApiPropertyOptional({ description: 'Comentario opcional sobre el cambio de estado', example: 'Equipo reparado y disponible' })
  @IsOptional()
  @IsString()
  comentario?: string | null;

  @ApiPropertyOptional({ description: 'Usos restantes al momento del cambio (se captura automáticamente si no se envía)', example: 5 })
  @IsOptional()
  @IsNumber()
  usosRestantes?: number;
}
