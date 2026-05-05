import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Pedido } from '../pedido/pedido.entity';

export enum TipoCambio {
  CREACION = 'creacion',
  INICIO_EVALUACION = 'inicio_evaluacion',
  CAMBIO_ESTADO = 'cambio_estado',
  CAMBIO_LABORATORIO = 'cambio_laboratorio',
  CAMBIO_RECURSOS = 'cambio_recursos',
  EVALUACION = 'evaluacion',
  RECHAZO = 'rechazo',
  COMENTARIO = 'comentario',
  CREACION_TAREA = 'creacion_tarea',
  CAMBIO_ESTADO_TAREA = 'cambio_estado_tarea',
  ELIMINACION_TAREA = 'eliminacion_tarea',
}

@Entity('historial_pedido')
export class HistorialPedido {
  @ApiProperty({ description: 'ID único del registro de historial' })
  @PrimaryGeneratedColumn()
  id!: number;

  @ApiProperty({ description: 'ID del pedido asociado' })
  @Column()
  pedidoId!: number;

  @ApiProperty({ description: 'Fecha del cambio', example: '2026-05-01T09:00:00Z' })
  @CreateDateColumn()
  fecha!: Date;

  @ApiProperty({ description: 'Tipo de cambio realizado', enum: TipoCambio, example: 'creacion' })
  @Column({ length: 30 })
  tipoCambio!: string;

  @ApiProperty({ description: 'Descripción del cambio', example: 'Pedido creado por Dr. Carlos Ramírez.' })
  @Column({ length: 500 })
  descripcion!: string;

  @ManyToOne(() => Pedido, (pedido) => pedido.historial)
  @JoinColumn({ name: 'pedidoId' })
  pedido!: Pedido;
}