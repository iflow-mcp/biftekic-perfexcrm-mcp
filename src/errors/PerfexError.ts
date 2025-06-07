import { ValidationError as ValidationErrorType } from '../validation/ValidationSchema.js';

export class PerfexError extends Error {
  public readonly code: string;
  public readonly statusCode: number;
  public readonly details?: any;

  constructor(message: string, code: string, statusCode: number = 500, details?: any) {
    super(message);
    this.name = 'PerfexError';
    this.code = code;
    this.statusCode = statusCode;
    this.details = details;

    // Maintains proper stack trace for where our error was thrown (only available on V8)
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, PerfexError);
    }
  }

  public toJSON() {
    return {
      name: this.name,
      message: this.message,
      code: this.code,
      statusCode: this.statusCode,
      details: this.details,
    };
  }
}

export class ValidationError extends PerfexError {
  public readonly validationErrors: ValidationErrorType[];

  constructor(message: string, validationErrors: ValidationErrorType[], details?: any) {
    super(message, 'VALIDATION_ERROR', 400, details);
    this.name = 'ValidationError';
    this.validationErrors = validationErrors;
  }

  public toJSON() {
    return {
      ...super.toJSON(),
      validationErrors: this.validationErrors,
    };
  }
}

export class ConfigurationError extends PerfexError {
  constructor(message: string, details?: any) {
    super(message, 'CONFIGURATION_ERROR', 500, details);
    this.name = 'ConfigurationError';
  }
}

export class NetworkError extends PerfexError {
  constructor(message: string, statusCode: number = 500, details?: any) {
    super(message, 'NETWORK_ERROR', statusCode, details);
    this.name = 'NetworkError';
  }
}

export class AuthenticationError extends PerfexError {
  constructor(message: string = 'Authentication failed', details?: any) {
    super(message, 'AUTHENTICATION_ERROR', 401, details);
    this.name = 'AuthenticationError';
  }
}

export class AuthorizationError extends PerfexError {
  constructor(message: string = 'Authorization failed', details?: any) {
    super(message, 'AUTHORIZATION_ERROR', 403, details);
    this.name = 'AuthorizationError';
  }
}

export class NotFoundError extends PerfexError {
  constructor(resource: string, id?: string, details?: any) {
    const message = id ? `${resource} with ID ${id} not found` : `${resource} not found`;
    super(message, 'NOT_FOUND', 404, details);
    this.name = 'NotFoundError';
  }
}

export class RateLimitError extends PerfexError {
  constructor(message: string = 'Rate limit exceeded', details?: any) {
    super(message, 'RATE_LIMIT_ERROR', 429, details);
    this.name = 'RateLimitError';
  }
}

export class ServerError extends PerfexError {
  constructor(message: string = 'Internal server error', details?: any) {
    super(message, 'SERVER_ERROR', 500, details);
    this.name = 'ServerError';
  }
}

export class ToolExecutionError extends PerfexError {
  public readonly toolName: string;

  constructor(toolName: string, message: string, details?: any) {
    super(message, 'TOOL_EXECUTION_ERROR', 500, details);
    this.name = 'ToolExecutionError';
    this.toolName = toolName;
  }

  public toJSON() {
    return {
      ...super.toJSON(),
      toolName: this.toolName,
    };
  }
}

// Error factory functions
export class ErrorFactory {
  public static fromAxiosError(error: any): PerfexError {
    if (!error.response) {
      return new NetworkError('Network error: Unable to connect to server', 0, error);
    }

    const { status, data } = error.response;
    const message = data?.message || error.message || 'Unknown error occurred';

    switch (status) {
      case 400:
        return new ValidationError(message, [], data);
      case 401:
        return new AuthenticationError(message, data);
      case 403:
        return new AuthorizationError(message, data);
      case 404:
        return new NotFoundError('Resource', undefined, data);
      case 429:
        return new RateLimitError(message, data);
      case 500:
      case 502:
      case 503:
      case 504:
        return new ServerError(message, data);
      default:
        return new PerfexError(message, 'UNKNOWN_ERROR', status, data);
    }
  }

  public static fromValidationResult(validationErrors: ValidationErrorType[]): ValidationError {
    const message = `Validation failed: ${validationErrors.map(e => e.message).join(', ')}`;
    return new ValidationError(message, validationErrors);
  }

  public static toolNotFound(toolName: string): PerfexError {
    return new NotFoundError('Tool', toolName);
  }

  public static invalidConfiguration(field: string, value?: any): ConfigurationError {
    const message = value !== undefined 
      ? `Invalid configuration for ${field}: ${value}` 
      : `Missing required configuration: ${field}`;
    return new ConfigurationError(message, { field, value });
  }
}