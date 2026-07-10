import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsNumber, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';

export class QueryEdificioDto {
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

export class CreateEdificioDto {
  @ApiProperty({ description: 'Nombre del edificio', example: 'Edificio A' })
  @IsString()
  @IsNotEmpty()
  nombre!: string;

  @ApiProperty({
    description: 'Ubicación del edificio',
    required: false,
    example: 'Campus Central',
  })
  @IsOptional()
  @IsString()
  ubicacion?: string;
}

export class UpdateEdificioDto {
  @ApiProperty({
    description: 'Nombre del edificio',
    required: false,
    example: 'Edificio A',
  })
  @IsOptional()
  @IsString()
  nombre?: string;

  @ApiProperty({
    description: 'Ubicación del edificio',
    required: false,
    example: 'Campus Central',
  })
  @IsOptional()
  @IsString()
  ubicacion?: string;
}
