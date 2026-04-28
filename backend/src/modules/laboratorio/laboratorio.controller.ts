import { Controller, Get, Post, Put, Delete, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { LaboratorioService } from './laboratorio.service';
import { Laboratorio } from './laboratorio.entity';

@ApiTags('Laboratorios')
@Controller('laboratorios')
export class LaboratorioController {
  constructor(private readonly laboratorioService: LaboratorioService) {}

  @Get()
  @ApiOperation({ summary: 'Obtener todos los laboratorios' })
  @ApiResponse({ status: 200, description: 'Lista de laboratorios' })
  findAll() {
    return this.laboratorioService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un laboratorio por ID' })
  @ApiResponse({ status: 200, description: 'Laboratorio encontrado' })
  findOne(@Param('id') id: string) {
    return this.laboratorioService.findOne(+id);
  }

  @Post()
  @ApiOperation({ summary: 'Crear un nuevo laboratorio' })
  @ApiResponse({ status: 201, description: 'Laboratorio creado' })
  @ApiBody({
    schema: {
      type: 'object',
      example: {
        nombre: 'Laboratorio de Química 1',
        capacidad: 30,
        descripcion: 'Laboratorio配备了 columnas de ventilación',
        edificioId: 1
      }
    }
  })
  create(@Body() body: Partial<Laboratorio>) {
    return this.laboratorioService.create(body);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Actualizar un laboratorio' })
  @ApiResponse({ status: 200, description: 'Laboratorio actualizado' })
  @ApiBody({
    schema: {
      type: 'object',
      example: {
        nombre: 'Laboratorio de Química Actualizado',
        capacidad: 35,
        descripcion: 'Capacidad ampliada',
        edificioId: 2
      }
    }
  })
  update(@Param('id') id: string, @Body() body: Partial<Laboratorio>) {
    return this.laboratorioService.update(+id, body);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar un laboratorio' })
  @ApiResponse({ status: 200, description: 'Laboratorio eliminado' })
  delete(@Param('id') id: string) {
    return this.laboratorioService.delete(+id);
  }
}