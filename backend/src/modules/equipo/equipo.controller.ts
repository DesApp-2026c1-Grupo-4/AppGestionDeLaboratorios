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
} from '@nestjs/swagger';
import { EquipoService } from './equipo.service';
import { CreateEquipoDto, UpdateEquipoDto } from './dto/equipo.dto';
import { EstadoEquipo } from './equipo.entity';

@ApiTags('Equipos')
@Controller('equipos')
export class EquipoController {
  constructor(private readonly equipoService: EquipoService) {}

  @Get()
  @ApiOperation({ summary: 'Obtener todos los equipos' })
  @ApiResponse({
    status: 200,
    description: 'Lista de equipos',
    schema: {
      type: 'array',
      example: [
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
    },
  })
  findAll() {
    return this.equipoService.findAll();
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
  @ApiResponse({ status: 404, description: 'Edificio no encontrado' })
  findByEdificio(
    @Param('edificioId') edificioId: string,
    @Query('incluirMovibles') incluirMovibles?: string,
  ) {
    const incluir = incluirMovibles === undefined || incluirMovibles === 'true';
    return this.equipoService.findByEdificio(+edificioId, incluir);
  }

  @Get('disponibilidad')
  @ApiOperation({ summary: 'Verificar disponibilidad de equipos por edificio' })
  @ApiQuery({
    name: 'laboratorioId',
    type: Number,
    description: 'ID del laboratorio',
  })
  @ApiQuery({ name: 'recursoId', type: Number, description: 'ID del recurso' })
  @ApiQuery({
    name: 'cantidad',
    type: Number,
    description: 'Cantidad solicitada',
  })
  @ApiResponse({
    status: 200,
    description: 'Disponibilidad del equipo',
    schema: {
      type: 'object',
      example: {
        disponible: true,
        mensaje: 'Equipos disponibles',
        edificios: ['Edificio A', 'Edificio B'],
      },
    },
  })
  verificarDisponibilidad(
    @Query('laboratorioId') laboratorioId: string,
    @Query('recursoId') recursoId: string,
    @Query('cantidad') cantidad: string,
  ) {
    return this.equipoService.verificarDisponibilidadPorEdificio(
      +laboratorioId,
      +recursoId,
      +cantidad,
    );
  }
  @Get(':id')
  @ApiOperation({ summary: 'Obtener un equipo por ID' })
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
        recurso: { id: 1, nombre: 'Microscopio', tipo: { id: 1, nombre: 'equipo' } },
        laboratorio: { id: 1, nombre: 'Laboratorio de Química 1' },
      },
    },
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
  @ApiResponse({ status: 204, description: 'Equipo eliminado' })
  @ApiResponse({ status: 404, description: 'Equipo no encontrado' })
  delete(@Param('id') id: string) {
    return this.equipoService.delete(+id);
  }
}
