import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

export class CreateDocenteDto {
  @ApiProperty({ description: 'Nombre del docente', example: 'Juan Pérez' })
  @IsString()
  @IsNotEmpty()
  nombre!: string;
}

export class UpdateDocenteDto {
  @ApiProperty({
    description: 'Nombre del docente',
    required: false,
    example: 'Juan Pérez',
  })
  @IsString()
  nombre?: string;
}
