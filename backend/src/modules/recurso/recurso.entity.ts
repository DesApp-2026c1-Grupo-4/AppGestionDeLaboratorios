import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  DeleteDateColumn,
  Index,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { TipoRecurso } from '../tipo-recurso/tipo-recurso.entity';
import { Equipo } from '../equipo/equipo.entity';
import { ReservaRecurso } from '../reserva/entities/reserva-recurso.entity';
import { ReactivoSustancia } from '../reactivo-sustancia/reactivo-sustancia.entity';

@Index('IDX_recurso_nombre_unique', ['nombre'], {
  unique: true,
  where: '"deletedAt" IS NULL',
})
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

  @ApiProperty({
    description: 'Indica si requiere preparación previa',
    required: false,
  })
  @Column({ default: false })
  requierePreparacion!: boolean;

  @ApiProperty({ description: 'Unidad de medida', required: false })
  @Column({ length: 20, default: 'unidades' })
  unidad!: string;

  @ApiProperty({
    description:
      'Indica si el recurso es reutilizable (no se descarta al usarse)',
    required: false,
    default: true,
  })
  @Column({ default: true })
  esReutilizable!: boolean;

  @ManyToOne(() => TipoRecurso, (tipoRecurso) => tipoRecurso.recursos)
  @JoinColumn({ name: 'tipoId' })
  tipo!: TipoRecurso;

  @OneToMany(() => Equipo, (equipo) => equipo.recurso)
  equipos!: Equipo[];

  @OneToMany(() => ReservaRecurso, (reserva) => reserva.recurso)
  reservasRecurso!: ReservaRecurso[];

  @OneToMany(() => ReactivoSustancia, (rs) => rs.reactivo)
  reactivoSustancias!: ReactivoSustancia[];

  @OneToMany(() => ReactivoSustancia, (rs) => rs.sustancia)
  sustanciaReactivos!: ReactivoSustancia[];

  @DeleteDateColumn({ nullable: true })
  deletedAt?: Date;
}
