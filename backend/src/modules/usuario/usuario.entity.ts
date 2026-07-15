import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Docente } from '../docente/docente.entity';
import { PersonalMantenimiento } from '../personal-mantenimiento/personal-mantenimiento.entity';

export type UsuarioRol = 'Docente' | 'Mantenimiento' | 'Gestor';

@Entity('usuarios')
export class Usuario {
  @ApiProperty({ description: 'ID del usuario' })
  @PrimaryGeneratedColumn()
  id!: number;

  @ApiProperty({ description: 'Email del usuario' })
  @Column({ length: 255, unique: true })
  email!: string;

  @Column({ length: 255, select: false })
  password!: string;

  @ApiProperty({ description: 'Rol del usuario' })
  @Column({ type: 'varchar', length: 50 })
  rol!: UsuarioRol;

  @ApiProperty({ description: 'Nombre del usuario' })
  @Column({ length: 255 })
  nombre!: string;

  @ApiProperty({ description: 'Apellido del usuario' })
  @Column({ length: 255 })
  apellido!: string;

  @ApiProperty({ description: 'Estado del usuario' })
  @Column({ default: true })
  activo!: boolean;

  @ApiProperty({ description: 'ID del docente asociado (solo rol Docente)' })
  @Column({ type: 'int', nullable: true })
  docenteId?: number | null;

  @ApiProperty({
    description: 'ID del personal de mantenimiento (solo rol Mantenimiento)',
  })
  @Column({ type: 'int', nullable: true })
  personalMantenimientoId?: number | null;

  @ApiProperty({ description: 'Nombre del gestor (solo rol Gestor)' })
  @Column({ type: 'varchar', length: 255, nullable: true })
  gestorNombre?: string | null;

  @ApiProperty({ description: 'Fecha de creación' })
  @CreateDateColumn()
  creadoEn!: Date;

  @ManyToOne(() => Docente)
  @JoinColumn({ name: 'docenteId' })
  docente?: Docente;

  @ManyToOne(() => PersonalMantenimiento)
  @JoinColumn({ name: 'personalMantenimientoId' })
  personalMantenimiento?: PersonalMantenimiento;
}
