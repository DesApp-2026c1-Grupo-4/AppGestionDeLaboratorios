import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Pedido } from '../pedido/pedido.entity';
import { Recurso } from '../recurso/recurso.entity';

@Entity('pedido_recurso')
export class PedidoRecurso {
  @ApiProperty({ description: 'ID de la relación pedido-recurso' })
  @PrimaryGeneratedColumn()
  id!: number;

  @ApiProperty({ description: 'ID del pedido' })
  @Column()
  pedidoId!: number;

  @ApiProperty({ description: 'ID del recurso' })
  @Column()
  recursoId!: number;

  @ApiProperty({
    description:
      'ID del tipo de recurso (para filtrar: 1=equipo, 2=material, 3=reactivo)',
  })
  @Column()
  tipoId!: number;

  @ApiProperty({ description: 'Cantidad solicitada del recurso', example: 5 })
  @Column({ type: 'decimal', precision: 10, scale: 3 })
  cantidad!: number;

  @ManyToOne(() => Pedido, (pedido) => pedido.pedidoRecursos, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'pedidoId' })
  pedido!: Pedido;

  @ManyToOne(() => Recurso, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'recursoId' })
  recurso!: Recurso;
}
