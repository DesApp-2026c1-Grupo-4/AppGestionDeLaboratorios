import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Pedido } from '../../pedido/pedido.entity';
import { Recurso } from '../../recurso/recurso.entity';

@Entity('reserva_recurso')
export class ReservaRecurso {
  @ApiProperty({ description: 'ID de la reserva de recurso' })
  @PrimaryGeneratedColumn()
  id!: number;

  @ApiProperty({ description: 'ID del pedido' })
  @Column()
  pedidoId!: number;

  @ApiProperty({ description: 'ID del recurso' })
  @Column()
  recursoId!: number;

  @ApiProperty({ description: 'Cantidad reservada' })
  @Column({ type: 'decimal', precision: 10, scale: 3 })
  cantidad!: number;

  @ApiProperty({ description: 'Fecha de la reserva' })
  @Column({ type: 'date' })
  fecha!: string;

  @ApiProperty({ description: 'Jornada de la reserva (Mañana/Tarde/Noche)' })
  @Column({ length: 16 })
  jornada!: string;

  @ManyToOne(() => Pedido, (pedido) => pedido.reservasRecurso)
  @JoinColumn({ name: 'pedidoId' })
  pedido!: Pedido;

  @ManyToOne(() => Recurso, (recurso) => recurso.reservasRecurso)
  @JoinColumn({ name: 'recursoId' })
  recurso!: Recurso;
}
