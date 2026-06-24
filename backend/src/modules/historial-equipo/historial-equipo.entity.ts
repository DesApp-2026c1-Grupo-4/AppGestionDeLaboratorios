import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Unique,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Equipo, EstadoEquipo } from '../equipo/equipo.entity';
import { Pedido } from '../pedido/pedido.entity';

@Entity('historial_equipos')
@Unique(['tipo', 'pedidoId', 'equipoId'])
export class EquipoHistorial {
  @ApiProperty({ description: 'ID del registro de historial' })
  @PrimaryGeneratedColumn()
  id!: number;

  @ApiProperty({ description: 'ID del equipo' })
  @Column()
  equipoId!: number;

  @ApiProperty({
    description: 'ID del pedido (nullable para cambios automáticos)',
    required: false,
  })
  @Column({ nullable: true })
  pedidoId?: number;

  @ApiProperty({ description: 'Nuevo estado del equipo', enum: EstadoEquipo })
  @Column({ length: 20 })
  estadoNuevo!: string;

  @ApiProperty({
    description: 'Tipo de cambio',
    enum: ['uso', 'desperfecto', 'mantenimiento', 'arreglo', 'ingreso'],
  })
  @Column({ length: 20, nullable: true })
  tipo?: 'uso' | 'desperfecto' | 'mantenimiento' | 'arreglo' | 'ingreso' | 'cambio_laboratorio';

  @ApiProperty({
    description: 'Comentario opcional sobre el cambio de estado',
    required: false,
  })
  @Column({ type: 'text', nullable: true })
  comentario?: string | null;

  @ApiProperty({
    description: 'Usos restantes del equipo al momento del cambio',
    required: false,
  })
  @Column({ nullable: true })
  usosRestantes?: number;

  @ApiProperty({ description: 'Fecha de creación' })
  @CreateDateColumn()
  createdAt!: Date;

  @ApiProperty({ description: 'Fecha de última actualización' })
  @UpdateDateColumn()
  updatedAt!: Date;

  @ManyToOne(() => Equipo, (equipo) => equipo.id)
  @JoinColumn({ name: 'equipoId' })
  equipo!: Equipo;

  @ManyToOne(() => Pedido, (pedido) => pedido.id)
  @JoinColumn({ name: 'pedidoId' })
  pedido?: Pedido;
}
