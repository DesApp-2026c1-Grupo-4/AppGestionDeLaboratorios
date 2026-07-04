import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { PersonalMantenimientoService } from './personal-mantenimiento.service';
import { PersonalMantenimiento } from './personal-mantenimiento.entity';

@ApiTags('Personal-Mantenimiento')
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
  findAll() {
    return this.personalMantenimientoService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener personal de mantenimiento por ID' })
  @ApiResponse({
    status: 200,
    description: 'Personal de mantenimiento encontrado',
  })
  @ApiResponse({
    status: 404,
    description: 'Personal de mantenimiento no encontrado',
  })
  findOne(@Param('id') id: string) {
    return this.personalMantenimientoService.findOne(+id);
  }


}
