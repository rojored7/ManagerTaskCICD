import { Test, TestingModule } from '@nestjs/testing';
import { HttpExceptionFilter } from './http-exception.filter';
import { ArgumentsHost, HttpException, HttpStatus } from '@nestjs/common';
import { BusinessException } from '../exceptions/business.exceptions';

describe('HttpExceptionFilter', () => {
  let filter: HttpExceptionFilter;
  let mockResponse: any;
  let mockRequest: any;
  let mockHost: ArgumentsHost;

  beforeEach(async () => {
    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };

    mockRequest = {
      url: '/api/test',
      method: 'POST',
    };

    mockHost = {
      switchToHttp: jest.fn().mockReturnValue({
        getResponse: () => mockResponse,
        getRequest: () => mockRequest,
      }),
    } as unknown as ArgumentsHost;

    const module: TestingModule = await Test.createTestingModule({
      providers: [HttpExceptionFilter],
    }).compile();

    filter = module.get<HttpExceptionFilter>(HttpExceptionFilter);
  });

  it('debe manejar HttpException estándar', () => {
    const exception = new HttpException('Test error', HttpStatus.BAD_REQUEST);

    filter.catch(exception, mockHost);

    expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.BAD_REQUEST);
    expect(mockResponse.json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: HttpStatus.BAD_REQUEST,
        message: 'Test error',
        timestamp: expect.any(String),
        path: '/api/test',
      }),
    );
  });

  it('debe manejar BusinessException', () => {
    const exception = new BusinessException(
      'Business error',
      HttpStatus.CONFLICT,
    );

    filter.catch(exception, mockHost);

    expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.CONFLICT);
    expect(mockResponse.json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: HttpStatus.CONFLICT,
        message: 'Business error',
      }),
    );
  });

  it('debe incluir timestamp en formato ISO', () => {
    const exception = new HttpException('Test error', HttpStatus.BAD_REQUEST);

    filter.catch(exception, mockHost);

    const callArgs = mockResponse.json.mock.calls[0][0];
    expect(callArgs.timestamp).toBeDefined();
    expect(() => new Date(callArgs.timestamp)).not.toThrow();
  });

  it('debe incluir path de la request', () => {
    const exception = new HttpException('Test error', HttpStatus.BAD_REQUEST);

    filter.catch(exception, mockHost);

    expect(mockResponse.json).toHaveBeenCalledWith(
      expect.objectContaining({
        path: '/api/test',
      }),
    );
  });

  it('debe manejar errores sin objeto de respuesta', () => {
    const exception = new HttpException(
      'Simple error',
      HttpStatus.INTERNAL_SERVER_ERROR,
    );

    filter.catch(exception, mockHost);

    expect(mockResponse.json).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'Simple error',
      }),
    );
  });

  it('debe extraer mensaje de objeto de respuesta', () => {
    const exception = new HttpException(
      { message: 'Detailed error', errors: ['field1', 'field2'] },
      HttpStatus.BAD_REQUEST,
    );

    filter.catch(exception, mockHost);

    expect(mockResponse.json).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'Detailed error',
        errors: ['field1', 'field2'],
      }),
    );
  });

  it('should use exception.message when error.message is not available', () => {
    // Create an exception where the response object doesn't have a message property
    const exception = new HttpException(
      { error: 'Some error', data: 'some data' }, // No 'message' property
      HttpStatus.BAD_REQUEST,
    );

    filter.catch(exception, mockHost);

    // Should fall back to exception.message
    expect(mockResponse.json).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'Http Exception', // Default message from HttpException
        error: 'Some error',
      }),
    );
  });
});
