import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsNumber,
  IsArray,
  ValidateNested,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';

export class ActividadRecursoDto {
  @ApiProperty({ description: 'ID del recurso' })
  @IsNumber()
  recursoId!: number;

  @ApiProperty({
    description: 'ID del tipo (1=equipo, 2=material, 3=reactivo)',
  })
  @IsNumber()
  tipoId!: number;

  @ApiProperty({ description: 'Cantidad por defecto', example: 1 })
  @IsNumber()
  @Min(0.001)
  cantidad!: number;
}

export class CreateActividadDto {
  @ApiProperty({
    description: 'Nombre de la actividad',
    example: 'Microscopía de Células',
  })
  @IsString()
  nombre!: string;

  @ApiPropertyOptional({ description: 'Descripción opcional' })
  @IsOptional()
  @IsString()
  descripcion?: string;

  @ApiProperty({ description: 'ID del laboratorio' })
  @IsNumber()
  laboratorioId!: number;

  @ApiProperty({
    description: 'Recursos asociados',
    type: [ActividadRecursoDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ActividadRecursoDto)
  recursos!: ActividadRecursoDto[];
}

export class UpdateActividadDto {
  @ApiPropertyOptional({ description: 'Nombre de la actividad' })
  @IsOptional()
  @IsString()
  nombre?: string;

  @ApiPropertyOptional({ description: 'Descripción opcional' })
  @IsOptional()
  @IsString()
  descripcion?: string;

  @ApiProperty({ description: 'ID del laboratorio' })
  @IsNumber()
  laboratorioId!: number;

  @ApiPropertyOptional({
    description: 'Recursos asociados (reemplaza los existentes)',
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ActividadRecursoDto)
  recursos?: ActividadRecursoDto[];
}
