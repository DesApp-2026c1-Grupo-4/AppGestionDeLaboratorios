import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional, IsDateString, IsArray, ValidateNested, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { EstadoPedido } from '../pedido.entity';

export class RecursoPedidoDto {
  @ApiProperty({ description: 'ID del recurso', example: 1 })
  @IsNumber()
  recursoId!: number;

  @ApiProperty({ description: 'Cantidad solicitada', example: 5 })
  @IsNumber()
  cantidad!: number;
}

export class CreatePedidoDto {
  @ApiProperty({ description: 'Fecha del pedido', example: '2026-05-10' })
  @IsDateString()
  fecha!: string;

  @ApiProperty({ description: 'Jornada (Mañana/Tarde/Noche)', example: 'Mañana', enum: ['Mañana', 'Tarde', 'Noche'] })
  @IsString()
  jornada!: string;

  @ApiProperty({ description: 'Descripción de la actividad', example: 'Práctica de Química' })
  @IsString()
  actividad!: string;

  @ApiProperty({ description: 'Cantidad de alumnos', example: 30 })
  @IsNumber()
  cantidadAlumnos!: number;

  @ApiProperty({ description: 'Comentarios adicionales', required: false, example: 'Necesito materiales para experimentos' })
  @IsOptional()
  @IsString()
  comentarios?: string;

  @ApiProperty({ description: 'ID del docente que hace el pedido', example: 1 })
  @IsNumber()
  docenteId!: number;

  @ApiProperty({ description: 'ID del laboratorio solicitado', example: 1, required: false })
  @IsOptional()
  @IsNumber()
  laboratorioId?: number;

  @ApiProperty({ description: 'Lista de equipos solicitados', type: [RecursoPedidoDto], example: [{ recursoId: 1, cantidad: 5 }, { recursoId: 2, cantidad: 10 }] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RecursoPedidoDto)
  equipos!: RecursoPedidoDto[];

  @ApiProperty({ description: 'Lista de materiales solicitados', type: [RecursoPedidoDto], example: [{ recursoId: 3, cantidad: 20 }] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RecursoPedidoDto)
  materiales!: RecursoPedidoDto[];

  @ApiProperty({ description: 'Lista de reactivos solicitados', type: [RecursoPedidoDto], example: [{ recursoId: 4, cantidad: 15 }, { recursoId: 5, cantidad: 8 }] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RecursoPedidoDto)
  reactivos!: RecursoPedidoDto[];
}

export class UpdatePedidoDto {
  @ApiProperty({ description: 'Fecha del pedido', example: '2026-05-10', required: false })
  @IsOptional()
  @IsDateString()
  fecha?: string;

  @ApiProperty({ description: 'Jornada', example: 'Tarde', required: false })
  @IsOptional()
  @IsString()
  jornada?: string;

  @ApiProperty({ description: 'Descripción de la actividad', required: false })
  @IsOptional()
  @IsString()
  actividad?: string;

  @ApiProperty({ description: 'Cantidad de alumnos', example: 25, required: false })
  @IsOptional()
  @IsNumber()
  cantidadAlumnos?: number;

  @ApiProperty({ description: 'Comentarios', required: false })
  @IsOptional()
  @IsString()
  comentarios?: string;

  @ApiProperty({ description: 'ID del laboratorio', required: false })
  @IsOptional()
  @IsNumber()
  laboratorioId?: number;

  @ApiProperty({ description: 'Lista de equipos', required: false })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RecursoPedidoDto)
  equipos?: RecursoPedidoDto[];

  @ApiProperty({ description: 'Lista de materiales', required: false })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RecursoPedidoDto)
  materiales?: RecursoPedidoDto[];

  @ApiProperty({ description: 'Lista de reactivos', required: false })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RecursoPedidoDto)
  reactivos?: RecursoPedidoDto[];
}

export class QueryPedidoDto {
  @ApiProperty({ description: 'Página para paginación', required: false, example: 1 })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  page?: number;

  @ApiProperty({ description: 'Límite de resultados', required: false, example: 10 })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  limit?: number;

  @ApiProperty({ description: 'Filtrar por estado', required: false, example: 'Pendiente' })
  @IsOptional()
  @IsString()
  estado?: string;

  @ApiProperty({ description: 'Filtrar por fecha', required: false, example: '2026-05-10' })
  @IsOptional()
  @IsDateString()
  fecha?: string;
}

export class UpdateEstadoPedidoDto {
  @ApiProperty({
    description: 'Nuevo estado del pedido',
    enum: EstadoPedido,
    example: 'En Curso'
  })
  @IsEnum(EstadoPedido)
  estado!: EstadoPedido;
}