import { Entity, PrimaryGeneratedColumn, Column, OneToMany, DeleteDateColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Laboratorio } from '../laboratorio/laboratorio.entity';
import { Recurso } from '../recurso/recurso.entity';

@Entity('edificio')
export class Edificio {
  @ApiProperty({ description: 'ID del edificio' })
  @PrimaryGeneratedColumn()
  id!: number;

  @ApiProperty({ description: 'Nombre del edificio' })
  @Column({ length: 255 })
  nombre!: string;

  @ApiProperty({ description: 'Ubicación del edificio' })
  @Column({ length: 255, nullable: true })
  ubicacion?: string;

  @OneToMany(() => Laboratorio, (laboratorio) => laboratorio.edificio)
  laboratorios!: Laboratorio[];

  @OneToMany(() => Recurso, (recurso) => recurso.edificio)
  recursos!: Recurso[];

  @DeleteDateColumn({ nullable: true })
  deletedAt?: Date;
}