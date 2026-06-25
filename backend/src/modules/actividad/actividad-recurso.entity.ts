import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Actividad } from './actividad.entity';

@Entity('actividad_recurso')
export class ActividadRecurso {
  @ApiProperty({ description: 'ID de la relación actividad-recurso' })
  @PrimaryGeneratedColumn()
  id!: number;

  @ApiProperty({ description: 'ID de la actividad' })
  @Column()
  actividadId!: number;

  @ApiProperty({ description: 'ID del recurso' })
  @Column()
  recursoId!: number;

  @ApiProperty({
    description: 'ID del tipo de recurso (1=equipo, 2=material, 3=reactivo)',
  })
  @Column()
  tipoId!: number;

  @ApiProperty({
    description: 'Cantidad por defecto (mínimo entregable)',
    example: 1,
  })
  @Column({ type: 'decimal', precision: 10, scale: 3 })
  cantidad!: number;

  @ManyToOne(() => Actividad, (actividad) => actividad.recursos, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'actividadId' })
  actividad!: Actividad;
}
