import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumber, IsString, IsOptional, IsEnum, Min } from 'class-validator';

export class CreateMovimientoStockDto {
  @ApiProperty({ description: 'ID del recurso', example: 1 })
  @IsNumber()
  recursoId!: number;

  @ApiProperty({ description: 'Cantidad del movimiento', example: 20 })
  @IsNumber()
  @Min(1)
  cantidad!: number;

  @ApiProperty({ description: 'Tipo de movimiento', enum: ['ingreso', 'en_uso', 'desecho', 'rotura', 'expirado'], example: 'ingreso' })
  @IsEnum(['ingreso', 'en_uso', 'desecho', 'rotura', 'expirado'])
  tipo!: string;
}

export class StockResponseDto {
  @ApiProperty({ description: 'ID del recurso' })
  recursoId!: number;

  @ApiProperty({ description: 'Cantidad actual' })
  cantidadActual!: number;

  @ApiProperty({ description: 'Información del recurso', required: false })
  @IsOptional()
  recurso?: {
    id: number;
    nombre: string;
    tipo?: { id: number; nombre: string };
    edificio?: { id: number; nombre: string };
  };
}

export class MovimientoResponseDto {
  @ApiProperty({ description: 'ID del movimiento' })
  id!: number;

  @ApiProperty({ description: 'ID del recurso' })
  recursoId!: number;

  @ApiProperty({ description: 'Cantidad' })
  cantidad!: number;

  @ApiProperty({ description: 'Tipo de movimiento' })
  tipo!: string;

  @ApiProperty({ description: 'Fecha del movimiento' })
  fecha!: Date;
}

export class EstadisticasRecursoDto {
  @ApiProperty({ description: 'ID del recurso' })
  recursoId!: number;

  @ApiProperty({ description: 'Nombre del recurso' })
  recurso!: string;

  @ApiPropertyOptional({ description: 'Total de ingresos' })
  ingreso?: number;

  @ApiPropertyOptional({ description: 'Total en uso' })
  en_uso?: number;

  @ApiPropertyOptional({ description: 'Total desechado' })
  desecho?: number;

  @ApiPropertyOptional({ description: 'Total por rotura' })
  rotura?: number;

  @ApiPropertyOptional({ description: 'Total por expiración' })
  expirado?: number;
}

export class EstadisticasRecursoEdificioDto extends EstadisticasRecursoDto {
  @ApiPropertyOptional({ description: 'ID del edificio' })
  edificioId?: number;

  @ApiPropertyOptional({ description: 'Nombre del edificio' })
  edificio?: string;
}