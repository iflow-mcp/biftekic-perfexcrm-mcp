import {
  PerfexError,
  ValidationError,
  ConfigurationError,
  NetworkError,
  AuthenticationError,
  AuthorizationError,
  NotFoundError,
  RateLimitError,
  ServerError,
  ToolExecutionError,
  ErrorFactory
} from '../../src/errors/PerfexError';

describe('PerfexError Classes', () => {
  describe('PerfexError', () => {
    it('should create basic error', () => {
      const error = new PerfexError('Test error', 'TEST_ERROR', 400, { detail: 'test' });
      
      expect(error.message).toBe('Test error');
      expect(error.code).toBe('TEST_ERROR');
      expect(error.statusCode).toBe(400);
      expect(error.details).toEqual({ detail: 'test' });
      expect(error.name).toBe('PerfexError');
    });

    it('should serialize to JSON', () => {
      const error = new PerfexError('Test error', 'TEST_ERROR', 400, { detail: 'test' });
      const json = error.toJSON();
      
      expect(json).toEqual({
        name: 'PerfexError',
        message: 'Test error',
        code: 'TEST_ERROR',
        statusCode: 400,
        details: { detail: 'test' }
      });
    });
  });

  describe('ValidationError', () => {
    it('should create validation error with validation errors', () => {
      const validationErrors = [
        { field: 'name', message: 'Name is required' },
        { field: 'email', message: 'Invalid email format' }
      ];
      
      const error = new ValidationError('Validation failed', validationErrors);
      
      expect(error.message).toBe('Validation failed');
      expect(error.code).toBe('VALIDATION_ERROR');
      expect(error.statusCode).toBe(400);
      expect(error.validationErrors).toEqual(validationErrors);
      expect(error.name).toBe('ValidationError');
    });

    it('should serialize validation error to JSON', () => {
      const validationErrors = [{ field: 'name', message: 'Name is required' }];
      const error = new ValidationError('Validation failed', validationErrors);
      const json = error.toJSON();
      
      expect(json.validationErrors).toEqual(validationErrors);
    });
  });

  describe('ConfigurationError', () => {
    it('should create configuration error', () => {
      const error = new ConfigurationError('Invalid config', { field: 'baseUrl' });
      
      expect(error.message).toBe('Invalid config');
      expect(error.code).toBe('CONFIGURATION_ERROR');
      expect(error.statusCode).toBe(500);
      expect(error.name).toBe('ConfigurationError');
    });
  });

  describe('NetworkError', () => {
    it('should create network error', () => {
      const error = new NetworkError('Connection failed', 0);
      
      expect(error.message).toBe('Connection failed');
      expect(error.code).toBe('NETWORK_ERROR');
      expect(error.statusCode).toBe(0);
      expect(error.name).toBe('NetworkError');
    });
  });

  describe('AuthenticationError', () => {
    it('should create authentication error with default message', () => {
      const error = new AuthenticationError();
      
      expect(error.message).toBe('Authentication failed');
      expect(error.code).toBe('AUTHENTICATION_ERROR');
      expect(error.statusCode).toBe(401);
      expect(error.name).toBe('AuthenticationError');
    });

    it('should create authentication error with custom message', () => {
      const error = new AuthenticationError('Invalid token');
      
      expect(error.message).toBe('Invalid token');
    });
  });

  describe('AuthorizationError', () => {
    it('should create authorization error', () => {
      const error = new AuthorizationError('Access denied');
      
      expect(error.message).toBe('Access denied');
      expect(error.code).toBe('AUTHORIZATION_ERROR');
      expect(error.statusCode).toBe(403);
      expect(error.name).toBe('AuthorizationError');
    });
  });

  describe('NotFoundError', () => {
    it('should create not found error without ID', () => {
      const error = new NotFoundError('User');
      
      expect(error.message).toBe('User not found');
      expect(error.code).toBe('NOT_FOUND');
      expect(error.statusCode).toBe(404);
      expect(error.name).toBe('NotFoundError');
    });

    it('should create not found error with ID', () => {
      const error = new NotFoundError('User', '123');
      
      expect(error.message).toBe('User with ID 123 not found');
    });
  });

  describe('RateLimitError', () => {
    it('should create rate limit error', () => {
      const error = new RateLimitError();
      
      expect(error.message).toBe('Rate limit exceeded');
      expect(error.code).toBe('RATE_LIMIT_ERROR');
      expect(error.statusCode).toBe(429);
      expect(error.name).toBe('RateLimitError');
    });
  });

  describe('ServerError', () => {
    it('should create server error', () => {
      const error = new ServerError();
      
      expect(error.message).toBe('Internal server error');
      expect(error.code).toBe('SERVER_ERROR');
      expect(error.statusCode).toBe(500);
      expect(error.name).toBe('ServerError');
    });
  });

  describe('ToolExecutionError', () => {
    it('should create tool execution error', () => {
      const error = new ToolExecutionError('test_tool', 'Tool failed to execute');
      
      expect(error.message).toBe('Tool failed to execute');
      expect(error.code).toBe('TOOL_EXECUTION_ERROR');
      expect(error.statusCode).toBe(500);
      expect(error.toolName).toBe('test_tool');
      expect(error.name).toBe('ToolExecutionError');
    });

    it('should serialize tool execution error to JSON', () => {
      const error = new ToolExecutionError('test_tool', 'Tool failed');
      const json = error.toJSON();
      
      expect(json.toolName).toBe('test_tool');
    });
  });
});

describe('ErrorFactory', () => {
  describe('fromAxiosError', () => {
    it('should create NetworkError for network errors', () => {
      const axiosError = {
        message: 'Network Error',
        response: undefined
      };
      
      const error = ErrorFactory.fromAxiosError(axiosError);
      
      expect(error).toBeInstanceOf(NetworkError);
      expect(error.message).toBe('Network error: Unable to connect to server');
      expect(error.statusCode).toBe(0);
    });

    it('should create ValidationError for 400 status', () => {
      const axiosError = {
        response: {
          status: 400,
          data: { message: 'Invalid data' }
        }
      };
      
      const error = ErrorFactory.fromAxiosError(axiosError);
      
      expect(error).toBeInstanceOf(ValidationError);
      expect(error.statusCode).toBe(400);
    });

    it('should create AuthenticationError for 401 status', () => {
      const axiosError = {
        response: {
          status: 401,
          data: { message: 'Unauthorized' }
        }
      };
      
      const error = ErrorFactory.fromAxiosError(axiosError);
      
      expect(error).toBeInstanceOf(AuthenticationError);
      expect(error.statusCode).toBe(401);
    });

    it('should create AuthorizationError for 403 status', () => {
      const axiosError = {
        response: {
          status: 403,
          data: { message: 'Forbidden' }
        }
      };
      
      const error = ErrorFactory.fromAxiosError(axiosError);
      
      expect(error).toBeInstanceOf(AuthorizationError);
      expect(error.statusCode).toBe(403);
    });

    it('should create NotFoundError for 404 status', () => {
      const axiosError = {
        response: {
          status: 404,
          data: { message: 'Not found' }
        }
      };
      
      const error = ErrorFactory.fromAxiosError(axiosError);
      
      expect(error).toBeInstanceOf(NotFoundError);
      expect(error.statusCode).toBe(404);
    });

    it('should create RateLimitError for 429 status', () => {
      const axiosError = {
        response: {
          status: 429,
          data: { message: 'Too many requests' }
        }
      };
      
      const error = ErrorFactory.fromAxiosError(axiosError);
      
      expect(error).toBeInstanceOf(RateLimitError);
      expect(error.statusCode).toBe(429);
    });

    it('should create ServerError for 5xx status', () => {
      const axiosError = {
        response: {
          status: 500,
          data: { message: 'Internal server error' }
        }
      };
      
      const error = ErrorFactory.fromAxiosError(axiosError);
      
      expect(error).toBeInstanceOf(ServerError);
      expect(error.statusCode).toBe(500);
    });

    it('should create generic PerfexError for unknown status', () => {
      const axiosError = {
        response: {
          status: 418,
          data: { message: "I'm a teapot" }
        }
      };
      
      const error = ErrorFactory.fromAxiosError(axiosError);
      
      expect(error).toBeInstanceOf(PerfexError);
      expect(error.statusCode).toBe(418);
      expect(error.code).toBe('UNKNOWN_ERROR');
    });
  });

  describe('fromValidationResult', () => {
    it('should create ValidationError from validation errors', () => {
      const validationErrors = [
        { field: 'name', message: 'Name is required' },
        { field: 'email', message: 'Invalid email' }
      ];
      
      const error = ErrorFactory.fromValidationResult(validationErrors);
      
      expect(error).toBeInstanceOf(ValidationError);
      expect(error.message).toBe('Validation failed: Name is required, Invalid email');
      expect(error.validationErrors).toEqual(validationErrors);
    });
  });

  describe('toolNotFound', () => {
    it('should create NotFoundError for tool', () => {
      const error = ErrorFactory.toolNotFound('test_tool');
      
      expect(error).toBeInstanceOf(NotFoundError);
      expect(error.message).toBe('Tool with ID test_tool not found');
    });
  });

  describe('invalidConfiguration', () => {
    it('should create ConfigurationError without value', () => {
      const error = ErrorFactory.invalidConfiguration('baseUrl');
      
      expect(error).toBeInstanceOf(ConfigurationError);
      expect(error.message).toBe('Missing required configuration: baseUrl');
    });

    it('should create ConfigurationError with value', () => {
      const error = ErrorFactory.invalidConfiguration('timeout', 'invalid');
      
      expect(error).toBeInstanceOf(ConfigurationError);
      expect(error.message).toBe('Invalid configuration for timeout: invalid');
    });
  });
});