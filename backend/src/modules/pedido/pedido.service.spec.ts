import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { PedidoService } from './pedido.service';
import { Pedido } from './pedido.entity';
import { PedidoRecurso } from '../pedido-recurso/pedido-recurso.entity';
import { Recurso } from '../recurso/recurso.entity';
import { ReactivoSustancia } from '../reactivo-sustancia/reactivo-sustancia.entity';
import { Laboratorio } from '../laboratorio/laboratorio.entity';
import { Stock } from '../stock/stock.entity';
import { StockService } from '../stock/stock.service';
import { HistorialService } from '../historial/historial.service';
import { ReservaService } from '../reserva/reserva.service';
import { TareaService } from '../tarea/tarea.service';
import { ActividadService } from '../actividad/actividad.service';
import { EquipoService } from '../equipo/equipo.service';
import { ReservaEquipo } from '../reserva/entities/reserva-equipo.entity';
import { Usuario } from '../usuario/usuario.entity';
import { NotFoundException, BadRequestException } from '@nestjs/common';

describe('PedidoService - Evaluación', () => {
  let service: PedidoService;

  const mockPedidoRepository = {
    findOne: jest.fn(),
    find: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    createQueryBuilder: jest.fn(() => ({
      leftJoinAndSelect: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      take: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      getManyAndCount: jest.fn().mockResolvedValue([[], 0]),
    })),
  };

  const mockPedidoRecursoRepository = {
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  const mockRecursoRepository = {
    findOne: jest.fn(),
    findOneBy: jest.fn(),
  };

  const mockLaboratorioRepository = {
    findOne: jest.fn(),
  };

  const mockStockService = {
    getCantidadDisponible: jest.fn(),
  };

  const mockHistorialService = {
    registrarCambio: jest.fn().mockResolvedValue({}),
  };

  const mockReservaService = {
    createFromPedido: jest.fn().mockResolvedValue({}),
    deleteByPedido: jest.fn().mockResolvedValue({ success: true }),
  };

  const mockTareaService = {
    createFromPedido: jest.fn().mockResolvedValue([]),
  };

  const mockStockRepository = {
    find: jest.fn(),
    findOne: jest.fn(),
    findOneBy: jest.fn(),
  };

  const mockUsuarioRepository = {
    findOne: jest.fn(),
  };

  const mockReservaEquipoRepository = {
    find: jest.fn().mockResolvedValue([]),
  };

  const mockReactivoSustanciaRepository = {
    find: jest.fn(),
  };

  const mockActividadService = {
    findOne: jest
      .fn()
      .mockResolvedValue({ id: 1, nombre: 'Test Actividad', recursos: [] }),
  };

  const mockEquipoService = {};

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PedidoService,
        { provide: getRepositoryToken(Pedido), useValue: mockPedidoRepository },
        {
          provide: getRepositoryToken(PedidoRecurso),
          useValue: mockPedidoRecursoRepository,
        },
        {
          provide: getRepositoryToken(Recurso),
          useValue: mockRecursoRepository,
        },
        {
          provide: getRepositoryToken(ReactivoSustancia),
          useValue: mockReactivoSustanciaRepository,
        },
        {
          provide: getRepositoryToken(Laboratorio),
          useValue: mockLaboratorioRepository,
        },
        { provide: getRepositoryToken(Stock), useValue: mockStockRepository },
        {
          provide: getRepositoryToken(Usuario),
          useValue: mockUsuarioRepository,
        },
        {
          provide: getRepositoryToken(ReservaEquipo),
          useValue: mockReservaEquipoRepository,
        },
        { provide: StockService, useValue: mockStockService },
        { provide: HistorialService, useValue: mockHistorialService },
        { provide: ReservaService, useValue: mockReservaService },
        { provide: TareaService, useValue: mockTareaService },
        { provide: ActividadService, useValue: mockActividadService },
        { provide: EquipoService, useValue: mockEquipoService },
      ],
    }).compile();

    service = module.get<PedidoService>(PedidoService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('updateLaboratorio', () => {
    it('should update laboratorio del pedido', async () => {
      const mockPedido = { id: 1, estado: 'Pendiente' };
      const mockLaboratorio = {
        id: 2,
        nombre: 'Laboratorio Química',
        capacidad: 30,
      };

      mockPedidoRepository.findOne.mockResolvedValue(mockPedido);
      mockLaboratorioRepository.findOne.mockResolvedValue(mockLaboratorio);
      mockPedidoRepository.update.mockResolvedValue({ affected: 1 });

      const result = await service.updateLaboratorio(1, 2);

      expect(result.success).toBe(true);
      expect(result.laboratorio.id).toBe(2);
      expect(result.laboratorio.nombre).toBe('Laboratorio Química');
      expect(mockPedidoRepository.update).toHaveBeenCalledWith(1, {
        laboratorioId: 2,
      });
    });

    it('should throw NotFoundException if pedido no existe', async () => {
      mockPedidoRepository.findOne.mockResolvedValue(null);

      await expect(service.updateLaboratorio(999, 1)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw NotFoundException if laboratorio no existe', async () => {
      const mockPedido = { id: 1, estado: 'Pendiente' };
      mockPedidoRepository.findOne.mockResolvedValue(mockPedido);
      mockLaboratorioRepository.findOne.mockResolvedValue(null);

      await expect(service.updateLaboratorio(1, 999)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('updateCantidadRecurso', () => {
    it('should update cantidad de un recurso en el pedido', async () => {
      const mockPedido = { id: 1, estado: 'Pendiente' };
      const mockRecurso = {
        id: 1,
        nombre: 'Microscopio',
        tipo: { id: 1, nombre: 'equipo' },
      };
      const mockPedidoRecurso = {
        id: 10,
        pedidoId: 1,
        recursoId: 1,
        cantidad: 5,
      };

      mockPedidoRepository.findOne.mockResolvedValue(mockPedido);
      mockRecursoRepository.findOne.mockResolvedValue(mockRecurso);
      mockStockService.getCantidadDisponible.mockResolvedValue(20);
      mockPedidoRecursoRepository.findOne.mockResolvedValue(mockPedidoRecurso);
      mockPedidoRecursoRepository.update.mockResolvedValue({ affected: 1 });

      const result = await service.updateCantidadRecurso(1, 1, 10, 'equipo');

      expect(result.success).toBe(true);
      expect(result.recurso.id).toBe(1);
      expect(result.recurso.cantidad).toBe(10);
      expect(mockPedidoRecursoRepository.update).toHaveBeenCalledWith(10, {
        cantidad: 10,
      });
    });

    it('should throw BadRequestException if cantidad excede stock', async () => {
      const mockPedido = { id: 1, estado: 'Pendiente' };
      const mockRecurso = {
        id: 1,
        nombre: 'Microscopio',
        tipo: { id: 1, nombre: 'equipo' },
      };

      mockPedidoRepository.findOne.mockResolvedValue(mockPedido);
      mockRecursoRepository.findOne.mockResolvedValue(mockRecurso);
      mockStockService.getCantidadDisponible.mockResolvedValue(10);

      await expect(
        service.updateCantidadRecurso(1, 1, 50, 'equipo'),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw NotFoundException if pedido no existe', async () => {
      mockPedidoRepository.findOne.mockResolvedValue(null);

      await expect(
        service.updateCantidadRecurso(999, 1, 5, 'equipo'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException if recurso no existe', async () => {
      const mockPedido = { id: 1, estado: 'Pendiente' };
      mockPedidoRepository.findOne.mockResolvedValue(mockPedido);
      mockRecursoRepository.findOne.mockResolvedValue(null);

      await expect(
        service.updateCantidadRecurso(1, 999, 5, 'equipo'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException if recurso no está en el pedido', async () => {
      const mockPedido = { id: 1, estado: 'Pendiente' };
      const mockRecurso = { id: 1, nombre: 'Microscopio' };

      mockPedidoRepository.findOne.mockResolvedValue(mockPedido);
      mockRecursoRepository.findOne.mockResolvedValue(mockRecurso);
      mockStockService.getCantidadDisponible.mockResolvedValue(20);
      mockPedidoRecursoRepository.findOne.mockResolvedValue(null);

      await expect(
        service.updateCantidadRecurso(1, 1, 5, 'equipo'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('eliminarRecurso', () => {
    it('should eliminar recurso del pedido', async () => {
      const mockPedido = { id: 1, estado: 'Pendiente' };
      const mockRecurso = {
        id: 1,
        nombre: 'Microscopio',
        tipo: { id: 1, nombre: 'equipo' },
      };
      const mockPedidoRecurso = { id: 10, pedidoId: 1, recursoId: 1 };

      mockPedidoRepository.findOne.mockResolvedValue(mockPedido);
      mockRecursoRepository.findOne.mockResolvedValue(mockRecurso);
      mockPedidoRecursoRepository.findOne.mockResolvedValue(mockPedidoRecurso);
      mockPedidoRecursoRepository.delete.mockResolvedValue({ affected: 1 });

      const result = await service.eliminarRecurso(1, 1, 'equipo');

      expect(result.success).toBe(true);
      expect(result.message).toBe('Recurso eliminado del pedido');
      expect(mockPedidoRecursoRepository.delete).toHaveBeenCalledWith(10);
    });

    it('should throw BadRequestException if tipo no coincide', async () => {
      const mockPedido = { id: 1, estado: 'Pendiente' };
      const mockRecurso = {
        id: 1,
        nombre: 'Tubos',
        tipo: { id: 2, nombre: 'material' },
      };

      mockPedidoRepository.findOne.mockResolvedValue(mockPedido);
      mockRecursoRepository.findOne.mockResolvedValue(mockRecurso);

      await expect(service.eliminarRecurso(1, 1, 'equipo')).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should throw NotFoundException if pedido no existe', async () => {
      mockPedidoRepository.findOne.mockResolvedValue(null);

      await expect(service.eliminarRecurso(999, 1, 'equipo')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw NotFoundException if recurso no está en el pedido', async () => {
      const mockPedido = { id: 1, estado: 'Pendiente' };
      const mockRecurso = {
        id: 1,
        nombre: 'Microscopio',
        tipo: { id: 1, nombre: 'equipo' },
      };

      mockPedidoRepository.findOne.mockResolvedValue(mockPedido);
      mockRecursoRepository.findOne.mockResolvedValue(mockRecurso);
      mockPedidoRecursoRepository.findOne.mockResolvedValue(null);

      await expect(service.eliminarRecurso(1, 1, 'equipo')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('updateJustificacion', () => {
    it('should update justificacion del pedido', async () => {
      const mockPedido = { id: 1, estado: 'Pendiente' };

      mockPedidoRepository.findOne.mockResolvedValue(mockPedido);
      mockPedidoRepository.update.mockResolvedValue({ affected: 1 });

      const result = await service.updateJustificacion(
        1,
        'El laboratorio no tiene capacidad suficiente',
      );

      expect(result.success).toBe(true);
      expect(result.justificacion).toBe(
        'El laboratorio no tiene capacidad suficiente',
      );
      expect(mockPedidoRepository.update).toHaveBeenCalledWith(1, {
        justificacion: 'El laboratorio no tiene capacidad suficiente',
      });
    });

    it('should throw NotFoundException if pedido no existe', async () => {
      mockPedidoRepository.findOne.mockResolvedValue(null);

      await expect(
        service.updateJustificacion(999, 'Justificación'),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
