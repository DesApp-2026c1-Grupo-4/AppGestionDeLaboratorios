import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsNotEmpty, Min, IsOptional } from 'class-validator';

export class CreateReactivoSustanciaDto {
  @ApiProperty({ description: 'ID del reactivo', example: 11 })
  @IsNumber()
  @IsNotEmpty()
  reactivoId!: number;

  @ApiProperty({ description: 'ID de la sustancia básica', example: 15 })
  @IsNumber()
  @IsNotEmpty()
  sustanciaId!: number;

  @ApiProperty({
    description: 'Cantidad necesaria',
    example: 0.25,
    minimum: 0.01,
  })
  @IsNumber()
  @Min(0.01)
  cantidad!: number;
}

export class UpdateReactivoSustanciaDto {
  @ApiProperty({
    description: 'Cantidad necesaria',
    example: 0.25,
    minimum: 0.01,
  })
  @IsNumber()
  @Min(0.01)
  cantidad!: number;
}
