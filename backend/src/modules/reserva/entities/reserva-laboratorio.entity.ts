import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Pedido } from '../../pedido/pedido.entity';
import { Laboratorio } from '../../laboratorio/laboratorio.entity';

@Entity('reserva_laboratorio')
export class ReservaLaboratorio {
  @ApiProperty({ description: 'ID de la reserva de laboratorio' })
  @PrimaryGeneratedColumn()
  id!: number;

  @ApiProperty({ description: 'ID del pedido' })
  @Column()
  pedidoId!: number;

  @ApiProperty({ description: 'ID del laboratorio' })
  @Column()
  laboratorioId!: number;

  @ApiProperty({ description: 'Fecha de la reserva', example: '2026-05-15' })
  @Column({ type: 'date' })
  fecha!: string;

  @ApiProperty({ description: 'Jornada de la reserva', example: 'Mañana' })
  @Column({ length: 20 })
  jornada!: string;

  @ApiProperty({ description: 'Hora de inicio', example: '08:00:00' })
  @Column({ length: 8 })
  horaInicio!: string;

  @ApiProperty({ description: 'Hora de fin', example: '12:00:00' })
  @Column({ length: 8 })
  horaFin!: string;

  @ManyToOne(() => Pedido, (pedido) => pedido.reservasLaboratorio)
  @JoinColumn({ name: 'pedidoId' })
  pedido!: Pedido;

  @ManyToOne(() => Laboratorio, (laboratorio) => laboratorio.reservasLaboratorio)
  @JoinColumn({ name: 'laboratorioId' })
  laboratorio!: Laboratorio;
}