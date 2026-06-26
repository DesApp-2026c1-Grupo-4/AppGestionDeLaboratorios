import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  CreateDateColumn,
  DeleteDateColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Docente } from '../docente/docente.entity';
import { Laboratorio } from '../laboratorio/laboratorio.entity';
import { PedidoRecurso } from '../pedido-recurso/pedido-recurso.entity';
import { HistorialPedido } from '../historial/historial-pedido.entity';
import { Tarea } from '../tarea/tarea.entity';
import { ReservaLaboratorio } from '../reserva/entities/reserva-laboratorio.entity';
import { ReservaRecurso } from '../reserva/entities/reserva-recurso.entity';
import { ReservaEquipo } from '../reserva/entities/reserva-equipo.entity';
import { PersonalMantenimiento } from '../personal-mantenimiento/personal-mantenimiento.entity';
import { Actividad } from '../actividad/actividad.entity';

export enum EstadoPedido {
  PENDIENTE = 'Pendiente',
  ACEPTADO = 'Aceptado',
  RECHAZADO = 'Rechazado',
  EN_CURSO = 'En Curso',
}

export enum JornadaPedido {
  MAÑANA = 'Mañana',
  TARDE = 'Tarde',
  NOCHE = 'Noche',
}

@Entity('pedido')
export class Pedido {
  @ApiProperty({ description: 'ID del pedido' })
  @PrimaryGeneratedColumn()
  id!: number;

  @ApiProperty({ description: 'Fecha del pedido', example: '2026-05-10' })
  @Column({ type: 'date' })
  fecha!: string;

  @ApiProperty({
    description: 'Jornada del pedido',
    enum: JornadaPedido,
    example: 'Mañana',
  })
  @Column({ length: 20 })
  jornada!: string;

  @ApiProperty({
    description: 'Estado del pedido',
    enum: EstadoPedido,
    example: 'Pendiente',
  })
  @Column({ length: 20, default: EstadoPedido.PENDIENTE })
  estado!: string;

  @ApiProperty({
    description: 'Descripción de la actividad',
    example: 'Práctica de Química',
  })
  @Column({ type: 'text' })
  actividad!: string;

  @ApiProperty({ description: 'Cantidad de alumnos', example: 30 })
  @Column()
  cantidadAlumnos!: number;

  @ApiProperty({ description: 'Comentarios adicionales', required: false })
  @Column({ type: 'text', nullable: true })
  comentarios?: string;

  @ApiProperty({
    description: 'Justificación del evaluador (para aprobar/rechazar)',
    required: false,
  })
  @Column({ type: 'text', nullable: true })
  justificacion?: string;

  @ApiProperty({ description: 'ID del docente que hace el pedido' })
  @Column()
  docenteId!: number;

  @ApiProperty({ description: 'ID del laboratorio solicitado' })
  @Column({ nullable: true })
  laboratorioId?: number;

  @ApiProperty({
    description: 'ID de la actividad predefinida (opcional)',
    required: false,
  })
  @Column({ nullable: true })
  actividadId?: number;

  @ApiProperty({
    description: 'ID del personal de mantenimiento asignado',
    required: false,
  })
  @Column({ nullable: true })
  personalMantenimientoId?: number;

  @ApiProperty({ description: 'Fecha de creación' })
  @CreateDateColumn()
  creadoEn!: Date;

  @ManyToOne(() => Docente, (docente) => docente.pedidos)
  @JoinColumn({ name: 'docenteId' })
  docente!: Docente;

  @ManyToOne(() => Laboratorio, (laboratorio) => laboratorio.pedidos)
  @JoinColumn({ name: 'laboratorioId' })
  laboratorio!: Laboratorio;

  @ManyToOne(() => Actividad)
  @JoinColumn({ name: 'actividadId' })
  actividadRef?: Actividad;

  @ManyToOne(() => PersonalMantenimiento)
  @JoinColumn({ name: 'personalMantenimientoId' })
  personalMantenimiento?: PersonalMantenimiento;

  @OneToMany(() => PedidoRecurso, (pedidoRecurso) => pedidoRecurso.pedido)
  pedidoRecursos!: PedidoRecurso[];

  @OneToMany(() => HistorialPedido, (historial) => historial.pedido)
  historial!: HistorialPedido[];

  @OneToMany(() => Tarea, (tarea) => tarea.pedido)
  tareas!: Tarea[];

  @OneToMany(() => ReservaLaboratorio, (reserva) => reserva.pedido)
  reservasLaboratorio!: ReservaLaboratorio[];

  @OneToMany(() => ReservaRecurso, (reserva) => reserva.pedido)
  reservasRecurso!: ReservaRecurso[];

  @OneToMany(() => ReservaEquipo, (reserva) => reserva.pedido)
  reservasEquipo!: ReservaEquipo[];

  @DeleteDateColumn({ nullable: true })
  deletedAt?: Date;
}
