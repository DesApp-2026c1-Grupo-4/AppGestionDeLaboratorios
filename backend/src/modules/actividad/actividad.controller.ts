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
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { ActividadService } from './actividad.service';
import { Actividad } from './actividad.entity';
import { Recurso } from '../recurso/recurso.entity';
import { CreateActividadDto, UpdateActividadDto } from './dto/actividad.dto';

@ApiTags('Actividades')
@Controller('actividades')
export class ActividadController {
  constructor(private actividadService: ActividadService) {}

  @Get()
  @ApiOperation({
    summary: 'Obtener todas las actividades predefinidas con sus recursos',
  })
  async findAll(): Promise<Actividad[]> {
    return this.actividadService.findAll();
  }

  @Get('recursos-por-edificio/:edificioId')
  @ApiOperation({
    summary: 'Obtener recursos disponibles en un edificio, divididos por tipo',
  })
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
  @ApiResponse({ status: 200, description: 'Actividad encontrada' })
  @ApiResponse({ status: 404, description: 'Actividad no encontrada' })
  async findOne(@Param('id') id: string): Promise<Actividad> {
    return this.actividadService.findOne(+id);
  }

  @Post()
  @ApiOperation({ summary: 'Crear una nueva actividad predefinida' })
  @ApiResponse({ status: 201, description: 'Actividad creada' })
  @ApiBody({ type: CreateActividadDto })
  async create(@Body() dto: CreateActividadDto): Promise<Actividad> {
    return this.actividadService.create(dto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Actualizar una actividad existente' })
  @ApiResponse({ status: 200, description: 'Actividad actualizada' })
  @ApiResponse({ status: 404, description: 'Actividad no encontrada' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateActividadDto,
  ): Promise<Actividad> {
    return this.actividadService.update(+id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Eliminar una actividad (borrado lógico)' })
  @ApiResponse({ status: 204, description: 'Actividad eliminada' })
  @ApiResponse({ status: 404, description: 'Actividad no encontrada' })
  async delete(@Param('id') id: string): Promise<void> {
    return this.actividadService.softDelete(+id);
  }
}
