import { Controller, Get, Post, Put, Delete, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { DocenteService } from './docente.service';
import { Docente } from './docente.entity';

@ApiTags('Docentes')
@Controller('docentes')
export class DocenteController {
  constructor(private readonly docenteService: DocenteService) {}

  @Get()
  @ApiOperation({ summary: 'Obtener todos los docentes' })
  @ApiResponse({ status: 200, description: 'Lista de docentes' })
  findAll() {
    return this.docenteService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un docente por ID' })
  @ApiResponse({ status: 200, description: 'Docente encontrado' })
  @ApiResponse({ status: 404, description: 'Docente no encontrado' })
  findOne(@Param('id') id: string) {
    return this.docenteService.findOne(+id);
  }

  @Post()
  @ApiOperation({ summary: 'Crear un nuevo docente' })
  @ApiResponse({ status: 201, description: 'Docente creado' })
  @ApiBody({
    schema: {
      type: 'object',
      example: {
        nombre: 'Juan Pérez'
      }
    }
  })
  create(@Body() body: Partial<Docente>) {
    return this.docenteService.create(body);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Actualizar un docente' })
  @ApiResponse({ status: 200, description: 'Docente actualizado' })
  @ApiBody({
    schema: {
      type: 'object',
      example: {
        nombre: 'Juan Actualizado'
      }
    }
  })
  update(@Param('id') id: string, @Body() body: Partial<Docente>) {
    return this.docenteService.update(+id, body);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar un docente' })
  @ApiResponse({ status: 200, description: 'Docente eliminado' })
  delete(@Param('id') id: string) {
    return this.docenteService.delete(+id);
  }
}