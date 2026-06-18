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
import { PersonalMantenimientoService } from './personal-mantenimiento.service';
import {
  CreatePersonalMantenimientoDto,
  UpdatePersonalMantenimientoDto,
} from './dto/personal-mantenimiento.dto';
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

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Crear nuevo personal de mantenimiento' })
  @ApiResponse({ status: 201, description: 'Personal de mantenimiento creado' })
  @ApiBody({
    schema: {
      type: 'object',
      example: {
        nombre: 'Carlos Gómez',
      },
    },
  })
  create(@Body() createDto: CreatePersonalMantenimientoDto) {
    return this.personalMantenimientoService.create(createDto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Actualizar personal de mantenimiento' })
  @ApiResponse({
    status: 200,
    description: 'Personal de mantenimiento actualizado',
  })
  @ApiResponse({
    status: 404,
    description: 'Personal de mantenimiento no encontrado',
  })
  @ApiBody({
    schema: {
      type: 'object',
      example: {
        nombre: 'Carlos Actualizado',
      },
    },
  })
  update(
    @Param('id') id: string,
    @Body() updateDto: UpdatePersonalMantenimientoDto,
  ) {
    return this.personalMantenimientoService.update(+id, updateDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Eliminar personal de mantenimiento' })
  @ApiResponse({
    status: 204,
    description: 'Personal de mantenimiento eliminado',
  })
  @ApiResponse({
    status: 404,
    description: 'Personal de mantenimiento no encontrado',
  })
  delete(@Param('id') id: string) {
    return this.personalMantenimientoService.delete(+id);
  }
}
