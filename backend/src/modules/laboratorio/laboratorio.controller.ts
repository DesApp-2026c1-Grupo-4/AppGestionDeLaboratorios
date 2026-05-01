import { Controller, Get, Post, Put, Delete, Body, Param, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { LaboratorioService } from './laboratorio.service';
import { CreateLaboratorioDto, UpdateLaboratorioDto } from './dto/laboratorio.dto';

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
  @ApiResponse({ status: 404, description: 'Laboratorio no encontrado' })
  findOne(@Param('id') id: string) {
    return this.laboratorioService.findOne(+id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Crear un nuevo laboratorio' })
  @ApiResponse({ status: 201, description: 'Laboratorio creado' })
  @ApiResponse({ status: 404, description: 'Edificio no encontrado' })
  @ApiBody({
    schema: {
      type: 'object',
      example: {
        nombre: 'Laboratorio de Química 1',
        capacidad: 30,
        descripcion: 'Laboratorio con columnas de ventilación',
        edificioId: 1
      }
    }
  })
  create(@Body() createDto: CreateLaboratorioDto) {
    return this.laboratorioService.create(createDto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Actualizar un laboratorio' })
  @ApiResponse({ status: 200, description: 'Laboratorio actualizado' })
  @ApiResponse({ status: 404, description: 'Laboratorio no encontrado' })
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
  update(@Param('id') id: string, @Body() updateDto: UpdateLaboratorioDto) {
    return this.laboratorioService.update(+id, updateDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Eliminar un laboratorio' })
  @ApiResponse({ status: 204, description: 'Laboratorio eliminado' })
  @ApiResponse({ status: 404, description: 'Laboratorio no encontrado' })
  delete(@Param('id') id: string) {
    return this.laboratorioService.delete(+id);
  }
}