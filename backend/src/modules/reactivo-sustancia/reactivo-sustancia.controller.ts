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
import { ReactivoSustanciaService } from './reactivo-sustancia.service';
import {
  CreateReactivoSustanciaDto,
  UpdateReactivoSustanciaDto,
} from './dto/reactivo-sustancia.dto';
import { ReactivoSustancia } from './reactivo-sustancia.entity';

@ApiTags('Reactivos-Sustancias')
@Controller('reactivos-sustancias')
export class ReactivoSustanciaController {
  constructor(
    private readonly reactivoSustanciaService: ReactivoSustanciaService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Obtener todos los vínculos reactivo-sustancia' })
  @ApiResponse({ status: 200, description: 'Lista de vínculos' })
  findAll() {
    return this.reactivoSustanciaService.findAll();
  }

  @Get('reactivo/:reactivoId')
  @ApiOperation({ summary: 'Obtener sustancias de un reactivo' })
  @ApiResponse({ status: 200, description: 'Sustancias del reactivo' })
  findByReactivo(@Param('reactivoId') reactivoId: string) {
    return this.reactivoSustanciaService.findByReactivo(+reactivoId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un vínculo por ID' })
  @ApiResponse({ status: 200, description: 'Vínculo encontrado' })
  @ApiResponse({ status: 404, description: 'Vínculo no encontrado' })
  findOne(@Param('id') id: string) {
    return this.reactivoSustanciaService.findOne(+id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Vincular una sustancia básica a un reactivo' })
  @ApiResponse({ status: 201, description: 'Vínculo creado' })
  @ApiResponse({
    status: 400,
    description: 'El recurso no es del tipo correcto',
  })
  @ApiResponse({ status: 404, description: 'Recurso no encontrado' })
  @ApiBody({
    schema: {
      type: 'object',
      example: { reactivoId: 11, sustanciaId: 15, cantidad: 2 },
    },
  })
  create(@Body() createDto: CreateReactivoSustanciaDto) {
    return this.reactivoSustanciaService.create(createDto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Actualizar cantidad de un vínculo' })
  @ApiResponse({ status: 200, description: 'Cantidad actualizada' })
  @ApiResponse({ status: 404, description: 'Vínculo no encontrado' })
  update(
    @Param('id') id: string,
    @Body() updateDto: UpdateReactivoSustanciaDto,
  ) {
    return this.reactivoSustanciaService.update(+id, updateDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Eliminar un vínculo' })
  @ApiResponse({ status: 204, description: 'Vínculo eliminado' })
  @ApiResponse({ status: 404, description: 'Vínculo no encontrado' })
  delete(@Param('id') id: string) {
    return this.reactivoSustanciaService.delete(+id);
  }
}
