import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Pedido } from '../../pedido/pedido.entity';
import { Equipo } from '../../equipo/equipo.entity';

@Entity('reserva_equipo')
export class ReservaEquipo {
  @ApiProperty({ description: 'ID de la reserva de equipo' })
  @PrimaryGeneratedColumn()
  id!: number;

  @ApiProperty({ description: 'ID del pedido' })
  @Column()
  pedidoId!: number;

  @ApiProperty({ description: 'ID del equipo' })
  @Column()
  equipoId!: number;

  @ApiProperty({ description: 'Fecha de la reserva' })
  @Column({ type: 'date' })
  fecha!: string;

  @ApiProperty({ description: 'Jornada de la reserva (Mañana/Tarde/Noche)' })
  @Column({ length: 16 })
  jornada!: string;

  @ManyToOne(() => Pedido, (pedido) => pedido.reservasEquipo)
  @JoinColumn({ name: 'pedidoId' })
  pedido!: Pedido;

  @ManyToOne(() => Equipo, (equipo) => equipo.reservasEquipo)
  @JoinColumn({ name: 'equipoId' })
  equipo!: Equipo;
}
