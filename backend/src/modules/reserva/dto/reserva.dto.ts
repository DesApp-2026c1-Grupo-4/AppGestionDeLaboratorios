import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber } from 'class-validator';

export class CreateReservaDto {
  @ApiProperty({ description: 'ID del pedido', example: 1 })
  @IsNumber()
  pedidoId!: number;

  @ApiProperty({
    description: 'Jornada de la reserva',
    example: 'Mañana',
    enum: ['Mañana', 'Tarde', 'Noche'],
  })
  @IsString()
  jornada!: string;
}

export class QueryReservaRangoDto {
  @ApiProperty({
    description: 'Fecha de inicio YYYY-MM-DD',
    example: '2026-05-01',
  })
  @IsString()
  fechaInicio!: string;

  @ApiProperty({
    description: 'Fecha de fin YYYY-MM-DD',
    example: '2026-05-31',
  })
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

export class AgendaItemDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  actividad!: string;

  @ApiProperty()
  jornada!: string;

  @ApiProperty()
  laboratorio!: string;
}

export class AgendaResponseDto {
  @ApiProperty({
    description: 'Agenda agrupada por fecha',
    type: 'object',
    additionalProperties: {
      type: 'array',
      items: { $ref: '#/components/schemas/AgendaItemDto' },
    },
  })
  agenda!: Record<string, AgendaItemDto[]>;
}

export class OcupacionJornadaDto {
  @ApiProperty({ description: 'Jornada (Mañana/Tarde/Noche)' })
  jornada!: string;

  @ApiProperty({
    description: 'Cantidad de laboratorios ocupados en esta jornada',
  })
  laboratoriosOcupados!: number;

  @ApiProperty({ description: 'Porcentaje de ocupación en esta jornada' })
  ocupacion!: number;
}

export class OcupacionFechaDto {
  @ApiProperty({ description: 'Fecha consultada' })
  fecha!: string;

  @ApiProperty({
    description: 'Capacidad total del día (laboratorios × jornadas)',
  })
  totalLaboratorios!: number;

  @ApiProperty({
    description: 'Total de turnos ocupados en el día (suma por jornada)',
  })
  laboratoriosOcupados!: number;

  @ApiProperty({ description: 'Turnos libres en el día' })
  laboratoriosLibres!: number;

  @ApiProperty({ description: 'Porcentaje de ocupación general del día' })
  ocupacion!: number;

  @ApiProperty({
    description: 'Detalle de ocupación por jornada',
    type: [OcupacionJornadaDto],
  })
  detallePorJornada!: OcupacionJornadaDto[];
}
