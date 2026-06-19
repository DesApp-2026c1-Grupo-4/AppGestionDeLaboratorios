import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  DeleteDateColumn,
  Unique,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Recurso } from '../recurso/recurso.entity';
import { Edificio } from '../edificio/edificio.entity';

@Entity('stock')
@Unique(['recursoId', 'edificioId'])
export class Stock {
  @ApiProperty({ description: 'ID del stock' })
  @PrimaryGeneratedColumn()
  id!: number;

  @ApiProperty({ description: 'ID del recurso' })
  @Column()
  recursoId!: number;

  @ApiProperty({ description: 'ID del edificio' })
  @Column({ nullable: true })
  edificioId?: number;

  @ApiProperty({ description: 'Cantidad disponible actualmente' })
  @Column({ type: 'decimal', precision: 10, scale: 3, default: 0 })
  cantidadActual!: number;

  @ManyToOne(() => Recurso, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'recursoId' })
  recurso!: Recurso;

  @ManyToOne(() => Edificio)
  @JoinColumn({ name: 'edificioId' })
  edificio!: Edificio;

  @DeleteDateColumn({ nullable: true })
  deletedAt?: Date;
}
