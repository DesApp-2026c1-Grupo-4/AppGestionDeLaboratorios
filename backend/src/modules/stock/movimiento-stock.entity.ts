import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Recurso } from '../recurso/recurso.entity';

export enum TipoMovimiento {
  INGRESO = 'ingreso',
  USO = 'uso',
  DESCARTE = 'descarte',
}

@Entity('movimiento_stock')
export class MovimientoStock {
  @ApiProperty({ description: 'ID del movimiento' })
  @PrimaryGeneratedColumn()
  id!: number;

  @ApiProperty({ description: 'ID del recurso' })
  @Column()
  recursoId!: number;

  @ApiProperty({ description: 'Tipo de movimiento', enum: TipoMovimiento })
  @Column({ type: 'varchar', length: 20 })
  tipo!: TipoMovimiento;

  @ApiProperty({ description: 'Cantidad del movimiento' })
  @Column()
  cantidad!: number;

  @ApiProperty({ description: 'Fecha del movimiento' })
  @CreateDateColumn()
  fecha!: Date;

  @ManyToOne(() => Recurso, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'recursoId' })
  recurso!: Recurso;
}