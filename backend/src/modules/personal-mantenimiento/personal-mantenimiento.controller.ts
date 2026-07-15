import { Controller, Get, Param } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { PersonalMantenimientoService } from './personal-mantenimiento.service';
import { PersonalMantenimiento } from './personal-mantenimiento.entity';

@ApiTags('Personal-Mantenimiento')
@ApiBearerAuth('JWT-auth')
@Controller('personal-mantenimiento')
export class PersonalMantenimientoController {
  constructor(
    private readonly personalMantenimientoService: PersonalMantenimientoService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Obtener todo el personal de mantenimiento' })
  @ApiResponse({
    status: 200,
    description: 'Lista de personal de mantenimiento',
    type: [PersonalMantenimiento],
    isArray: true,
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  findAll() {
    return this.personalMantenimientoService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener personal de mantenimiento por ID' })
  @ApiParam({
    name: 'id',
    description: 'ID del personal de mantenimiento',
    type: Number,
  })
  @ApiResponse({
    status: 200,
    description: 'Personal de mantenimiento encontrado',
    type: PersonalMantenimiento,
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({
    status: 404,
    description: 'Personal de mantenimiento no encontrado',
  })
  findOne(@Param('id') id: string) {
    return this.personalMantenimientoService.findOne(+id);
  }
}
