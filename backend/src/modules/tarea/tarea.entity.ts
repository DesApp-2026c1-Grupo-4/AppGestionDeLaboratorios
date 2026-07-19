import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Pedido } from '../pedido/pedido.entity';
import { Recurso } from '../recurso/recurso.entity';

export enum EstadoTarea {
  PENDIENTE = 'pendiente',
  COMPLETADA = 'completada',
}

@Entity('tarea')
export class Tarea {
  @ApiProperty({ description: 'ID único de la tarea' })
  @PrimaryGeneratedColumn()
  id!: number;

  @ApiProperty({ description: 'ID del pedido asociado' })
  @Column()
  pedidoId!: number;

  @ApiProperty({
    description: 'Descripción de la tarea',
    example: 'Preparar solución de ácido salicílico (50 mL)',
  })
  @Column({ length: 300 })
  descripcion!: string;

  @ApiProperty({
    description: 'Estado de la tarea',
    enum: EstadoTarea,
    example: 'pendiente',
  })
  @Column({ length: 20, default: EstadoTarea.PENDIENTE })
  estado!: string;

  @ApiProperty({
    description: 'Fecha de creación',
    example: '2026-05-01T09:00:00.000Z',
  })
  @CreateDateColumn()
  creadoEn!: Date;

  @ApiProperty({
    description: 'Fecha de actualización',
    example: '2026-05-01T10:30:00.000Z',
  })
  @UpdateDateColumn()
  actualizadoEn!: Date;

  @ApiProperty({
    description: 'Tipo de tarea: pre-clase o post-clase',
    enum: ['pre-clase', 'post-clase'],
    example: 'pre-clase',
  })
  @Column({
    type: 'enum',
    enum: ['pre-clase', 'post-clase'],
    default: 'pre-clase',
  })
  tipo!: string;

  @ApiProperty({
    description: 'ID del recurso asociado (solo para tareas de equipo)',
    required: false,
  })
  @Column({ nullable: true })
  recursoId?: number;

  @ApiProperty({
    description:
      'ID del laboratorio asociado a la tarea (para filtrar equipos)',
    required: false,
  })
  @Column({ nullable: true })
  laboratorioId?: number;

  @ManyToOne(() => Pedido, (pedido) => pedido.tareas)
  @JoinColumn({ name: 'pedidoId' })
  pedido!: Pedido;

  @ManyToOne(() => Recurso, { nullable: true })
  @JoinColumn({ name: 'recursoId' })
  recurso?: Recurso;

  @DeleteDateColumn({ nullable: true })
  deletedAt?: Date;
}
