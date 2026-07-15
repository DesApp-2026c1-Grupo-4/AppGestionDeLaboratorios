import { Controller, Get, Param } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { DocenteService } from './docente.service';
import { Docente } from './docente.entity';

@ApiTags('Docentes')
@ApiBearerAuth('JWT-auth')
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
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  findAll() {
    return this.docenteService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un docente por ID' })
  @ApiParam({ name: 'id', description: 'ID del docente', type: Number })
  @ApiResponse({
    status: 200,
    description: 'Docente encontrado',
    type: Docente,
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 404, description: 'Docente no encontrado' })
  findOne(@Param('id') id: string) {
    return this.docenteService.findOne(+id);
  }
}
