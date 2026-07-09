import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional, IsBoolean } from 'class-validator';
import { Type } from 'class-transformer';

export class QueryRecursoDto {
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

export class CreateRecursoDto {
  @ApiProperty({ description: 'Nombre del recurso', example: 'Microscopio' })
  @IsString()
  nombre!: string;

  @ApiProperty({ description: 'ID del tipo de recurso', example: 1 })
  @IsNumber()
  tipoId!: number;

  @ApiPropertyOptional({ description: 'Unidad de medida', example: 'unidades' })
  @IsOptional()
  @IsString()
  unidad?: string;

  @ApiPropertyOptional({
    description: 'Indica si requiere preparación previa',
    example: false,
  })
  @IsOptional()
  @IsBoolean()
  requierePreparacion?: boolean;

  @ApiPropertyOptional({
    description: 'Indica si el recurso es reutilizable',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  esReutilizable?: boolean;
}

export class UpdateRecursoDto {
  @ApiPropertyOptional({
    description: 'Nombre del recurso',
    example: 'Microscopio',
  })
  @IsOptional()
  @IsString()
  nombre?: string;

  @ApiPropertyOptional({ description: 'ID del tipo de recurso', example: 1 })
  @IsOptional()
  @IsNumber()
  tipoId?: number;

  @ApiPropertyOptional({ description: 'Unidad de medida', example: 'unidades' })
  @IsOptional()
  @IsString()
  unidad?: string;

  @ApiPropertyOptional({
    description: 'Indica si requiere preparación previa',
    example: false,
  })
  @IsOptional()
  @IsBoolean()
  requierePreparacion?: boolean;

  @ApiPropertyOptional({
    description: 'Indica si el recurso es reutilizable',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  esReutilizable?: boolean;
}
