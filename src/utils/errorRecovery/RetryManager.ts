/**
 * Retry Manager with exponential backoff for PerfexCRM MCP Server
 * Provides intelligent retry mechanisms with various backoff strategies
 */

import { EventEmitter } from 'events';
import {
  RetryConfig,
  ErrorContext,
  ErrorCategory,
} from '../../types/errorRecovery.js';

/**
 * Retry attempt information
 */
export interface RetryAttempt {
  attemptNumber: number;
  startTime: number;
  endTime?: number;
  duration?: number;
  error?: Error;
  success: boolean;
  delay: number;
}

/**
 * Retry session tracking
 */
export interface RetrySession {
  id: string;
  operation: string;
  startTime: number;
  endTime?: number;
  totalDuration?: number;
  attempts: RetryAttempt[];
  config: RetryConfig;
  finalResult?: any;
  finalError?: Error;
  success: boolean;
}

export class RetryManager extends EventEmitter {
  private static instance: RetryManager;
  private activeSessions: Map<string, RetrySession> = new Map();
  private sessionHistory: RetrySession[] = [];
  private maxHistorySize = 1000;

  private constructor() {
    super();
  }

  public static getInstance(): RetryManager {
    if (!RetryManager.instance) {
      RetryManager.instance = new RetryManager();
    }
    return RetryManager.instance;
  }

  /**
   * Execute operation with retry logic
   */
  public async executeWithRetry<T>(
    operation: () => Promise<T>,
    config: RetryConfig,
    context: ErrorContext
  ): Promise<T> {
    const sessionId = this.generateSessionId();
    const session: RetrySession = {
      id: sessionId,
      operation: context.operation,
      startTime: Date.now(),
      attempts: [],
      config: { ...config },
      success: false
    };

    this.activeSessions.set(sessionId, session);

    try {
      const result = await this.executeAttempts(operation, session, context);
      session.success = true;
      session.finalResult = result;
      return result;
    } catch (error) {
      session.success = false;
      session.finalError = error as Error;
      throw error;
    } finally {
      session.endTime = Date.now();
      session.totalDuration = session.endTime - session.startTime;
      
      this.activeSessions.delete(sessionId);
      this.addToHistory(session);
      
      this.emit('retrySessionCompleted', session);
    }
  }

  /**
   * Create retry configuration for specific error categories
   */
  public createRetryConfig(options: {
    errorCategories: ErrorCategory[];
    maxAttempts?: number;
    baseDelay?: number;
    maxDelay?: number;
    backoffMultiplier?: number;
    jitter?: boolean;
    customCondition?: (error: ErrorContext) => boolean;
  }): RetryConfig {
    return {
      maxAttempts: options.maxAttempts || 3,
      baseDelay: options.baseDelay || 1000,
      maxDelay: options.maxDelay || 30000,
      backoffMultiplier: options.backoffMultiplier || 2,
      jitter: options.jitter !== false,
      retryableErrors: options.errorCategories,
      nonRetryableErrors: [],
      retryCondition: options.customCondition
    };
  }

  /**
   * Get retry statistics
   */
  public getRetryStatistics(): {
    totalSessions: number;
    activeSessions: number;
    successRate: number;
    averageAttempts: number;
    averageDuration: number;
    errorCategoryStats: { [category: string]: { attempts: number; successes: number } };
  } {
    const totalSessions = this.sessionHistory.length;
    const activeSessions = this.activeSessions.size;
    const successfulSessions = this.sessionHistory.filter(s => s.success).length;
    const successRate = totalSessions > 0 ? successfulSessions / totalSessions : 0;

    const totalAttempts = this.sessionHistory.reduce((sum, s) => sum + s.attempts.length, 0);
    const averageAttempts = totalSessions > 0 ? totalAttempts / totalSessions : 0;

    const totalDuration = this.sessionHistory.reduce((sum, s) => sum + (s.totalDuration || 0), 0);
    const averageDuration = totalSessions > 0 ? totalDuration / totalSessions : 0;

    // Analyze by error category
    const errorCategoryStats: { [category: string]: { attempts: number; successes: number } } = {};
    
    this.sessionHistory.forEach(session => {
      session.attempts.forEach(attempt => {
        if (attempt.error) {
          const category = this.categorizeError(attempt.error);
          if (!errorCategoryStats[category]) {
            errorCategoryStats[category] = { attempts: 0, successes: 0 };
          }
          errorCategoryStats[category].attempts++;
          if (attempt.success) {
            errorCategoryStats[category].successes++;
          }
        }
      });
    });

    return {
      totalSessions,
      activeSessions,
      successRate,
      averageAttempts,
      averageDuration,
      errorCategoryStats
    };
  }

  /**
   * Optimize retry configuration based on historical data
   */
  public optimizeRetryConfig(operation: string): RetryConfig | null {
    const operationSessions = this.sessionHistory.filter(s => s.operation === operation);
    
    if (operationSessions.length < 10) {
      return null; // Not enough data
    }

    const successfulSessions = operationSessions.filter(s => s.success);
    // const successRate = successfulSessions.length / operationSessions.length;

    // Analyze optimal number of attempts
    const attemptSuccessRates = new Map<number, { successes: number; total: number }>();
    
    operationSessions.forEach(session => {
      session.attempts.forEach((attempt, index) => {
        const attemptNumber = index + 1;
        if (!attemptSuccessRates.has(attemptNumber)) {
          attemptSuccessRates.set(attemptNumber, { successes: 0, total: 0 });
        }
        const stats = attemptSuccessRates.get(attemptNumber)!;
        stats.total++;
        if (attempt.success) {
          stats.successes++;
        }
      });
    });

    // Find optimal max attempts (where additional attempts don't significantly improve success rate)
    let optimalMaxAttempts = 3;
    let bestImprovement = 0;
    
    for (let attempts = 2; attempts <= 10; attempts++) {
      const currentStats = attemptSuccessRates.get(attempts);
      const previousStats = attemptSuccessRates.get(attempts - 1);
      
      if (currentStats && previousStats && currentStats.total > 5) {
        const currentRate = currentStats.successes / currentStats.total;
        const previousRate = previousStats.successes / previousStats.total;
        const improvement = currentRate - previousRate;
        
        if (improvement > bestImprovement && improvement > 0.05) { // 5% improvement threshold
          bestImprovement = improvement;
          optimalMaxAttempts = attempts;
        }
      }
    }

    // Analyze optimal delays
    const successfulDelays = successfulSessions
      .flatMap(s => s.attempts.slice(1)) // Skip first attempt (no delay)
      .filter(a => a.success)
      .map(a => a.delay);

    const averageSuccessfulDelay = successfulDelays.length > 0 
      ? successfulDelays.reduce((sum, delay) => sum + delay, 0) / successfulDelays.length
      : 1000;

    // Common error categories for this operation
    const errorCategories = new Set<ErrorCategory>();
    operationSessions.forEach(session => {
      session.attempts.forEach(attempt => {
        if (attempt.error) {
          errorCategories.add(this.categorizeError(attempt.error));
        }
      });
    });

    return {
      maxAttempts: optimalMaxAttempts,
      baseDelay: Math.min(averageSuccessfulDelay, 2000),
      maxDelay: Math.max(averageSuccessfulDelay * 10, 30000),
      backoffMultiplier: 2,
      jitter: true,
      retryableErrors: Array.from(errorCategories).filter(cat => 
        [ErrorCategory.NETWORK, ErrorCategory.TIMEOUT, ErrorCategory.RATE_LIMIT, ErrorCategory.SERVER_ERROR].includes(cat)
      ),
      nonRetryableErrors: [ErrorCategory.AUTHENTICATION, ErrorCategory.AUTHORIZATION, ErrorCategory.VALIDATION]
    };
  }

  public clearHistory(): void {
    this.sessionHistory = [];
  }

  private async executeAttempts<T>(
    operation: () => Promise<T>,
    session: RetrySession,
    context: ErrorContext
  ): Promise<T> {
    let lastError: Error;

    for (let attemptNumber = 1; attemptNumber <= session.config.maxAttempts; attemptNumber++) {
      const attempt: RetryAttempt = {
        attemptNumber,
        startTime: Date.now(),
        success: false,
        delay: 0
      };

      // Calculate delay for retry attempts (not first attempt)
      if (attemptNumber > 1) {
        attempt.delay = this.calculateDelay(attemptNumber - 1, session.config);
        await this.sleep(attempt.delay);
      }

      try {
        this.emit('retryAttemptStarted', { 
          sessionId: session.id, 
          attemptNumber, 
          delay: attempt.delay 
        });

        const result = await operation();
        
        attempt.endTime = Date.now();
        attempt.duration = attempt.endTime - attempt.startTime;
        attempt.success = true;
        session.attempts.push(attempt);

        this.emit('retryAttemptSucceeded', { 
          sessionId: session.id, 
          attemptNumber, 
          duration: attempt.duration 
        });

        return result;

      } catch (error) {
        lastError = error as Error;
        attempt.endTime = Date.now();
        attempt.duration = attempt.endTime - attempt.startTime;
        attempt.error = lastError;
        attempt.success = false;
        session.attempts.push(attempt);

        const errorContext: ErrorContext = {
          ...context,
          errorType: lastError.name,
          errorMessage: lastError.message,
          retryAttempt: attemptNumber
        };

        const shouldRetry = this.shouldRetry(lastError, errorContext, session.config, attemptNumber);

        this.emit('retryAttemptFailed', { 
          sessionId: session.id, 
          attemptNumber, 
          error: lastError, 
          willRetry: shouldRetry && attemptNumber < session.config.maxAttempts 
        });

        if (!shouldRetry || attemptNumber >= session.config.maxAttempts) {
          break;
        }
      }
    }

    throw lastError!;
  }

  private shouldRetry(
    error: Error,
    context: ErrorContext,
    config: RetryConfig,
    attemptNumber: number
  ): boolean {
    // Check max attempts
    if (attemptNumber >= config.maxAttempts) {
      return false;
    }

    // Check custom retry condition first
    if (config.retryCondition) {
      return config.retryCondition(context);
    }

    // Check non-retryable errors
    const errorCategory = this.categorizeError(error);
    if (config.nonRetryableErrors.includes(errorCategory)) {
      return false;
    }

    // Check retryable errors
    if (config.retryableErrors.length > 0) {
      return config.retryableErrors.includes(errorCategory);
    }

    // Default behavior: retry on network, timeout, and server errors
    return [
      ErrorCategory.NETWORK,
      ErrorCategory.TIMEOUT,
      ErrorCategory.SERVER_ERROR,
      ErrorCategory.RATE_LIMIT
    ].includes(errorCategory);
  }

  private calculateDelay(retryAttempt: number, config: RetryConfig): number {
    // Calculate exponential backoff
    let delay = config.baseDelay * Math.pow(config.backoffMultiplier, retryAttempt - 1);
    
    // Apply maximum delay limit
    delay = Math.min(delay, config.maxDelay);

    // Add jitter if enabled
    if (config.jitter) {
      const jitterAmount = delay * 0.1; // 10% jitter
      const jitter = (Math.random() - 0.5) * 2 * jitterAmount;
      delay = Math.max(0, delay + jitter);
    }

    return Math.round(delay);
  }

  private categorizeError(error: Error): ErrorCategory {
    const message = error.message.toLowerCase();
    const name = error.name.toLowerCase();

    if (message.includes('timeout') || name.includes('timeout')) {
      return ErrorCategory.TIMEOUT;
    }
    if (message.includes('network') || message.includes('connection')) {
      return ErrorCategory.NETWORK;
    }
    if (message.includes('rate limit') || message.includes('429')) {
      return ErrorCategory.RATE_LIMIT;
    }
    if (message.includes('auth') || message.includes('401')) {
      return ErrorCategory.AUTHENTICATION;
    }
    if (message.includes('forbidden') || message.includes('403')) {
      return ErrorCategory.AUTHORIZATION;
    }
    if (message.includes('validation') || message.includes('400')) {
      return ErrorCategory.VALIDATION;
    }
    if (message.includes('500') || message.includes('internal server')) {
      return ErrorCategory.SERVER_ERROR;
    }
    if (message.includes('404') || message.includes('not found')) {
      return ErrorCategory.CLIENT_ERROR;
    }

    return ErrorCategory.SERVER_ERROR; // Default category
  }

  private generateSessionId(): string {
    return `retry_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private addToHistory(session: RetrySession): void {
    this.sessionHistory.push(session);
    
    // Limit history size
    if (this.sessionHistory.length > this.maxHistorySize) {
      this.sessionHistory = this.sessionHistory.slice(-this.maxHistorySize);
    }
  }
}

/**
 * Retry utilities and preset configurations
 */
export class RetryUtils {
  /**
   * Create a quick retry config for API calls
   */
  public static createQuickRetry(): RetryConfig {
    return {
      maxAttempts: 2,
      baseDelay: 500,
      maxDelay: 2000,
      backoffMultiplier: 2,
      jitter: true,
      retryableErrors: [ErrorCategory.NETWORK, ErrorCategory.TIMEOUT],
      nonRetryableErrors: [ErrorCategory.AUTHENTICATION, ErrorCategory.VALIDATION]
    };
  }

  /**
   * Create a robust retry config for critical operations
   */
  public static createRobustRetry(): RetryConfig {
    return {
      maxAttempts: 5,
      baseDelay: 1000,
      maxDelay: 60000,
      backoffMultiplier: 2.5,
      jitter: true,
      retryableErrors: [
        ErrorCategory.NETWORK,
        ErrorCategory.TIMEOUT,
        ErrorCategory.RATE_LIMIT,
        ErrorCategory.SERVER_ERROR
      ],
      nonRetryableErrors: [
        ErrorCategory.AUTHENTICATION,
        ErrorCategory.AUTHORIZATION,
        ErrorCategory.VALIDATION,
        ErrorCategory.CLIENT_ERROR
      ]
    };
  }

  /**
   * Create a gentle retry config for rate-limited APIs
   */
  public static createRateLimitRetry(): RetryConfig {
    return {
      maxAttempts: 3,
      baseDelay: 5000, // Start with 5 seconds
      maxDelay: 120000, // Max 2 minutes
      backoffMultiplier: 2,
      jitter: true,
      retryableErrors: [ErrorCategory.RATE_LIMIT],
      nonRetryableErrors: [
        ErrorCategory.AUTHENTICATION,
        ErrorCategory.AUTHORIZATION,
        ErrorCategory.VALIDATION,
        ErrorCategory.CLIENT_ERROR
      ]
    };
  }

  /**
   * Create a custom retry config with validation
   */
  public static createCustomRetry(config: Partial<RetryConfig>): RetryConfig {
    const defaultConfig = this.createQuickRetry();
    const customConfig = { ...defaultConfig, ...config };

    // Validate configuration
    if (customConfig.maxAttempts < 1 || customConfig.maxAttempts > 20) {
      throw new Error('maxAttempts must be between 1 and 20');
    }
    if (customConfig.baseDelay < 0 || customConfig.baseDelay > 60000) {
      throw new Error('baseDelay must be between 0 and 60000 ms');
    }
    if (customConfig.maxDelay < customConfig.baseDelay) {
      throw new Error('maxDelay must be greater than or equal to baseDelay');
    }
    if (customConfig.backoffMultiplier < 1 || customConfig.backoffMultiplier > 10) {
      throw new Error('backoffMultiplier must be between 1 and 10');
    }

    return customConfig;
  }

  /**
   * Calculate the total maximum time a retry operation could take
   */
  public static calculateMaxRetryTime(config: RetryConfig): number {
    let totalTime = 0;
    let delay = config.baseDelay;

    for (let i = 1; i < config.maxAttempts; i++) {
      totalTime += Math.min(delay, config.maxDelay);
      delay *= config.backoffMultiplier;
    }

    return totalTime;
  }

  /**
   * Get recommended retry config based on operation type
   */
  public static getRecommendedConfig(operationType: 'database' | 'api' | 'file' | 'network'): RetryConfig {
    switch (operationType) {
      case 'database':
        return {
          maxAttempts: 3,
          baseDelay: 1000,
          maxDelay: 10000,
          backoffMultiplier: 2,
          jitter: false,
          retryableErrors: [ErrorCategory.NETWORK, ErrorCategory.TIMEOUT],
          nonRetryableErrors: [ErrorCategory.VALIDATION, ErrorCategory.CLIENT_ERROR]
        };
      
      case 'api':
        return this.createRobustRetry();
      
      case 'file':
        return {
          maxAttempts: 2,
          baseDelay: 100,
          maxDelay: 1000,
          backoffMultiplier: 2,
          jitter: false,
          retryableErrors: [ErrorCategory.RESOURCE_EXHAUSTION],
          nonRetryableErrors: [ErrorCategory.VALIDATION, ErrorCategory.CLIENT_ERROR]
        };
      
      case 'network':
        return {
          maxAttempts: 4,
          baseDelay: 2000,
          maxDelay: 30000,
          backoffMultiplier: 2,
          jitter: true,
          retryableErrors: [ErrorCategory.NETWORK, ErrorCategory.TIMEOUT],
          nonRetryableErrors: [ErrorCategory.AUTHENTICATION, ErrorCategory.AUTHORIZATION]
        };
      
      default:
        return this.createQuickRetry();
    }
  }
}