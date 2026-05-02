import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Pedido } from '../pedido/pedido.entity';

@Entity('docente')
export class Docente {
  @ApiProperty({ description: 'ID del docente' })
  @PrimaryGeneratedColumn()
  id!: number;

  @ApiProperty({ description: 'Nombre del docente' })
  @Column({ length: 255 })
  nombre!: string;

  @OneToMany(() => Pedido, (pedido) => pedido.docente)
  pedidos!: Pedido[];
}