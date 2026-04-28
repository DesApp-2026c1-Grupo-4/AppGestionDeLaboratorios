import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { TipoRecurso } from '../tipo-recurso/tipo-recurso.entity';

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

  @ManyToOne(() => TipoRecurso, (tipoRecurso) => tipoRecurso.recursos)
  @JoinColumn({ name: 'tipoId' })
  tipo!: TipoRecurso;
}