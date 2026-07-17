import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiQuery,
  ApiParam,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { HistorialEquipoService } from './historial-equipo.service';
import {
  CreateEquipoHistorialDto,
  UpdateEquipoHistorialDto,
} from './dto/historial-equipo.dto';

@ApiTags('Equipos - Historial')
@ApiBearerAuth('JWT-auth')
@Controller('equipos')
export class HistorialEquipoController {
  constructor(
    private readonly historialEquipoService: HistorialEquipoService,
  ) {}

  @Post('historial')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Crear un registro de historial de equipo' })
  @ApiResponse({ status: 201, description: 'Historial creado exitosamente' })
  @ApiResponse({
    status: 400,
    description: 'Error de validación (equipoId requerido, etc.)',
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({
    status: 404,
    description: 'Equipo o Pedido no encontrado (middleware)',
  })
  @ApiResponse({
    status: 409,
    description: 'Conflicto: ya existe un registro para ese equipo y pedido',
  })
  @ApiBody({ type: CreateEquipoHistorialDto })
  create(@Body() dto: CreateEquipoHistorialDto) {
    return this.historialEquipoService.create(dto);
  }

  @Put('historial/:id')
  @ApiOperation({ summary: 'Actualizar un registro de historial de equipo' })
  @ApiParam({
    name: 'id',
    description: 'ID del registro de historial',
    type: Number,
  })
  @ApiResponse({
    status: 200,
    description: 'Historial actualizado exitosamente',
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 404, description: 'Historial no encontrado' })
  @ApiBody({ type: UpdateEquipoHistorialDto })
  update(@Param('id') id: string, @Body() dto: UpdateEquipoHistorialDto) {
    return this.historialEquipoService.update(+id, dto);
  }

  @Delete('historial/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Eliminar un registro de historial de equipo' })
  @ApiParam({
    name: 'id',
    description: 'ID del registro de historial',
    type: Number,
  })
  @ApiResponse({ status: 200, description: 'Historial eliminado exitosamente' })
  @ApiResponse({
    status: 400,
    description:
      'No se puede eliminar porque hay cambios más recientes para ese equipo',
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 404, description: 'Historial no encontrado' })
  delete(@Param('id') id: string) {
    return this.historialEquipoService.remove(+id);
  }

  @Get('historial')
  @ApiOperation({ summary: 'Obtener historial de equipos por pedido' })
  @ApiQuery({ name: 'pedidoId', description: 'ID del pedido', type: Number })
  @ApiResponse({ status: 200, description: 'Lista de historiales del pedido' })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({
    status: 404,
    description: 'Pedido no encontrado (middleware)',
  })
  findByPedido(@Query('pedidoId') pedidoId: string) {
    return this.historialEquipoService.findByPedido(+pedidoId);
  }

  @Get(':equipoId/historial')
  @ApiOperation({
    summary: 'Obtener todo el historial de cambios de estado de un equipo',
  })
  @ApiParam({ name: 'equipoId', description: 'ID del equipo', type: Number })
  @ApiResponse({ status: 200, description: 'Lista de historiales del equipo' })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({
    status: 404,
    description: 'Equipo no encontrado (middleware)',
  })
  findByEquipo(@Param('equipoId') equipoId: string) {
    return this.historialEquipoService.findByEquipo(+equipoId);
  }

  @Get('historial/estadisticas/tipos')
  @ApiOperation({
    summary: 'Obtener cantidad de registros agrupados por tipo para un equipo',
  })
  @ApiQuery({
    name: 'equipoId',
    description: 'ID del equipo',
    type: Number,
    required: true,
  })
  @ApiResponse({ status: 200, description: 'Totales por tipo' })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({
    status: 404,
    description: 'Equipo no encontrado (middleware)',
  })
  getEstadisticasPorTipo(@Query('equipoId') equipoId: string) {
    return this.historialEquipoService.getEstadisticasPorTipo(+equipoId);
  }
}
