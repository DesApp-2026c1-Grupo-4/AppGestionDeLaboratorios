import { Controller, Get, Post, Put, Delete, Body, Param, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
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
      example: [{
        id: 1,
        estado: 'disponible',
        recurso: { id: 1, nombre: 'Microscopio', tipo: { id: 1, nombre: 'equipo' } },
        laboratorio: { id: 1, nombre: 'Laboratorio de Química 1' }
      }]
    }
  })
  findAll() {
    return this.equipoService.findAll();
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
        recurso: { id: 1, nombre: 'Microscopio', tipo: { id: 1, nombre: 'equipo' } },
        laboratorio: { id: 1, nombre: 'Laboratorio de Química 1' }
      }
    }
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
        recurso: { id: 1, nombre: 'Microscopio', tipo: { id: 1, nombre: 'equipo' } },
        laboratorio: { id: 1, nombre: 'Laboratorio de Química 1' }
      }
    }
  })
  @ApiResponse({ status: 404, description: 'Recurso no encontrado' })
  @ApiBody({
    schema: {
      type: 'object',
      example: {
        recursoId: 1,
        estado: EstadoEquipo.DISPONIBLE,
        laboratorioId: 1
      }
    }
  })
  create(@Body() createDto: CreateEquipoDto) {
    return this.equipoService.create(createDto);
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
        recurso: { id: 1, nombre: 'Microscopio', tipo: { id: 1, nombre: 'equipo' } },
        laboratorio: { id: 2, nombre: 'Laboratorio de Física 1' }
      }
    }
  })
  @ApiResponse({ status: 404, description: 'Equipo no encontrado' })
  @ApiBody({
    schema: {
      type: 'object',
      example: {
        estado: EstadoEquipo.MANTENIMIENTO,
        laboratorioId: 2
      }
    }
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