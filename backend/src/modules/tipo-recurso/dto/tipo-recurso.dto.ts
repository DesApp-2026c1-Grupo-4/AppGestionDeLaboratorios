import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class CreateTipoRecursoDto {
  @ApiProperty({ description: 'Nombre del tipo (equipo, material, reactivo)', example: 'equipo' })
  @IsString()
  @IsNotEmpty()
  nombre!: string;

  @ApiProperty({ description: 'Descripción del tipo', required: false })
  @IsOptional()
  @IsString()
  descripcion?: string;
}

export class UpdateTipoRecursoDto {
  @ApiProperty({ description: 'Nombre del tipo', required: false, example: 'material' })
  @IsOptional()
  @IsString()
  nombre?: string;

  @ApiProperty({ description: 'Descripción del tipo', required: false })
  @IsOptional()
  @IsString()
  descripcion?: string;
}