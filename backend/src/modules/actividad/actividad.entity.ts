import { Entity, PrimaryGeneratedColumn, Column, OneToMany, DeleteDateColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { ActividadRecurso } from './actividad-recurso.entity';

@Entity('actividad')
export class Actividad {
  @ApiProperty({ description: 'ID de la actividad' })
  @PrimaryGeneratedColumn()
  id!: number;

  @ApiProperty({ description: 'Nombre de la actividad', example: 'Microscopía de Células' })
  @Column({ length: 255 })
  nombre!: string;

  @ApiProperty({ description: 'Descripción opcional de la actividad', required: false })
  @Column({ type: 'text', nullable: true })
  descripcion?: string;

  @ApiProperty({ description: 'ID del laboratorio por defecto', required: false })
  @Column({ nullable: true })
  laboratorioId?: number;

  @OneToMany(() => ActividadRecurso, (ar) => ar.actividad, { cascade: true })
  recursos!: ActividadRecurso[];

  @DeleteDateColumn({ nullable: true })
  deletedAt?: Date;
}
