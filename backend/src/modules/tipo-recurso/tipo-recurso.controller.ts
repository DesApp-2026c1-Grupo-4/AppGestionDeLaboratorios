import { Controller, Get, Post, Put, Delete, Body, Param, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { TipoRecursoService } from './tipo-recurso.service';
import { CreateTipoRecursoDto, UpdateTipoRecursoDto } from './dto/tipo-recurso.dto';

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
  @ApiResponse({ status: 404, description: 'Tipo de recurso no encontrado' })
  findOne(@Param('id') id: string) {
    return this.tipoRecursoService.findOne(+id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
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
  create(@Body() createDto: CreateTipoRecursoDto) {
    return this.tipoRecursoService.create(createDto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Actualizar un tipo de recurso' })
  @ApiResponse({ status: 200, description: 'Tipo de recurso actualizado' })
  @ApiResponse({ status: 404, description: 'Tipo de recurso no encontrado' })
  @ApiBody({
    schema: {
      type: 'object',
      example: {
        nombre: 'material',
        descripcion: 'Materiales de vidrio y plásticos'
      }
    }
  })
  update(@Param('id') id: string, @Body() updateDto: UpdateTipoRecursoDto) {
    return this.tipoRecursoService.update(+id, updateDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Eliminar un tipo de recurso' })
  @ApiResponse({ status: 204, description: 'Tipo de recurso eliminado' })
  @ApiResponse({ status: 404, description: 'Tipo de recurso no encontrado' })
  delete(@Param('id') id: string) {
    return this.tipoRecursoService.delete(+id);
  }
}