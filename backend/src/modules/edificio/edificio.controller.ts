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
import { EdificioService } from './edificio.service';
import { Edificio } from './edificio.entity';
import {
  CreateEdificioDto,
  UpdateEdificioDto,
  QueryEdificioDto,
} from './dto/edificio.dto';

@ApiTags('Edificios')
@ApiBearerAuth('JWT-auth')
@Controller('edificios')
export class EdificioController {
  constructor(private readonly edificioService: EdificioService) {}

  @Get()
  @ApiOperation({ summary: 'Obtener todos los edificios con paginación' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiResponse({
    status: 200,
    description: 'Lista paginada de edificios',
    schema: {
      type: 'object',
      example: {
        data: [
          {
            id: 1,
            nombre: 'Edificio A',
            ubicacion: 'Campus Central',
            laboratorios: [],
          },
        ],
        meta: { total: 10, page: 1, limit: 10, totalPages: 1 },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  findAll(@Query() query: QueryEdificioDto) {
    return this.edificioService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un edificio por ID' })
  @ApiParam({ name: 'id', description: 'ID del edificio', type: Number })
  @ApiResponse({
    status: 200,
    description: 'Edificio encontrado',
    type: Edificio,
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 404, description: 'Edificio no encontrado' })
  findOne(@Param('id') id: string) {
    return this.edificioService.findOne(+id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Crear un nuevo edificio' })
  @ApiResponse({ status: 201, description: 'Edificio creado', type: Edificio })
  @ApiResponse({
    status: 400,
    description: 'Error de validación (nombre requerido)',
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiBody({
    schema: {
      type: 'object',
      example: {
        nombre: 'Edificio de Ciencias',
        ubicacion: 'Campus Principal',
      },
    },
  })
  create(@Body() createDto: CreateEdificioDto) {
    return this.edificioService.create(createDto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Actualizar un edificio' })
  @ApiParam({ name: 'id', description: 'ID del edificio', type: Number })
  @ApiResponse({
    status: 200,
    description: 'Edificio actualizado',
    type: Edificio,
  })
  @ApiResponse({ status: 400, description: 'Error de validación' })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 404, description: 'Edificio no encontrado' })
  @ApiBody({
    schema: {
      type: 'object',
      example: {
        nombre: 'Edificio de Ciencias Actualizado',
        ubicacion: 'Campus Norte',
      },
    },
  })
  update(@Param('id') id: string, @Body() updateDto: UpdateEdificioDto) {
    return this.edificioService.update(+id, updateDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Eliminar un edificio' })
  @ApiParam({ name: 'id', description: 'ID del edificio', type: Number })
  @ApiResponse({ status: 204, description: 'Edificio eliminado' })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 404, description: 'Edificio no encontrado' })
  delete(@Param('id') id: string) {
    return this.edificioService.delete(+id);
  }
}
