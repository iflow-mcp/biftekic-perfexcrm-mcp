/**
 * Tests for Retry Manager
 */

import { RetryManager, RetryUtils } from '../../../src/utils/errorRecovery/RetryManager.js';
import { ErrorCategory, ErrorSeverity } from '../../../src/types/errorRecovery.js';

describe('RetryManager', () => {
  let retryManager: RetryManager;

  beforeEach(() => {
    retryManager = RetryManager.getInstance();
    retryManager.clearHistory();
  });

  describe('Basic Retry Functionality', () => {
    it('should execute operation without retry if successful', async () => {
      const operation = async () => 'success';
      const config = RetryUtils.createQuickRetry();
      const context = {
        operation: 'test_operation',
        timestamp: Date.now(),
        errorType: 'TestError',
        errorMessage: 'Test error',
        severity: ErrorSeverity.LOW,
        category: ErrorCategory.NETWORK
      };

      const result = await retryManager.executeWithRetry(operation, config, context);

      expect(result).toBe('success');
    });

    it('should retry failed operations', async () => {
      let attemptCount = 0;
      const operation = async () => {
        attemptCount++;
        if (attemptCount === 1) {
          throw new Error('Network timeout');
        }
        return 'success';
      };

      const config = RetryUtils.createQuickRetry();
      const context = {
        operation: 'retry_test',
        timestamp: Date.now(),
        errorType: 'NetworkError',
        errorMessage: 'Network timeout',
        severity: ErrorSeverity.MEDIUM,
        category: ErrorCategory.NETWORK
      };

      const result = await retryManager.executeWithRetry(operation, config, context);
      expect(result).toBe('success');
    });

    it('should throw error after max attempts exceeded', async () => {
      const operation = async () => {
        throw new Error('Persistent failure');
      };
      
      const config = {
        maxAttempts: 2,
        baseDelay: 10,
        maxDelay: 100,
        backoffMultiplier: 2,
        jitter: false,
        retryableErrors: [ErrorCategory.NETWORK],
        nonRetryableErrors: []
      };
      const context = {
        operation: 'fail_test',
        timestamp: Date.now(),
        errorType: 'NetworkError',
        errorMessage: 'Persistent failure',
        severity: ErrorSeverity.HIGH,
        category: ErrorCategory.NETWORK
      };

      await expect(retryManager.executeWithRetry(operation, config, context))
        .rejects.toThrow('Persistent failure');
    });

    it('should not retry non-retryable errors', async () => {
      const operation = async () => {
        throw new Error('Authentication failed');
      };
      
      const config = RetryUtils.createQuickRetry();
      const context = {
        operation: 'auth_test',
        timestamp: Date.now(),
        errorType: 'AuthError',
        errorMessage: 'Authentication failed',
        severity: ErrorSeverity.HIGH,
        category: ErrorCategory.AUTHENTICATION
      };

      await expect(retryManager.executeWithRetry(operation, config, context))
        .rejects.toThrow('Authentication failed');
    });
  });

  describe('Custom Retry Conditions', () => {
    it('should use custom retry condition when provided', async () => {
      let attemptCount = 0;
      const operation = async () => {
        attemptCount++;
        throw new Error('Custom error');
      };

      const config = {
        maxAttempts: 3,
        baseDelay: 10,
        maxDelay: 100,
        backoffMultiplier: 2,
        jitter: false,
        retryableErrors: [],
        nonRetryableErrors: [],
        retryCondition: (context: any) => {
          // Only retry on first attempt
          return context.retryAttempt === 1;
        }
      };

      const context = {
        operation: 'custom_condition_test',
        timestamp: Date.now(),
        errorType: 'CustomError',
        errorMessage: 'Custom error',
        severity: ErrorSeverity.LOW,
        category: ErrorCategory.CLIENT_ERROR
      };

      await expect(retryManager.executeWithRetry(operation, config, context))
        .rejects.toThrow('Custom error');

      expect(attemptCount).toBe(2); // Original + 1 retry
    });
  });

  describe('Statistics and Optimization', () => {
    it('should provide retry statistics', async () => {
      // Execute some retry operations
      const operation1 = async () => {
        throw new Error('Network error');
      };
      const operation2 = async () => 'success';

      const config = RetryUtils.createQuickRetry();
      const context1 = {
        operation: 'stats_test_1',
        timestamp: Date.now(),
        errorType: 'NetworkError',
        errorMessage: 'Network error',
        severity: ErrorSeverity.MEDIUM,
        category: ErrorCategory.NETWORK
      };

      const context2 = {
        operation: 'stats_test_2',
        timestamp: Date.now(),
        errorType: 'Success',
        errorMessage: 'Success',
        severity: ErrorSeverity.LOW,
        category: ErrorCategory.NETWORK
      };

      try {
        await retryManager.executeWithRetry(operation1, config, context1);
      } catch {
        // Expected to fail
      }

      await retryManager.executeWithRetry(operation2, config, context2);

      const stats = retryManager.getRetryStatistics();

      expect(stats.totalSessions).toBe(2);
      expect(stats.activeSessions).toBe(0);
      expect(stats.successRate).toBe(0.5);
      expect(stats.averageAttempts).toBeGreaterThan(0);
      expect(typeof stats.errorCategoryStats).toBe('object');
    });

    it('should optimize retry configuration based on history', async () => {
      // Generate enough history for optimization
      const operation = async () => 'success';
      const config = RetryUtils.createQuickRetry();

      for (let i = 0; i < 15; i++) {
        const context = {
          operation: 'optimize_test',
          timestamp: Date.now(),
          errorType: 'Success',
          errorMessage: 'Success',
          severity: ErrorSeverity.LOW,
          category: ErrorCategory.NETWORK
        };

        await retryManager.executeWithRetry(operation, config, context);
      }

      const optimizedConfig = retryManager.optimizeRetryConfig('optimize_test');
      expect(optimizedConfig).toBeDefined();
      expect(optimizedConfig?.maxAttempts).toBeGreaterThan(0);
    });

    it('should return null for insufficient optimization data', () => {
      const optimizedConfig = retryManager.optimizeRetryConfig('insufficient_data');
      expect(optimizedConfig).toBeNull();
    });
  });
});

describe('RetryUtils', () => {
  describe('Preset Configurations', () => {
    it('should create quick retry configuration', () => {
      const config = RetryUtils.createQuickRetry();

      expect(config.maxAttempts).toBe(2);
      expect(config.baseDelay).toBe(500);
      expect(config.jitter).toBe(true);
      expect(config.retryableErrors).toContain(ErrorCategory.NETWORK);
      expect(config.nonRetryableErrors).toContain(ErrorCategory.AUTHENTICATION);
    });

    it('should create robust retry configuration', () => {
      const config = RetryUtils.createRobustRetry();

      expect(config.maxAttempts).toBe(5);
      expect(config.baseDelay).toBe(1000);
      expect(config.maxDelay).toBe(60000);
      expect(config.backoffMultiplier).toBe(2.5);
      expect(config.retryableErrors).toContain(ErrorCategory.RATE_LIMIT);
    });

    it('should create rate limit retry configuration', () => {
      const config = RetryUtils.createRateLimitRetry();

      expect(config.maxAttempts).toBe(3);
      expect(config.baseDelay).toBe(5000);
      expect(config.maxDelay).toBe(120000);
      expect(config.retryableErrors).toEqual([ErrorCategory.RATE_LIMIT]);
    });
  });

  describe('Custom Configuration', () => {
    it('should create custom retry configuration', () => {
      const customConfig = RetryUtils.createCustomRetry({
        maxAttempts: 4,
        baseDelay: 2000
      });

      expect(customConfig.maxAttempts).toBe(4);
      expect(customConfig.baseDelay).toBe(2000);
      expect(customConfig.jitter).toBe(true); // From defaults
    });

    it('should validate custom configuration', () => {
      expect(() => {
        RetryUtils.createCustomRetry({ maxAttempts: 0 });
      }).toThrow('maxAttempts must be between 1 and 20');

      expect(() => {
        RetryUtils.createCustomRetry({ baseDelay: -1 });
      }).toThrow('baseDelay must be between 0 and 60000 ms');

      expect(() => {
        RetryUtils.createCustomRetry({ 
          baseDelay: 1000,
          maxDelay: 500
        });
      }).toThrow('maxDelay must be greater than or equal to baseDelay');

      expect(() => {
        RetryUtils.createCustomRetry({ backoffMultiplier: 11 });
      }).toThrow('backoffMultiplier must be between 1 and 10');
    });
  });

  describe('Utility Functions', () => {
    it('should calculate maximum retry time', () => {
      const config = {
        maxAttempts: 3,
        baseDelay: 1000,
        maxDelay: 10000,
        backoffMultiplier: 2,
        jitter: false,
        retryableErrors: [],
        nonRetryableErrors: []
      };

      const maxTime = RetryUtils.calculateMaxRetryTime(config);
      // 1000 + 2000 = 3000ms
      expect(maxTime).toBe(3000);
    });

    it('should get recommended configuration for different operation types', () => {
      const dbConfig = RetryUtils.getRecommendedConfig('database');
      expect(dbConfig.maxAttempts).toBe(3);
      expect(dbConfig.jitter).toBe(false);

      const apiConfig = RetryUtils.getRecommendedConfig('api');
      expect(apiConfig.maxAttempts).toBe(5);

      const fileConfig = RetryUtils.getRecommendedConfig('file');
      expect(fileConfig.baseDelay).toBe(100);

      const networkConfig = RetryUtils.getRecommendedConfig('network');
      expect(networkConfig.maxAttempts).toBe(4);
      expect(networkConfig.jitter).toBe(true);
    });
  });
});