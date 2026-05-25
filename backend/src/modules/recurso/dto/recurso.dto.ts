import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional, IsBoolean } from 'class-validator';

export class CreateRecursoDto {
  @ApiProperty({ description: 'Nombre del recurso', example: 'Microscopio' })
  @IsString()
  nombre!: string;

  @ApiProperty({ description: 'ID del tipo de recurso', example: 1 })
  @IsNumber()
  tipoId!: number;

  @ApiProperty({ description: 'ID del edificio donde está guardado', required: false, example: 1 })
  @IsOptional()
  @IsNumber()
  edificioId?: number;

  @ApiProperty({ description: 'Unidad de medida', required: false, example: 'unidades' })
  @IsOptional()
  @IsString()
  unidad?: string;

  @ApiProperty({ description: 'Indica si requiere preparación previa', required: false, example: false })
  @IsOptional()
  @IsBoolean()
  requierePreparacion?: boolean;

  @ApiProperty({ description: 'Indica si el recurso es reutilizable', required: false, example: true })
  @IsOptional()
  @IsBoolean()
  esReutilizable?: boolean;
}

export class UpdateRecursoDto {
  @ApiProperty({ description: 'Nombre del recurso', required: false, example: 'Microscopio' })
  @IsOptional()
  @IsString()
  nombre?: string;

  @ApiProperty({ description: 'ID del tipo de recurso', required: false, example: 1 })
  @IsOptional()
  @IsNumber()
  tipoId?: number;

  @ApiProperty({ description: 'ID del edificio donde está guardado', required: false, example: 1 })
  @IsOptional()
  @IsNumber()
  edificioId?: number;

  @ApiProperty({ description: 'Unidad de medida', required: false, example: 'unidades' })
  @IsOptional()
  @IsString()
  unidad?: string;

  @ApiProperty({ description: 'Indica si requiere preparación previa', required: false, example: false })
  @IsOptional()
  @IsBoolean()
  requierePreparacion?: boolean;

  @ApiProperty({ description: 'Indica si el recurso es reutilizable', required: false, example: true })
  @IsOptional()
  @IsBoolean()
  esReutilizable?: boolean;
}