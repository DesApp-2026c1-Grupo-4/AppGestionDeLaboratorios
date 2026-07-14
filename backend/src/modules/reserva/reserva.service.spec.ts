import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ReservaService } from './reserva.service';
import { ReservaLaboratorio } from './entities/reserva-laboratorio.entity';
import { ReservaRecurso } from './entities/reserva-recurso.entity';
import { ReservaEquipo } from './entities/reserva-equipo.entity';
import { Pedido } from '../pedido/pedido.entity';
import { Equipo } from '../equipo/equipo.entity';
import { Recurso } from '../recurso/recurso.entity';
import { Stock } from '../stock/stock.entity';
import { Laboratorio } from '../laboratorio/laboratorio.entity';
import { StockService } from '../stock/stock.service';
import { NotFoundException } from '@nestjs/common';

describe('ReservaService', () => {
  let service: ReservaService;

  const mockReservaLaboratorioRepo = {
    find: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    delete: jest.fn(),
    createQueryBuilder: jest.fn(() => {
      const mockQueryBuilder = {
        innerJoinAndSelect: jest.fn().mockReturnThis(),
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        addOrderBy: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([]),
        getManyAndCount: jest.fn().mockResolvedValue([[], 0]),
      };
      return mockQueryBuilder;
    }),
  };

  const mockReservaRecursoRepo = {
    find: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    delete: jest.fn(),
    createQueryBuilder: jest.fn(() => {
      const mockQueryBuilder = {
        innerJoin: jest.fn().mockReturnThis(),
        innerJoinAndSelect: jest.fn().mockReturnThis(),
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        addSelect: jest.fn().mockReturnThis(),
        groupBy: jest.fn().mockReturnThis(),
        getRawMany: jest.fn().mockResolvedValue([]),
        getMany: jest.fn().mockResolvedValue([]),
      };
      return mockQueryBuilder;
    }),
  };

  const mockReservaEquipoRepo = {
    find: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    delete: jest.fn(),
  };

  const mockPedidoRepository = {
    findOne: jest.fn(),
    createQueryBuilder: jest.fn(() => {
      const mockQueryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        innerJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        addOrderBy: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([]),
        getOne: jest.fn().mockResolvedValue(null),
      };
      return mockQueryBuilder;
    }),
  };

  const mockEquipoRepository = {
    find: jest.fn(),
    update: jest.fn(),
    createQueryBuilder: jest.fn(() => {
      const mockQueryBuilder = {
        update: jest.fn().mockReturnThis(),
        set: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        execute: jest.fn().mockResolvedValue({ affected: 1 }),
      };
      return mockQueryBuilder;
    }),
  };

  const mockRecursoRepository = {
    createQueryBuilder: jest.fn(() => {
      const mockQueryBuilder = {
        innerJoin: jest.fn().mockReturnThis(),
        innerJoinAndSelect: jest.fn().mockReturnThis(),
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        addSelect: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([]),
        getRawMany: jest.fn().mockResolvedValue([]),
      };
      return mockQueryBuilder;
    }),
    findOne: jest.fn(),
  };

  const mockStockRepository = {
    find: jest.fn().mockResolvedValue([]),
  };

  const mockLaboratorioRepository = {
    findOne: jest.fn(),
    find: jest.fn(),
  };

  const mockStockService = {
    getCantidadDisponible: jest.fn().mockResolvedValue(0),
    getStockConDetalles: jest.fn().mockResolvedValue([]),
    createMovimiento: jest.fn().mockResolvedValue({}),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReservaService,
        {
          provide: getRepositoryToken(ReservaLaboratorio),
          useValue: mockReservaLaboratorioRepo,
        },
        {
          provide: getRepositoryToken(ReservaRecurso),
          useValue: mockReservaRecursoRepo,
        },
        {
          provide: getRepositoryToken(ReservaEquipo),
          useValue: mockReservaEquipoRepo,
        },
        { provide: getRepositoryToken(Pedido), useValue: mockPedidoRepository },
        { provide: getRepositoryToken(Equipo), useValue: mockEquipoRepository },
        {
          provide: getRepositoryToken(Recurso),
          useValue: mockRecursoRepository,
        },
        { provide: getRepositoryToken(Stock), useValue: mockStockRepository },
        {
          provide: getRepositoryToken(Laboratorio),
          useValue: mockLaboratorioRepository,
        },
        { provide: StockService, useValue: mockStockService },
      ],
    }).compile();

    service = module.get<ReservaService>(ReservaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('findByFecha', () => {
    it('should return reservas for a given fecha', async () => {
      const mockReserva = {
        id: 1,
        pedidoId: 1,
        fecha: '2026-05-15',
        jornada: 'Mañana',
        laboratorio: {
          id: 1,
          nombre: 'Lab Química',
          edificio: { nombre: 'Edificio A' },
        },
        pedido: {
          actividad: 'Práctica',
          cantidadAlumnos: 30,
          docente: { id: 1, nombre: 'Dr. Juan' },
        },
      };

      mockReservaLaboratorioRepo.find.mockResolvedValue([mockReserva]);
      mockReservaRecursoRepo.find.mockResolvedValue([]);
      mockReservaEquipoRepo.find.mockResolvedValue([]);

      const result = await service.findByFecha('2026-05-15');

      expect(result).toBeInstanceOf(Array);
      expect(result.length).toBe(1);
      expect(result[0].fecha).toBe('2026-05-15');
      expect(result[0].jornada).toBe('Mañana');
    });

    it('should return empty array if no reservas found', async () => {
      mockReservaLaboratorioRepo.find.mockResolvedValue([]);

      const result = await service.findByFecha('2026-05-20');

      expect(result).toEqual([]);
    });
  });

  describe('findByRango', () => {
    it('should return reservas for a date range', async () => {
      const mockReserva = {
        id: 1,
        pedidoId: 1,
        fecha: '2026-05-15',
        jornada: 'Mañana',
        laboratorio: {
          id: 1,
          nombre: 'Lab Química',
          edificio: { nombre: 'Edificio A' },
        },
        pedido: {
          actividad: 'Práctica',
          cantidadAlumnos: 30,
          docente: { id: 1, nombre: 'Dr. Juan' },
        },
      };

      // Crear un mock de queryBuilder específico para findByRango
      const mockQueryBuilder = {
        innerJoinAndSelect: jest.fn().mockReturnThis(),
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        addOrderBy: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([mockReserva]),
        getManyAndCount: jest.fn().mockResolvedValue([[mockReserva], 1]),
      };

      mockReservaLaboratorioRepo.createQueryBuilder.mockReturnValue(
        mockQueryBuilder,
      );
      mockReservaRecursoRepo.find.mockResolvedValue([]);
      mockReservaEquipoRepo.find.mockResolvedValue([]);

      const result = await service.findByRango('2026-05-01', '2026-05-31');

      expect(result).toBeInstanceOf(Array);
      expect(result.length).toBe(1);
    });

    it('should return empty array if no reservas in range', async () => {
      const mockQueryBuilder = {
        innerJoinAndSelect: jest.fn().mockReturnThis(),
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        addOrderBy: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([]),
        getManyAndCount: jest.fn().mockResolvedValue([[], 0]),
      };

      mockReservaLaboratorioRepo.createQueryBuilder.mockReturnValue(
        mockQueryBuilder,
      );

      const result = await service.findByRango('2026-06-01', '2026-06-30');

      expect(result).toEqual([]);
    });
  });

  describe('findByPedido', () => {
    it('should return reserva for a given pedido', async () => {
      const mockReservaLaboratorio = {
        id: 1,
        pedidoId: 1,
        laboratorioId: 1,
        fecha: '2026-05-15',
        laboratorio: {
          id: 1,
          nombre: 'Lab Química',
          capacidad: 30,
          edificio: { id: 1, nombre: 'Edificio A' },
        },
      };

      mockReservaLaboratorioRepo.findOne.mockResolvedValue(
        mockReservaLaboratorio,
      );
      mockReservaRecursoRepo.find.mockResolvedValue([]);
      mockReservaEquipoRepo.find.mockResolvedValue([]);

      const result = await service.findByPedido(1);

      expect(result).toHaveProperty('laboratorio');
      expect(result?.laboratorio.pedidoId).toBe(1);
    });

    it('should return null if no reserva found for pedido', async () => {
      mockReservaLaboratorioRepo.findOne.mockResolvedValue(null);

      const result = await service.findByPedido(999);

      expect(result).toBeNull();
    });
  });

  describe('create', () => {
    it('should create reservas manually for a pedido', async () => {
      const mockPedido = {
        id: 1,
        laboratorioId: 1,
        fecha: '2026-05-15',
        actividad: 'Práctica',
      };

      const mockReservaLaboratorio = { id: 1, pedidoId: 1 };

      mockPedidoRepository.findOne.mockResolvedValue(mockPedido);
      mockPedidoRepository.createQueryBuilder().getOne.mockResolvedValue({
        pedidoRecursos: [
          {
            recursoId: 1,
            cantidad: 5,
            recurso: { tipo: { nombre: 'material' } },
          },
        ],
      });
      mockReservaLaboratorioRepo.create.mockReturnValue(mockReservaLaboratorio);
      mockReservaLaboratorioRepo.save.mockResolvedValue(mockReservaLaboratorio);
      mockReservaRecursoRepo.create.mockReturnValue({ id: 1 });
      mockReservaRecursoRepo.save.mockResolvedValue({ id: 1 });
      mockEquipoRepository.find.mockResolvedValue([
        { id: 1, laboratorioId: null, esMovible: true },
      ]);
      mockReservaEquipoRepo.create.mockReturnValue({ id: 1 });
      mockReservaEquipoRepo.save.mockResolvedValue({ id: 1 });
      mockEquipoRepository.update.mockResolvedValue({ affected: 1 });

      const result = await service.create({ pedidoId: 1, jornada: 'Mañana' });

      expect(result.success).toBe(true);
      expect(result.mensaje).toBe('Reservas creadas correctamente');
      expect(result.reservas).toHaveProperty('laboratorio');
    });

    it('should throw NotFoundException if pedido not found', async () => {
      mockPedidoRepository.findOne.mockResolvedValue(null);

      await expect(
        service.create({ pedidoId: 999, jornada: 'Mañana' }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw error if pedido has no laboratorio assigned', async () => {
      const mockPedido = {
        id: 1,
        laboratorioId: null,
        fecha: '2026-05-15',
      };

      mockPedidoRepository.findOne.mockResolvedValue(mockPedido);

      await expect(
        service.create({ pedidoId: 1, jornada: 'Mañana' }),
      ).rejects.toThrow('El pedido no tiene laboratorio asignado');
    });
  });

  describe('createFromPedido', () => {
    it('should create reservas automatically when pedido is accepted', async () => {
      const mockPedido = {
        id: 1,
        laboratorioId: 1,
        fecha: '2026-05-15',
        jornada: 'Mañana',
      };

      const mockReservaLaboratorio = { id: 1, pedidoId: 1 };

      mockPedidoRepository.findOne.mockResolvedValue(mockPedido);
      mockPedidoRepository.createQueryBuilder().getOne.mockResolvedValue({
        pedidoRecursos: [],
      });
      mockReservaLaboratorioRepo.create.mockReturnValue(mockReservaLaboratorio);
      mockReservaLaboratorioRepo.save.mockResolvedValue(mockReservaLaboratorio);
      mockReservaRecursoRepo.create.mockReturnValue({ id: 1 });
      mockReservaRecursoRepo.save.mockResolvedValue({ id: 1 });

      await service.createFromPedido(1);

      expect(mockReservaLaboratorioRepo.save).toHaveBeenCalled();
    });

    it('should throw NotFoundException if pedido not found', async () => {
      mockPedidoRepository.findOne.mockResolvedValue(null);

      await expect(service.createFromPedido(999)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('deleteByPedido', () => {
    it('should delete reservas and release equipos', async () => {
      const mockReservasEquipo = [{ id: 1, equipoId: 1, pedidoId: 1 }];

      mockReservaEquipoRepo.find.mockResolvedValue(mockReservasEquipo);
      mockReservaRecursoRepo.delete.mockResolvedValue({ affected: 1 });
      mockReservaEquipoRepo.delete.mockResolvedValue({ affected: 1 });
      mockReservaLaboratorioRepo.delete.mockResolvedValue({ affected: 1 });
      mockEquipoRepository.update.mockResolvedValue({ affected: 1 });

      const result = await service.deleteByPedido(1);

      expect(result.success).toBe(true);
      expect(result.mensaje).toBe('Reservas eliminadas correctamente');
      expect(mockEquipoRepository.createQueryBuilder).toHaveBeenCalled();
    });
  });

  describe('getAgenda', () => {
    it('should return pedidos accepted grouped by fecha', async () => {
      const mockPedidos = [
        {
          id: 1,
          fecha: '2026-05-15',
          jornada: 'Mañana',
          actividad: 'Práctica 1',
          laboratorio: { nombre: 'Lab 1' },
        },
        {
          id: 2,
          fecha: '2026-05-15',
          jornada: 'Tarde',
          actividad: 'Práctica 2',
          laboratorio: { nombre: 'Lab 2' },
        },
      ];

      const mockQueryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        innerJoinAndSelect: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        addOrderBy: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue(mockPedidos),
        getOne: jest.fn().mockResolvedValue(null),
      };

      mockPedidoRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      const result = await service.getAgenda();

      expect(result).toHaveProperty('2026-05-15');
      expect(result['2026-05-15'].length).toBe(2);
    });

    it('should return empty object if no accepted pedidos', async () => {
      const mockQueryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        innerJoinAndSelect: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        addOrderBy: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([]),
        getOne: jest.fn().mockResolvedValue(null),
      };

      mockPedidoRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      const result = await service.getAgenda();

      expect(result).toEqual({});
    });
  });

  describe('getMaterialesDisponibles', () => {
    it('should not subtract committed stock for non-reusable materials', async () => {
      mockStockRepository.find.mockResolvedValue([
        { recursoId: 1, cantidadActual: 10 },
        { recursoId: 2, cantidadActual: 7 },
      ]);
      mockReservaRecursoRepo.createQueryBuilder.mockReturnValueOnce({
        innerJoin: jest.fn().mockReturnThis(),
        innerJoinAndSelect: jest.fn().mockReturnThis(),
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        addSelect: jest.fn().mockReturnThis(),
        groupBy: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([
          { recursoId: 1, cantidad: 3 },
          { recursoId: 2, cantidad: 5 },
        ]),
        getRawMany: jest.fn().mockResolvedValue([]),
      });
      mockRecursoRepository.createQueryBuilder.mockReturnValueOnce({
        innerJoin: jest.fn().mockReturnThis(),
        innerJoinAndSelect: jest.fn().mockReturnThis(),
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        addSelect: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([
          { id: 1, nombre: 'Material reusable', esReutilizable: true },
          { id: 2, nombre: 'Material no reusable', esReutilizable: false },
        ]),
        getRawMany: jest.fn().mockResolvedValue([]),
      });

      const result = await service.getMaterialesDisponibles(
        '2026-05-15',
        'Mañana',
      );

      expect(result.materiales).toEqual([
        {
          recursoId: 1,
          nombre: 'Material reusable',
          stockActual: 10,
          comprometido: 3,
          disponible: 7,
        },
        {
          recursoId: 2,
          nombre: 'Material no reusable',
          stockActual: 7,
          comprometido: 5,
          disponible: 7,
        },
      ]);
    });
  });

  describe('getReactivosDisponibles', () => {
    it('should not subtract committed stock for non-reusable reactives', async () => {
      mockStockRepository.find.mockResolvedValue([
        { recursoId: 3, cantidadActual: 8 },
        { recursoId: 4, cantidadActual: 6 },
      ]);
      mockReservaRecursoRepo.createQueryBuilder.mockReturnValueOnce({
        innerJoin: jest.fn().mockReturnThis(),
        innerJoinAndSelect: jest.fn().mockReturnThis(),
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        addSelect: jest.fn().mockReturnThis(),
        groupBy: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([
          { recursoId: 3, cantidad: 2 },
          { recursoId: 4, cantidad: 4 },
        ]),
        getRawMany: jest.fn().mockResolvedValue([]),
      });
      mockRecursoRepository.createQueryBuilder.mockReturnValueOnce({
        innerJoin: jest.fn().mockReturnThis(),
        innerJoinAndSelect: jest.fn().mockReturnThis(),
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        addSelect: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([
          { id: 3, nombre: 'Reactivo reusable', esReutilizable: true },
          { id: 4, nombre: 'Reactivo no reusable', esReutilizable: false },
        ]),
        getRawMany: jest.fn().mockResolvedValue([]),
      });

      const result = await service.getReactivosDisponibles(
        '2026-05-15',
        'Mañana',
      );

      expect(result.reactivos).toEqual([
        {
          recursoId: 3,
          nombre: 'Reactivo reusable',
          stockActual: 8,
          comprometido: 2,
          disponible: 6,
        },
        {
          recursoId: 4,
          nombre: 'Reactivo no reusable',
          stockActual: 6,
          comprometido: 4,
          disponible: 6,
        },
      ]);
    });
  });
});
