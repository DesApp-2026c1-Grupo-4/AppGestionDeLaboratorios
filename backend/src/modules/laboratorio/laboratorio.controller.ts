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
  Query,
  ParseIntPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiQuery,
} from '@nestjs/swagger';
import { LaboratorioService } from './laboratorio.service';
import {
  CreateLaboratorioDto,
  UpdateLaboratorioDto,
} from './dto/laboratorio.dto';

@ApiTags('Laboratorios')
@Controller('laboratorios')
export class LaboratorioController {
  constructor(private readonly laboratorioService: LaboratorioService) {}

  @Get()
  @ApiOperation({ summary: 'Obtener todos los laboratorios' })
  @ApiResponse({
    status: 200,
    description: 'Lista de laboratorios',
    schema: {
      type: 'array',
      example: [
        {
          id: 1,
          nombre: 'Laboratorio de Química 1',
          capacidad: 30,
          edificio: {
            id: 1,
            nombre: 'Edificio de Ciencias',
            ubicacion: 'Campus Principal',
          },
        },
      ],
    },
  })
  findAll() {
    return this.laboratorioService.findAll();
  }

  @Get('disponibles')
  @ApiOperation({
    summary:
      'Obtener laboratorios con capacidad suficiente para cantidad de alumnos',
  })
  @ApiQuery({
    name: 'cantidadAlumnos',
    description: 'Cantidad mínima de alumnos',
    example: 30,
    type: Number,
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de laboratorios disponibles',
    schema: {
      type: 'array',
      example: [
        {
          id: 1,
          nombre: 'Laboratorio de Química',
          capacidad: 30,
          edificio: { id: 1, nombre: 'Edificio A' },
        },
      ],
    },
  })
  getDisponiblesPorCapacidad(
    @Query('cantidadAlumnos', ParseIntPipe) cantidadAlumnos: number,
  ) {
    return this.laboratorioService.getDisponiblesPorCapacidad(cantidadAlumnos);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un laboratorio por ID' })
  @ApiResponse({
    status: 200,
    description: 'Laboratorio encontrado',
    schema: {
      type: 'object',
      example: {
        id: 1,
        nombre: 'Laboratorio de Química 1',
        capacidad: 30,
        edificio: {
          id: 1,
          nombre: 'Edificio de Ciencias',
          ubicacion: 'Campus Principal',
        },
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Laboratorio no encontrado' })
  findOne(@Param('id') id: string) {
    return this.laboratorioService.findOne(+id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Crear un nuevo laboratorio' })
  @ApiResponse({
    status: 201,
    description: 'Laboratorio creado',
    schema: {
      type: 'object',
      example: {
        id: 1,
        nombre: 'Laboratorio de Química 1',
        capacidad: 30,
        edificio: {
          id: 1,
          nombre: 'Edificio de Ciencias',
          ubicacion: 'Campus Principal',
        },
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Edificio no encontrado' })
  @ApiBody({
    schema: {
      type: 'object',
      example: {
        nombre: 'Laboratorio de Química 1',
        capacidad: 30,
        edificioId: 1,
      },
    },
  })
  create(@Body() createDto: CreateLaboratorioDto) {
    return this.laboratorioService.create(createDto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Actualizar un laboratorio' })
  @ApiResponse({
    status: 200,
    description: 'Laboratorio actualizado',
    schema: {
      type: 'object',
      example: {
        id: 1,
        nombre: 'Laboratorio de Química Actualizado',
        capacidad: 35,
        edificio: { id: 2, nombre: 'Edificio B', ubicacion: 'Campus Norte' },
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Laboratorio no encontrado' })
  @ApiBody({
    schema: {
      type: 'object',
      example: {
        nombre: 'Laboratorio de Química Actualizado',
        capacidad: 35,
        edificioId: 2,
      },
    },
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
