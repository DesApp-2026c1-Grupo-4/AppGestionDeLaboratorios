import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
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
import { EquipoService } from './equipo.service';
import {
  CreateEquipoDto,
  UpdateEquipoDto,
  QueryEquipoDto,
} from './dto/equipo.dto';
import { EstadoEquipo } from './equipo.entity';

@ApiTags('Equipos')
@ApiBearerAuth('JWT-auth')
@Controller('equipos')
export class EquipoController {
  constructor(private readonly equipoService: EquipoService) {}

  @Get()
  @ApiOperation({
    summary: 'Obtener todos los equipos con paginación',
  })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiResponse({
    status: 200,
    description: 'Lista paginada de equipos',
    schema: {
      type: 'object',
      example: {
        data: [
          {
            id: 1,
            estado: 'disponible',
            recurso: {
              id: 1,
              nombre: 'Microscopio',
              tipo: { id: 1, nombre: 'equipo' },
            },
            laboratorio: { id: 1, nombre: 'Laboratorio de Química 1' },
          },
        ],
        meta: { total: 50, page: 1, limit: 10, totalPages: 5 },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  findAll(@Query() query: QueryEquipoDto) {
    return this.equipoService.findAll(query);
  }

  @Get('detallado')
  @ApiOperation({ summary: 'Obtener todos los equipos con detalle completo' })
  @ApiResponse({
    status: 200,
    description: 'Lista de equipos con detalle',
    schema: {
      type: 'array',
      example: [
        {
          id: 1,
          estado: 'disponible',
          esMovible: true,
          recurso: {
            id: 1,
            nombre: 'Microscopio',
            tipo: { id: 1, nombre: 'equipo' },
          },
          laboratorio: {
            id: 1,
            nombre: 'Laboratorio de Química',
            edificio: { id: 1, nombre: 'Edificio A' },
          },
        },
      ],
    },
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  getDetallado() {
    return this.equipoService.getDetallado();
  }

  @Get('edificio/:edificioId')
  @ApiOperation({
    summary: 'Obtener equipos disponibles por edificio del laboratorio',
  })
  @ApiParam({
    name: 'edificioId',
    description: 'ID del edificio',
    type: Number,
  })
  @ApiQuery({
    name: 'incluirMovibles',
    description: 'Incluir equipos movibles (default: true)',
    required: false,
    type: Boolean,
  })
  @ApiResponse({
    status: 200,
    description: 'Equipos disponibles filtrados por edificio',
    schema: {
      type: 'array',
      example: [
        {
          id: 1,
          recurso: { id: 5, nombre: 'Microscopio' },
          laboratorio: { id: 1, edificio: { id: 1, nombre: 'Edificio A' } },
          esMovible: false,
        },
        {
          id: 2,
          recurso: { id: 5, nombre: 'Microscopio' },
          laboratorio: { id: 3, edificio: { id: 2, nombre: 'Edificio B' } },
          esMovible: true,
        },
      ],
    },
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 404, description: 'Edificio no encontrado' })
  findByEdificio(
    @Param('edificioId') edificioId: string,
    @Query('incluirMovibles') incluirMovibles?: string,
  ) {
    const incluir = incluirMovibles === undefined || incluirMovibles === 'true';
    return this.equipoService.findByEdificio(+edificioId, incluir);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un equipo por ID' })
  @ApiParam({ name: 'id', description: 'ID del equipo', type: Number })
  @ApiResponse({
    status: 200,
    description: 'Equipo encontrado',
    schema: {
      type: 'object',
      example: {
        id: 1,
        estado: 'disponible',
        recurso: {
          id: 1,
          nombre: 'Microscopio',
          tipo: { id: 1, nombre: 'equipo' },
        },
        laboratorio: { id: 1, nombre: 'Laboratorio de Química 1' },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 404, description: 'Equipo no encontrado' })
  findOne(@Param('id') id: string) {
    return this.equipoService.findOne(+id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Crear un nuevo equipo' })
  @ApiResponse({
    status: 201,
    description: 'Equipo creado',
    schema: {
      type: 'object',
      example: {
        id: 1,
        estado: 'disponible',
        recurso: {
          id: 1,
          nombre: 'Microscopio',
          tipo: { id: 1, nombre: 'equipo' },
        },
        laboratorio: { id: 1, nombre: 'Laboratorio de Química 1' },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Error de validación (recursoId requerido, etc.)',
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 404, description: 'Recurso no encontrado' })
  @ApiBody({
    schema: {
      type: 'object',
      example: {
        recursoId: 1,
        estado: EstadoEquipo.DISPONIBLE,
        laboratorioId: 1,
      },
    },
  })
  create(@Body() createDto: CreateEquipoDto) {
    return this.equipoService.create(createDto);
  }

  @Patch(':id/arreglar')
  @ApiOperation({
    summary:
      'Arreglar un equipo fuera de servicio: pasa a disponible y restablece usos',
  })
  @ApiParam({ name: 'id', description: 'ID del equipo', type: Number })
  @ApiResponse({
    status: 200,
    description: 'Equipo arreglado',
    schema: {
      type: 'object',
      example: {
        id: 1,
        estado: 'disponible',
        usosRestantes: 10,
        recurso: {
          id: 1,
          nombre: 'Microscopio',
          tipo: { id: 1, nombre: 'equipo' },
        },
        laboratorio: { id: 1, nombre: 'Laboratorio de Química 1' },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 404, description: 'Equipo no encontrado' })
  @ApiResponse({
    status: 400,
    description: 'El equipo no está en estado fuera de servicio',
  })
  arreglarEquipo(@Param('id') id: string) {
    return this.equipoService.arreglarEquipo(+id);
  }

  @Patch(':id/completar-mantenimiento')
  @ApiOperation({
    summary:
      'Completar mantenimiento de un equipo: pasa a disponible y restablece usos',
  })
  @ApiParam({ name: 'id', description: 'ID del equipo', type: Number })
  @ApiQuery({
    name: 'pedidoId',
    description: 'ID del pedido asociado (opcional)',
    required: false,
    type: Number,
  })
  @ApiResponse({
    status: 200,
    description: 'Mantenimiento completado',
    schema: {
      type: 'object',
      example: {
        id: 1,
        estado: 'disponible',
        usosRestantes: 10,
        recurso: {
          id: 1,
          nombre: 'Microscopio',
          tipo: { id: 1, nombre: 'equipo' },
        },
        laboratorio: { id: 1, nombre: 'Laboratorio de Química 1' },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 404, description: 'Equipo no encontrado' })
  @ApiResponse({
    status: 400,
    description: 'El equipo no está en estado mantenimiento',
  })
  completarMantenimiento(
    @Param('id') id: string,
    @Query('pedidoId') pedidoId?: string,
  ) {
    return this.equipoService.completarMantenimiento(
      +id,
      pedidoId ? +pedidoId : undefined,
    );
  }

  @Put(':id')
  @ApiOperation({ summary: 'Actualizar un equipo' })
  @ApiParam({ name: 'id', description: 'ID del equipo', type: Number })
  @ApiResponse({
    status: 200,
    description: 'Equipo actualizado',
    schema: {
      type: 'object',
      example: {
        id: 1,
        estado: 'mantenimiento',
        recurso: {
          id: 1,
          nombre: 'Microscopio',
          tipo: { id: 1, nombre: 'equipo' },
        },
        laboratorio: { id: 2, nombre: 'Laboratorio de Física 1' },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 404, description: 'Equipo no encontrado' })
  @ApiBody({
    schema: {
      type: 'object',
      example: {
        estado: EstadoEquipo.MANTENIMIENTO,
        laboratorioId: 2,
      },
    },
  })
  update(@Param('id') id: string, @Body() updateDto: UpdateEquipoDto) {
    return this.equipoService.update(+id, updateDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Eliminar un equipo' })
  @ApiParam({ name: 'id', description: 'ID del equipo', type: Number })
  @ApiResponse({ status: 204, description: 'Equipo eliminado' })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 404, description: 'Equipo no encontrado' })
  delete(@Param('id') id: string) {
    return this.equipoService.delete(+id);
  }
}
