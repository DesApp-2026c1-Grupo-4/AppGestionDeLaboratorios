import { Controller, Get, Post, Put, Delete, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { EdificioService } from './edificio.service';
import { Edificio } from './edificio.entity';

@ApiTags('Edificios')
@Controller('edificios')
export class EdificioController {
  constructor(private readonly edificioService: EdificioService) {}

  @Get()
  @ApiOperation({ summary: 'Obtener todos los edificios' })
  @ApiResponse({ status: 200, description: 'Lista de edificios' })
  findAll() {
    return this.edificioService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un edificio por ID' })
  @ApiResponse({ status: 200, description: 'Edificio encontrado' })
  findOne(@Param('id') id: string) {
    return this.edificioService.findOne(+id);
  }

  @Post()
  @ApiOperation({ summary: 'Crear un nuevo edificio' })
  @ApiResponse({ status: 201, description: 'Edificio creado' })
  @ApiBody({
    schema: {
      type: 'object',
      example: {
        nombre: 'Edificio de Ciencias',
        ubicacion: 'Campus Principal'
      }
    }
  })
  create(@Body() body: Partial<Edificio>) {
    return this.edificioService.create(body);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Actualizar un edificio' })
  @ApiResponse({ status: 200, description: 'Edificio actualizado' })
  @ApiBody({
    schema: {
      type: 'object',
      example: {
        nombre: 'Edificio de Ciencias Actualizado',
        ubicacion: 'Campus Norte'
      }
    }
  })
  update(@Param('id') id: string, @Body() body: Partial<Edificio>) {
    return this.edificioService.update(+id, body);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar un edificio' })
  @ApiResponse({ status: 200, description: 'Edificio eliminado' })
  delete(@Param('id') id: string) {
    return this.edificioService.delete(+id);
  }
}