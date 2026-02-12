// @ts-nocheck
/**
 * Comprehensive Error Recovery Manager for PerfexCRM MCP Server
 * Orchestrates all error recovery mechanisms including circuit breakers, retries, and fallbacks
 */

import { EventEmitter } from 'events';
import {
  IErrorRecoveryManager,
  RecoveryConfig,
  ErrorContext,
  RecoveryActionResult,
  RecoveryStrategy,
  ErrorPattern,
  ErrorCorrelation,
  RecoveryMetrics,
  CircuitBreakerConfig,
  FallbackConfig,
  CircuitBreakerStateInfo,
  HealthCheckResult,
  ErrorCategory,
  DEFAULT_RECOVERY_CONFIG,
  COMMON_ERROR_PATTERNS
} from '../../types/errorRecovery.js';
import { CircuitBreakerFactory } from './CircuitBreaker.js';
import { RetryManager } from './RetryManager.js';
import { HealthMonitor } from './HealthMonitor.js';

export class ErrorRecoveryManager extends EventEmitter implements IErrorRecoveryManager {
  private static instance: ErrorRecoveryManager;
  private config: RecoveryConfig;
  private circuitBreakerFactory: CircuitBreakerFactory;
  private retryManager: RetryManager;
  private healthMonitor: HealthMonitor;
  private errorPatterns: Map<string, ErrorPattern> = new Map();
  private recentErrors: ErrorContext[] = [];
  private recoveryHistory: RecoveryActionResult[] = [];
  // private correlations: ErrorCorrelation[] = [];

  private constructor(config: RecoveryConfig = DEFAULT_RECOVERY_CONFIG) {
    super();
    this.config = { ...config };
    this.circuitBreakerFactory = CircuitBreakerFactory.getInstance();
    this.retryManager = RetryManager.getInstance();
    this.healthMonitor = HealthMonitor.getInstance();
    
    this.initialize();
  }

  public static getInstance(config?: RecoveryConfig): ErrorRecoveryManager {
    if (!ErrorRecoveryManager.instance) {
      ErrorRecoveryManager.instance = new ErrorRecoveryManager(config);
    }
    return ErrorRecoveryManager.instance;
  }

  public async handleError(error: Error, context: ErrorContext): Promise<RecoveryActionResult> {
    if (!this.config.enabled) {
      throw error;
    }

    const startTime = Date.now();
    let result: RecoveryActionResult = {
      success: false,
      strategy: RecoveryStrategy.FAIL_FAST,
      attemptCount: 0,
      totalDuration: 0,
      finalError: error,
      fallbackUsed: false
    };

    try {
      // Add to recent errors for correlation
      this.addRecentError(context);

      // Determine recovery strategy
      const strategy = this.determineRecoveryStrategy(error, context);
      result.strategy = strategy;

      // Execute recovery strategy
      switch (strategy) {
        case RecoveryStrategy.RETRY:
          result = await this.executeRetryStrategy(error, context);
          break;
        
        case RecoveryStrategy.CIRCUIT_BREAKER:
          result = await this.executeCircuitBreakerStrategy(error, context);
          break;
        
        case RecoveryStrategy.FALLBACK:
          result = await this.executeFallbackStrategy(error, context);
          break;
        
        case RecoveryStrategy.GRACEFUL_DEGRADATION:
          result = await this.executeGracefulDegradationStrategy(error, context);
          break;
        
        case RecoveryStrategy.COMPENSATING_ACTION:
          result = await this.executeCompensatingActionStrategy(error, context);
          break;
        
        case RecoveryStrategy.FAIL_FAST:
        default:
          throw error;
      }

      result.totalDuration = Date.now() - startTime;
      result.success = true;

      this.emit('recoverySuccess', { context, result });
      return result;

    } catch (finalError) {
      result.finalError = finalError as Error;
      result.totalDuration = Date.now() - startTime;
      result.success = false;

      this.emit('recoveryFailure', { context, result });
      throw finalError;
    } finally {
      this.addRecoveryHistory(result);
      
      // Trigger adaptive learning if enabled
      if (this.config.adaptiveRecovery.enabled) {
        this.updateErrorPatterns(context, result);
      }
    }
  }

  public addCircuitBreaker(name: string, config: CircuitBreakerConfig): void {
    this.circuitBreakerFactory.createCircuitBreaker(name, config);
    this.config.circuitBreakers[name] = config;
  }

  public getCircuitBreakerState(name: string): CircuitBreakerStateInfo | undefined {
    const circuitBreaker = this.circuitBreakerFactory.getCircuitBreaker(name);
    return circuitBreaker?.getState();
  }

  public addErrorPattern(pattern: ErrorPattern): void {
    this.errorPatterns.set(pattern.id, pattern);
    this.config.errorPatterns.push(pattern);
  }

  public removeErrorPattern(id: string): void {
    this.errorPatterns.delete(id);
    this.config.errorPatterns = this.config.errorPatterns.filter(p => p.id !== id);
  }

  public async getHealthStatus(): Promise<HealthCheckResult> {
    return await this.healthMonitor.checkHealth();
  }

  public async correlateErrors(timeWindow?: number): Promise<ErrorCorrelation[]> {
    const window = timeWindow || this.config.correlation.timeWindow;
    const cutoffTime = Date.now() - window;
    const recentErrors = this.recentErrors.filter(e => e.timestamp > cutoffTime);

    if (recentErrors.length < 2) {
      return [];
    }

    const correlations: ErrorCorrelation[] = [];

    // Group errors by various criteria
    const groups = this.groupErrorsForCorrelation(recentErrors);

    for (const group of groups) {
      if (group.errors.length >= 2) {
        const correlation = await this.analyzeErrorGroup(group);
        if (correlation.rootCause && correlation.rootCause.confidence >= this.config.correlation.confidenceThreshold) {
          correlations.push(correlation);
        }
      }
    }

    // this.correlations = correlations;
    return correlations;
  }

  public async getRecoveryMetrics(): Promise<RecoveryMetrics> {
    // const retryStats = this.retryManager.getRetryStatistics();
    const circuitBreakerMetrics = this.circuitBreakerFactory.getGlobalMetrics();

    const totalRecoveryAttempts = this.recoveryHistory.length;
    const successfulRecoveries = this.recoveryHistory.filter(r => r.success).length;
    const failedRecoveries = totalRecoveryAttempts - successfulRecoveries;
    const averageRecoveryTime = totalRecoveryAttempts > 0
      ? this.recoveryHistory.reduce((sum, r) => sum + r.totalDuration, 0) / totalRecoveryAttempts
      : 0;

    const strategiesUsed: { [strategy: string]: { attempts: number; successes: number; averageTime: number } } = {};
    
    this.recoveryHistory.forEach(result => {
      const strategy = result.strategy;
      if (!strategiesUsed[strategy]) {
        strategiesUsed[strategy] = { attempts: 0, successes: 0, averageTime: 0 };
      }
      strategiesUsed[strategy].attempts++;
      if (result.success) {
        strategiesUsed[strategy].successes++;
      }
      strategiesUsed[strategy].averageTime = 
        (strategiesUsed[strategy].averageTime * (strategiesUsed[strategy].attempts - 1) + result.totalDuration) / strategiesUsed[strategy].attempts;
    });

    const errorsByCategory: { [category: string]: number } = {};
    this.recentErrors.forEach(error => {
      errorsByCategory[error.category] = (errorsByCategory[error.category] || 0) + 1;
    });

    return {
      totalRecoveryAttempts,
      successfulRecoveries,
      failedRecoveries,
      averageRecoveryTime,
      strategiesUsed,
      errorsByCategory,
      circuitBreakerTrips: circuitBreakerMetrics.openCircuitBreakers,
      fallbacksUsed: this.recoveryHistory.filter(r => r.fallbackUsed).length,
      adaptiveAdjustments: 0 // TODO: Track adaptive adjustments
    };
  }

  public async adaptRecoveryStrategies(): Promise<void> {
    if (!this.config.adaptiveRecovery.enabled) {
      return;
    }

    // const cutoffTime = Date.now() - this.config.adaptiveRecovery.learningWindow;
    const recentRecoveries = this.recoveryHistory.filter(r => r.totalDuration > 0 && Date.now() - r.totalDuration < this.config.adaptiveRecovery.learningWindow);

    // Analyze pattern effectiveness
    for (const [, pattern] of this.errorPatterns.entries()) {
      const patternRecoveries = recentRecoveries.filter(r => r.strategy === pattern.recoveryStrategy);
      
      if (patternRecoveries.length >= 5) {
        const successRate = patternRecoveries.filter(r => r.success).length / patternRecoveries.length;
        
        // Update pattern success rate
        pattern.successRate = successRate;
        pattern.lastUsed = Date.now();

        // Apply adaptive thresholds if configured
        if (pattern.adaptiveThresholds) {
          if (successRate < pattern.adaptiveThresholds.successRateThreshold) {
            switch (pattern.adaptiveThresholds.adaptationAction) {
              case 'disable':
                pattern.enabled = false;
                break;
              case 'modify_config':
                this.adaptPatternConfig(pattern, successRate);
                break;
              case 'change_strategy':
                this.adaptPatternStrategy(pattern, successRate);
                break;
            }
          }
        }
      }
    }

    this.emit('adaptiveAdjustment', { timestamp: Date.now() });
  }

  public reset(): void {
    this.recentErrors = [];
    this.recoveryHistory = [];
    // this.correlations = [];
    this.circuitBreakerFactory.resetAll();
    this.retryManager.clearHistory();
  }

  private initialize(): void {
    // Load common error patterns
    COMMON_ERROR_PATTERNS.forEach(pattern => {
      this.errorPatterns.set(pattern.id, pattern);
    });

    // Initialize circuit breakers from config
    Object.entries(this.config.circuitBreakers).forEach(([name, config]) => {
      this.circuitBreakerFactory.createCircuitBreaker(name, config);
    });

    // Start health monitoring
    this.healthMonitor.startMonitoring();

    this.emit('initialized', { config: this.config });
  }

  private determineRecoveryStrategy(error: Error, context: ErrorContext): RecoveryStrategy {
    // Check error patterns for matching strategy
    for (const pattern of this.errorPatterns.values()) {
      if (pattern.enabled && this.matchesPattern(error, context, pattern)) {
        return pattern.recoveryStrategy;
      }
    }

    // Default strategy based on error category
    switch (context.category) {
      case ErrorCategory.RATE_LIMIT:
        return RecoveryStrategy.RETRY;
      case ErrorCategory.TIMEOUT:
      case ErrorCategory.NETWORK:
        return RecoveryStrategy.CIRCUIT_BREAKER;
      case ErrorCategory.DEPENDENCY_FAILURE:
        return RecoveryStrategy.FALLBACK;
      case ErrorCategory.RESOURCE_EXHAUSTION:
        return RecoveryStrategy.GRACEFUL_DEGRADATION;
      default:
        return RecoveryStrategy.FAIL_FAST;
    }
  }

  private matchesPattern(_error: Error, context: ErrorContext, pattern: ErrorPattern): boolean {
    const { pattern: p } = pattern;

    if (p.category && p.category !== context.category) {
      return false;
    }

    if (p.errorCode && p.errorCode !== context.errorCode) {
      return false;
    }

    if (p.errorMessageRegex) {
      const regex = new RegExp(p.errorMessageRegex, 'i');
      if (!regex.test(context.errorMessage)) {
        return false;
      }
    }

    if (p.frequency && p.timeWindow) {
      const cutoffTime = Date.now() - p.timeWindow;
      const recentSimilarErrors = this.recentErrors.filter(e => 
        e.timestamp > cutoffTime && 
        e.category === context.category &&
        e.operation === context.operation
      );
      if (recentSimilarErrors.length < p.frequency) {
        return false;
      }
    }

    return true;
  }

  private async executeRetryStrategy(error: Error, context: ErrorContext): Promise<RecoveryActionResult> {
    const pattern = this.findMatchingPattern(context);
    const retryConfig = (pattern?.config as any) || this.config.defaultRetry;

    // Create a dummy operation that throws the error
    const operation = async () => { throw error; };

    try {
      await this.retryManager.executeWithRetry(operation, retryConfig, context);
      
      return {
        success: true,
        strategy: RecoveryStrategy.RETRY,
        attemptCount: retryConfig.maxAttempts || 3,
        totalDuration: 0,
        fallbackUsed: false
      };
    } catch (finalError) {
      throw finalError;
    }
  }

  private async executeCircuitBreakerStrategy(error: Error, context: ErrorContext): Promise<RecoveryActionResult> {
    const circuitBreakerName = this.getCircuitBreakerName(context);
    let circuitBreaker = this.circuitBreakerFactory.getCircuitBreaker(circuitBreakerName);

    if (!circuitBreaker) {
      // Create circuit breaker if it doesn't exist
      const config = this.config.circuitBreakers[circuitBreakerName] || {
        failureThreshold: 5,
        recoveryTimeout: 60000,
        successThreshold: 3,
        monitoringWindow: 300000
      };
      circuitBreaker = this.circuitBreakerFactory.createCircuitBreaker(circuitBreakerName, config);
    }

    const operation = async () => { throw error; };
    const fallback = this.getFallbackFunction(context);

    try {
      await circuitBreaker.execute(operation, fallback);
      
      return {
        success: true,
        strategy: RecoveryStrategy.CIRCUIT_BREAKER,
        attemptCount: 1,
        totalDuration: 0,
        fallbackUsed: !!fallback
      };
    } catch (finalError) {
      throw finalError;
    }
  }

  private async executeFallbackStrategy(error: Error, context: ErrorContext): Promise<RecoveryActionResult> {
    const fallbackConfig = this.config.fallbacks[context.operation];
    
    if (!fallbackConfig) {
      throw error;
    }

    try {
      let fallbackResult;

      switch (fallbackConfig.strategy) {
        case 'cache':
          fallbackResult = await this.executecacheFallback(fallbackConfig, context);
          break;
        case 'default_value':
          fallbackResult = fallbackConfig.defaultValue;
          break;
        case 'degraded_response':
          fallbackResult = await this.executeDegradedResponse(fallbackConfig, context);
          break;
        case 'custom':
          if (fallbackConfig.customHandler) {
            fallbackResult = await fallbackConfig.customHandler(context);
          } else {
            throw error;
          }
          break;
        default:
          throw error;
      }

      return {
        success: true,
        strategy: RecoveryStrategy.FALLBACK,
        attemptCount: 1,
        totalDuration: 0,
        fallbackUsed: true,
        recoveryData: fallbackResult
      };
    } catch (fallbackError) {
      throw error; // Return original error if fallback fails
    }
  }

  private async executeGracefulDegradationStrategy(_error: Error, _context: ErrorContext): Promise<RecoveryActionResult> {
    // Implement graceful degradation - return partial results or simplified response
    const degradedResponse = {
      status: 'degraded',
      message: 'Service is temporarily degraded due to technical issues',
      partialData: null,
      timestamp: Date.now()
    };

    return {
      success: true,
      strategy: RecoveryStrategy.GRACEFUL_DEGRADATION,
      attemptCount: 1,
      totalDuration: 0,
      fallbackUsed: true,
      recoveryData: degradedResponse
    };
  }

  private async executeCompensatingActionStrategy(error: Error, context: ErrorContext): Promise<RecoveryActionResult> {
    // Implement compensating actions to undo partial operations
    // This is highly operation-specific
    
    this.emit('compensatingAction', { context, error });

    return {
      success: true,
      strategy: RecoveryStrategy.COMPENSATING_ACTION,
      attemptCount: 1,
      totalDuration: 0,
      fallbackUsed: false
    };
  }

  private async executecacheFallback(_config: FallbackConfig, _context: ErrorContext): Promise<any> {
    // TODO: Integrate with cache system
    return null;
  }

  private async executeDegradedResponse(config: FallbackConfig, _context: ErrorContext): Promise<any> {
    const degradedFields = config.degradedFields || [];
    const response: any = { status: 'degraded' };

    // Include only non-degraded fields
    degradedFields.forEach(field => {
      response[field] = null;
    });

    return response;
  }

  private findMatchingPattern(context: ErrorContext): ErrorPattern | undefined {
    for (const pattern of this.errorPatterns.values()) {
      if (pattern.enabled && pattern.pattern.category === context.category) {
        return pattern;
      }
    }
    return undefined;
  }

  private getCircuitBreakerName(context: ErrorContext): string {
    return `${context.operation}_circuit_breaker`;
  }

  private getFallbackFunction(context: ErrorContext): (() => Promise<any>) | undefined {
    const fallbackConfig = this.config.fallbacks[context.operation];
    if (fallbackConfig?.customHandler) {
      return () => fallbackConfig.customHandler!(context);
    }
    return undefined;
  }

  private addRecentError(context: ErrorContext): void {
    this.recentErrors.push(context);
    
    // Clean up old errors
    const cutoffTime = Date.now() - this.config.correlation.timeWindow * 2;
    this.recentErrors = this.recentErrors.filter(e => e.timestamp > cutoffTime);
  }

  private addRecoveryHistory(result: RecoveryActionResult): void {
    this.recoveryHistory.push(result);
    
    // Limit history size
    const maxHistorySize = 1000;
    if (this.recoveryHistory.length > maxHistorySize) {
      this.recoveryHistory = this.recoveryHistory.slice(-maxHistorySize);
    }
  }

  private updateErrorPatterns(_context: ErrorContext, result: RecoveryActionResult): void {
    // Update pattern statistics
    for (const pattern of this.errorPatterns.values()) {
      if (pattern.recoveryStrategy === result.strategy) {
        pattern.lastUsed = Date.now();
        // Update success rate with exponential moving average
        const alpha = 0.1; // Learning rate
        pattern.successRate = alpha * (result.success ? 1 : 0) + (1 - alpha) * pattern.successRate;
      }
    }
  }

  private groupErrorsForCorrelation(errors: ErrorContext[]): Array<{ type: string; errors: ErrorContext[] }> {
    const groups: Array<{ type: string; errors: ErrorContext[] }> = [];

    // Group by operation
    const operationGroups = new Map<string, ErrorContext[]>();
    errors.forEach(error => {
      if (!operationGroups.has(error.operation)) {
        operationGroups.set(error.operation, []);
      }
      operationGroups.get(error.operation)!.push(error);
    });

    operationGroups.forEach((errors, operation) => {
      if (errors.length >= 2) {
        groups.push({ type: `operation_${operation}`, errors });
      }
    });

    // Group by time proximity
    const timeGroups = this.groupByTimeProximity(errors, 60000); // 1 minute window
    timeGroups.forEach((errors, index) => {
      if (errors.length >= 2) {
        groups.push({ type: `time_${index}`, errors });
      }
    });

    return groups;
  }

  private groupByTimeProximity(errors: ErrorContext[], windowMs: number): ErrorContext[][] {
    const sorted = [...errors].sort((a, b) => a.timestamp - b.timestamp);
    const groups: ErrorContext[][] = [];
    let currentGroup: ErrorContext[] = [];

    for (const error of sorted) {
      if (currentGroup.length === 0 || 
          error.timestamp - currentGroup[currentGroup.length - 1].timestamp <= windowMs) {
        currentGroup.push(error);
      } else {
        if (currentGroup.length > 0) {
          groups.push(currentGroup);
        }
        currentGroup = [error];
      }
    }

    if (currentGroup.length > 0) {
      groups.push(currentGroup);
    }

    return groups;
  }

  private async analyzeErrorGroup(group: { type: string; errors: ErrorContext[] }): Promise<ErrorCorrelation> {
    const correlationId = `corr_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const errors = group.errors;

    // Simple root cause analysis - find earliest error
    const rootCause = errors.reduce((earliest, current) => 
      current.timestamp < earliest.timestamp ? current : earliest
    );

    const correlation: ErrorCorrelation = {
      correlationId,
      relatedErrors: errors,
      rootCause: {
        error: rootCause,
        confidence: 0.7, // Basic confidence score
        reasoning: `Earliest error in ${group.type} correlation group`
      },
      patterns: {
        temporal: true,
        spatial: group.type.includes('operation'),
        causal: false // Would need more sophisticated analysis
      },
      impact: {
        affectedOperations: [...new Set(errors.map(e => e.operation))],
        affectedUsers: errors.filter(e => e.userId).length,
        businessImpact: errors.length > 10 ? 'high' : errors.length > 5 ? 'medium' : 'low'
      },
      recommendations: [
        `Investigate ${rootCause.operation} operation`,
        `Check for ${rootCause.category} category issues`,
        'Monitor for recurring patterns'
      ]
    };

    return correlation;
  }

  private adaptPatternConfig(pattern: ErrorPattern, successRate: number): void {
    // Adapt pattern configuration based on success rate
    // This is a simplified implementation
    if (successRate < 0.5) {
      pattern.priority = Math.max(1, pattern.priority - 1);
    }
  }

  private adaptPatternStrategy(pattern: ErrorPattern, successRate: number): void {
    // Change strategy based on poor performance
    // This is a simplified implementation
    if (successRate < 0.3) {
      switch (pattern.recoveryStrategy) {
        case RecoveryStrategy.RETRY:
          pattern.recoveryStrategy = RecoveryStrategy.CIRCUIT_BREAKER;
          break;
        case RecoveryStrategy.CIRCUIT_BREAKER:
          pattern.recoveryStrategy = RecoveryStrategy.FALLBACK;
          break;
        default:
          pattern.recoveryStrategy = RecoveryStrategy.GRACEFUL_DEGRADATION;
      }
    }
  }
}