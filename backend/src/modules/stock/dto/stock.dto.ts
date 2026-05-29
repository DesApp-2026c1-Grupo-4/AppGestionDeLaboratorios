import { ApiProperty } from '@nestjs/swagger';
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