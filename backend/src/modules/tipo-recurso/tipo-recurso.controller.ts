import { Controller, Get, Param } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { TipoRecursoService } from './tipo-recurso.service';
import { TipoRecurso } from './tipo-recurso.entity';

@ApiTags('Tipos de Recurso')
@ApiBearerAuth('JWT-auth')
@Controller('tipos-recurso')
export class TipoRecursoController {
  constructor(private readonly tipoRecursoService: TipoRecursoService) {}

  @Get()
  @ApiOperation({ summary: 'Obtener todos los tipos de recurso' })
  @ApiResponse({
    status: 200,
    description: 'Lista de tipos de recurso',
    type: [TipoRecurso],
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  findAll() {
    return this.tipoRecursoService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un tipo de recurso por ID' })
  @ApiParam({ name: 'id', description: 'ID del tipo de recurso', type: Number })
  @ApiResponse({
    status: 200,
    description: 'Tipo de recurso encontrado',
    type: TipoRecurso,
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 404, description: 'Tipo de recurso no encontrado' })
  findOne(@Param('id') id: string) {
    return this.tipoRecursoService.findOne(+id);
  }
}
