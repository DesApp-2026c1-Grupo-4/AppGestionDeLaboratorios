import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  DeleteDateColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Recurso } from '../recurso/recurso.entity';

@Entity('tipo_recurso')
export class TipoRecurso {
  @ApiProperty({ description: 'ID del tipo de recurso' })
  @PrimaryGeneratedColumn()
  id!: number;

  @ApiProperty({ description: 'Nombre del tipo (equipo, material, reactivo)' })
  @Column({ length: 50 })
  nombre!: string;

  @OneToMany(() => Recurso, (recurso) => recurso.tipo)
  recursos!: Recurso[];

  @DeleteDateColumn({ nullable: true })
  deletedAt?: Date;
}
