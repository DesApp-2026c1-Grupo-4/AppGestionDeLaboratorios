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
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { DocenteService } from './docente.service';
import { CreateDocenteDto, UpdateDocenteDto } from './dto/docente.dto';
import { Docente } from './docente.entity';

@ApiTags('Docentes')
@Controller('docentes')
export class DocenteController {
  constructor(private readonly docenteService: DocenteService) {}

  @Get()
  @ApiOperation({ summary: 'Obtener todos los docentes' })
  @ApiResponse({
    status: 200,
    description: 'Lista de docentes',
    type: [Docente],
    isArray: true,
  })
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
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Crear un nuevo docente' })
  @ApiResponse({ status: 201, description: 'Docente creado' })
  @ApiBody({
    schema: {
      type: 'object',
      example: {
        nombre: 'Dr. Juan Pérez',
      },
    },
  })
  create(@Body() createDto: CreateDocenteDto) {
    return this.docenteService.create(createDto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Actualizar un docente' })
  @ApiResponse({ status: 200, description: 'Docente actualizado' })
  @ApiResponse({ status: 404, description: 'Docente no encontrado' })
  @ApiBody({
    schema: {
      type: 'object',
      example: {
        nombre: 'Juan Actualizado',
      },
    },
  })
  update(@Param('id') id: string, @Body() updateDto: UpdateDocenteDto) {
    return this.docenteService.update(+id, updateDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Eliminar un docente' })
  @ApiResponse({ status: 204, description: 'Docente eliminado' })
  @ApiResponse({ status: 404, description: 'Docente no encontrado' })
  delete(@Param('id') id: string) {
    return this.docenteService.delete(+id);
  }
}
