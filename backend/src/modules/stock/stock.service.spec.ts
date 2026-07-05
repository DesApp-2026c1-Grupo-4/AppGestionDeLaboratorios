import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { StockService } from './stock.service';
import { Stock } from './stock.entity';
import { MovimientoStock } from './movimiento-stock.entity';
import { Recurso } from '../recurso/recurso.entity';
import { Pedido } from '../pedido/pedido.entity';
import { ReactivoSustancia } from '../reactivo-sustancia/reactivo-sustancia.entity';
import { NotFoundException } from '@nestjs/common';

describe('StockService', () => {
  let service: StockService;

  const mockStockRepository = {
    find: jest.fn(),
    findOne: jest.fn(),
    findOneBy: jest.fn(),
    findBy: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    createQueryBuilder: jest.fn(() => ({
      innerJoinAndSelect: jest.fn().mockReturnThis(),
      leftJoinAndSelect: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      getMany: jest.fn().mockResolvedValue([]),
    })),
  };

  const mockMovimientoStockRepository = {
    find: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
  };

  const mockRecursoRepository = {
    findOneBy: jest.fn(),
    findOne: jest.fn(),
    find: jest.fn(),
  };

  const mockPedidoRepository = {
    findOneBy: jest.fn(),
  };

  const mockReactivoSustanciaRepository = {
    find: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        StockService,
        { provide: getRepositoryToken(Stock), useValue: mockStockRepository },
        {
          provide: getRepositoryToken(MovimientoStock),
          useValue: mockMovimientoStockRepository,
        },
        {
          provide: getRepositoryToken(Recurso),
          useValue: mockRecursoRepository,
        },
        { provide: getRepositoryToken(Pedido), useValue: mockPedidoRepository },
        {
          provide: getRepositoryToken(ReactivoSustancia),
          useValue: mockReactivoSustanciaRepository,
        },
      ],
    }).compile();

    service = module.get<StockService>(StockService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('findAll', () => {
    it('should return grouped stock totals by recurso', async () => {
      const mockStocks = [
        {
          id: 1,
          recursoId: 1,
          cantidadActual: 30,
          recurso: {
            id: 1,
            nombre: 'Tubos',
            tipo: { id: 2, nombre: 'material' },
          },
        },
        {
          id: 2,
          recursoId: 1,
          cantidadActual: 20,
          recurso: {
            id: 1,
            nombre: 'Tubos',
            tipo: { id: 2, nombre: 'material' },
          },
        },
      ];
      mockStockRepository.find.mockResolvedValue(mockStocks);
      mockRecursoRepository.find.mockResolvedValue([]);

      const result = (await service.findAll()) as {
        recursoId: number;
        cantidadActual: number;
        recurso: { nombre: string };
        edificio: undefined;
      }[];

      expect(result).toHaveLength(1);
      expect(result[0].recursoId).toBe(1);
      expect(result[0].cantidadActual).toBe(50);
      expect(result[0].recurso.nombre).toBe('Tubos');
      expect(mockStockRepository.find).toHaveBeenCalledWith({
        relations: ['recurso', 'recurso.tipo'],
      });
    });
  });

  describe('findByRecursoId', () => {
    it('should return stock entries for a specific recurso', async () => {
      const mockStocks = [
        {
          id: 1,
          recursoId: 1,
          edificioId: 1,
          cantidadActual: 50,
          edificio: { id: 1, nombre: 'Edificio A' },
        },
      ];
      mockStockRepository.find.mockResolvedValue(mockStocks);

      const result = await service.findByRecursoId(1);

      expect(result).toEqual(mockStocks);
      expect(mockStockRepository.find).toHaveBeenCalledWith({
        where: { recursoId: 1 },
        relations: ['recurso', 'recurso.tipo', 'edificio'],
      });
    });

    it('should return empty array if stock not found', async () => {
      mockStockRepository.find.mockResolvedValue([]);

      const result = await service.findByRecursoId(999);

      expect(result).toEqual([]);
    });

    it('should filter by edificioId when provided', async () => {
      const mockStocks = [
        { id: 1, recursoId: 1, edificioId: 1, cantidadActual: 50 },
      ];
      mockStockRepository.find.mockResolvedValue(mockStocks);

      const result = await service.findByRecursoId(1, 1);

      expect(result).toEqual(mockStocks);
      expect(mockStockRepository.find).toHaveBeenCalledWith({
        where: { recursoId: 1, edificioId: 1 },
        relations: ['recurso', 'recurso.tipo', 'edificio'],
      });
    });
  });

  describe('findByTipo', () => {
    it('should return stocks for material type', async () => {
      const mockStocks = [{ id: 1, recursoId: 1, cantidadActual: 50 }];
      const mockQueryBuilder = {
        innerJoinAndSelect: jest.fn().mockReturnThis(),
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue(mockStocks),
      };
      mockStockRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      const result = await service.findByTipo('material');

      expect(result).toEqual(mockStocks);
    });

    it('should return stocks for reactivo type', async () => {
      const mockStocks = [{ id: 1, recursoId: 2, cantidadActual: 30 }];
      const mockQueryBuilder = {
        innerJoinAndSelect: jest.fn().mockReturnThis(),
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue(mockStocks),
      };
      mockStockRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);

      const result = await service.findByTipo('reactivo');

      expect(result).toEqual(mockStocks);
    });

    it('should return empty array for invalid type', async () => {
      const result = await service.findByTipo('invalid');

      expect(result).toEqual([]);
    });
  });

  describe('createMovimiento', () => {
    it('should create an ingreso movimiento and increase stock', async () => {
      const mockRecurso = { id: 1, nombre: 'Tubos' };
      const mockStock = {
        id: 1,
        recursoId: 1,
        edificioId: 1,
        cantidadActual: 50,
      };
      const mockMovimiento = {
        id: 1,
        recursoId: 1,
        edificioId: 1,
        cantidad: 20,
        tipo: 'ingreso',
      };

      mockRecursoRepository.findOne.mockResolvedValue({
        ...mockRecurso,
        tipo: { nombre: 'material' },
      });
      mockStockRepository.find.mockResolvedValue([mockStock]);
      mockStockRepository.create.mockReturnValue(mockStock);
      mockStockRepository.save.mockResolvedValue({
        ...mockStock,
        cantidadActual: 70,
      });
      mockMovimientoStockRepository.create.mockReturnValue(mockMovimiento);
      mockMovimientoStockRepository.save.mockResolvedValue(mockMovimiento);

      const dto = {
        recursoId: 1,
        edificioId: 1,
        cantidad: 20,
        tipo: 'ingreso',
      };
      const result = await service.createMovimiento(dto);

      expect(result.tipo).toBe('ingreso');
      expect(result.cantidad).toBe(20);
    });

    it('should throw NotFoundException when recurso not found', async () => {
      mockRecursoRepository.findOne.mockResolvedValue(null);

      const dto = { recursoId: 999, cantidad: 20, tipo: 'ingreso' };

      await expect(service.createMovimiento(dto)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should create stock if not exists and then add movimiento', async () => {
      const mockRecurso = { id: 1, nombre: 'Tubos' };
      const mockStock = {
        id: 1,
        recursoId: 1,
        edificioId: 1,
        cantidadActual: 0,
      };
      const mockMovimiento = {
        id: 1,
        recursoId: 1,
        edificioId: 1,
        cantidad: 10,
        tipo: 'ingreso',
      };

      mockRecursoRepository.findOne.mockResolvedValue({
        ...mockRecurso,
        tipo: { nombre: 'material' },
      });
      mockStockRepository.find.mockResolvedValue([]);
      mockStockRepository.create.mockReturnValue(mockStock);
      mockStockRepository.save.mockResolvedValue({
        ...mockStock,
        cantidadActual: 10,
      });
      mockMovimientoStockRepository.create.mockReturnValue(mockMovimiento);
      mockMovimientoStockRepository.save.mockResolvedValue(mockMovimiento);

      const dto = {
        recursoId: 1,
        edificioId: 1,
        cantidad: 10,
        tipo: 'ingreso',
      };
      const result = await service.createMovimiento(dto);

      expect(result.cantidad).toBe(10);
    });
  });

  describe('getHistorial', () => {
    it('should return historial of movements for a recurso', async () => {
      const mockHistorial = [
        {
          id: 1,
          recursoId: 1,
          cantidad: 20,
          tipo: 'ingreso',
          fecha: new Date(),
        },
        { id: 2, recursoId: 1, cantidad: 5, tipo: 'en_uso', fecha: new Date() },
      ];
      mockMovimientoStockRepository.find.mockResolvedValue(mockHistorial);

      const result = await service.getHistorial(1);

      expect(result).toEqual(mockHistorial);
      expect(mockMovimientoStockRepository.find).toHaveBeenCalledWith({
        where: { recursoId: 1 },
        order: { fecha: 'DESC' },
      });
    });

    it('should filter historial by edificioId when provided', async () => {
      const mockHistorial = [
        {
          id: 1,
          recursoId: 1,
          edificioId: 2,
          cantidad: 10,
          tipo: 'ingreso',
          fecha: new Date(),
        },
      ];
      mockMovimientoStockRepository.find.mockResolvedValue(mockHistorial);

      const result = await service.getHistorial(1, 2);

      expect(result).toEqual(mockHistorial);
      expect(mockMovimientoStockRepository.find).toHaveBeenCalledWith({
        where: { recursoId: 1, edificioId: 2 },
        order: { fecha: 'DESC' },
      });
    });
  });

  describe('getStockWithRelations', () => {
    it('should return grouped stocks without edificio', async () => {
      const mockStocks = [
        {
          id: 1,
          recursoId: 1,
          cantidadActual: 30,
          recurso: {
            id: 1,
            nombre: 'Tubos',
            tipo: { id: 2, nombre: 'material' },
          },
        },
        {
          id: 2,
          recursoId: 1,
          cantidadActual: 20,
          recurso: {
            id: 1,
            nombre: 'Tubos',
            tipo: { id: 2, nombre: 'material' },
          },
        },
      ];
      mockStockRepository.find.mockResolvedValue(mockStocks);
      mockRecursoRepository.find.mockResolvedValue([]);

      const result = (await service.getStockWithRelations()) as {
        recursoId: number;
        cantidadActual: number;
        recurso: { nombre: string };
        edificio: undefined;
      }[];

      expect(result).toHaveLength(1);
      expect(result[0].recursoId).toBe(1);
      expect(result[0].cantidadActual).toBe(50);
      expect(result[0].recurso.nombre).toBe('Tubos');
    });
  });
});
