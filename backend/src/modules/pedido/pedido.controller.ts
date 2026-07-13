import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  Patch,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiParam,
  ApiQuery,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { PedidoService } from './pedido.service';
import {
  CreatePedidoDto,
  UpdatePedidoDto,
  QueryPedidoDto,
  UpdateEstadoPedidoDto,
  UpdateLaboratorioEvaluacionDto,
  UpdateCantidadRecursoDto,
  UpdateJustificacionDto,
  AprobarPedidoDto,
  ValidarDisponibilidadDto,
  AgregarRecursoEvaluacionDto,
} from './dto/pedido.dto';

@ApiTags('Pedidos')
@ApiBearerAuth('JWT-auth')
@Controller('pedidos')
export class PedidoController {
  constructor(private readonly pedidoService: PedidoService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Crear un nuevo pedido con recursos' })
  @ApiResponse({
    status: 201,
    description: 'Pedido creado exitosamente',
    schema: {
      type: 'object',
      example: {
        id: 1,
        fecha: '2026-05-10',
        jornada: 'Mañana',
        actividad: 'Práctica de Química',
        cantidadAlumnos: 30,
        comentarios: 'Necesito materiales para experimentos',
        estado: 'Pendiente',
        docente: { id: 1, nombre: 'Dr. Juan Pérez' },
        laboratorio: { id: 1, nombre: 'Laboratorio de Química 1' },
        pedidoRecursos: [
          {
            id: 1,
            cantidad: 5,
            recurso: {
              id: 1,
              nombre: 'Microscopio',
              tipo: { id: 1, nombre: 'equipo' },
            },
          },
          {
            id: 2,
            cantidad: 10,
            recurso: {
              id: 2,
              nombre: 'Balanza',
              tipo: { id: 1, nombre: 'equipo' },
            },
          },
          {
            id: 3,
            cantidad: 20,
            recurso: {
              id: 3,
              nombre: 'Tubos de ensayo',
              tipo: { id: 2, nombre: 'material' },
            },
          },
        ],
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Error de validación' })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiBody({
    schema: {
      type: 'object',
      example: {
        fecha: '2026-05-10',
        jornada: 'Mañana',
        actividad: 'Práctica de Química',
        cantidadAlumnos: 30,
        comentarios: 'Necesito materiales para experimentos',
        docenteId: 1,
        laboratorioId: 1,
        equipos: [
          { recursoId: 1, cantidad: 5 },
          { recursoId: 2, cantidad: 10 },
        ],
        materiales: [{ recursoId: 3, cantidad: 20 }],
        reactivos: [
          { recursoId: 4, cantidad: 15 },
          { recursoId: 5, cantidad: 8 },
        ],
      },
    },
  })
  create(@Body() createDto: CreatePedidoDto) {
    return this.pedidoService.create(createDto);
  }

  @Get()
  @ApiOperation({
    summary: 'Obtener todos los pedidos con paginación y filtros',
  })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiQuery({
    name: 'estado',
    required: false,
    type: String,
    example: 'Pendiente',
  })
  @ApiQuery({
    name: 'fecha',
    required: false,
    type: String,
    example: '2026-05-10',
  })
  @ApiQuery({ name: 'docenteId', required: false, type: Number, example: 1 })
  @ApiQuery({
    name: 'personalMantenimientoId',
    required: false,
    type: Number,
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de pedidos',
    schema: {
      type: 'object',
      example: {
        data: [
          {
            id: 1,
            fecha: '2026-05-10',
            jornada: 'Mañana',
            actividad: 'Práctica de Química',
            cantidadAlumnos: 30,
            comentarios: 'Necesito materiales para experimentos',
            estado: 'Pendiente',
            docente: { id: 1, nombre: 'Dr. Juan Pérez' },
            laboratorio: { id: 1, nombre: 'Laboratorio de Química 1' },
          },
        ],
        meta: { total: 50, page: 1, limit: 10, totalPages: 5 },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  findAll(@Query() query: QueryPedidoDto) {
    return this.pedidoService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un pedido por ID con todos sus recursos' })
  @ApiParam({ name: 'id', description: 'ID del pedido', type: Number })
  @ApiResponse({
    status: 200,
    description: 'Pedido encontrado',
    schema: {
      type: 'object',
      example: {
        id: 1,
        fecha: '2026-05-10',
        jornada: 'Mañana',
        actividad: 'Práctica de Química',
        cantidadAlumnos: 30,
        comentarios: 'Necesito materiales para experimentos',
        estado: 'Pendiente',
        docente: { id: 1, nombre: 'Dr. Juan Pérez' },
        laboratorio: { id: 1, nombre: 'Laboratorio de Química 1' },
        pedidoRecursos: [
          {
            id: 1,
            cantidad: 5,
            recurso: {
              id: 1,
              nombre: 'Microscopio',
              tipo: { id: 1, nombre: 'equipo' },
            },
          },
        ],
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 404, description: 'Pedido no encontrado' })
  findOne(@Param('id') id: string) {
    return this.pedidoService.findOne(+id);
  }

  @Get(':id/recursos-agrupados')
  @ApiOperation({ summary: 'Obtener pedido con recursos agrupados por tipo' })
  @ApiParam({ name: 'id', description: 'ID del pedido', type: Number })
  @ApiResponse({
    status: 200,
    description: 'Pedido con recursos agrupados',
    schema: {
      type: 'object',
      example: {
        id: 1,
        estado: 'En Curso',
        equipos: [{ recursoId: 1, nombre: 'Microscopio', cantidad: 2 }],
        materiales: [{ recursoId: 3, nombre: 'Tubos de ensayo', cantidad: 20 }],
        reactivos: [{ recursoId: 5, nombre: 'Cloruro de sodio', cantidad: 5 }],
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 404, description: 'Pedido no encontrado' })
  getRecursosAgrupados(@Param('id') id: string) {
    return this.pedidoService.getRecursosAgrupados(+id);
  }

  @Get(':id/stock-recursos')
  @ApiOperation({ summary: 'Obtener stock de todos los recursos del pedido' })
  @ApiParam({ name: 'id', description: 'ID del pedido', type: Number })
  @ApiQuery({
    name: 'edificioId',
    description: 'ID del edificio para filtrar stock (opcional)',
    required: false,
    type: Number,
  })
  @ApiResponse({
    status: 200,
    description: 'Stock de recursos del pedido',
    schema: {
      type: 'object',
      example: {
        pedidoId: 1,
        stockPorRecurso: [
          { recursoId: 5, cantidadActual: 50 },
          { recursoId: 10, cantidadActual: 30 },
        ],
      },
    },
  })
  @ApiResponse({ status: 400, description: 'PedidoId inválido (NaN)' })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 404, description: 'Pedido no encontrado' })
  getStockRecursos(
    @Param('id') id: string,
    @Query('edificioId') edificioId?: number,
  ) {
    return this.pedidoService.getStockRecursos(+id, edificioId);
  }

  @Get(':id/recursos-stock')
  @ApiOperation({
    summary: 'Obtener recursos del pedido con información de stock',
  })
  @ApiParam({ name: 'id', description: 'ID del pedido', type: Number })
  @ApiResponse({
    status: 200,
    description: 'Recursos del pedido con stock',
    schema: {
      type: 'object',
      example: {
        pedidoId: 1,
        recursos: [
          {
            recursoId: 5,
            nombre: 'Tubos de ensayo',
            tipo: 'material',
            cantidadSolicitada: 20,
            stockActual: 50,
            tipoMovimiento: 'desecho',
          },
        ],
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 404, description: 'Pedido no encontrado' })
  getRecursosStock(@Param('id') id: string) {
    return this.pedidoService.getRecursosConStock(+id);
  }

  @Get(':id/prevista-stock')
  @ApiOperation({
    summary: 'Obtener vista previa de movimientos de stock al aprobar',
  })
  @ApiParam({ name: 'id', description: 'ID del pedido', type: Number })
  @ApiResponse({
    status: 200,
    description: 'Vista previa de movimientos de stock',
    schema: {
      type: 'object',
      example: {
        pedidoId: 1,
        movimientos: [
          {
            recurso: 'Tubos de ensayo',
            cantidad: 20,
            tipo: 'material',
            accion: 'desecho',
          },
        ],
        resumen: { totalEquipos: 0, totalMateriales: 20, totalReactivos: 5 },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 404, description: 'Pedido no encontrado' })
  getPrevistaStock(@Param('id') id: string) {
    return this.pedidoService.getPrevistaStock(+id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Actualizar un pedido' })
  @ApiParam({ name: 'id', description: 'ID del pedido', type: Number })
  @ApiResponse({
    status: 200,
    description: 'Pedido actualizado',
    schema: {
      type: 'object',
      example: {
        id: 1,
        fecha: '2026-05-12',
        jornada: 'Tarde',
        actividad: 'Práctica de Física',
        cantidadAlumnos: 25,
        comentarios: 'Actualizado',
        estado: 'Pendiente',
        docente: { id: 1, nombre: 'Dr. Juan Pérez' },
        laboratorio: { id: 2, nombre: 'Laboratorio de Física 1' },
        pedidoRecursos: [
          {
            id: 1,
            cantidad: 2,
            recurso: {
              id: 3,
              nombre: 'Proyector',
              tipo: { id: 1, nombre: 'equipo' },
            },
          },
        ],
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Error de validación' })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 404, description: 'Pedido no encontrado' })
  @ApiBody({
    schema: {
      type: 'object',
      example: {
        fecha: '2026-05-12',
        jornada: 'Tarde',
        actividad: 'Práctica de Física',
        cantidadAlumnos: 25,
        comentarios: 'Actualizado',
        laboratorioId: 2,
        equipos: [{ recursoId: 3, cantidad: 2 }],
        materiales: [],
        reactivos: [],
      },
    },
  })
  update(@Param('id') id: string, @Body() updateDto: UpdatePedidoDto) {
    return this.pedidoService.update(+id, updateDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Eliminar un pedido' })
  @ApiParam({ name: 'id', description: 'ID del pedido', type: Number })
  @ApiResponse({ status: 204, description: 'Pedido eliminado' })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 404, description: 'Pedido no encontrado' })
  delete(@Param('id') id: string) {
    return this.pedidoService.delete(+id);
  }

  @Patch(':id/estado')
  @ApiOperation({
    summary: 'Cambiar el estado de un pedido con validación de transiciones',
  })
  @ApiParam({ name: 'id', description: 'ID del pedido', type: Number })
  @ApiResponse({ status: 200, description: 'Estado actualizado' })
  @ApiResponse({ status: 400, description: 'Transición no válida' })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 404, description: 'Pedido no encontrado' })
  @ApiBody({
    schema: {
      type: 'object',
      example: {
        estado: 'En Curso',
      },
    },
  })
  updateEstado(
    @Param('id') id: string,
    @Body() updateDto: UpdateEstadoPedidoDto,
  ) {
    return this.pedidoService.updateEstado(+id, updateDto.estado);
  }

  @Put(':id/evaluacion/laboratorio')
  @ApiOperation({
    summary: 'Actualizar el laboratorio asignado en la evaluación',
  })
  @ApiParam({ name: 'id', description: 'ID del pedido', type: Number })
  @ApiResponse({ status: 200, description: 'Laboratorio actualizado' })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({
    status: 404,
    description: 'Pedido o laboratorio no encontrado',
  })
  @ApiBody({
    schema: {
      type: 'object',
      example: {
        laboratorioId: 2,
      },
    },
  })
  updateLaboratorio(
    @Param('id') id: string,
    @Body() updateDto: UpdateLaboratorioEvaluacionDto,
  ) {
    return this.pedidoService.updateLaboratorio(+id, updateDto.laboratorioId);
  }

  @Put(':id/evaluacion/equipos/:recursoId')
  @ApiOperation({
    summary: 'Actualizar cantidad de un equipo en la evaluación',
  })
  @ApiParam({ name: 'id', description: 'ID del pedido', type: Number })
  @ApiParam({ name: 'recursoId', description: 'ID del recurso (equipo)' })
  @ApiResponse({ status: 200, description: 'Cantidad actualizada' })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 404, description: 'Pedido o recurso no encontrado' })
  @ApiBody({
    schema: {
      type: 'object',
      example: {
        cantidad: 5,
      },
    },
  })
  updateCantidadEquipo(
    @Param('id') id: string,
    @Param('recursoId') recursoId: string,
    @Body() updateDto: UpdateCantidadRecursoDto,
  ) {
    return this.pedidoService.updateCantidadRecurso(
      +id,
      +recursoId,
      updateDto.cantidad,
      'equipo',
    );
  }

  @Put(':id/evaluacion/materiales/:recursoId')
  @ApiOperation({
    summary: 'Actualizar cantidad de un material en la evaluación',
  })
  @ApiParam({ name: 'id', description: 'ID del pedido', type: Number })
  @ApiParam({ name: 'recursoId', description: 'ID del recurso (material)' })
  @ApiResponse({ status: 200, description: 'Cantidad actualizada' })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 404, description: 'Pedido o recurso no encontrado' })
  @ApiBody({
    schema: {
      type: 'object',
      example: {
        cantidad: 10,
      },
    },
  })
  updateCantidadMaterial(
    @Param('id') id: string,
    @Param('recursoId') recursoId: string,
    @Body() updateDto: UpdateCantidadRecursoDto,
  ) {
    return this.pedidoService.updateCantidadRecurso(
      +id,
      +recursoId,
      updateDto.cantidad,
      'material',
    );
  }

  @Put(':id/evaluacion/reactivos/:recursoId')
  @ApiOperation({
    summary: 'Actualizar cantidad de un reactivo en la evaluación',
  })
  @ApiParam({ name: 'id', description: 'ID del pedido', type: Number })
  @ApiParam({ name: 'recursoId', description: 'ID del recurso (reactivo)' })
  @ApiResponse({ status: 200, description: 'Cantidad actualizada' })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 404, description: 'Pedido o recurso no encontrado' })
  @ApiBody({
    schema: {
      type: 'object',
      example: {
        cantidad: 3,
      },
    },
  })
  updateCantidadReactivo(
    @Param('id') id: string,
    @Param('recursoId') recursoId: string,
    @Body() updateDto: UpdateCantidadRecursoDto,
  ) {
    return this.pedidoService.updateCantidadRecurso(
      +id,
      +recursoId,
      updateDto.cantidad,
      'reactivo',
    );
  }

  @Post(':id/evaluacion/equipos')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Agregar un equipo al pedido en evaluación' })
  @ApiParam({ name: 'id', description: 'ID del pedido', type: Number })
  @ApiResponse({ status: 201, description: 'Equipo agregado' })
  @ApiResponse({
    status: 400,
    description: 'Error de validación o recurso duplicado',
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 404, description: 'Pedido o recurso no encontrado' })
  @ApiBody({ type: AgregarRecursoEvaluacionDto })
  agregarEquipo(
    @Param('id') id: string,
    @Body() dto: AgregarRecursoEvaluacionDto,
  ) {
    return this.pedidoService.agregarRecursoToPedido(
      +id,
      dto.recursoId,
      dto.cantidad,
      'equipo',
    );
  }

  @Post(':id/evaluacion/materiales')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Agregar un material al pedido en evaluación' })
  @ApiParam({ name: 'id', description: 'ID del pedido', type: Number })
  @ApiResponse({ status: 201, description: 'Material agregado' })
  @ApiResponse({
    status: 400,
    description: 'Error de validación o recurso duplicado',
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 404, description: 'Pedido o recurso no encontrado' })
  @ApiBody({ type: AgregarRecursoEvaluacionDto })
  agregarMaterial(
    @Param('id') id: string,
    @Body() dto: AgregarRecursoEvaluacionDto,
  ) {
    return this.pedidoService.agregarRecursoToPedido(
      +id,
      dto.recursoId,
      dto.cantidad,
      'material',
    );
  }

  @Post(':id/evaluacion/reactivos')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Agregar un reactivo al pedido en evaluación' })
  @ApiParam({ name: 'id', description: 'ID del pedido', type: Number })
  @ApiResponse({ status: 201, description: 'Reactivo agregado' })
  @ApiResponse({
    status: 400,
    description: 'Error de validación o recurso duplicado',
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 404, description: 'Pedido o recurso no encontrado' })
  @ApiBody({ type: AgregarRecursoEvaluacionDto })
  agregarReactivo(
    @Param('id') id: string,
    @Body() dto: AgregarRecursoEvaluacionDto,
  ) {
    return this.pedidoService.agregarRecursoToPedido(
      +id,
      dto.recursoId,
      dto.cantidad,
      'reactivo',
    );
  }

  @Delete(':id/evaluacion/equipos/:recursoId')
  @ApiOperation({ summary: 'Eliminar un equipo del pedido en evaluación' })
  @ApiParam({ name: 'id', description: 'ID del pedido', type: Number })
  @ApiParam({ name: 'recursoId', description: 'ID del recurso (equipo)' })
  @ApiResponse({ status: 200, description: 'Equipo eliminado' })
  @ApiResponse({ status: 400, description: 'Tipo de recurso no válido' })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 404, description: 'Pedido o recurso no encontrado' })
  eliminarEquipo(
    @Param('id') id: string,
    @Param('recursoId') recursoId: string,
  ) {
    return this.pedidoService.eliminarRecurso(+id, +recursoId, 'equipo');
  }

  @Delete(':id/evaluacion/materiales/:recursoId')
  @ApiOperation({ summary: 'Eliminar un material del pedido en evaluación' })
  @ApiParam({ name: 'id', description: 'ID del pedido', type: Number })
  @ApiParam({ name: 'recursoId', description: 'ID del recurso (material)' })
  @ApiResponse({ status: 200, description: 'Material eliminado' })
  @ApiResponse({ status: 400, description: 'Tipo de recurso no válido' })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 404, description: 'Pedido o recurso no encontrado' })
  eliminarMaterial(
    @Param('id') id: string,
    @Param('recursoId') recursoId: string,
  ) {
    return this.pedidoService.eliminarRecurso(+id, +recursoId, 'material');
  }

  @Delete(':id/evaluacion/reactivos/:recursoId')
  @ApiOperation({ summary: 'Eliminar un reactivo del pedido en evaluación' })
  @ApiParam({ name: 'id', description: 'ID del pedido', type: Number })
  @ApiParam({ name: 'recursoId', description: 'ID del recurso (reactivo)' })
  @ApiResponse({ status: 200, description: 'Reactivo eliminado' })
  @ApiResponse({ status: 400, description: 'Tipo de recurso no válido' })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 404, description: 'Pedido o recurso no encontrado' })
  eliminarReactivo(
    @Param('id') id: string,
    @Param('recursoId') recursoId: string,
  ) {
    return this.pedidoService.eliminarRecurso(+id, +recursoId, 'reactivo');
  }

  @Put(':id/evaluacion/justificacion')
  @ApiOperation({ summary: 'Guardar justificación de la evaluación' })
  @ApiParam({ name: 'id', description: 'ID del pedido', type: Number })
  @ApiResponse({ status: 200, description: 'Justificación guardada' })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 404, description: 'Pedido no encontrado' })
  @ApiBody({
    schema: {
      type: 'object',
      example: {
        justificacion:
          'El laboratorio no tiene capacidad suficiente para 30 alumnos',
      },
    },
  })
  updateJustificacion(
    @Param('id') id: string,
    @Body() updateDto: UpdateJustificacionDto,
  ) {
    return this.pedidoService.updateJustificacion(
      +id,
      updateDto.justificacion || '',
    );
  }

  @Post(':id/aprobar')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary:
      'Aprobar el pedido, asignar personal de mantenimiento y actualizar stock automáticamente',
  })
  @ApiParam({ name: 'id', description: 'ID del pedido', type: Number })
  @ApiBody({ type: AprobarPedidoDto })
  @ApiResponse({
    status: 200,
    description: 'Pedido aprobado exitosamente',
    schema: {
      type: 'object',
      example: {
        id: 1,
        estado: 'Aceptado',
        actividad: 'Práctica de Química',
        fecha: '2024-03-15',
        jornada: 'Mañana',
        laboratorio: { id: 1, nombre: 'Lab 101' },
        pedidoRecursos: [],
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Pedido no está en estado "En Curso" o stock insuficiente',
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 404, description: 'Pedido no encontrado' })
  aprobar(@Param('id') id: string, @Body() dto: AprobarPedidoDto) {
    return this.pedidoService.aprobar(+id, dto.personalMantenimientoId);
  }

  @Post(':id/rechazar')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Rechazar el pedido con justificación' })
  @ApiParam({ name: 'id', description: 'ID del pedido', type: Number })
  @ApiResponse({
    status: 200,
    description: 'Pedido rechazado exitosamente',
    schema: {
      type: 'object',
      example: {
        id: 1,
        estado: 'Rechazado',
        justificacion: 'No hay disponibilidad de reactivos necesarios',
        actividad: 'Práctica de Química',
        fecha: '2024-03-15',
        jornada: 'Mañana',
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Justificación requerida o estado no válido',
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 404, description: 'Pedido no encontrado' })
  @ApiBody({
    schema: {
      type: 'object',
      example: {
        justificacion: 'No hay disponibilidad de reactivos necesarios',
      },
    },
  })
  rechazar(@Param('id') id: string, @Body() body: { justificacion: string }) {
    return this.pedidoService.rechazar(+id, body.justificacion);
  }

  @Post(':id/reportar-problema')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary:
      'Reportar un problema en un pedido aprobado y revertirlo a Pendiente',
  })
  @ApiResponse({
    status: 200,
    description: 'Problema reportado exitosamente',
    schema: {
      type: 'object',
      example: {
        id: 1,
        estado: 'Pendiente',
        actividad: 'Práctica de Química',
        fecha: '2024-03-15',
        jornada: 'Mañana',
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Pedido no está en estado "Aceptado" o descripción inválida',
  })
  @ApiResponse({ status: 404, description: 'Pedido no encontrado' })
  @ApiBody({
    schema: {
      type: 'object',
      example: {
        descripcion: 'El microscopio principal no funcionaba correctamente',
      },
    },
  })
  reportarProblema(
    @Param('id') id: string,
    @Body() body: { descripcion: string },
  ) {
    return this.pedidoService.reportarProblema(+id, body.descripcion);
  }

  @Post(':id/validar-disponibilidad')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Validar disponibilidad de recursos antes de aprobar el pedido',
  })
  @ApiParam({ name: 'id', description: 'ID del pedido', type: Number })
  @ApiResponse({
    status: 200,
    description: 'Validación de disponibilidad',
    schema: {
      type: 'object',
      example: {
        valido: true,
        conflictos: [],
        recursosInsuficientes: [],
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Pedido no está en estado "En Curso"',
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 404, description: 'Pedido no encontrado' })
  @ApiBody({
    schema: {
      type: 'object',
      example: {
        laboratorioId: 1,
        fecha: '2026-05-15',
        jornada: 'Mañana',
      },
    },
  })
  validarDisponibilidad(
    @Param('id') id: string,
    @Body() dto: ValidarDisponibilidadDto,
  ) {
    return this.pedidoService.validarDisponibilidad(
      +id,
      dto.laboratorioId,
      dto.fecha,
      dto.jornada,
    );
  }
}
