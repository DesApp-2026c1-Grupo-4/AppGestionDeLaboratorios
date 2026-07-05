import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TareaService } from './tarea.service';
import { Tarea, EstadoTarea } from './tarea.entity';
import { Pedido } from '../pedido/pedido.entity';
import { Recurso } from '../recurso/recurso.entity';
import { HistorialService } from '../historial/historial.service';
import { EquipoService } from '../equipo/equipo.service';
import { ReservaEquipo } from '../reserva/entities/reserva-equipo.entity';
import { MovimientoStock } from '../stock/movimiento-stock.entity';
import { ReactivoSustancia } from '../reactivo-sustancia/reactivo-sustancia.entity';
import { NotFoundException } from '@nestjs/common';

describe('TareaService', () => {
  let service: TareaService;

  const mockTareaRepository = {
    find: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    softDelete: jest.fn(),
  };

  const mockPedidoRepository = {
    findOneBy: jest.fn(),
    findOne: jest.fn(),
  };

  const mockRecursoRepository = {
    findOne: jest.fn(),
  };

  const mockHistorialService = {
    registrarCambio: jest.fn(),
  };

  const mockReservaEquipoRepository = {
    find: jest.fn(),
  };

  const mockMovimientoStockRepository = {
    find: jest.fn(),
  };

  const mockReactivoSustanciaRepository = {
    find: jest.fn(),
  };

  const mockEquipoService = {
    findByLaboratorio: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TareaService,
        {
          provide: getRepositoryToken(Tarea),
          useValue: mockTareaRepository,
        },
        {
          provide: getRepositoryToken(Pedido),
          useValue: mockPedidoRepository,
        },
        {
          provide: getRepositoryToken(Recurso),
          useValue: mockRecursoRepository,
        },
        {
          provide: getRepositoryToken(ReservaEquipo),
          useValue: mockReservaEquipoRepository,
        },
        {
          provide: getRepositoryToken(MovimientoStock),
          useValue: mockMovimientoStockRepository,
        },
        {
          provide: getRepositoryToken(ReactivoSustancia),
          useValue: mockReactivoSustanciaRepository,
        },
        {
          provide: HistorialService,
          useValue: mockHistorialService,
        },
        {
          provide: EquipoService,
          useValue: mockEquipoService,
        },
      ],
    }).compile();

    service = module.get<TareaService>(TareaService);
    module.get<Repository<Tarea>>(getRepositoryToken(Tarea));
    module.get<HistorialService>(HistorialService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findByPedido', () => {
    it('should throw NotFoundException if pedido not found', async () => {
      mockPedidoRepository.findOneBy.mockResolvedValue(null);

      await expect(service.findByPedido(999)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should return tareas for a pedido', async () => {
      const mockTareas = [
        {
          id: 1,
          pedidoId: 42,
          descripcion: 'Tarea 1',
          estado: EstadoTarea.PENDIENTE,
        },
        {
          id: 2,
          pedidoId: 42,
          descripcion: 'Tarea 2',
          estado: EstadoTarea.COMPLETADA,
        },
      ];
      mockPedidoRepository.findOneBy.mockResolvedValue({ id: 42 });
      mockTareaRepository.find.mockResolvedValue(mockTareas);

      const result = await service.findByPedido(42);

      expect(result).toHaveLength(2);
      expect(result[0].pedidoId).toBeUndefined();
      expect(mockTareaRepository.find).toHaveBeenCalledWith({
        where: { pedidoId: 42 },
        relations: ['recurso', 'recurso.tipo'],
        order: { creadoEn: 'ASC' },
      });
    });
  });

  describe('findByPedidoAndTipo', () => {
    it('should throw NotFoundException if pedido not found', async () => {
      mockPedidoRepository.findOneBy.mockResolvedValue(null);

      await expect(
        service.findByPedidoAndTipo(999, 'pre-clase'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should return tareas filtradas por tipo', async () => {
      const mockTareas = [
        {
          id: 1,
          pedidoId: 42,
          descripcion: 'Ir a Lab 1 para usar 2x Microscopio',
          estado: EstadoTarea.PENDIENTE,
          tipo: 'pre-clase',
        },
      ];
      mockPedidoRepository.findOneBy.mockResolvedValue({ id: 42 });
      mockTareaRepository.find.mockResolvedValue(mockTareas);

      const result = await service.findByPedidoAndTipo(42, 'pre-clase');

      expect(result).toHaveLength(1);
      expect(mockTareaRepository.find).toHaveBeenCalledWith({
        where: { pedidoId: 42, tipo: 'pre-clase' },
        relations: ['recurso', 'recurso.tipo'],
        order: { creadoEn: 'ASC' },
      });
    });
  });

  describe('create', () => {
    it('should throw NotFoundException if pedido not found', async () => {
      mockPedidoRepository.findOneBy.mockResolvedValue(null);

      await expect(
        service.create({ pedidoId: 999, descripcion: 'Nueva tarea' }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should create a new tarea', async () => {
      const mockPedido = { id: 42 };
      const createDto = { pedidoId: 42, descripcion: 'Nueva tarea' };
      const mockTarea = {
        id: 1,
        pedidoId: 42,
        descripcion: 'Nueva tarea',
        estado: EstadoTarea.PENDIENTE,
      };

      mockPedidoRepository.findOneBy.mockResolvedValue(mockPedido);
      mockTareaRepository.create.mockReturnValue(mockTarea);
      mockTareaRepository.save.mockResolvedValue(mockTarea);

      const result = await service.create(createDto);

      expect(result).toBeDefined();
      expect(mockTareaRepository.create).toHaveBeenCalledWith({
        pedidoId: 42,
        descripcion: 'Nueva tarea',
        estado: EstadoTarea.PENDIENTE,
        tipo: 'pre-clase',
      });
      expect(mockHistorialService.registrarCambio).toHaveBeenCalled();
    });
  });

  describe('createBatch', () => {
    it('should throw NotFoundException if pedido not found', async () => {
      mockPedidoRepository.findOneBy.mockResolvedValue(null);

      await expect(
        service.createBatch({
          pedidoId: 999,
          tareas: [{ descripcion: 'Tarea 1' }],
        }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should create multiple tareas', async () => {
      const mockPedido = { id: 42 };
      const createBatchDto = {
        pedidoId: 42,
        tareas: [{ descripcion: 'Tarea 1' }, { descripcion: 'Tarea 2' }],
      };
      const mockTareas = [
        {
          id: 1,
          pedidoId: 42,
          descripcion: 'Tarea 1',
          estado: EstadoTarea.PENDIENTE,
        },
        {
          id: 2,
          pedidoId: 42,
          descripcion: 'Tarea 2',
          estado: EstadoTarea.PENDIENTE,
        },
      ];

      mockPedidoRepository.findOneBy.mockResolvedValue(mockPedido);
      mockTareaRepository.create.mockImplementation((data) => data as Tarea);
      mockTareaRepository.save.mockResolvedValue(mockTareas);

      const result = await service.createBatch(createBatchDto);

      expect(result).toHaveLength(2);
      expect(mockHistorialService.registrarCambio).toHaveBeenCalledWith(
        42,
        expect.any(String),
        '2 tareas creadas en batch.',
      );
    });
  });

  describe('findOne', () => {
    it('should throw NotFoundException if tarea not found', async () => {
      mockTareaRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });

    it('should return tarea by id', async () => {
      const mockTarea = {
        id: 1,
        descripcion: 'Test tarea',
        estado: EstadoTarea.PENDIENTE,
      };
      mockTareaRepository.findOne.mockResolvedValue(mockTarea);

      const result = await service.findOne(1);

      expect(result).toEqual(mockTarea);
    });
  });

  describe('update', () => {
    it('should throw NotFoundException if tarea not found', async () => {
      mockTareaRepository.findOne.mockResolvedValue(null);

      await expect(
        service.update(999, { descripcion: 'Nueva descripcion' }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should update tarea', async () => {
      const mockTarea = {
        id: 1,
        pedidoId: 42,
        descripcion: 'Tarea original',
        estado: EstadoTarea.PENDIENTE,
      };
      const updateDto = { descripcion: 'Tarea actualizada' };

      mockTareaRepository.findOne.mockResolvedValue(mockTarea);
      mockTareaRepository.save.mockResolvedValue({
        ...mockTarea,
        ...updateDto,
      });

      const result = await service.update(1, updateDto);

      expect(result.descripcion).toBe('Tarea actualizada');
    });

    it('should register cambio in historial when estado changes', async () => {
      const mockTarea = {
        id: 1,
        pedidoId: 42,
        descripcion: 'Tarea',
        estado: EstadoTarea.PENDIENTE,
      };
      const updateDto = { estado: EstadoTarea.COMPLETADA };

      mockTareaRepository.findOne.mockResolvedValue(mockTarea);
      mockTareaRepository.save.mockResolvedValue({
        ...mockTarea,
        estado: EstadoTarea.COMPLETADA,
      });

      await service.update(1, updateDto);

      expect(mockHistorialService.registrarCambio).toHaveBeenCalledWith(
        42,
        expect.any(String),
        expect.stringContaining('cambiada de pendiente a completada'),
      );
    });
  });

  describe('updateEstado', () => {
    it('should update estado of tarea', async () => {
      const mockTarea = {
        id: 1,
        pedidoId: 42,
        descripcion: 'Tarea',
        estado: EstadoTarea.PENDIENTE,
      };

      mockTareaRepository.findOne.mockResolvedValue(mockTarea);
      mockTareaRepository.save.mockResolvedValue({
        ...mockTarea,
        estado: EstadoTarea.COMPLETADA,
      });

      const result = await service.updateEstado(1, EstadoTarea.COMPLETADA);

      expect(result.estado).toBe(EstadoTarea.COMPLETADA);
      expect(mockHistorialService.registrarCambio).toHaveBeenCalled();
    });
  });

  describe('delete', () => {
    it('should delete tarea', async () => {
      const mockTarea = {
        id: 1,
        pedidoId: 42,
        descripcion: 'Tarea a eliminar',
        estado: EstadoTarea.PENDIENTE,
      };

      mockTareaRepository.findOne.mockResolvedValue(mockTarea);
      mockTareaRepository.softDelete.mockResolvedValue({ affected: 1 });

      await service.delete(1);

      expect(mockTareaRepository.softDelete).toHaveBeenCalledWith(1);
      expect(mockHistorialService.registrarCambio).toHaveBeenCalledWith(
        42,
        expect.any(String),
        expect.stringContaining('eliminada'),
      );
    });
  });

  describe('updateBatchEstado', () => {
    it('should update batch estado', async () => {
      mockPedidoRepository.findOneBy.mockResolvedValue({ id: 42 });
      mockTareaRepository.update.mockResolvedValue({ affected: 5 });

      const result = await service.updateBatchEstado(42, {
        estado: EstadoTarea.COMPLETADA,
      });

      expect(result).toEqual({ actualizadas: 5 });
    });

    it('should update batch estado filtrando por tipo', async () => {
      mockPedidoRepository.findOneBy.mockResolvedValue({ id: 42 });
      mockTareaRepository.find.mockResolvedValue([]);
      mockTareaRepository.update.mockResolvedValue({ affected: 3 });

      const result = await service.updateBatchEstado(
        42,
        {
          estado: EstadoTarea.COMPLETADA,
        },
        'pre-clase',
      );

      expect(result).toEqual({ actualizadas: 3 });
      expect(mockTareaRepository.update).toHaveBeenCalledWith(
        { pedidoId: 42, tipo: 'pre-clase' },
        { estado: EstadoTarea.COMPLETADA },
      );
    });
  });

  describe('getProgreso', () => {
    it('should calculate progreso correctly', async () => {
      const mockTareas = [
        { id: 1, estado: EstadoTarea.COMPLETADA },
        { id: 2, estado: EstadoTarea.COMPLETADA },
        { id: 3, estado: EstadoTarea.PENDIENTE },
        { id: 4, estado: EstadoTarea.PENDIENTE },
      ];

      mockTareaRepository.find.mockResolvedValue(mockTareas);

      const result = await service.getProgreso(42);

      expect(result).toEqual({
        total: 4,
        completadas: 2,
        pendientes: 2,
        porcentaje: 50,
      });
    });

    it('should handle empty tareas', async () => {
      mockTareaRepository.find.mockResolvedValue([]);

      const result = await service.getProgreso(42);

      expect(result).toEqual({
        total: 0,
        completadas: 0,
        pendientes: 0,
        porcentaje: 0,
      });
    });
  });

  describe('getProgresoPorTipo', () => {
    it('should calculate progreso filtrando por tipo', async () => {
      const mockTareas = [
        { id: 1, estado: EstadoTarea.COMPLETADA, tipo: 'pre-clase' },
        { id: 2, estado: EstadoTarea.COMPLETADA, tipo: 'pre-clase' },
        { id: 3, estado: EstadoTarea.PENDIENTE, tipo: 'pre-clase' },
      ];

      mockTareaRepository.find.mockResolvedValue(mockTareas);

      const result = await service.getProgresoPorTipo(42, 'pre-clase');

      expect(result).toEqual({
        total: 3,
        completadas: 2,
        pendientes: 1,
        porcentaje: 67,
      });
      expect(mockTareaRepository.find).toHaveBeenCalledWith({
        where: { pedidoId: 42, tipo: 'pre-clase' },
      });
    });

    it('should handle empty tareas for a tipo', async () => {
      mockTareaRepository.find.mockResolvedValue([]);

      const result = await service.getProgresoPorTipo(42, 'post-clase');

      expect(result).toEqual({
        total: 0,
        completadas: 0,
        pendientes: 0,
        porcentaje: 0,
      });
    });
  });

  describe('createFromPedido', () => {
    it('should throw NotFoundException if pedido not found', async () => {
      mockPedidoRepository.findOne.mockResolvedValue(null);

      await expect(service.createFromPedido(999)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should return empty array when pedido has no recursos', async () => {
      const mockPedido = {
        id: 42,
        pedidoRecursos: [],
      };
      mockPedidoRepository.findOne.mockResolvedValue(mockPedido);
      mockReactivoSustanciaRepository.find.mockResolvedValue([]);

      const result = await service.createFromPedido(42);

      expect(result).toEqual([]);
      expect(mockTareaRepository.create).not.toHaveBeenCalled();
      expect(mockTareaRepository.save).not.toHaveBeenCalled();
    });

    it('should create pre-clase y post-clase tareas for equipos', async () => {
      const mockPedido = {
        id: 42,
        laboratorioId: 99,
        pedidoRecursos: [
          {
            cantidad: 2,
            recurso: {
              id: 1,
              nombre: 'Microscopio',
              tipo: { nombre: 'equipo' },
              unidad: 'unidades',
              esReutilizable: true,
            },
          },
        ],
      };
      const mockReservas = [
        {
          equipo: {
            recursoId: 1,
            laboratorioId: 10,
            laboratorio: {
              id: 10,
              nombre: 'Lab A',
              edificio: { id: 1, nombre: 'Edif Norte' },
            },
          },
        },
        {
          equipo: {
            recursoId: 1,
            laboratorioId: 10,
            laboratorio: {
              id: 10,
              nombre: 'Lab A',
              edificio: { id: 1, nombre: 'Edif Norte' },
            },
          },
        },
      ];
      const mockTareasCreadas = [
        {
          id: 1,
          pedidoId: 42,
          descripcion: 'Recoger de Lab A (Edif Norte) Microscopio (2 unidades)',
          estado: EstadoTarea.PENDIENTE,
          tipo: 'pre-clase',
        },
        {
          id: 2,
          pedidoId: 42,
          descripcion: 'Devolver Microscopio (2 unidades) a Lab A (Edif Norte)',
          estado: EstadoTarea.PENDIENTE,
          tipo: 'post-clase',
        },
      ];

      mockPedidoRepository.findOne.mockResolvedValue(mockPedido);
      mockReservaEquipoRepository.find.mockResolvedValue(mockReservas);
      mockMovimientoStockRepository.find.mockResolvedValue([]);
      mockReactivoSustanciaRepository.find.mockResolvedValue([]);
      mockTareaRepository.create.mockImplementation((data) => data as Tarea);
      mockTareaRepository.save.mockResolvedValue(mockTareasCreadas);

      const result = await service.createFromPedido(42);

      expect(result).toHaveLength(2);
      expect(mockTareaRepository.create).toHaveBeenCalledWith({
        pedidoId: 42,
        descripcion: 'Recoger de Lab A (Edif Norte) Microscopio (2 unidades)',
        estado: EstadoTarea.PENDIENTE,
        recursoId: 1,
        tipo: 'pre-clase',
      });
      expect(mockTareaRepository.create).toHaveBeenCalledWith({
        pedidoId: 42,
        descripcion: 'Devolver Microscopio (2 unidades) a Lab A (Edif Norte)',
        estado: EstadoTarea.PENDIENTE,
        recursoId: 1,
        tipo: 'post-clase',
      });
    });

    it('should skip equipos already in the pedido laboratorio', async () => {
      const mockPedido = {
        id: 42,
        laboratorioId: 10,
        pedidoRecursos: [
          {
            cantidad: 2,
            recurso: {
              id: 1,
              nombre: 'Microscopio',
              tipo: { nombre: 'equipo' },
              unidad: 'unidades',
              esReutilizable: true,
            },
          },
        ],
      };
      mockPedidoRepository.findOne.mockResolvedValue(mockPedido);
      mockReservaEquipoRepository.find.mockResolvedValue([
        {
          equipo: {
            recursoId: 1,
            laboratorioId: 10,
            laboratorio: {
              id: 10,
              nombre: 'Lab A',
              edificio: { id: 1, nombre: 'Edif Norte' },
            },
          },
        },
      ]);
      mockMovimientoStockRepository.find.mockResolvedValue([]);
      mockReactivoSustanciaRepository.find.mockResolvedValue([]);
      mockTareaRepository.create.mockImplementation((data) => data as Tarea);
      mockTareaRepository.save.mockImplementation((data) =>
        Promise.resolve(data),
      );

      const result = await service.createFromPedido(42);

      expect(result).toHaveLength(1);
      expect(result[0].tipo).toBe('pre-clase');
      expect(result[0].descripcion).toContain('Preparar');
    });

    it('should create pre-clase for reactivos without post-clase', async () => {
      const mockPedido = {
        id: 42,
        pedidoRecursos: [
          {
            cantidad: 5,
            recurso: {
              id: 5,
              nombre: 'Cloruro de sodio',
              tipo: { nombre: 'reactivo' },
              unidad: 'kg',
              esReutilizable: true,
            },
          },
        ],
      };
      const mockTareasCreadas = [
        {
          id: 1,
          pedidoId: 42,
          descripcion: 'Recoger Cloruro de sodio (5 kg)',
          estado: EstadoTarea.PENDIENTE,
          tipo: 'pre-clase',
        },
      ];

      mockPedidoRepository.findOne.mockResolvedValue(mockPedido);
      mockReservaEquipoRepository.find.mockResolvedValue([]);
      mockMovimientoStockRepository.find.mockResolvedValue([]);
      mockReactivoSustanciaRepository.find.mockResolvedValue([]);
      mockTareaRepository.create.mockImplementation((data) => data as Tarea);
      mockTareaRepository.save.mockResolvedValue(mockTareasCreadas);

      const result = await service.createFromPedido(42);

      expect(result).toHaveLength(1);
      expect(result[0].tipo).toBe('pre-clase');
      expect(mockTareaRepository.create).toHaveBeenCalledWith({
        pedidoId: 42,
        descripcion: 'Recoger Cloruro de sodio (5 kg)',
        estado: EstadoTarea.PENDIENTE,
        recursoId: 5,
        tipo: 'pre-clase',
      });
    });

    it('should create pre-clase y post-clase for reutilizable materials', async () => {
      const mockPedido = {
        id: 42,
        pedidoRecursos: [
          {
            cantidad: 10,
            recurso: {
              id: 3,
              nombre: 'Tubos de ensayo',
              tipo: { nombre: 'material' },
              unidad: 'unidades',
              esReutilizable: true,
            },
          },
        ],
      };
      const mockTareasCreadas = [
        {
          id: 1,
          pedidoId: 42,
          descripcion: 'Recoger Tubos de ensayo (10 unidades)',
          estado: EstadoTarea.PENDIENTE,
          tipo: 'pre-clase',
        },
        {
          id: 2,
          pedidoId: 42,
          descripcion: 'Devolver Tubos de ensayo (10 unidades)',
          estado: EstadoTarea.PENDIENTE,
          tipo: 'post-clase',
        },
      ];

      mockPedidoRepository.findOne.mockResolvedValue(mockPedido);
      mockReservaEquipoRepository.find.mockResolvedValue([]);
      mockMovimientoStockRepository.find.mockResolvedValue([]);
      mockReactivoSustanciaRepository.find.mockResolvedValue([]);
      mockTareaRepository.create.mockImplementation((data) => data as Tarea);
      mockTareaRepository.save.mockResolvedValue(mockTareasCreadas);

      const result = await service.createFromPedido(42);

      expect(result).toHaveLength(2);
      expect(result[0].tipo).toBe('pre-clase');
      expect(result[1].tipo).toBe('post-clase');
    });

    it('should create only pre-clase for non-reutilizable materials', async () => {
      const mockPedido = {
        id: 42,
        pedidoRecursos: [
          {
            cantidad: 10,
            recurso: {
              id: 3,
              nombre: 'Vasos descartables',
              tipo: { nombre: 'material' },
              unidad: 'unidades',
              esReutilizable: false,
            },
          },
        ],
      };
      const mockTareasCreadas = [
        {
          id: 1,
          pedidoId: 42,
          descripcion: 'Recoger Vasos descartables (10 unidades)',
          estado: EstadoTarea.PENDIENTE,
          tipo: 'pre-clase',
        },
      ];

      mockPedidoRepository.findOne.mockResolvedValue(mockPedido);
      mockReservaEquipoRepository.find.mockResolvedValue([]);
      mockMovimientoStockRepository.find.mockResolvedValue([]);
      mockReactivoSustanciaRepository.find.mockResolvedValue([]);
      mockTareaRepository.create.mockImplementation((data) => data as Tarea);
      mockTareaRepository.save.mockResolvedValue(mockTareasCreadas);

      const result = await service.createFromPedido(42);

      expect(result).toHaveLength(1);
      expect(result[0].tipo).toBe('pre-clase');
    });

    it('should create tareas por edificio when stock comes from multiple edificios', async () => {
      const mockPedido = {
        id: 42,
        pedidoRecursos: [
          {
            cantidad: 20,
            recurso: {
              id: 3,
              nombre: 'Tubos de ensayo',
              tipo: { nombre: 'material' },
              unidad: 'unidades',
              esReutilizable: true,
            },
          },
        ],
      };
      const mockMovimientos = [
        { recursoId: 3, cantidad: 12, edificio: { id: 1, nombre: 'Edif A' } },
        { recursoId: 3, cantidad: 8, edificio: { id: 2, nombre: 'Edif B' } },
      ];
      const mockTareasCreadas = [
        {
          id: 1,
          pedidoId: 42,
          descripcion:
            'Recoger Tubos de ensayo (12 unidades) del deposito de Edif A',
          estado: EstadoTarea.PENDIENTE,
          tipo: 'pre-clase',
        },
        {
          id: 2,
          pedidoId: 42,
          descripcion:
            'Devolver Tubos de ensayo (12 unidades) del deposito de Edif A',
          estado: EstadoTarea.PENDIENTE,
          tipo: 'post-clase',
        },
        {
          id: 3,
          pedidoId: 42,
          descripcion:
            'Recoger Tubos de ensayo (8 unidades) del deposito de Edif B',
          estado: EstadoTarea.PENDIENTE,
          tipo: 'pre-clase',
        },
        {
          id: 4,
          pedidoId: 42,
          descripcion:
            'Devolver Tubos de ensayo (8 unidades) del deposito de Edif B',
          estado: EstadoTarea.PENDIENTE,
          tipo: 'post-clase',
        },
      ];

      mockPedidoRepository.findOne.mockResolvedValue(mockPedido);
      mockReservaEquipoRepository.find.mockResolvedValue([]);
      mockMovimientoStockRepository.find.mockResolvedValue(mockMovimientos);
      mockReactivoSustanciaRepository.find.mockResolvedValue([]);
      mockTareaRepository.create.mockImplementation((data) => data as Tarea);
      mockTareaRepository.save.mockResolvedValue(mockTareasCreadas);

      const result = await service.createFromPedido(42);

      expect(result).toHaveLength(4);
    });

    it('should not create tarea when recurso has no tipo', async () => {
      const mockPedido = {
        id: 42,
        pedidoRecursos: [
          {
            cantidad: 10,
            recurso: { id: 3, nombre: 'Algo', tipo: null, unidad: 'unidades' },
          },
        ],
      };

      mockPedidoRepository.findOne.mockResolvedValue(mockPedido);
      mockReactivoSustanciaRepository.find.mockResolvedValue([]);

      const result = await service.createFromPedido(42);

      expect(result).toHaveLength(0);
      expect(mockTareaRepository.create).not.toHaveBeenCalled();
    });
  });
});
