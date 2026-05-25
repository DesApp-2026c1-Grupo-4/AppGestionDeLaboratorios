import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional } from 'class-validator';

export class CreateReservaDto {
  @ApiProperty({ description: 'ID del pedido', example: 1 })
  @IsNumber()
  pedidoId!: number;

  @ApiProperty({ description: 'Jornada de la reserva', example: 'Mañana', enum: ['Mañana', 'Tarde', 'Noche'] })
  @IsString()
  jornada!: string;
}

export class QueryReservaRangoDto {
  @ApiProperty({ description: 'Fecha de inicio YYYY-MM-DD', example: '2026-05-01' })
  @IsString()
  fechaInicio!: string;

  @ApiProperty({ description: 'Fecha de fin YYYY-MM-DD', example: '2026-05-31' })
  @IsString()
  fechaFin!: string;
}

export class ReservaResponseDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  pedidoId!: number;

  @ApiProperty()
  fecha!: string;

  @ApiProperty()
  jornada!: string;

  @ApiProperty()
  horaInicio!: string;

  @ApiProperty()
  horaFin!: string;

  @ApiProperty()
  actividad!: string;

  @ApiProperty()
  cantidadAlumnos!: number;

  @ApiProperty()
  laboratorio!: {
    id: number;
    nombre: string;
    edificio: string;
  };

  @ApiProperty()
  docente!: {
    id: number;
    nombre: string;
  };

  @ApiProperty()
  recursos!: Array<{
    nombre: string;
    tipo: string;
    cantidad: number;
    unidad: string;
  }>;

  @ApiProperty()
  equipos!: Array<{
    id: number;
    nombre: string;
    estado: string;
  }>;
}

export class ReservaLaboratorioResponseDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  pedidoId!: number;

  @ApiProperty()
  laboratorioId!: number;

  @ApiProperty()
  laboratorio!: {
    id: number;
    nombre: string;
    capacidad: number;
    edificio: { id: number; nombre: string };
  };

  @ApiProperty()
  fecha!: string;

  @ApiProperty()
  horaInicio!: string;

  @ApiProperty()
  horaFin!: string;
}

export class ReservaRecursoResponseDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  pedidoId!: number;

  @ApiProperty()
  recursoId!: number;

  @ApiProperty()
  recurso!: {
    id: number;
    nombre: string;
    tipo: { id: number; nombre: string };
    unidad: string;
  };

  @ApiProperty()
  cantidad!: number;
}

export class ReservaEquipoResponseDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  pedidoId!: number;

  @ApiProperty()
  equipoId!: number;

  @ApiProperty()
  equipo!: {
    id: number;
    recurso: { id: number; nombre: string };
    estado: string;
    laboratorio: { id: number; nombre: string };
    esMovible: boolean;
  };
}

export class ReservaPorPedidoResponseDto {
  @ApiProperty()
  laboratorio!: ReservaLaboratorioResponseDto;

  @ApiProperty()
  recursos!: ReservaRecursoResponseDto[];

  @ApiProperty()
  equipos!: ReservaEquipoResponseDto[];
}

export class CreateReservaResponseDto {
  @ApiProperty()
  success!: boolean;

  @ApiProperty()
  mensaje!: string;

  @ApiProperty()
  reservas!: {
    laboratorio: { id: number };
    recursos: Array<{ id: number }>;
    equipos: Array<{ id: number }>;
  };
}

export class DeleteReservaResponseDto {
  @ApiProperty()
  success!: boolean;

  @ApiProperty()
  mensaje!: string;
}

export class AgendaResponseDto {
  [fecha: string]: Array<{
    id: number;
    actividad: string;
    jornada: string;
    laboratorio: string;
  }>;
}

export class OcupacionJornadaDto {
  @ApiProperty({ description: 'Jornada (Mañana/Tarde/Noche)' })
  jornada!: string;

  @ApiProperty({ description: 'Cantidad de laboratorios ocupados en esta jornada' })
  laboratoriosOcupados!: number;

  @ApiProperty({ description: 'Porcentaje de ocupación en esta jornada' })
  ocupacion!: number;
}

export class OcupacionFechaDto {
  @ApiProperty({ description: 'Fecha consultada' })
  fecha!: string;

  @ApiProperty({ description: 'Total de laboratorios en el sistema' })
  totalLaboratorios!: number;

  @ApiProperty({ description: 'Laboratorios con al menos una reserva aceptada en el día' })
  laboratoriosOcupados!: number;

  @ApiProperty({ description: 'Laboratorios sin reservas en el día' })
  laboratoriosLibres!: number;

  @ApiProperty({ description: 'Porcentaje de ocupación general del día' })
  ocupacion!: number;

  @ApiProperty({ description: 'Detalle de ocupación por jornada', type: [OcupacionJornadaDto] })
  detallePorJornada!: OcupacionJornadaDto[];
}