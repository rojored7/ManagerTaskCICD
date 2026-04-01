import { Test, TestingModule } from '@nestjs/testing';
import { HealthController } from './health.controller';

describe('HealthController', () => {
  let controller: HealthController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
    }).compile();

    controller = module.get<HealthController>(HealthController);
  });

  describe('check', () => {
    it('should return health status with full details', () => {
      // Act
      const result = controller.check();

      // Assert
      expect(result).toBeDefined();
      expect(result.status).toBe('ok');
      expect(result.info).toBeDefined();
      expect(result.info.app).toEqual({ status: 'up' });
      expect(result.info.timestamp).toBeDefined();
      expect(result.error).toEqual({});
      expect(result.details).toEqual({});
    });

    it('should return current timestamp in ISO format', () => {
      // Arrange
      const beforeCall = new Date();

      // Act
      const result = controller.check();

      // Assert
      const afterCall = new Date();
      const resultTimestamp = new Date(result.info.timestamp);
      expect(resultTimestamp.getTime()).toBeGreaterThanOrEqual(
        beforeCall.getTime(),
      );
      expect(resultTimestamp.getTime()).toBeLessThanOrEqual(
        afterCall.getTime(),
      );
    });
  });

  describe('simpleCheck', () => {
    it('should return simple health status', () => {
      // Act
      const result = controller.simpleCheck();

      // Assert
      expect(result).toBeDefined();
      expect(result.status).toBe('ok');
      expect(result.timestamp).toBeDefined();
      expect(result.service).toBe('task-manager-api');
      expect(result.version).toBe('1.0.0');
    });

    it('should include timestamp in simple check', () => {
      // Arrange
      const beforeCall = new Date();

      // Act
      const result = controller.simpleCheck();

      // Assert
      const afterCall = new Date();
      const resultTimestamp = new Date(result.timestamp);
      expect(resultTimestamp.getTime()).toBeGreaterThanOrEqual(
        beforeCall.getTime(),
      );
      expect(resultTimestamp.getTime()).toBeLessThanOrEqual(
        afterCall.getTime(),
      );
    });

    it('should return service name and version', () => {
      // Act
      const result = controller.simpleCheck();

      // Assert
      expect(result.service).toEqual('task-manager-api');
      expect(result.version).toEqual('1.0.0');
    });
  });

  describe('instantiation', () => {
    it('should be defined', () => {
      expect(controller).toBeDefined();
    });

    it('should have check method', () => {
      expect(controller.check).toBeDefined();
      expect(typeof controller.check).toBe('function');
    });

    it('should have simpleCheck method', () => {
      expect(controller.simpleCheck).toBeDefined();
      expect(typeof controller.simpleCheck).toBe('function');
    });
  });
});
