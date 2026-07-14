import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  Patch,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiParam,
  ApiQuery,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { TareaService } from './tarea.service';
import { Tarea } from './tarea.entity';
import {
  CreateTareaBatchDto,
  UpdateTareaDto,
  UpdateTareasBatchEstadoDto,
} from './dto/tarea.dto';

@ApiTags('Tareas')
@ApiBearerAuth('JWT-auth')
@Controller('tareas')
export class TareaController {
  constructor(private readonly tareaService: TareaService) {}

  @Get('pedido/:pedidoId')
  @ApiOperation({
    summary:
      'Obtener todas las tareas de un pedido (opcionalmente filtrado por tipo)',
  })
  @ApiParam({ name: 'pedidoId', description: 'ID del pedido', type: Number })
  @ApiQuery({
    name: 'tipo',
    required: false,
    description: 'Filtrar por tipo (pre-clase / post-clase)',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de tareas del pedido',
    type: [Tarea],
    schema: {
      type: 'array',
      example: [
        {
          id: 1,
          descripcion: 'Ir a Lab 1 (Edificio A) para usar 2x Microscopio',
          estado: 'pendiente',
          tipo: 'pre-clase',
        },
      ],
    },
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 404, description: 'Pedido no encontrado' })
  async findByPedido(
    @Param('pedidoId') pedidoId: string,
    @Query('tipo') tipo: string | undefined,
  ) {
    if (tipo) {
      return this.tareaService.findByPedidoAndTipo(+pedidoId, tipo);
    }
    return this.tareaService.findByPedido(+pedidoId);
  }

  @Get('pedido/:pedidoId/progreso')
  @ApiOperation({
    summary:
      'Obtener el progreso de tareas de un pedido (opcionalmente filtrado por tipo)',
  })
  @ApiParam({ name: 'pedidoId', description: 'ID del pedido', type: Number })
  @ApiQuery({
    name: 'tipo',
    required: false,
    description: 'Filtrar por tipo (pre-clase / post-clase)',
  })
  @ApiResponse({
    status: 200,
    description: 'Progreso de tareas',
    type: Object,
    schema: {
      type: 'object',
      example: {
        total: 10,
        completadas: 7,
        pendientes: 3,
        porcentaje: 70,
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 404, description: 'Pedido no encontrado' })
  async getProgreso(
    @Param('pedidoId') pedidoId: string,
    @Query('tipo') tipo: string | undefined,
  ) {
    if (tipo) {
      return this.tareaService.getProgresoPorTipo(+pedidoId, tipo);
    }
    return this.tareaService.getProgreso(+pedidoId);
  }

  @Post('batch')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Crear múltiples tareas para un pedido' })
  @ApiResponse({
    status: 201,
    description: 'Tareas creadas',
    type: [Tarea],
    schema: {
      type: 'array',
      example: [
        { id: 11, descripcion: 'Tarea 1', estado: 'pendiente' },
        { id: 12, descripcion: 'Tarea 2', estado: 'pendiente' },
        { id: 13, descripcion: 'Tarea 3', estado: 'pendiente' },
      ],
    },
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 400, description: 'Datos inválidos' })
  @ApiResponse({ status: 404, description: 'Pedido no encontrado' })
  @ApiBody({
    schema: {
      type: 'object',
      example: {
        pedidoId: 42,
        tareas: [
          { descripcion: 'Tarea 1' },
          { descripcion: 'Tarea 2' },
          { descripcion: 'Tarea 3' },
        ],
      },
    },
  })
  createBatch(@Body() createBatchDto: CreateTareaBatchDto) {
    return this.tareaService.createBatch(createBatchDto);
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Actualizar una tarea (cambiar descripción o estado)',
  })
  @ApiParam({ name: 'id', description: 'ID de la tarea', type: Number })
  @ApiResponse({
    status: 200,
    description: 'Tarea actualizada',
    type: Tarea,
    schema: {
      type: 'object',
      example: {
        id: 1,
        descripcion: 'Nueva descripción',
        estado: 'completada',
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 400, description: 'Datos inválidos' })
  @ApiResponse({ status: 404, description: 'Tarea no encontrada' })
  @ApiBody({
    schema: {
      type: 'object',
      example: {
        descripcion: 'Nueva descripción',
        estado: 'completada',
      },
    },
  })
  update(@Param('id') id: string, @Body() updateDto: UpdateTareaDto) {
    return this.tareaService.update(+id, updateDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Eliminar una tarea' })
  @ApiParam({ name: 'id', description: 'ID de la tarea', type: Number })
  @ApiResponse({ status: 204, description: 'Tarea eliminada' })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 404, description: 'Tarea no encontrada' })
  delete(@Param('id') id: string) {
    return this.tareaService.delete(+id);
  }

  @Patch('pedido/:pedidoId/batch-estado')
  @ApiOperation({
    summary:
      'Cambiar el estado de todas las tareas de un pedido (opcionalmente filtrado por tipo)',
  })
  @ApiParam({ name: 'pedidoId', description: 'ID del pedido', type: Number })
  @ApiQuery({
    name: 'tipo',
    required: false,
    description: 'Filtrar por tipo (pre-clase / post-clase)',
  })
  @ApiResponse({
    status: 200,
    description: 'Estados actualizados',
    schema: {
      type: 'object',
      example: {
        actualizadas: 10,
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 404, description: 'Pedido no encontrado' })
  @ApiBody({
    schema: {
      type: 'object',
      example: {
        estado: 'completada',
      },
    },
  })
  updateBatchEstado(
    @Param('pedidoId') pedidoId: string,
    @Query('tipo') tipo: string | undefined,
    @Body() updateDto: UpdateTareasBatchEstadoDto,
  ) {
    return this.tareaService.updateBatchEstado(+pedidoId, updateDto, tipo);
  }
}
