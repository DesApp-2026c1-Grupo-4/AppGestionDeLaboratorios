import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiQuery,
  ApiParam,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { LaboratorioService } from './laboratorio.service';
import { Laboratorio } from './laboratorio.entity';
import {
  CreateLaboratorioDto,
  UpdateLaboratorioDto,
  QueryLaboratorioDto,
} from './dto/laboratorio.dto';

@ApiTags('Laboratorios')
@ApiBearerAuth('JWT-auth')
@Controller('laboratorios')
export class LaboratorioController {
  constructor(private readonly laboratorioService: LaboratorioService) {}

  @Get()
  @ApiOperation({
    summary: 'Obtener todos los laboratorios con paginación',
  })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiResponse({
    status: 200,
    description: 'Lista paginada de laboratorios',
    schema: {
      type: 'object',
      example: {
        data: [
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
        meta: { total: 20, page: 1, limit: 10, totalPages: 2 },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  findAll(@Query() query: QueryLaboratorioDto) {
    return this.laboratorioService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un laboratorio por ID' })
  @ApiParam({ name: 'id', description: 'ID del laboratorio', type: Number })
  @ApiResponse({
    status: 200,
    description: 'Laboratorio encontrado',
    type: Laboratorio,
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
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
    type: Laboratorio,
  })
  @ApiResponse({
    status: 400,
    description: 'Error de validación (nombre requerido)',
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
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
  @ApiParam({ name: 'id', description: 'ID del laboratorio', type: Number })
  @ApiResponse({
    status: 200,
    description: 'Laboratorio actualizado',
    type: Laboratorio,
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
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
  @ApiParam({ name: 'id', description: 'ID del laboratorio', type: Number })
  @ApiResponse({ status: 204, description: 'Laboratorio eliminado' })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 404, description: 'Laboratorio no encontrado' })
  delete(@Param('id') id: string) {
    return this.laboratorioService.delete(+id);
  }
}
