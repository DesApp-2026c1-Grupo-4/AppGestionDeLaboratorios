import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { HistorialService } from './historial.service';
import { HistorialPedido, EventoPedido } from './historial-pedido.entity';

describe('HistorialService', () => {
  let service: HistorialService;

  const mockHistorialRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HistorialService,
        {
          provide: getRepositoryToken(HistorialPedido),
          useValue: mockHistorialRepository,
        },
      ],
    }).compile();

    service = module.get<HistorialService>(HistorialService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('registrarCambio', () => {
    it('should create a new historial record', async () => {
      const mockHistorial = {
        id: 1,
        pedidoId: 42,
        tipoCambio: EventoPedido.CREACION,
        descripcion: 'Pedido creado por Dr. Carlos Ramírez.',
        fecha: new Date(),
      };

      mockHistorialRepository.create.mockReturnValue(mockHistorial);
      mockHistorialRepository.save.mockResolvedValue(mockHistorial);

      const result = await service.registrarCambio(
        42,
        EventoPedido.CREACION,
        'Pedido creado por Dr. Carlos Ramírez.',
      );

      expect(mockHistorialRepository.create).toHaveBeenCalledWith({
        pedidoId: 42,
        tipoCambio: EventoPedido.CREACION,
        descripcion: 'Pedido creado por Dr. Carlos Ramírez.',
      });
      expect(mockHistorialRepository.save).toHaveBeenCalled();
      expect(result.pedidoId).toBe(42);
      expect(result.tipoCambio).toBe(EventoPedido.CREACION);
    });

    it('should register cambio_estado_aceptado correctly', async () => {
      const mockHistorial = {
        id: 2,
        pedidoId: 42,
        tipoCambio: EventoPedido.CAMBIO_ESTADO_ACEPTADO,
        descripcion: 'Estado cambiado de Pendiente → Aceptado.',
        fecha: new Date(),
      };

      mockHistorialRepository.create.mockReturnValue(mockHistorial);
      mockHistorialRepository.save.mockResolvedValue(mockHistorial);

      const result = await service.registrarCambio(
        42,
        EventoPedido.CAMBIO_ESTADO_ACEPTADO,
        'Estado cambiado de Pendiente → Aceptado.',
      );

      expect(result.tipoCambio).toBe(EventoPedido.CAMBIO_ESTADO_ACEPTADO);
      expect(result.descripcion).toContain('Pendiente → Aceptado');
    });

    it('should register cambio_laboratorio correctly', async () => {
      const mockHistorial = {
        id: 3,
        pedidoId: 42,
        tipoCambio: EventoPedido.CAMBIO_LABORATORIO,
        descripcion: 'Laboratorio asignado: Lab. Química A – Edificio Central.',
        fecha: new Date(),
      };

      mockHistorialRepository.create.mockReturnValue(mockHistorial);
      mockHistorialRepository.save.mockResolvedValue(mockHistorial);

      const result = await service.registrarCambio(
        42,
        EventoPedido.CAMBIO_LABORATORIO,
        'Laboratorio asignado: Lab. Química A – Edificio Central.',
      );

      expect(result.tipoCambio).toBe(EventoPedido.CAMBIO_LABORATORIO);
      expect(result.descripcion).toContain('Laboratorio asignado');
    });

    it('should register cambio_recursos correctly', async () => {
      const mockHistorial = {
        id: 4,
        pedidoId: 42,
        tipoCambio: EventoPedido.CAMBIO_RECURSOS,
        descripcion:
          'Recursos actualizados: se agregaron 2 microscopios ópticos y 25 portaobjetos.',
        fecha: new Date(),
      };

      mockHistorialRepository.create.mockReturnValue(mockHistorial);
      mockHistorialRepository.save.mockResolvedValue(mockHistorial);

      const result = await service.registrarCambio(
        42,
        EventoPedido.CAMBIO_RECURSOS,
        'Recursos actualizados: se agregaron 2 microscopios ópticos y 25 portaobjetos.',
      );

      expect(result.tipoCambio).toBe(EventoPedido.CAMBIO_RECURSOS);
      expect(result.descripcion).toContain('microscopios');
    });
  });

  describe('obtenerPorPedido', () => {
    it('should return historial ordered by fecha DESC', async () => {
      const mockHistorial = [
        {
          id: 2,
          pedidoId: 42,
          tipoCambio: EventoPedido.CAMBIO_ESTADO_ACEPTADO,
          descripcion: 'Estado cambiado',
          fecha: new Date('2026-05-03'),
        },
        {
          id: 1,
          pedidoId: 42,
          tipoCambio: EventoPedido.CREACION,
          descripcion: 'Pedido creado',
          fecha: new Date('2026-05-01'),
        },
      ];

      mockHistorialRepository.find.mockResolvedValue(mockHistorial);

      const result = await service.obtenerPorPedido(42);

      expect(mockHistorialRepository.find).toHaveBeenCalledWith({
        where: { pedidoId: 42 },
        order: { fecha: 'DESC' },
      });
      expect(result).toHaveLength(2);
      expect(result[0].id).toBe(2);
    });

    it('should return empty array if no historial', async () => {
      mockHistorialRepository.find.mockResolvedValue([]);

      const result = await service.obtenerPorPedido(999);

      expect(result).toEqual([]);
    });
  });

  describe('obtenerPorPedidoConDetalles', () => {
    it('should return historial with formatted fecha', async () => {
      const fecha = new Date('2026-05-01T09:00:00.000Z');
      const mockHistorial = [
        {
          id: 1,
          pedidoId: 42,
          tipoCambio: EventoPedido.CREACION,
          descripcion: 'Pedido creado por Dr. Carlos Ramírez.',
          fecha,
        },
      ];

      mockHistorialRepository.find.mockResolvedValue(mockHistorial);

      const result = (await service.obtenerPorPedidoConDetalles(42)) as {
        fecha: string;
        tipoCambio: string;
        descripcion: string;
        id: number;
        pedidoId: number;
      }[];

      expect(result).toHaveLength(1);
      expect(result[0].fecha).toBe(fecha.toISOString());
      expect(result[0].tipoCambio).toBe('creacion');
    });
  });
});
