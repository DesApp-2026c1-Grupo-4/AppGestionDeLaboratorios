import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Pedido } from '../pedido/pedido.entity';

export enum EventoPedido {
  CREACION = 'creacion',
  CAMBIO_ESTADO_PENDIENTE = 'cambio_estado_pendiente',
  CAMBIO_ESTADO_EN_CURSO = 'cambio_estado_en_curso',
  CAMBIO_ESTADO_ACEPTADO = 'cambio_estado_aceptado',
  CAMBIO_ESTADO_RECHAZADO = 'cambio_estado_rechazado',
  CAMBIO_LABORATORIO = 'cambio_laboratorio',
  CAMBIO_RECURSOS = 'cambio_recursos',
  EDICION = 'edicion',
  REPORTE_PROBLEMA = 'reporte_problema',
}

export enum EventoTarea {
  CREACION = 'creacion_tarea',
  CAMBIO_ESTADO = 'cambio_estado_tarea',
  ELIMINACION = 'eliminacion_tarea',
}

export type TipoCambio = EventoPedido | EventoTarea;

@Entity('historial_pedido')
export class HistorialPedido {
  @ApiProperty({ description: 'ID único del registro de historial' })
  @PrimaryGeneratedColumn()
  id!: number;

  @ApiProperty({ description: 'ID del pedido asociado' })
  @Column()
  pedidoId!: number;

  @ApiProperty({
    description: 'Fecha del cambio',
    example: '2026-05-01T09:00:00Z',
  })
  @CreateDateColumn()
  fecha!: Date;

  @ApiProperty({
    description: 'Tipo de cambio realizado',
    enum: [
      ...Object.values(EventoPedido),
      ...Object.values(EventoTarea),
    ] as const,
    example: 'creacion',
  })
  @Column({ length: 30 })
  tipoCambio!: string;

  @ApiProperty({
    description: 'Descripción del cambio',
    example: 'Pedido creado por Dr. Carlos Ramírez.',
  })
  @Column({ length: 500 })
  descripcion!: string;

  @ManyToOne(() => Pedido, (pedido) => pedido.historial)
  @JoinColumn({ name: 'pedidoId' })
  pedido!: Pedido;
}
