import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { TipoRecursoService } from './tipo-recurso.service';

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


}
