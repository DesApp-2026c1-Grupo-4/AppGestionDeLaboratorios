import { Controller, Get, Post, Put, Delete, Body, Param, Query, HttpCode, HttpStatus, Patch } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { PedidoService } from './pedido.service';
import { CreatePedidoDto, UpdatePedidoDto, QueryPedidoDto, UpdateEstadoPedidoDto } from './dto/pedido.dto';

@ApiTags('Pedidos')
@Controller('pedidos')
export class PedidoController {
  constructor(private readonly pedidoService: PedidoService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Crear un nuevo pedido con recursos' })
  @ApiResponse({ status: 201, description: 'Pedido creado exitosamente' })
  @ApiBody({
    schema: {
      type: 'object',
      example: {
        fecha: '2026-05-10',
        jornada: 'Mañana',
        actividad: 'Práctica de Química',
        cantidadAlumnos: 30,
        comentarios: 'Necesito materiales para experimentos',
        docenteId: 1,
        laboratorioId: 1,
        recursos: [
          { recursoId: 1, cantidad: 5 },
          { recursoId: 2, cantidad: 10 }
        ]
      }
    }
  })
  create(@Body() createDto: CreatePedidoDto) {
    return this.pedidoService.create(createDto);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todos los pedidos con paginación y filtros' })
  @ApiResponse({ status: 200, description: 'Lista de pedidos' })
  findAll(@Query() query: QueryPedidoDto) {
    return this.pedidoService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un pedido por ID con todos sus recursos' })
  @ApiResponse({ status: 200, description: 'Pedido encontrado' })
  @ApiResponse({ status: 404, description: 'Pedido no encontrado' })
  findOne(@Param('id') id: string) {
    return this.pedidoService.findOne(+id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Actualizar un pedido' })
  @ApiResponse({ status: 200, description: 'Pedido actualizado' })
  @ApiBody({
    schema: {
      type: 'object',
      example: {
        fecha: '2026-05-12',
        jornada: 'Tarde',
        actividad: 'Práctica de Física',
        cantidadAlumnos: 25,
        comentarios: 'Actualizado',
        laboratorioId: 2,
        recursos: [
          { recursoId: 3, cantidad: 2 }
        ]
      }
    }
  })
  update(@Param('id') id: string, @Body() updateDto: UpdatePedidoDto) {
    return this.pedidoService.update(+id, updateDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Eliminar un pedido' })
  @ApiResponse({ status: 204, description: 'Pedido eliminado' })
  delete(@Param('id') id: string) {
    return this.pedidoService.delete(+id);
  }

  @Patch(':id/estado')
  @ApiOperation({ summary: 'Cambiar el estado de un pedido con validación de transiciones' })
  @ApiResponse({ status: 200, description: 'Estado actualizado' })
  @ApiResponse({ status: 400, description: 'Transición no válida' })
  @ApiBody({
    schema: {
      type: 'object',
      example: {
        estado: 'En Curso'
      }
    }
  })
  updateEstado(@Param('id') id: string, @Body() updateDto: UpdateEstadoPedidoDto) {
    return this.pedidoService.updateEstado(+id, updateDto.estado);
  }
}