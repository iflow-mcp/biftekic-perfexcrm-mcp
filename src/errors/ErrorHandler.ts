// @ts-nocheck
import { 
  PerfexError, 
  ValidationError, 
  ToolExecutionError,
  ErrorFactory
} from './PerfexError.js';
import { ValidationResult } from '../validation/ValidationSchema.js';

export interface ErrorResolution {
  action: string;
  description: string;
  documentation?: string;
}

export interface EnhancedErrorResponse {
  success: false;
  error: string;
  code: string;
  statusCode: number;
  details?: any;
  resolutions?: ErrorResolution[];
  requestId?: string;
  timestamp: string;
}

export interface SuccessResponse<T = any> {
  success: true;
  data: T;
  message: string;
  requestId?: string;
  timestamp: string;
}

export type StandardResponse<T = any> = EnhancedErrorResponse | SuccessResponse<T>;

export class ErrorHandler {
  private static requestCounter = 0;

  /**
   * Generate a unique request ID for tracking
   */
  private static generateRequestId(): string {
    ErrorHandler.requestCounter++;
    return `req_${Date.now()}_${ErrorHandler.requestCounter}`;
  }

  /**
   * Create a standardized success response
   */
  public static createSuccessResponse<T>(
    data: T, 
    message: string = 'Operation completed successfully',
    requestId?: string
  ): SuccessResponse<T> {
    return {
      success: true,
      data,
      message,
      requestId: requestId || ErrorHandler.generateRequestId(),
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Create a standardized error response from any error
   */
  public static createErrorResponse(
    error: any,
    toolName?: string,
    requestId?: string
  ): EnhancedErrorResponse {
    let perfexError: PerfexError;

    // Convert to PerfexError if not already
    if (error instanceof PerfexError) {
      perfexError = error;
    } else if (error?.response) {
      // Axios error
      perfexError = ErrorFactory.fromAxiosError(error);
    } else if (error instanceof Error) {
      perfexError = new ToolExecutionError(
        toolName || 'unknown',
        error.message,
        { originalError: error.name }
      );
    } else {
      perfexError = new ToolExecutionError(
        toolName || 'unknown',
        'Unknown error occurred',
        { originalError: error }
      );
    }

    const resolutions = ErrorHandler.getErrorResolutions(perfexError);

    return {
      success: false,
      error: perfexError.message,
      code: perfexError.code,
      statusCode: perfexError.statusCode,
      details: perfexError.details,
      resolutions,
      requestId: requestId || ErrorHandler.generateRequestId(),
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Get contextual error resolutions based on error type
   */
  private static getErrorResolutions(error: PerfexError): ErrorResolution[] {
    const resolutions: ErrorResolution[] = [];

    switch (error.constructor.name) {
      case 'AuthenticationError':
        resolutions.push(
          {
            action: 'Check API Token',
            description: 'Verify that your PERFEX_API_TOKEN is correct and not expired'
          },
          {
            action: 'Verify API Settings',
            description: 'Ensure API is enabled in your PerfexCRM Settings → API'
          },
          {
            action: 'Check Staff Permissions',
            description: 'Verify that the staff member associated with the token has appropriate permissions'
          }
        );
        break;

      case 'AuthorizationError':
        resolutions.push(
          {
            action: 'Check Permissions',
            description: 'Verify that your user account has permission to perform this action'
          },
          {
            action: 'Contact Administrator',
            description: 'Ask your PerfexCRM administrator to grant the necessary permissions'
          }
        );
        break;

      case 'NetworkError':
        resolutions.push(
          {
            action: 'Check Connectivity',
            description: 'Verify internet connection and that the PerfexCRM server is accessible'
          },
          {
            action: 'Verify Base URL',
            description: 'Ensure PERFEX_API_BASE_URL is correct and includes the protocol (https://)'
          },
          {
            action: 'Check Firewall/Proxy',
            description: 'Verify that no firewall or proxy is blocking the connection'
          }
        );
        break;

      case 'NotFoundError':
        if (error.message.includes('Customer')) {
          resolutions.push(
            {
              action: 'Verify Customer ID',
              description: 'Check that the customer ID exists and is correct'
            },
            {
              action: 'List Customers',
              description: 'Use perfex_list_customers to see available customers'
            }
          );
        } else if (error.message.includes('Project')) {
          resolutions.push(
            {
              action: 'Verify Project ID',
              description: 'Check that the project ID exists and is correct'
            },
            {
              action: 'List Projects',
              description: 'Use perfex_list_projects to see available projects'
            }
          );
        } else if (error.message.includes('Task')) {
          resolutions.push(
            {
              action: 'Verify Task ID',
              description: 'Check that the task ID exists and is correct'
            },
            {
              action: 'List Tasks',
              description: 'Use perfex_list_tasks to see available tasks'
            }
          );
        } else if (error.message.includes('Milestone')) {
          resolutions.push(
            {
              action: 'Verify Milestone ID',
              description: 'Check that the milestone ID exists and is correct'
            },
            {
              action: 'List Milestones',
              description: 'Use perfex_list_milestones to see available milestones'
            }
          );
        }
        break;

      case 'ValidationError':
        const validationError = error as ValidationError;
        resolutions.push(
          {
            action: 'Fix Validation Errors',
            description: 'Correct the validation errors listed in the details'
          },
          {
            action: 'Check Required Fields',
            description: 'Ensure all required parameters are provided with valid values'
          }
        );
        
        // Add specific resolutions for common validation errors
        if (validationError.validationErrors?.some(e => e.field === 'company')) {
          resolutions.push({
            action: 'Provide Company Name',
            description: 'Company name is required for customer operations'
          });
        }
        if (validationError.validationErrors?.some(e => e.field === 'email')) {
          resolutions.push({
            action: 'Use Valid Email Format',
            description: 'Provide a valid email address (e.g., user@example.com)'
          });
        }
        break;

      case 'RateLimitError':
        resolutions.push(
          {
            action: 'Wait and Retry',
            description: 'Wait a few moments before making additional requests'
          },
          {
            action: 'Implement Rate Limiting',
            description: 'Add delays between requests to avoid hitting API limits'
          },
          {
            action: 'Contact Administrator',
            description: 'Ask about increasing API rate limits if needed for your use case'
          }
        );
        break;

      case 'ServerError':
        resolutions.push(
          {
            action: 'Retry Request',
            description: 'Try the request again as this may be a temporary server issue'
          },
          {
            action: 'Check Server Status',
            description: 'Verify that your PerfexCRM server is running and accessible'
          },
          {
            action: 'Check Server Logs',
            description: 'Look at PerfexCRM server logs for more detailed error information'
          }
        );
        break;

      case 'ConfigurationError':
        resolutions.push(
          {
            action: 'Check Environment Variables',
            description: 'Verify all required environment variables are set correctly'
          },
          {
            action: 'Validate Configuration',
            description: 'Ensure PERFEX_API_BASE_URL and PERFEX_API_TOKEN are properly configured'
          },
          {
            action: 'Review Documentation',
            description: 'Check the setup documentation for proper configuration steps',
            documentation: 'docs/setup/claude-desktop-config.md'
          }
        );
        break;

      default:
        resolutions.push(
          {
            action: 'Check Error Details',
            description: 'Review the error details for more specific information'
          },
          {
            action: 'Enable Debug Logging',
            description: 'Set PERFEX_LOG_LEVEL=debug for more detailed error information'
          },
          {
            action: 'Contact Support',
            description: 'If the error persists, contact support with the full error details'
          }
        );
    }

    return resolutions;
  }

  /**
   * Create validation error from validation result
   */
  public static createValidationError(
    validationResult: ValidationResult,
    toolName?: string,
    requestId?: string
  ): EnhancedErrorResponse {
    const validationError = ErrorFactory.fromValidationResult(validationResult.errors);
    return ErrorHandler.createErrorResponse(validationError, toolName, requestId);
  }

  /**
   * Wrap a tool handler with enhanced error handling
   */
  public static wrapToolHandler<T = any, R = any>(
    toolName: string,
    handler: (args: T) => Promise<R>
  ): (args: T) => Promise<StandardResponse<R>> {
    return async (args: T): Promise<StandardResponse<R>> => {
      const requestId = ErrorHandler.generateRequestId();
      
      try {
        const result = await handler(args);
        return ErrorHandler.createSuccessResponse(result, 'Operation completed successfully', requestId);
      } catch (error) {
        return ErrorHandler.createErrorResponse(error, toolName, requestId);
      }
    };
  }

  /**
   * Validate tool arguments and create error response if validation fails
   */
  public static validateToolArguments(
    validationResult: ValidationResult,
    toolName: string
  ): EnhancedErrorResponse | null {
    if (!validationResult.isValid) {
      return ErrorHandler.createValidationError(validationResult, toolName);
    }
    return null;
  }
}