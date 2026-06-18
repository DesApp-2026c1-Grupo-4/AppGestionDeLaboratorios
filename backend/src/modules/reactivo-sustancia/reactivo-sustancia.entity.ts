import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  Unique,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Recurso } from '../recurso/recurso.entity';

@Entity('reactivo_sustancia')
@Unique(['reactivoId', 'sustanciaId'])
export class ReactivoSustancia {
  @ApiProperty({ description: 'ID del vínculo' })
  @PrimaryGeneratedColumn()
  id!: number;

  @ApiProperty({ description: 'ID del reactivo' })
  @Column()
  reactivoId!: number;

  @ApiProperty({ description: 'ID de la sustancia básica' })
  @Column()
  sustanciaId!: number;

  @ApiProperty({ description: 'Cantidad necesaria', example: 0.25 })
  @Column({ type: 'decimal', precision: 10, scale: 3 })
  cantidad!: number;

  @ManyToOne(() => Recurso, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'reactivoId' })
  reactivo!: Recurso;

  @ManyToOne(() => Recurso, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'sustanciaId' })
  sustancia!: Recurso;
}
