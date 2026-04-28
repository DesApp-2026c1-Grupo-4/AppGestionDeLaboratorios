import { Controller, Get, Post, Put, Delete, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { TipoRecursoService } from './tipo-recurso.service';
import { TipoRecurso } from './tipo-recurso.entity';

@ApiTags('Tipos de Recurso')
@Controller('tipos-recurso')
export class TipoRecursoController {
  constructor(private readonly tipoRecursoService: TipoRecursoService) {}

  @Get()
  @ApiOperation({ summary: 'Obtener todos los tipos de recurso' })
  @ApiResponse({ status: 200, description: 'Lista de tipos de recurso' })
  findAll() {
    return this.tipoRecursoService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un tipo de recurso por ID' })
  @ApiResponse({ status: 200, description: 'Tipo de recurso encontrado' })
  findOne(@Param('id') id: string) {
    return this.tipoRecursoService.findOne(+id);
  }

  @Post()
  @ApiOperation({ summary: 'Crear un nuevo tipo de recurso' })
  @ApiResponse({ status: 201, description: 'Tipo de recurso creado' })
  @ApiBody({
    schema: {
      type: 'object',
      example: {
        nombre: 'equipo',
        descripcion: 'Equipos de laboratorio como balanzas, microscopios, etc.'
      }
    }
  })
  create(@Body() body: Partial<TipoRecurso>) {
    return this.tipoRecursoService.create(body);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Actualizar un tipo de recurso' })
  @ApiResponse({ status: 200, description: 'Tipo de recurso actualizado' })
  @ApiBody({
    schema: {
      type: 'object',
      example: {
        nombre: 'material',
        descripcion: 'Materiales de vidrio y plásticos'
      }
    }
  })
  update(@Param('id') id: string, @Body() body: Partial<TipoRecurso>) {
    return this.tipoRecursoService.update(+id, body);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar un tipo de recurso' })
  @ApiResponse({ status: 200, description: 'Tipo de recurso eliminado' })
  delete(@Param('id') id: string) {
    return this.tipoRecursoService.delete(+id);
  }
}