import { Controller, Get, Post, Put, Delete, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { RecursoService } from './recurso.service';
import { Recurso } from './recurso.entity';

@ApiTags('Recursos')
@Controller('recursos')
export class RecursoController {
  constructor(private readonly recursoService: RecursoService) {}

  @Get()
  @ApiOperation({ summary: 'Obtener todos los recursos' })
  @ApiResponse({ status: 200, description: 'Lista de recursos' })
  findAll() {
    return this.recursoService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un recurso por ID' })
  @ApiResponse({ status: 200, description: 'Recurso encontrado' })
  findOne(@Param('id') id: string) {
    return this.recursoService.findOne(+id);
  }

  @Post()
  @ApiOperation({ summary: 'Crear un nuevo recurso' })
  @ApiResponse({ status: 201, description: 'Recurso creado' })
  @ApiBody({
    schema: {
      type: 'object',
      example: {
        nombre: 'Balanza Analítica',
        tipoId: 1,
        edificioId: 1
      }
    }
  })
  create(@Body() body: Partial<Recurso>) {
    return this.recursoService.create(body);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Actualizar un recurso' })
  @ApiResponse({ status: 200, description: 'Recurso actualizado' })
  @ApiBody({
    schema: {
      type: 'object',
      example: {
        nombre: 'Balanza Actualizada',
        tipoId: 1,
        edificioId: 2
      }
    }
  })
  update(@Param('id') id: string, @Body() body: Partial<Recurso>) {
    return this.recursoService.update(+id, body);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar un recurso' })
  @ApiResponse({ status: 200, description: 'Recurso eliminado' })
  delete(@Param('id') id: string) {
    return this.recursoService.delete(+id);
  }
}