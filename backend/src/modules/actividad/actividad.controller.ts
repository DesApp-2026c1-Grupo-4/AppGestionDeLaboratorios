import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiParam,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { ActividadService } from './actividad.service';
import { Actividad } from './actividad.entity';
import { Recurso } from '../recurso/recurso.entity';
import { CreateActividadDto, UpdateActividadDto } from './dto/actividad.dto';

@ApiTags('Actividades')
@ApiBearerAuth('JWT-auth')
@Controller('actividades')
export class ActividadController {
  constructor(private actividadService: ActividadService) {}

  @Get()
  @ApiOperation({
    summary: 'Obtener todas las actividades predefinidas con sus recursos',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de actividades',
    type: [Actividad],
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  async findAll(): Promise<Actividad[]> {
    return this.actividadService.findAll();
  }

  @Get('recursos-por-edificio/:edificioId')
  @ApiOperation({
    summary: 'Obtener recursos disponibles en un edificio, divididos por tipo',
  })
  @ApiParam({
    name: 'edificioId',
    description: 'ID del edificio',
    type: Number,
  })
  @ApiResponse({
    status: 200,
    description: 'Recursos por tipo',
    schema: {
      type: 'object',
      properties: {
        equipos: {
          type: 'array',
          items: { $ref: '#/components/schemas/Recurso' },
        },
        materiales: {
          type: 'array',
          items: { $ref: '#/components/schemas/Recurso' },
        },
        reactivos: {
          type: 'array',
          items: { $ref: '#/components/schemas/Recurso' },
        },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 404, description: 'Edificio no encontrado' })
  async getRecursosPorEdificio(
    @Param('edificioId') edificioId: string,
  ): Promise<{
    equipos: Recurso[];
    materiales: Recurso[];
    reactivos: Recurso[];
  }> {
    return this.actividadService.getRecursosPorEdificio(+edificioId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener una actividad por ID' })
  @ApiParam({ name: 'id', description: 'ID de la actividad', type: Number })
  @ApiResponse({
    status: 200,
    description: 'Actividad encontrada',
    type: Actividad,
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 404, description: 'Actividad no encontrada' })
  async findOne(@Param('id') id: string): Promise<Actividad> {
    return this.actividadService.findOne(+id);
  }

  @Post()
  @ApiOperation({ summary: 'Crear una nueva actividad predefinida' })
  @ApiResponse({
    status: 201,
    description: 'Actividad creada',
    type: Actividad,
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({
    status: 400,
    description: 'Error de validación (nombre requerido, etc.)',
  })
  @ApiResponse({
    status: 404,
    description: 'Laboratorio/Recurso FK no encontrado (middleware)',
  })
  @ApiBody({ type: CreateActividadDto })
  async create(@Body() dto: CreateActividadDto): Promise<Actividad> {
    return this.actividadService.create(dto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Actualizar una actividad existente' })
  @ApiParam({ name: 'id', description: 'ID de la actividad', type: Number })
  @ApiResponse({
    status: 200,
    description: 'Actividad actualizada',
    type: Actividad,
  })
  @ApiResponse({ status: 400, description: 'Error de validación' })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 404, description: 'Actividad no encontrada' })
  @ApiBody({ type: UpdateActividadDto })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateActividadDto,
  ): Promise<Actividad> {
    return this.actividadService.update(+id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Eliminar una actividad (borrado lógico)' })
  @ApiParam({ name: 'id', description: 'ID de la actividad', type: Number })
  @ApiResponse({ status: 204, description: 'Actividad eliminada' })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 404, description: 'Actividad no encontrada' })
  async delete(@Param('id') id: string): Promise<void> {
    return this.actividadService.softDelete(+id);
  }
}
