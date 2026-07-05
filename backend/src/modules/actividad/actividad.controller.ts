import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiParam,
} from '@nestjs/swagger';
import { ActividadService } from './actividad.service';
import { Actividad } from './actividad.entity';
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

  @Get(':id')
  @ApiOperation({ summary: 'Obtener una actividad por ID' })
  @ApiParam({ name: 'id', description: 'ID de la actividad', type: Number })
  @ApiResponse({ status: 200, description: 'Actividad encontrada' })
  @ApiResponse({ status: 404, description: 'Actividad no encontrada' })
  async findOne(@Param('id') id: string): Promise<Actividad> {
    return this.actividadService.findOne(+id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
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
  @ApiParam({ name: 'id', description: 'ID de la actividad', type: Number })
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
  @ApiParam({ name: 'id', description: 'ID de la actividad', type: Number })
  async delete(@Param('id') id: string): Promise<void> {
    return this.actividadService.softDelete(+id);
  }
}
