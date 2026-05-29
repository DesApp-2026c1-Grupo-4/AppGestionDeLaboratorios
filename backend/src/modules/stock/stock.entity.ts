import { Entity, PrimaryGeneratedColumn, Column, OneToOne, JoinColumn, DeleteDateColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Recurso } from '../recurso/recurso.entity';

@Entity('stock')
export class Stock {
  @ApiProperty({ description: 'ID del stock' })
  @PrimaryGeneratedColumn()
  id!: number;

  @ApiProperty({ description: 'ID del recurso' })
  @Column()
  recursoId!: number;

  @ApiProperty({ description: 'Cantidad disponible actualmente' })
  @Column({ default: 0 })
  cantidadActual!: number;

  @OneToOne(() => Recurso, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'recursoId' })
  recurso!: Recurso;

  @DeleteDateColumn({ nullable: true })
  deletedAt?: Date;
}