import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional } from 'class-validator';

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
}