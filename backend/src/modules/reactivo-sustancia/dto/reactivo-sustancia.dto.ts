import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsNotEmpty, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateReactivoSustanciaDto {
  @ApiProperty({ description: 'ID del reactivo', example: 11 })
  @Type(() => Number)
  @IsNumber()
  @IsNotEmpty()
  reactivoId!: number;

  @ApiProperty({ description: 'ID de la sustancia básica', example: 15 })
  @Type(() => Number)
  @IsNumber()
  @IsNotEmpty()
  sustanciaId!: number;

  @ApiProperty({
    description: 'Cantidad necesaria',
    example: 0.25,
    minimum: 0.01,
  })
  @Type(() => Number)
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
  @Type(() => Number)
  @IsNumber()
  @Min(0.01)
  cantidad!: number;
}
