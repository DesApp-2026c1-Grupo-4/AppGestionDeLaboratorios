import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { ActividadService } from './actividad.service';
import { Actividad } from './actividad.entity';

@ApiTags('Actividades')
@Controller('actividades')
export class ActividadController {
  constructor(private actividadService: ActividadService) {}

  @Get()
  @ApiOperation({
    summary: 'Obtener todas las actividades predefinidas con sus recursos',
  })
  async findAll(): Promise<Actividad[]> {
    return this.actividadService.findAll();
  }
}
