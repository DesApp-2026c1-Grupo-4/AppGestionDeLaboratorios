import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, JoinColumn, DeleteDateColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { TipoRecurso } from '../tipo-recurso/tipo-recurso.entity';
import { Edificio } from '../edificio/edificio.entity';
import { Equipo } from '../equipo/equipo.entity';
import { ReservaRecurso } from '../reserva/entities/reserva-recurso.entity';

@Entity('recurso')
export class Recurso {
  @ApiProperty({ description: 'ID del recurso' })
  @PrimaryGeneratedColumn()
  id!: number;

  @ApiProperty({ description: 'Nombre del recurso' })
  @Column({ length: 255 })
  nombre!: string;

  @ApiProperty({ description: 'ID del tipo de recurso' })
  @Column()
  tipoId!: number;

  @ApiProperty({ description: 'ID del edificio donde está guardado' })
  @Column({ nullable: true })
  edificioId?: number;

  @ApiProperty({ description: 'Indica si requiere preparación previa', required: false })
  @Column({ default: false })
  requierePreparacion!: boolean;

  @ApiProperty({ description: 'Unidad de medida', required: false })
  @Column({ length: 20, default: 'unidades' })
  unidad!: string;

  @ApiProperty({ description: 'Indica si el recurso es reutilizable (no se descarta al usarse)', required: false, default: true })
  @Column({ default: true })
  esReutilizable!: boolean;

  @ManyToOne(() => TipoRecurso, (tipoRecurso) => tipoRecurso.recursos)
  @JoinColumn({ name: 'tipoId' })
  tipo!: TipoRecurso;

  @ManyToOne(() => Edificio, (edificio) => edificio.recursos)
  @JoinColumn({ name: 'edificioId' })
  edificio!: Edificio;

  @OneToMany(() => Equipo, (equipo) => equipo.recurso)
  equipos!: Equipo[];

  @OneToMany(() => ReservaRecurso, (reserva) => reserva.recurso)
  reservasRecurso!: ReservaRecurso[];

  @DeleteDateColumn({ nullable: true })
  deletedAt?: Date;
}