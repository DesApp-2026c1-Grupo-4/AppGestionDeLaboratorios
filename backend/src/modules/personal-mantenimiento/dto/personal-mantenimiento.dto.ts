import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class CreatePersonalMantenimientoDto {
  @ApiProperty({
    description: 'Nombre del personal de mantenimiento',
    example: 'Carlos Gómez',
  })
  @IsString()
  @IsNotEmpty()
  nombre!: string;
}

export class UpdatePersonalMantenimientoDto {
  @ApiProperty({
    description: 'Nombre del personal de mantenimiento',
    required: false,
    example: 'Carlos Gómez',
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  nombre?: string;
}
