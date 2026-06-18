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
import { Recurso } from '../recurso/recurso.entity';
import { Laboratorio } from '../laboratorio/laboratorio.entity';
import { ReservaEquipo } from '../reserva/entities/reserva-equipo.entity';

export enum EstadoEquipo {
  DISPONIBLE = 'disponible',
  MANTENIMIENTO = 'mantenimiento',
  FUERA_SERVICIO = 'fuera_servicio',
}

@Entity('equipo')
export class Equipo {
  @ApiProperty({ description: 'ID del equipo' })
  @PrimaryGeneratedColumn()
  id!: number;

  @ApiProperty({ description: 'ID del recurso asociado' })
  @Column()
  recursoId!: number;

  @ApiProperty({ description: 'Estado del equipo', enum: EstadoEquipo })
  @Column({ length: 20, default: EstadoEquipo.DISPONIBLE })
  estado!: EstadoEquipo;

  @ApiProperty({
    description: 'ID del laboratorio donde está asignado',
    required: false,
  })
  @Column({ nullable: true })
  laboratorioId?: number;

  @ApiProperty({
    description: 'Indica si el equipo puede moverse entre laboratorios',
    required: false,
  })
  @Column({ default: true })
  esMovible!: boolean;

  @ApiProperty({
    description: 'Cantidad total de usos del equipo',
    example: 10,
  })
  @Column()
  cantidadUsos!: number;

  @ApiProperty({ description: 'Usos restantes del equipo', example: 10 })
  @Column()
  usosRestantes!: number;

  @ManyToOne(() => Recurso, (recurso) => recurso.equipos)
  @JoinColumn({ name: 'recursoId' })
  recurso!: Recurso;

  @ManyToOne(() => Laboratorio, (laboratorio) => laboratorio.equipos)
  @JoinColumn({ name: 'laboratorioId' })
  laboratorio?: Laboratorio;

  @OneToMany(() => ReservaEquipo, (reserva) => reserva.equipo)
  reservasEquipo!: ReservaEquipo[];

  @DeleteDateColumn({ nullable: true })
  deletedAt?: Date;
}
