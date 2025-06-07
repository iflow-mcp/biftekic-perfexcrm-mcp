import { ErrorHandler } from '../../src/errors/ErrorHandler.js';
import { 
  PerfexError, 
  ValidationError, 
  AuthenticationError,
  NotFoundError 
} from '../../src/errors/PerfexError.js';
import { ValidationResult } from '../../src/validation/ValidationSchema.js';
import { jest } from '@jest/globals';

describe('ErrorHandler', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('createSuccessResponse', () => {
    it('should create a standardized success response', () => {
      const data = { id: '1', name: 'Test' };
      const message = 'Operation successful';
      
      const result = ErrorHandler.createSuccessResponse(data, message);

      expect(result).toMatchObject({
        success: true,
        data,
        message,
        requestId: expect.stringMatching(/^req_\d+_\d+$/),
        timestamp: expect.stringMatching(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/)
      });
    });

    it('should use default message when not provided', () => {
      const data = { test: 'data' };
      
      const result = ErrorHandler.createSuccessResponse(data);

      expect(result.message).toBe('Operation completed successfully');
    });

    it('should accept custom request ID', () => {
      const data = { test: 'data' };
      const customRequestId = 'custom_123';
      
      const result = ErrorHandler.createSuccessResponse(data, 'Test', customRequestId);

      expect(result.requestId).toBe(customRequestId);
    });
  });

  describe('createErrorResponse', () => {
    it('should create standardized error response from PerfexError', () => {
      const error = new AuthenticationError('Invalid token');
      
      const result = ErrorHandler.createErrorResponse(error);

      expect(result).toMatchObject({
        success: false,
        error: 'Invalid token',
        code: 'AUTHENTICATION_ERROR',
        statusCode: 401,
        requestId: expect.stringMatching(/^req_\d+_\d+$/),
        timestamp: expect.stringMatching(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/),
        resolutions: expect.arrayContaining([
          expect.objectContaining({
            action: 'Check API Token',
            description: expect.stringContaining('PERFEX_API_TOKEN')
          })
        ])
      });
    });

    it('should create error response from Axios error', () => {
      const axiosError = {
        response: {
          status: 404,
          data: { message: 'Resource not found' }
        },
        message: 'Request failed'
      };
      
      const result = ErrorHandler.createErrorResponse(axiosError);

      expect(result).toMatchObject({
        success: false,
        error: 'Resource not found',
        code: 'NOT_FOUND',
        statusCode: 404
      });
    });

    it('should create error response from generic Error', () => {
      const error = new Error('Generic error');
      const toolName = 'test_tool';
      
      const result = ErrorHandler.createErrorResponse(error, toolName);

      expect(result).toMatchObject({
        success: false,
        error: 'Generic error',
        code: 'TOOL_EXECUTION_ERROR',
        statusCode: 500
      });
    });

    it('should handle unknown error types', () => {
      const error = 'String error';
      
      const result = ErrorHandler.createErrorResponse(error);

      expect(result).toMatchObject({
        success: false,
        error: 'Unknown error occurred',
        code: 'TOOL_EXECUTION_ERROR',
        statusCode: 500
      });
    });
  });

  describe('createValidationError', () => {
    it('should create validation error response', () => {
      const validationResult: ValidationResult = {
        isValid: false,
        errors: [
          { field: 'email', message: 'Invalid email format', value: 'invalid-email' },
          { field: 'name', message: 'Name is required' }
        ]
      };
      
      const result = ErrorHandler.createValidationError(validationResult, 'test_tool');

      expect(result).toMatchObject({
        success: false,
        error: 'Validation failed: Invalid email format, Name is required',
        code: 'VALIDATION_ERROR',
        statusCode: 400,
        resolutions: expect.arrayContaining([
          expect.objectContaining({
            action: 'Fix Validation Errors',
            description: 'Correct the validation errors listed in the details'
          })
        ])
      });
    });
  });

  describe('validateToolArguments', () => {
    it('should return null for valid arguments', () => {
      const validationResult: ValidationResult = {
        isValid: true,
        errors: []
      };
      
      const result = ErrorHandler.validateToolArguments(validationResult, 'test_tool');

      expect(result).toBeNull();
    });

    it('should return error response for invalid arguments', () => {
      const validationResult: ValidationResult = {
        isValid: false,
        errors: [
          { field: 'company', message: 'Company is required' }
        ]
      };
      
      const result = ErrorHandler.validateToolArguments(validationResult, 'test_tool');

      expect(result).toMatchObject({
        success: false,
        code: 'VALIDATION_ERROR',
        statusCode: 400
      });
    });
  });

  describe('wrapToolHandler', () => {
    it('should wrap successful tool execution', async () => {
      const mockHandler = jest.fn(async (_args: any) => ({ id: '1', name: 'Test' }));
      const wrappedHandler = ErrorHandler.wrapToolHandler('test_tool', mockHandler);
      
      const result = await wrappedHandler({ input: 'test' });

      expect(mockHandler).toHaveBeenCalledWith({ input: 'test' });
      expect(result).toMatchObject({
        success: true,
        data: { id: '1', name: 'Test' },
        message: 'Operation completed successfully'
      });
    });

    it('should wrap failed tool execution', async () => {
      const error = new Error('Tool failed');
      const mockHandler = jest.fn(async (_args: any) => { throw error; });
      const wrappedHandler = ErrorHandler.wrapToolHandler('test_tool', mockHandler);
      
      const result = await wrappedHandler({ input: 'test' });

      expect(result).toMatchObject({
        success: false,
        error: 'Tool failed',
        code: 'TOOL_EXECUTION_ERROR'
      });
    });
  });

  describe('Error Resolutions', () => {
    it('should provide specific resolutions for AuthenticationError', () => {
      const error = new AuthenticationError('Invalid credentials');
      
      const result = ErrorHandler.createErrorResponse(error);

      expect(result.resolutions).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            action: 'Check API Token',
            description: expect.stringContaining('PERFEX_API_TOKEN')
          }),
          expect.objectContaining({
            action: 'Verify API Settings',
            description: expect.stringContaining('API is enabled')
          })
        ])
      );
    });

    it('should provide specific resolutions for NotFoundError with Customer', () => {
      const error = new NotFoundError('Customer', '123');
      
      const result = ErrorHandler.createErrorResponse(error);

      expect(result.resolutions).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            action: 'Verify Customer ID',
            description: expect.stringContaining('customer ID exists')
          }),
          expect.objectContaining({
            action: 'List Customers',
            description: expect.stringContaining('perfex_list_customers')
          })
        ])
      );
    });

    it('should provide validation-specific resolutions', () => {
      const validationError = new ValidationError('Validation failed', [
        { field: 'company', message: 'Company is required' },
        { field: 'email', message: 'Invalid email format' }
      ]);
      
      const result = ErrorHandler.createErrorResponse(validationError);

      expect(result.resolutions).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            action: 'Provide Company Name',
            description: expect.stringContaining('Company name is required')
          }),
          expect.objectContaining({
            action: 'Use Valid Email Format',
            description: expect.stringContaining('valid email address')
          })
        ])
      );
    });

    it('should provide generic resolutions for unknown errors', () => {
      const error = new PerfexError('Unknown error', 'UNKNOWN_ERROR');
      
      const result = ErrorHandler.createErrorResponse(error);

      expect(result.resolutions).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            action: 'Check Error Details',
            description: expect.stringContaining('error details')
          }),
          expect.objectContaining({
            action: 'Enable Debug Logging',
            description: expect.stringContaining('PERFEX_LOG_LEVEL=debug')
          })
        ])
      );
    });
  });

  describe('Request ID Generation', () => {
    it('should generate unique request IDs', () => {
      const result1 = ErrorHandler.createSuccessResponse({});
      const result2 = ErrorHandler.createSuccessResponse({});

      expect(result1.requestId).not.toBe(result2.requestId);
      expect(result1.requestId).toMatch(/^req_\d+_\d+$/);
      expect(result2.requestId).toMatch(/^req_\d+_\d+$/);
    });
  });

  describe('Timestamp Generation', () => {
    it('should generate valid ISO timestamps', () => {
      const result = ErrorHandler.createSuccessResponse({});

      expect(result.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
      expect(new Date(result.timestamp).getTime()).toBeGreaterThan(Date.now() - 1000);
    });
  });
});