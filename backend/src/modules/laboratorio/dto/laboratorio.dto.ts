import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';

export class QueryLaboratorioDto {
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

export class CreateLaboratorioDto {
  @ApiProperty({
    description: 'Nombre del laboratorio',
    example: 'Laboratorio de Química',
  })
  @IsString()
  nombre!: string;

  @ApiProperty({
    description: 'Capacidad del laboratorio',
    required: false,
    example: 30,
  })
  @IsOptional()
  @IsNumber()
  capacidad?: number;

  @ApiProperty({ description: 'ID del edificio', required: false, example: 1 })
  @IsOptional()
  @IsNumber()
  edificioId?: number;
}

export class UpdateLaboratorioDto {
  @ApiProperty({ description: 'Nombre del laboratorio', required: false })
  @IsOptional()
  @IsString()
  nombre?: string;

  @ApiProperty({
    description: 'Capacidad del laboratorio',
    required: false,
    example: 25,
  })
  @IsOptional()
  @IsNumber()
  capacidad?: number;

  @ApiProperty({ description: 'ID del edificio', required: false, example: 1 })
  @IsOptional()
  @IsNumber()
  edificioId?: number;
}
