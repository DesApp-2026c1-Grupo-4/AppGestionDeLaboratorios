import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ValidateStockRecursoMiddleware } from './stock.middleware';
import { ValidateMovimientoStockMiddleware } from './stock.middleware';
import { ValidateStockSuficienteMiddleware } from './stock.middleware';
import { ValidateStockExistsMiddleware } from './stock.middleware';
import { RecursoExistsMiddleware } from './stock.middleware';
import { Stock } from '../stock.entity';
import { Recurso } from '../../recurso/recurso.entity';

describe('Stock Middlewares', () => {
  describe('ValidateMovimientoStockMiddleware', () => {
    it('should throw BadRequestException when cantidad is missing', () => {
      const middleware = new ValidateMovimientoStockMiddleware();
      const req = { body: { tipo: 'ingreso' } } as any;
      const res = {} as any;
      const next = jest.fn();

      expect(() => middleware.use(req, res, next)).toThrow(BadRequestException);
    });

    it('should throw BadRequestException when cantidad is 0', () => {
      const middleware = new ValidateMovimientoStockMiddleware();
      const req = { body: { cantidad: 0, tipo: 'ingreso' } } as any;
      const res = {} as any;
      const next = jest.fn();

      expect(() => middleware.use(req, res, next)).toThrow(BadRequestException);
    });

    it('should throw BadRequestException when cantidad is negative', () => {
      const middleware = new ValidateMovimientoStockMiddleware();
      const req = { body: { cantidad: -5, tipo: 'ingreso' } } as any;
      const res = {} as any;
      const next = jest.fn();

      expect(() => middleware.use(req, res, next)).toThrow(BadRequestException);
    });

    it('should throw BadRequestException when tipo is invalid', () => {
      const middleware = new ValidateMovimientoStockMiddleware();
      const req = {
        method: 'POST',
        body: { cantidad: 10, tipo: 'invalid' },
      } as any;
      const res = {} as any;
      const next = jest.fn();

      expect(() => middleware.use(req, res, next)).toThrow(BadRequestException);
    });

    it('should throw BadRequestException when tipo is missing on POST', () => {
      const middleware = new ValidateMovimientoStockMiddleware();
      const req = { method: 'POST', body: { cantidad: 10 } } as any;
      const res = {} as any;
      const next = jest.fn();

      expect(() => middleware.use(req, res, next)).toThrow(BadRequestException);
    });

    it('should call next() when tipo is missing on PUT (optional)', () => {
      const middleware = new ValidateMovimientoStockMiddleware();
      const req = { method: 'PUT', body: { cantidad: 10 } } as any;
      const res = {} as any;
      const next = jest.fn();

      middleware.use(req, res, next);
      expect(next).toHaveBeenCalled();
    });

    it('should call next() when valid', () => {
      const middleware = new ValidateMovimientoStockMiddleware();
      const req = {
        method: 'POST',
        body: { cantidad: 10, tipo: 'ingreso' },
      } as any;
      const res = {} as any;
      const next = jest.fn();

      middleware.use(req, res, next);

      expect(next).toHaveBeenCalled();
    });

    it('should call next() for valid en_uso type', () => {
      const middleware = new ValidateMovimientoStockMiddleware();
      const req = {
        method: 'POST',
        body: { cantidad: 5, tipo: 'en_uso' },
      } as any;
      const res = {} as any;
      const next = jest.fn();

      middleware.use(req, res, next);

      expect(next).toHaveBeenCalled();
    });

    it('should call next() for valid desecho type', () => {
      const middleware = new ValidateMovimientoStockMiddleware();
      const req = {
        method: 'POST',
        body: { cantidad: 3, tipo: 'desecho' },
      } as any;
      const res = {} as any;
      const next = jest.fn();

      middleware.use(req, res, next);

      expect(next).toHaveBeenCalled();
    });
  });

  describe('ValidateStockRecursoMiddleware', () => {
    let middleware: ValidateStockRecursoMiddleware;
    let mockRecursoRepository: any;
    let mockStockRepository: any;

    beforeEach(() => {
      mockRecursoRepository = {
        findOneBy: jest.fn(),
        findOne: jest.fn(),
      };
      mockStockRepository = {
        findOneBy: jest.fn(),
        findBy: jest.fn(),
      };

      middleware = new ValidateStockRecursoMiddleware(
        mockRecursoRepository,
        mockStockRepository,
      );
    });

    it('should call next() when recursoId is not present', async () => {
      const req = { body: {}, params: {} } as any;
      const res = {} as any;
      const next = jest.fn();

      await middleware.use(req, res, next);

      expect(next).toHaveBeenCalled();
    });

    it('should throw NotFoundException when recurso does not exist', async () => {
      mockRecursoRepository.findOne.mockResolvedValue(null);

      const req = { body: { recursoId: 999 }, params: {} } as any;
      const res = {} as any;
      const next = jest.fn();

      await expect(middleware.use(req, res, next)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw BadRequestException when stock is not configured for en_uso', async () => {
      mockRecursoRepository.findOne.mockResolvedValue({
        id: 1,
        nombre: 'Test',
        tipo: { nombre: 'reactivo' },
      });
      mockStockRepository.findOneBy.mockResolvedValue(null);

      const req = { body: { recursoId: 1, tipo: 'en_uso' }, params: {} } as any;
      const res = {} as any;
      const next = jest.fn();

      await expect(middleware.use(req, res, next)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should call next() for ingreso when stock does not exist (creates new stock)', async () => {
      mockRecursoRepository.findOne.mockResolvedValue({
        id: 1,
        nombre: 'Test',
        tipo: { nombre: 'reactivo' },
      });
      mockStockRepository.findOneBy.mockResolvedValue(null);

      const req = {
        body: { recursoId: 1, tipo: 'ingreso' },
        params: {},
      } as any;
      const res = {} as any;
      const next = jest.fn();

      await middleware.use(req, res, next);

      expect(next).toHaveBeenCalled();
    });

    it('should call next() when recurso exists and has stock', async () => {
      mockRecursoRepository.findOne.mockResolvedValue({
        id: 1,
        nombre: 'Test',
        tipo: { nombre: 'material' },
      });
      mockStockRepository.findOneBy.mockResolvedValue({
        id: 1,
        recursoId: 1,
        cantidadActual: 50,
      });

      const req = { body: { recursoId: 1 }, params: {} } as any;
      const res = {} as any;
      const next = jest.fn();

      await middleware.use(req, res, next);

      expect(next).toHaveBeenCalled();
    });
  });

  describe('ValidateStockSuficienteMiddleware', () => {
    let middleware: ValidateStockSuficienteMiddleware;
    let mockStockRepository: any;

    beforeEach(() => {
      mockStockRepository = {
        findOneBy: jest.fn(),
      };

      middleware = new ValidateStockSuficienteMiddleware(mockStockRepository);
    });

    it('should call next() when recursoId is not present', async () => {
      const req = { body: {} } as any;
      const res = {} as any;
      const next = jest.fn();

      await middleware.use(req, res, next);

      expect(next).toHaveBeenCalled();
    });

    it('should call next() for tipo ingreso (no validation needed)', async () => {
      const req = {
        body: { recursoId: 1, cantidad: 10, tipo: 'ingreso' },
      } as any;
      const res = {} as any;
      const next = jest.fn();

      await middleware.use(req, res, next);

      expect(next).toHaveBeenCalled();
      expect(mockStockRepository.findOneBy).not.toHaveBeenCalled();
    });

    it('should call next() for ingreso even when stock does not exist', async () => {
      mockStockRepository.findOneBy.mockResolvedValue(null);

      const req = {
        body: { recursoId: 1, cantidad: 10, tipo: 'ingreso' },
      } as any;
      const res = {} as any;
      const next = jest.fn();

      await middleware.use(req, res, next);

      expect(next).toHaveBeenCalled();
    });

    it('should throw BadRequestException when stock is insufficient for en_uso', async () => {
      mockStockRepository.findOneBy.mockResolvedValue({
        recursoId: 1,
        cantidadActual: 5,
      });

      const req = {
        body: { recursoId: 1, cantidad: 10, tipo: 'en_uso' },
      } as any;
      const res = {} as any;
      const next = jest.fn();

      await expect(middleware.use(req, res, next)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should throw BadRequestException when stock is insufficient for desecho', async () => {
      mockStockRepository.findOneBy.mockResolvedValue({
        recursoId: 1,
        cantidadActual: 3,
      });

      const req = {
        body: { recursoId: 1, cantidad: 10, tipo: 'desecho' },
      } as any;
      const res = {} as any;
      const next = jest.fn();

      await expect(middleware.use(req, res, next)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should call next() when stock is sufficient for en_uso', async () => {
      mockStockRepository.findOneBy.mockResolvedValue({
        recursoId: 1,
        cantidadActual: 50,
      });

      const req = {
        body: { recursoId: 1, cantidad: 10, tipo: 'en_uso' },
      } as any;
      const res = {} as any;
      const next = jest.fn();

      await middleware.use(req, res, next);

      expect(next).toHaveBeenCalled();
    });

    it('should throw BadRequestException when stock record not found for en_uso', async () => {
      mockStockRepository.findOneBy.mockResolvedValue(null);

      const req = {
        body: { recursoId: 1, cantidad: 10, tipo: 'en_uso' },
      } as any;
      const res = {} as any;
      const next = jest.fn();

      await expect(middleware.use(req, res, next)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('ValidateStockExistsMiddleware', () => {
    let middleware: ValidateStockExistsMiddleware;
    let mockStockRepository: any;
    let mockRecursoRepository: any;

    beforeEach(() => {
      mockStockRepository = {
        findBy: jest.fn(),
      };
      mockRecursoRepository = {
        findOne: jest.fn(),
      };

      middleware = new ValidateStockExistsMiddleware(
        mockStockRepository,
        mockRecursoRepository,
      );
    });

    it('should call next() when recursoId is not present in params', async () => {
      const req = { params: {} } as any;
      const res = {} as any;
      const next = jest.fn();

      await middleware.use(req, res, next);

      expect(next).toHaveBeenCalled();
    });

    it('should throw NotFoundException when stock does not exist', async () => {
      mockStockRepository.findBy.mockResolvedValue([]);
      mockRecursoRepository.findOne.mockResolvedValue({
        id: 999,
        nombre: 'Test',
        tipo: { nombre: 'reactivo' },
      });

      const req = { params: { recursoId: '999' } } as any;
      const res = {} as any;
      const next = jest.fn();

      await expect(middleware.use(req, res, next)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should call next() when stock exists', async () => {
      mockStockRepository.findBy.mockResolvedValue([
        { id: 1, recursoId: 1, cantidadActual: 50 },
      ]);

      const req = { params: { recursoId: '1' } } as any;
      const res = {} as any;
      const next = jest.fn();

      await middleware.use(req, res, next);

      expect(next).toHaveBeenCalled();
    });
  });

  describe('RecursoExistsMiddleware', () => {
    let middleware: RecursoExistsMiddleware;
    let mockRecursoRepository: any;

    beforeEach(() => {
      mockRecursoRepository = {
        findOneBy: jest.fn(),
      };

      middleware = new RecursoExistsMiddleware(mockRecursoRepository);
    });

    it('should call next() when recursoId is not present in params', async () => {
      const req = { params: {} } as any;
      const res = {} as any;
      const next = jest.fn();

      await middleware.use(req, res, next);

      expect(next).toHaveBeenCalled();
    });

    it('should throw NotFoundException when recurso does not exist', async () => {
      mockRecursoRepository.findOneBy.mockResolvedValue(null);

      const req = { params: { recursoId: '999' } } as any;
      const res = {} as any;
      const next = jest.fn();

      await expect(middleware.use(req, res, next)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should call next() when recurso exists', async () => {
      mockRecursoRepository.findOneBy.mockResolvedValue({
        id: 1,
        nombre: 'Microscopio',
      });

      const req = { params: { recursoId: '1' } } as any;
      const res = {} as any;
      const next = jest.fn();

      await middleware.use(req, res, next);

      expect(next).toHaveBeenCalled();
    });
  });
});
