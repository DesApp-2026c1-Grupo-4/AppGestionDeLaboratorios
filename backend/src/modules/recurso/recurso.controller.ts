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
} from '@nestjs/swagger';
import { RecursoService } from './recurso.service';
import {
  CreateRecursoDto,
  UpdateRecursoDto,
  QueryRecursoDto,
} from './dto/recurso.dto';

@ApiTags('Recursos')
@Controller('recursos')
export class RecursoController {
  constructor(private readonly recursoService: RecursoService) {}

  @Get()
  @ApiOperation({
    summary: 'Obtener todos los recursos con paginación',
  })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiResponse({
    status: 200,
    description: 'Lista paginada de recursos',
    schema: {
      type: 'object',
      example: {
        data: [
          {
            id: 1,
            nombre: 'Balanza Analítica',
            tipo: { id: 1, nombre: 'equipo' },
          },
        ],
        meta: { total: 50, page: 1, limit: 10, totalPages: 5 },
      },
    },
  })
  findAll(@Query() query: QueryRecursoDto) {
    return this.recursoService.findAll(query);
  }

  @Get('agrupados')
  @ApiOperation({
    summary:
      'Obtener recursos agrupados por tipo (equipos, materiales, reactivos, sustancias_basicas)',
  })
  @ApiResponse({
    status: 200,
    description: 'Recursos agrupados por tipo',
    schema: {
      type: 'object',
      example: {
        equipos: [
          { id: 1, nombre: 'Microscopio', tipo: { id: 1, nombre: 'equipo' } },
        ],
        materiales: [
          {
            id: 3,
            nombre: 'Tubos de ensayo',
            tipo: { id: 2, nombre: 'material' },
          },
        ],
        reactivos: [
          {
            id: 5,
            nombre: 'Cloruro de sodio',
            tipo: { id: 3, nombre: 'reactivo' },
          },
        ],
        sustanciasBasicas: [
          {
            id: 15,
            nombre: 'Agua destilada',
            tipo: { id: 4, nombre: 'sustancia_basica' },
          },
        ],
      },
    },
  })
  getAgrupadosPorTipo() {
    return this.recursoService.getAgrupadosPorTipo();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un recurso por ID' })
  @ApiResponse({
    status: 200,
    description: 'Recurso encontrado',
    schema: {
      type: 'object',
      example: {
        id: 1,
        nombre: 'Balanza Analítica',
        tipo: { id: 1, nombre: 'equipo' },
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Recurso no encontrado' })
  findOne(@Param('id') id: string) {
    return this.recursoService.findOne(+id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Crear un nuevo recurso' })
  @ApiResponse({
    status: 201,
    description: 'Recurso creado',
    schema: {
      type: 'object',
      example: {
        id: 1,
        nombre: 'Balanza Analítica',
        tipo: { id: 1, nombre: 'equipo' },
      },
    },
  })
  @ApiResponse({ status: 404, description: 'TipoRecurso no encontrado' })
  @ApiBody({
    schema: {
      type: 'object',
      example: {
        nombre: 'Balanza Analítica',
        tipoId: 1,
      },
    },
  })
  create(@Body() createDto: CreateRecursoDto) {
    return this.recursoService.create(createDto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Actualizar un recurso' })
  @ApiResponse({
    status: 200,
    description: 'Recurso actualizado',
    schema: {
      type: 'object',
      example: {
        id: 1,
        nombre: 'Balanza Actualizada',
        tipo: { id: 1, nombre: 'equipo' },
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Recurso no encontrado' })
  @ApiBody({
    schema: {
      type: 'object',
      example: {
        nombre: 'Balanza Actualizada',
        tipoId: 1,
      },
    },
  })
  update(@Param('id') id: string, @Body() updateDto: UpdateRecursoDto) {
    return this.recursoService.update(+id, updateDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Eliminar un recurso' })
  @ApiResponse({ status: 204, description: 'Recurso eliminado' })
  @ApiResponse({ status: 404, description: 'Recurso no encontrado' })
  delete(@Param('id') id: string) {
    return this.recursoService.delete(+id);
  }
}
