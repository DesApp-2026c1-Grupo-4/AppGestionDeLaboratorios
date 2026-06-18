import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  DeleteDateColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Edificio } from '../edificio/edificio.entity';
import { Pedido } from '../pedido/pedido.entity';
import { Equipo } from '../equipo/equipo.entity';
import { ReservaLaboratorio } from '../reserva/entities/reserva-laboratorio.entity';

@Entity('laboratorio')
export class Laboratorio {
  @ApiProperty({ description: 'ID del laboratorio' })
  @PrimaryGeneratedColumn()
  id!: number;

  @ApiProperty({ description: 'Nombre del laboratorio' })
  @Column({ length: 255 })
  nombre!: string;

  @ApiProperty({ description: 'Capacidad del laboratorio' })
  @Column({ default: 30 })
  capacidad!: number;

  @ApiProperty({ description: 'ID del edificio' })
  @Column({ nullable: true })
  edificioId?: number;

  @ManyToOne(() => Edificio, (edificio) => edificio.laboratorios)
  @JoinColumn({ name: 'edificioId' })
  edificio!: Edificio;

  @OneToMany(() => Pedido, (pedido) => pedido.laboratorio)
  pedidos!: Pedido[];

  @OneToMany(() => Equipo, (equipo) => equipo.laboratorio)
  equipos!: Equipo[];

  @OneToMany(() => ReservaLaboratorio, (reserva) => reserva.laboratorio)
  reservasLaboratorio!: ReservaLaboratorio[];

  @DeleteDateColumn({ nullable: true })
  deletedAt?: Date;
}
