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
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiParam,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { ReactivoSustanciaService } from './reactivo-sustancia.service';
import {
  CreateReactivoSustanciaDto,
  UpdateReactivoSustanciaDto,
} from './dto/reactivo-sustancia.dto';
@ApiTags('Reactivos-Sustancias')
@ApiBearerAuth('JWT-auth')
@Controller('reactivos-sustancias')
export class ReactivoSustanciaController {
  constructor(
    private readonly reactivoSustanciaService: ReactivoSustanciaService,
  ) {}

  @Get('reactivo/:reactivoId')
  @ApiOperation({ summary: 'Obtener sustancias de un reactivo' })
  @ApiParam({
    name: 'reactivoId',
    description: 'ID del reactivo',
    type: Number,
  })
  @ApiResponse({ status: 200, description: 'Sustancias del reactivo' })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  findByReactivo(@Param('reactivoId') reactivoId: string) {
    return this.reactivoSustanciaService.findByReactivo(+reactivoId);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Vincular una sustancia básica a un reactivo' })
  @ApiResponse({ status: 201, description: 'Vínculo creado' })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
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
  @ApiParam({ name: 'id', description: 'ID del vínculo', type: Number })
  @ApiResponse({ status: 200, description: 'Cantidad actualizada' })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 404, description: 'Vínculo no encontrado' })
  @ApiBody({ type: UpdateReactivoSustanciaDto })
  update(
    @Param('id') id: string,
    @Body() updateDto: UpdateReactivoSustanciaDto,
  ) {
    return this.reactivoSustanciaService.update(+id, updateDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Eliminar un vínculo' })
  @ApiParam({ name: 'id', description: 'ID del vínculo', type: Number })
  @ApiResponse({ status: 204, description: 'Vínculo eliminado' })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 404, description: 'Vínculo no encontrado' })
  delete(@Param('id') id: string) {
    return this.reactivoSustanciaService.delete(+id);
  }
}
