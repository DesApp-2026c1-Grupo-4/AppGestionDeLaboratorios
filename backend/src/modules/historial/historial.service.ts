import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { HistorialPedido, TipoCambio } from './historial-pedido.entity';

@Injectable()
export class HistorialService {
  constructor(
    @InjectRepository(HistorialPedido)
    private readonly historialRepository: Repository<HistorialPedido>,
  ) {}

  async registrarCambio(
    pedidoId: number,
    tipoCambio: TipoCambio,
    descripcion: string,
  ): Promise<HistorialPedido> {
    const historial = this.historialRepository.create({
      pedidoId,
      tipoCambio,
      descripcion,
    });

    return this.historialRepository.save(historial);
  }

  async obtenerPorPedido(pedidoId: number): Promise<HistorialPedido[]> {
    return this.historialRepository.find({
      where: { pedidoId },
      order: { fecha: 'DESC' },
    });
  }

  async obtenerPorPedidoConDetalles(pedidoId: number): Promise<any[]> {
    const historial = await this.historialRepository.find({
      where: { pedidoId },
      order: { fecha: 'DESC' },
    });

    return historial.map((h) => ({
      id: h.id,
      pedidoId: h.pedidoId,
      fecha: h.fecha.toISOString(),
      tipoCambio: h.tipoCambio,
      descripcion: h.descripcion,
    }));
  }
}
