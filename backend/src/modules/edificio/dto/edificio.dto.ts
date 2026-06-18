import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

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
