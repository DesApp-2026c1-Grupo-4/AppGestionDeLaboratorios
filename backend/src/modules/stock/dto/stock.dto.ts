import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumber, IsString, IsOptional, IsEnum, Min } from 'class-validator';
import { IsMultiploDe025 } from '../../../common/validators/is-multiplo-de-025.validator';

export class CreateMovimientoStockDto {
  @ApiProperty({ description: 'ID del recurso', example: 1 })
  @IsNumber()
  recursoId!: number;

  @ApiPropertyOptional({ description: 'ID del edificio', example: 1 })
  @IsOptional()
  @IsNumber()
  edificioId?: number;

  @ApiPropertyOptional({
    description: 'ID del pedido (para rotura/expirado)',
    example: 1,
  })
  @IsOptional()
  @IsNumber()
  pedidoId?: number;

  @ApiProperty({ description: 'Cantidad del movimiento', example: 20 })
  @IsNumber()
  @Min(0.01)
  @IsMultiploDe025()
  cantidad!: number;

  @ApiProperty({
    description: 'Tipo de movimiento',
    enum: ['ingreso', 'en_uso', 'desecho', 'rotura', 'expirado'],
    example: 'ingreso',
  })
  @IsEnum(['ingreso', 'en_uso', 'desecho', 'rotura', 'expirado'])
  tipo!: string;
}

export class StockResponseDto {
  @ApiProperty({ description: 'ID del recurso' })
  recursoId!: number;

  @ApiProperty({ description: 'Cantidad actual' })
  cantidadActual!: number;

  @ApiPropertyOptional({ description: 'Información del edificio' })
  edificio?: { id: number; nombre: string };

  @ApiPropertyOptional({ description: 'Información del recurso' })
  @IsOptional()
  recurso?: {
    id: number;
    nombre: string;
    tipo?: { id: number; nombre: string };
  };
}

export class MovimientoResponseDto {
  @ApiProperty({ description: 'ID del movimiento' })
  id!: number;

  @ApiProperty({ description: 'ID del recurso' })
  recursoId!: number;

  @ApiPropertyOptional({ description: 'ID del edificio' })
  edificioId?: number;

  @ApiProperty({ description: 'Cantidad' })
  cantidad!: number;

  @ApiProperty({ description: 'Tipo de movimiento' })
  tipo!: string;

  @ApiProperty({ description: 'Fecha del movimiento' })
  fecha!: Date;
}

export class UpdateMovimientoStockDto {
  @ApiProperty({ description: 'Nueva cantidad', example: 5 })
  @IsNumber()
  @Min(0.01)
  @IsMultiploDe025()
  cantidad!: number;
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

export class EstadisticasPorEdificioDto {
  @ApiProperty({ description: 'ID del edificio' })
  edificioId!: number;

  @ApiProperty({ description: 'Nombre del edificio' })
  edificio!: string;

  @ApiProperty({ description: 'Total de movimientos en este edificio' })
  total!: number;
}

export class EstadisticasRecursoConEdificiosDto {
  @ApiProperty({ description: 'ID del recurso' })
  recursoId!: number;

  @ApiProperty({ description: 'Nombre del recurso' })
  nombre!: string;

  @ApiProperty({ description: 'Tipo del recurso (material/reactivo)' })
  tipo!: string;

  @ApiProperty({ description: 'Total de movimientos (todos los edificios)' })
  total!: number;

  @ApiProperty({
    description: 'Desglose por edificio',
    type: [EstadisticasPorEdificioDto],
  })
  porEdificio!: EstadisticasPorEdificioDto[];
}
