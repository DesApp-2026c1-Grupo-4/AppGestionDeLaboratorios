import { Controller, Get, Post, Body, Param, HttpCode, HttpStatus, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBody } from '@nestjs/swagger';
import { StockService } from './stock.service';
import { CreateMovimientoStockDto } from './dto/stock.dto';

@ApiTags('Stock')
@Controller('stock')
export class StockController {
  constructor(private readonly stockService: StockService) {}

  @Get()
  @ApiOperation({ summary: 'Obtener todo el stock disponible' })
  @ApiResponse({
    status: 200,
    description: 'Lista de stock',
    schema: {
      type: 'array',
      example: [{
        recursoId: 1,
        cantidadActual: 50,
        recurso: {
          id: 1,
          nombre: 'Tubos de ensayo',
          tipo: { id: 2, nombre: 'material' },
          edificio: { id: 1, nombre: 'Edificio de Ciencias' }
        }
      }]
    }
  })
  findAll() {
    return this.stockService.getStockWithRelations();
  }

  @Get('agrupados')
  @ApiOperation({ summary: 'Obtener stock agrupado por tipo (materiales y reactivos)' })
  @ApiResponse({ 
    status: 200, 
    description: 'Stock agrupado por tipo',
    schema: {
      type: 'object',
      example: {
        materiales: [{ recursoId: 1, recurso: { nombre: 'Tubos de ensayo' }, cantidadActual: 100 }],
        reactivos: [{ recursoId: 5, recurso: { nombre: 'Cloruro de sodio' }, cantidadActual: 10 }]
      }
    }
  })
  getAgrupadosPorTipo() {
    return this.stockService.getAgrupadosPorTipo();
  }

  @Get(':recursoId')
  @ApiOperation({ summary: 'Obtener stock de un recurso específico' })
  @ApiParam({ name: 'recursoId', description: 'ID del recurso', type: Number })
  @ApiResponse({ status: 200, description: 'Stock del recurso' })
  @ApiResponse({ status: 404, description: 'Recurso no encontrado' })
  findOne(@Param('recursoId') recursoId: string) {
    return this.stockService.getStockConDetalles(+recursoId);
  }

  @Get('tipo/:tipo')
  @ApiOperation({ summary: 'Obtener stock por tipo (material o reactivo)' })
  @ApiParam({ name: 'tipo', description: 'Tipo de recurso: material o reactivo', enum: ['material', 'reactivo'] })
  @ApiResponse({ status: 200, description: 'Lista de stock por tipo' })
  @ApiResponse({ status: 400, description: 'Tipo inválido' })
  findByTipo(@Param('tipo') tipo: string) {
    const tiposValidos = ['material', 'reactivo'];
    if (!tiposValidos.includes(tipo.toLowerCase())) {
      throw new BadRequestException('Tipo inválido. Debe ser "material" o "reactivo"');
    }
    return this.stockService.findByTipo(tipo);
  }

  @Post('movimiento')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Registrar un movimiento de stock' })
  @ApiBody({
    schema: {
      type: 'object',
      example: {
        recursoId: 1,
        cantidad: 20,
        tipo: 'ingreso'
      }
    }
  })
  @ApiResponse({ status: 201, description: 'Movimiento registrado' })
  @ApiResponse({ status: 400, description: 'Datos inválidos' })
  @ApiResponse({ status: 404, description: 'Recurso no encontrado' })
  createMovimiento(@Body() createDto: CreateMovimientoStockDto) {
    return this.stockService.createMovimiento(createDto);
  }

  @Get(':recursoId/historial')
  @ApiOperation({ summary: 'Obtener historial de movimientos de un recurso' })
  @ApiParam({ name: 'recursoId', description: 'ID del recurso', type: Number })
  @ApiResponse({ status: 200, description: 'Historial de movimientos' })
  @ApiResponse({ status: 404, description: 'Recurso no encontrado' })
  getHistorial(@Param('recursoId') recursoId: string) {
    return this.stockService.getHistorial(+recursoId);
  }
}