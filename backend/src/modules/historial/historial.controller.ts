import { Controller, Get, Param, NotFoundException } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { HistorialService } from './historial.service';
import { Pedido } from '../pedido/pedido.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@ApiTags('Historial')
@ApiBearerAuth('JWT-auth')
@Controller('historial')
export class HistorialController {
  constructor(
    private readonly historialService: HistorialService,
    @InjectRepository(Pedido)
    private readonly pedidoRepository: Repository<Pedido>,
  ) {}

  @Get('pedido/:pedidoId')
  @ApiOperation({ summary: 'Obtener el historial completo de un pedido' })
  @ApiParam({ name: 'pedidoId', description: 'ID del pedido', type: Number })
  @ApiResponse({
    status: 200,
    description: 'Lista de historial del pedido',
    schema: {
      type: 'array',
      example: [
        {
          id: 1,
          pedidoId: 42,
          fecha: '2026-05-01T09:00:00.000Z',
          tipoCambio: 'creacion',
          descripcion: 'Pedido creado por Dr. Carlos Ramírez.',
        },
        {
          id: 2,
          pedidoId: 42,
          fecha: '2026-05-02T11:15:00.000Z',
          tipoCambio: 'cambio_recursos',
          descripcion:
            'Recursos actualizados: se agregaron 2 microscopios ópticos y 25 portaobjetos.',
        },
      ],
    },
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado - Token JWT inválido o expirado',
  })
  @ApiResponse({ status: 404, description: 'Pedido no encontrado' })
  async obtenerPorPedido(@Param('pedidoId') pedidoId: string) {
    const pedido = await this.pedidoRepository.findOneBy({ id: +pedidoId });
    if (!pedido) {
      throw new NotFoundException(`Pedido con ID ${pedidoId} no encontrado`);
    }

    return this.historialService.obtenerPorPedidoConDetalles(+pedidoId);
  }
}
