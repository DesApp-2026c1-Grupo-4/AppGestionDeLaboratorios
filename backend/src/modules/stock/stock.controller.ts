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
  BadRequestException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
  ApiQuery,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { StockService } from './stock.service';
import {
  CreateMovimientoStockDto,
  UpdateMovimientoStockDto,
  EstadisticasRecursoEdificioDto,
} from './dto/stock.dto';
import { TipoMovimiento } from './movimiento-stock.entity';

@ApiTags('Stock')
@ApiBearerAuth('JWT-auth')
@Controller('stock')
export class StockController {
  constructor(private readonly stockService: StockService) {}

  @Get()
  @ApiOperation({
    summary:
      'Obtener todo el stock disponible (total por recurso, suma de todos los edificios)',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de stock (total por recurso, sin edificio)',
    schema: {
      type: 'array',
      example: [
        {
          recursoId: 1,
          cantidadActual: 50,
          recurso: {
            id: 1,
            nombre: 'Tubos de ensayo',
            tipo: { id: 2, nombre: 'material' },
          },
        },
      ],
    },
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  findAll() {
    return this.stockService.getStockWithRelations();
  }

  @Get('agrupados')
  @ApiOperation({
    summary:
      'Obtener stock agrupado por tipo (materiales y reactivos) — total por recurso (suma de todos los edificios)',
  })
  @ApiResponse({
    status: 200,
    description: 'Stock agrupado por tipo (total por recurso, sin edificio)',
    schema: {
      type: 'object',
      example: {
        materiales: [
          {
            recursoId: 1,
            recurso: { nombre: 'Tubos de ensayo' },
            cantidadActual: 100,
          },
        ],
        reactivos: [
          {
            recursoId: 5,
            recurso: { nombre: 'Cloruro de sodio' },
            cantidadActual: 10,
          },
        ],
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  getAgrupadosPorTipo() {
    return this.stockService.getAgrupadosPorTipo();
  }

  @Post('movimiento')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Registrar un movimiento de stock' })
  @ApiBody({
    schema: {
      type: 'object',
      example: {
        recursoId: 1,
        edificioId: 1,
        cantidad: 20,
        tipo: 'ingreso',
        pedidoId: 1,
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Movimiento registrado' })
  @ApiResponse({
    status: 400,
    description: 'Datos inválidos',
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 404, description: 'Recurso no encontrado' })
  createMovimiento(@Body() createDto: CreateMovimientoStockDto) {
    return this.stockService.createMovimiento(createDto);
  }

  @Put('movimiento/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary:
      'Actualizar la cantidad de un movimiento de stock (no permite cambiar el tipo)',
  })
  @ApiParam({ name: 'id', description: 'ID del movimiento', type: Number })
  @ApiBody({
    schema: {
      type: 'object',
      example: { cantidad: 3 },
    },
  })
  @ApiResponse({ status: 200, description: 'Movimiento actualizado' })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 404, description: 'Movimiento no encontrado' })
  updateMovimiento(
    @Param('id') id: string,
    @Body() dto: UpdateMovimientoStockDto,
  ) {
    return this.stockService.updateMovimiento(+id, dto);
  }

  @Delete('movimiento/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Eliminar un movimiento de stock y revertir su efecto en el stock',
  })
  @ApiParam({ name: 'id', description: 'ID del movimiento', type: Number })
  @ApiResponse({ status: 200, description: 'Movimiento eliminado' })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 404, description: 'Movimiento no encontrado' })
  deleteMovimiento(@Param('id') id: string) {
    return this.stockService.deleteMovimiento(+id);
  }

  @Get('movimientos')
  @ApiOperation({
    summary: 'Obtener movimientos de stock filtrados por pedido',
  })
  @ApiQuery({
    name: 'pedidoId',
    required: true,
    type: Number,
    description: 'ID del pedido',
  })
  @ApiQuery({
    name: 'tipo',
    required: false,
    enum: Object.values(TipoMovimiento),
    description: 'Filtrar por tipo de movimiento',
  })
  @ApiResponse({ status: 200, description: 'Movimientos del pedido' })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  getMovimientosByPedido(
    @Query('pedidoId') pedidoId: string,
    @Query('tipo') tipo?: string,
  ) {
    return this.stockService.getMovimientosByPedido(+pedidoId, tipo);
  }

  @Get('movimientos/estadisticas/tipos')
  @ApiOperation({
    summary: 'Obtener suma total de cantidad por tipo de movimiento',
  })
  @ApiQuery({
    name: 'edificioId',
    required: false,
    type: Number,
    description: 'Filtrar por edificio',
  })
  @ApiResponse({
    status: 200,
    description: 'Totales por tipo',
    schema: {
      type: 'object',
      example: {
        ingreso: 1500,
        en_uso: 340,
        desecho: 120,
        rotura: 15,
        expirado: 8,
      },
    },
  })
  getEstadisticasPorTipo(@Query('edificioId') edificioId?: string) {
    return this.stockService.getEstadisticasPorTipo(
      edificioId ? +edificioId : undefined,
    );
  }

  @Get('movimientos/estadisticas/recursos')
  @ApiOperation({
    summary: 'Obtener estadísticas de movimientos agrupadas por recurso',
  })
  @ApiQuery({
    name: 'tipo',
    required: false,
    enum: Object.values(TipoMovimiento),
    description: 'Filtrar por tipo de movimiento',
  })
  @ApiQuery({
    name: 'edificioId',
    required: false,
    type: Number,
    description: 'Filtrar por edificio',
  })
  @ApiResponse({
    status: 200,
    description:
      'Estadísticas por recurso con total global y desglose por edificio',
    schema: {
      type: 'array',
      example: [
        {
          recursoId: 1,
          nombre: 'Tubos de ensayo',
          tipo: 'material',
          total: 50,
          porEdificio: [
            { edificioId: 2, edificio: 'Edificio de Ciencias', total: 30 },
          ],
        },
      ],
    },
  })
  getEstadisticasPorRecurso(
    @Query('tipo') tipo?: string,
    @Query('edificioId') edificioId?: string,
  ) {
    return this.stockService.getEstadisticasPorRecurso(
      tipo,
      edificioId ? +edificioId : undefined,
    );
  }

  @Get('movimientos/estadisticas/recursos-edificio')
  @ApiOperation({
    summary:
      'Obtener estadísticas de movimientos agrupadas por recurso y edificio',
  })
  @ApiQuery({
    name: 'tipo',
    required: false,
    enum: Object.values(TipoMovimiento),
    description: 'Filtrar por tipo de movimiento',
  })
  @ApiQuery({
    name: 'edificioId',
    required: false,
    type: Number,
    description: 'Filtrar por edificio',
  })
  @ApiResponse({
    status: 200,
    description: 'Estadísticas por recurso y edificio',
    type: [EstadisticasRecursoEdificioDto],
  })
  getEstadisticasPorRecursoEdificio(
    @Query('tipo') tipo?: string,
    @Query('edificioId') edificioId?: string,
  ) {
    return this.stockService.getEstadisticasPorRecursoEdificio(
      tipo,
      edificioId ? +edificioId : undefined,
    );
  }

  @Get('tipo/:tipo')
  @ApiOperation({ summary: 'Obtener stock por tipo (material o reactivo)' })
  @ApiParam({
    name: 'tipo',
    description: 'Tipo de recurso: material o reactivo',
    enum: ['material', 'reactivo'],
  })
  @ApiResponse({ status: 200, description: 'Lista de stock por tipo' })
  @ApiResponse({ status: 400, description: 'Tipo inválido' })
  findByTipo(@Param('tipo') tipo: string) {
    const tiposValidos = ['material', 'reactivo'];
    if (!tiposValidos.includes(tipo.toLowerCase())) {
      throw new BadRequestException(
        'Tipo inválido. Debe ser "material" o "reactivo"',
      );
    }
    return this.stockService.findByTipo(tipo);
  }

  @Get(':recursoId')
  @ApiOperation({ summary: 'Obtener stock de un recurso específico' })
  @ApiParam({ name: 'recursoId', description: 'ID del recurso', type: Number })
  @ApiQuery({
    name: 'edificioId',
    required: false,
    type: Number,
    description: 'Filtrar por edificio',
  })
  @ApiResponse({
    status: 200,
    description:
      'Stock del recurso (puede tener múltiples entries por edificio)',
  })
  @ApiResponse({ status: 404, description: 'Recurso no encontrado' })
  findOne(
    @Param('recursoId') recursoId: string,
    @Query('edificioId') edificioId?: string,
  ) {
    return this.stockService.getStockConDetalles(
      +recursoId,
      edificioId ? +edificioId : undefined,
    );
  }

  @Get(':recursoId/historial')
  @ApiOperation({ summary: 'Obtener historial de movimientos de un recurso' })
  @ApiParam({ name: 'recursoId', description: 'ID del recurso', type: Number })
  @ApiQuery({
    name: 'edificioId',
    required: false,
    type: Number,
    description: 'Filtrar por edificio',
  })
  @ApiResponse({ status: 200, description: 'Historial de movimientos' })
  @ApiResponse({ status: 404, description: 'Recurso no encontrado' })
  getHistorial(
    @Param('recursoId') recursoId: string,
    @Query('edificioId') edificioId?: string,
  ) {
    return this.stockService.getHistorial(
      +recursoId,
      edificioId ? +edificioId : undefined,
    );
  }
}
