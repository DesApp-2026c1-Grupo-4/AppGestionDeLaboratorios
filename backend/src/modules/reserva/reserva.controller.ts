import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Query,
  Body,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBody,
} from '@nestjs/swagger';
import { ReservaService } from './reserva.service';
import {
  CreateReservaDto,
  QueryReservaRangoDto,
  ReservaResponseDto,
  ReservaPorPedidoResponseDto,
  CreateReservaResponseDto,
  DeleteReservaResponseDto,
  AgendaResponseDto,
  OcupacionFechaDto,
} from './dto/reserva.dto';

@ApiTags('Reservas')
@Controller('reservas')
export class ReservaController {
  constructor(private readonly reservaService: ReservaService) {}

  @Get('fecha/:fecha')
  @ApiOperation({ summary: 'Obtener reservas por fecha' })
  @ApiParam({
    name: 'fecha',
    description: 'Fecha en formato YYYY-MM-DD',
    example: '2026-05-15',
  })
  @ApiResponse({
    status: 200,
    description: 'Reservas obtenidas',
    type: [ReservaResponseDto],
  })
  @ApiResponse({ status: 400, description: 'Formato de fecha inválido' })
  async findByFecha(
    @Param('fecha') fecha: string,
  ): Promise<ReservaResponseDto[]> {
    return this.reservaService.findByFecha(fecha);
  }

  @Get('fecha/:fecha/detallada')
  @ApiOperation({ summary: 'Obtener reservas detalladas por fecha' })
  @ApiParam({
    name: 'fecha',
    description: 'Fecha en formato YYYY-MM-DD',
    example: '2026-05-15',
  })
  @ApiResponse({
    status: 200,
    description: 'Reservas detalladas obtenidas',
    schema: {
      type: 'array',
      example: [
        {
          id: 1,
          pedidoId: 1,
          fecha: '2026-05-01',
          jornada: 'Mañana',
          laboratorio: {
            id: 1,
            nombre: 'Laboratorio de Química',
            edificio: 'Edificio A',
          },
          docente: { id: 1, nombre: 'Dr. Juan Pérez' },
          actividad: 'Práctica de Química',
          cantidadAlumnos: 30,
          recursos: [
            { nombre: 'Tubos de ensayo', tipo: 'material', cantidad: 20 },
          ],
          equipos: [
            { nombre: 'Microscopio', cantidad: 2, estado: 'disponible' },
          ],
        },
      ],
    },
  })
  @ApiResponse({ status: 400, description: 'Formato de fecha inválido' })
  async findByFechaDetallada(@Param('fecha') fecha: string) {
    return this.reservaService.findByFechaDetallada(fecha);
  }

  @Get('rango')
  @ApiOperation({ summary: 'Obtener reservas por rango de fechas' })
  @ApiQuery({
    name: 'fechaInicio',
    description: 'Fecha inicio YYYY-MM-DD',
    example: '2026-05-01',
  })
  @ApiQuery({
    name: 'fechaFin',
    description: 'Fecha fin YYYY-MM-DD',
    example: '2026-05-31',
  })
  @ApiResponse({
    status: 200,
    description: 'Reservas obtenidas',
    type: [ReservaResponseDto],
  })
  async findByRango(
    @Query() query: QueryReservaRangoDto,
  ): Promise<ReservaResponseDto[]> {
    return this.reservaService.findByRango(query.fechaInicio, query.fechaFin);
  }

  @Get('pedido/:pedidoId')
  @ApiOperation({ summary: 'Obtener reservas por pedido' })
  @ApiParam({ name: 'pedidoId', description: 'ID del pedido', example: 1 })
  @ApiResponse({
    status: 200,
    description: 'Reservas del pedido',
    type: Object,
  })
  @ApiResponse({ status: 404, description: 'Pedido no encontrado' })
  async findByPedido(
    @Param('pedidoId') pedidoId: string,
  ): Promise<ReservaPorPedidoResponseDto | null> {
    return this.reservaService.findByPedido(+pedidoId);
  }

  @Get('agenda')
  @ApiOperation({ summary: 'Obtener agenda agrupada por fecha' })
  @ApiResponse({ status: 200, description: 'Agenda de reservas', type: Object })
  async getAgenda(): Promise<AgendaResponseDto> {
    return this.reservaService.getAgenda();
  }

  @Get('estadisticas/ocupacion')
  @ApiOperation({
    summary: 'Obtener estadísticas de ocupación de laboratorios para una fecha',
  })
  @ApiQuery({
    name: 'fecha',
    description: 'Fecha en formato YYYY-MM-DD',
    example: '2026-05-15',
  })
  @ApiResponse({
    status: 200,
    description: 'Estadísticas de ocupación',
    type: OcupacionFechaDto,
  })
  @ApiResponse({ status: 400, description: 'Formato de fecha inválido' })
  async getOcupacion(
    @Query('fecha') fecha: string,
  ): Promise<OcupacionFechaDto> {
    return this.reservaService.getOcupacion(fecha);
  }

  @Get('disponibilidad/equipos')
  @ApiOperation({ summary: 'Obtener equipos disponibles por fecha y jornada' })
  @ApiQuery({
    name: 'fecha',
    description: 'Fecha en formato YYYY-MM-DD',
    example: '2026-05-15',
  })
  @ApiQuery({
    name: 'jornada',
    description: 'Jornada: Mañana, Tarde, Noche',
    example: 'Mañana',
  })
  @ApiQuery({
    name: 'edificioId',
    description: 'ID del edificio para filtrar equipos',
    required: false,
    type: Number,
  })
  @ApiResponse({
    status: 200,
    description: 'Equipos disponibles',
    schema: {
      type: 'object',
      example: {
        fecha: '2024-03-15',
        jornada: 'Mañana',
        equipos: [
          {
            recursoId: 5,
            nombre: 'Microscopio',
            cantidadTotal: 10,
            cantidadComprometida: 4,
            cantidadDisponible: 6,
          },
        ],
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Formato de fecha o jornada inválida',
  })
  async getEquiposDisponibles(
    @Query('fecha') fecha: string,
    @Query('jornada') jornada: string,
    @Query('edificioId') edificioId?: number,
  ) {
    return this.reservaService.getEquiposDisponibles(
      fecha,
      jornada,
      edificioId,
    );
  }

  @Get('disponibilidad/materiales')
  @ApiOperation({
    summary: 'Obtener materiales disponibles por fecha y jornada',
  })
  @ApiQuery({
    name: 'fecha',
    description: 'Fecha en formato YYYY-MM-DD',
    example: '2026-05-15',
  })
  @ApiQuery({
    name: 'jornada',
    description: 'Jornada: Mañana, Tarde, Noche',
    example: 'Mañana',
  })
  @ApiQuery({
    name: 'edificioId',
    description: 'ID del edificio para filtrar stock',
    required: false,
    type: Number,
  })
  @ApiResponse({
    status: 200,
    description: 'Materiales disponibles',
    schema: {
      type: 'object',
      example: {
        fecha: '2024-03-15',
        jornada: 'Mañana',
        materiales: [
          {
            recursoId: 10,
            nombre: 'Tubos de ensayo',
            stockActual: 50,
            comprometido: 20,
            disponible: 30,
          },
        ],
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Formato de fecha o jornada inválida',
  })
  async getMaterialesDisponibles(
    @Query('fecha') fecha: string,
    @Query('jornada') jornada: string,
    @Query('edificioId') edificioId?: number,
  ) {
    return this.reservaService.getMaterialesDisponibles(
      fecha,
      jornada,
      edificioId,
    );
  }

  @Get('disponibilidad/reactivos')
  @ApiOperation({
    summary: 'Obtener reactivos disponibles por fecha y jornada',
  })
  @ApiQuery({
    name: 'fecha',
    description: 'Fecha en formato YYYY-MM-DD',
    example: '2026-05-15',
  })
  @ApiQuery({
    name: 'jornada',
    description: 'Jornada: Mañana, Tarde, Noche',
    example: 'Mañana',
  })
  @ApiQuery({
    name: 'edificioId',
    description: 'ID del edificio para filtrar stock',
    required: false,
    type: Number,
  })
  @ApiResponse({
    status: 200,
    description: 'Reactivos disponibles',
    schema: {
      type: 'object',
      example: {
        fecha: '2024-03-15',
        jornada: 'Mañana',
        reactivos: [
          {
            recursoId: 15,
            nombre: 'Reactivo A',
            stockActual: 10,
            comprometido: 5,
            disponible: 5,
            requierePreparacion: true,
          },
        ],
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Formato de fecha o jornada inválida',
  })
  async getReactivosDisponibles(
    @Query('fecha') fecha: string,
    @Query('jornada') jornada: string,
    @Query('edificioId') edificioId?: number,
  ) {
    return this.reservaService.getReactivosDisponibles(
      fecha,
      jornada,
      edificioId,
    );
  }

  @Get('disponibilidad/laboratorios')
  @ApiOperation({
    summary: 'Obtener laboratorios disponibles por fecha y jornada',
  })
  @ApiQuery({
    name: 'fecha',
    description: 'Fecha en formato YYYY-MM-DD',
    example: '2026-05-15',
  })
  @ApiQuery({
    name: 'jornada',
    description: 'Jornada: Mañana, Tarde, Noche',
    example: 'Mañana',
  })
  @ApiQuery({
    name: 'pedidoId',
    description:
      'ID del pedido para filtrar laboratorios compatibles con sus equipos',
    required: false,
    type: Number,
  })
  @ApiResponse({
    status: 200,
    description: 'Laboratorios disponibles',
    schema: {
      type: 'object',
      example: {
        fecha: '2024-03-15',
        jornada: 'Mañana',
        laboratorios: [
          {
            id: 1,
            nombre: 'Lab 101',
            capacidad: 30,
            edificio: { id: 1, nombre: 'Edificio A' },
            disponible: true,
          },
          {
            id: 2,
            nombre: 'Lab 102',
            capacidad: 25,
            edificio: { id: 1, nombre: 'Edificio A' },
            disponible: false,
          },
        ],
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Formato de fecha o jornada inválida',
  })
  async getLaboratoriosDisponibles(
    @Query('fecha') fecha: string,
    @Query('jornada') jornada: string,
    @Query('pedidoId') pedidoId?: number,
  ) {
    return this.reservaService.getLaboratoriosDisponibles(
      fecha,
      jornada,
      pedidoId,
    );
  }

  @Get('laboratorio/disponibilidad')
  @ApiOperation({
    summary: 'Verificar disponibilidad de laboratorio para fecha y jornada',
  })
  @ApiQuery({
    name: 'laboratorioId',
    description: 'ID del laboratorio',
    example: 1,
    type: Number,
  })
  @ApiQuery({
    name: 'fecha',
    description: 'Fecha en formato YYYY-MM-DD',
    example: '2026-05-15',
  })
  @ApiQuery({
    name: 'jornada',
    description: 'Jornada: Mañana, Tarde, Noche',
    example: 'Mañana',
  })
  @ApiResponse({
    status: 200,
    description: 'Disponibilidad del laboratorio',
    schema: { example: { disponible: false } },
  })
  async verificarDisponibilidad(
    @Query('laboratorioId') laboratorioId: number,
    @Query('fecha') fecha: string,
    @Query('jornada') jornada: string,
  ): Promise<{ disponible: boolean }> {
    const hayConflicto =
      await this.reservaService.verificarDisponibilidadLaboratorio(
        laboratorioId,
        fecha,
        jornada,
      );
    return { disponible: !hayConflicto };
  }

  @Post('crear')
  @ApiOperation({ summary: 'Crear reservas manualmente para un pedido' })
  @ApiBody({
    schema: {
      type: 'object',
      example: {
        pedidoId: 1,
        jornada: 'Mañana',
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Reservas creadas',
    type: CreateReservaResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Error en los datos' })
  @ApiResponse({ status: 404, description: 'Pedido no encontrado' })
  async create(
    @Body() createDto: CreateReservaDto,
  ): Promise<CreateReservaResponseDto> {
    return this.reservaService.create(createDto);
  }

  @Delete('pedido/:pedidoId')
  @ApiOperation({ summary: 'Eliminar todas las reservas de un pedido' })
  @ApiParam({ name: 'pedidoId', description: 'ID del pedido', example: 1 })
  @ApiResponse({
    status: 200,
    description: 'Reservas eliminadas',
    type: DeleteReservaResponseDto,
  })
  async deleteByPedido(
    @Param('pedidoId') pedidoId: string,
  ): Promise<DeleteReservaResponseDto> {
    return this.reservaService.deleteByPedido(+pedidoId);
  }
}
