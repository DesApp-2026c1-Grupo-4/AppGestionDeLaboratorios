import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  DeleteDateColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity('personal_mantenimiento')
export class PersonalMantenimiento {
  @ApiProperty({ description: 'ID del personal de mantenimiento' })
  @PrimaryGeneratedColumn()
  id!: number;

  @ApiProperty({ description: 'Nombre del personal de mantenimiento' })
  @Column({ length: 255 })
  nombre!: string;

  @DeleteDateColumn({ nullable: true })
  deletedAt?: Date;
}
