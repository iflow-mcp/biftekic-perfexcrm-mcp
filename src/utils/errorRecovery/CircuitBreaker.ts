// @ts-nocheck
/**
 * Circuit Breaker implementation for PerfexCRM MCP Server
 * Provides fault tolerance and prevents cascading failures
 */

import { EventEmitter } from 'events';
import {
  ICircuitBreaker,
  CircuitBreakerConfig,
  CircuitBreakerState as CBState,
  CircuitBreakerStateInfo,
  ErrorContext,
} from '../../types/errorRecovery.js';

export class CircuitBreaker extends EventEmitter implements ICircuitBreaker {
  private config: CircuitBreakerConfig;
  private state: CBState;
  private failureCount: number = 0;
  private successCount: number = 0;
  private lastFailureTime?: number;
  private lastSuccessTime?: number;
  private nextAttemptTime?: number;
  private healthCheckInterval?: NodeJS.Timeout;
  private failures: Array<{ timestamp: number; error: Error }> = [];

  constructor(private name: string, config: CircuitBreakerConfig) {
    super();
    this.config = { ...config };
    this.state = CBState.CLOSED;
    this.startHealthChecking();
  }

  public async execute<T>(
    operation: () => Promise<T>,
    fallback?: () => Promise<T>
  ): Promise<T> {
    // Check if circuit is open
    if (this.state === CBState.OPEN) {
      if (Date.now() < (this.nextAttemptTime || 0)) {
        this.emit('circuitOpen', { 
          circuitBreaker: this.name, 
          nextAttempt: this.nextAttemptTime 
        });
        
        if (fallback) {
          this.emit('fallbackUsed', { circuitBreaker: this.name });
          return await fallback();
        }
        
        throw new Error(`Circuit breaker '${this.name}' is OPEN. Next attempt at ${new Date(this.nextAttemptTime || 0)}`);
      } else {
        // Transition to half-open for testing
        this.transitionToHalfOpen();
      }
    }

    // Execute operation
    try {
      const result = await this.executeWithTimeout(operation);
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure(error as Error);
      
      // If we have a fallback and circuit is open, use it
      if (this.state === CBState.OPEN && fallback) {
        this.emit('fallbackUsed', { circuitBreaker: this.name });
        return await fallback();
      }
      
      throw error;
    }
  }

  public getState(): CircuitBreakerStateInfo {
    return {
      state: this.state,
      failureCount: this.failureCount,
      successCount: this.successCount,
      lastFailureTime: this.lastFailureTime,
      lastSuccessTime: this.lastSuccessTime,
      nextAttemptTime: this.nextAttemptTime,
      isHealthy: this.isHealthy()
    };
  }

  public reset(): void {
    this.state = CBState.CLOSED;
    this.failureCount = 0;
    this.successCount = 0;
    this.lastFailureTime = undefined;
    this.lastSuccessTime = undefined;
    this.nextAttemptTime = undefined;
    this.failures = [];
    
    this.emit('circuitReset', { circuitBreaker: this.name });
  }

  public forceOpen(): void {
    this.state = CBState.OPEN;
    this.nextAttemptTime = Date.now() + this.config.recoveryTimeout;
    
    this.emit('circuitForceOpen', { circuitBreaker: this.name });
  }

  public forceClose(): void {
    this.state = CBState.CLOSED;
    this.failureCount = 0;
    this.nextAttemptTime = undefined;
    
    this.emit('circuitForceClose', { circuitBreaker: this.name });
  }

  public updateConfig(newConfig: Partial<CircuitBreakerConfig>): void {
    this.config = { ...this.config, ...newConfig };
    
    this.emit('configUpdated', { 
      circuitBreaker: this.name, 
      config: this.config 
    });
  }

  public getMetrics(): {
    totalRequests: number;
    failedRequests: number;
    successfulRequests: number;
    failureRate: number;
    stateHistory: Array<{ state: CBState; timestamp: number }>;
  } {
    const totalRequests = this.failureCount + this.successCount;
    
    return {
      totalRequests,
      failedRequests: this.failureCount,
      successfulRequests: this.successCount,
      failureRate: totalRequests > 0 ? this.failureCount / totalRequests : 0,
      stateHistory: [] // TODO: Implement state history tracking
    };
  }

  public destroy(): void {
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval);
    }
    this.removeAllListeners();
  }

  private async executeWithTimeout<T>(operation: () => Promise<T>): Promise<T> {
    const timeout = 10000; // 10 second default timeout
    
    return new Promise<T>((resolve, reject) => {
      const timer = setTimeout(() => {
        reject(new Error(`Operation timed out after ${timeout}ms`));
      }, timeout);

      operation()
        .then(result => {
          clearTimeout(timer);
          resolve(result);
        })
        .catch(error => {
          clearTimeout(timer);
          reject(error);
        });
    });
  }

  private onSuccess(): void {
    this.successCount++;
    this.lastSuccessTime = Date.now();
    
    if (this.state === CBState.HALF_OPEN) {
      if (this.successCount >= this.config.successThreshold) {
        this.transitionToClosed();
      }
    } else if (this.state === CBState.CLOSED) {
      // Reset failure count on success in closed state
      this.cleanupOldFailures();
    }

    this.emit('operationSuccess', { 
      circuitBreaker: this.name, 
      successCount: this.successCount 
    });
  }

  private onFailure(error: Error): void {
    this.failureCount++;
    this.lastFailureTime = Date.now();
    
    // Track failure for monitoring window
    this.failures.push({
      timestamp: Date.now(),
      error
    });
    
    this.cleanupOldFailures();

    if (this.state === CBState.HALF_OPEN) {
      // Any failure in half-open state transitions back to open
      this.transitionToOpen();
    } else if (this.state === CBState.CLOSED) {
      // Check if we should transition to open
      const recentFailures = this.getRecentFailureCount();
      if (recentFailures >= this.config.failureThreshold) {
        this.transitionToOpen();
      }
    }

    this.emit('operationFailure', { 
      circuitBreaker: this.name, 
      error, 
      failureCount: this.failureCount 
    });
  }

  private transitionToOpen(): void {
    this.state = CBState.OPEN;
    this.nextAttemptTime = Date.now() + this.config.recoveryTimeout;
    this.successCount = 0;

    this.emit('circuitOpened', { 
      circuitBreaker: this.name, 
      failureCount: this.failureCount,
      nextAttempt: this.nextAttemptTime
    });
  }

  private transitionToHalfOpen(): void {
    this.state = CBState.HALF_OPEN;
    this.successCount = 0;
    this.nextAttemptTime = undefined;

    this.emit('circuitHalfOpen', { 
      circuitBreaker: this.name 
    });
  }

  private transitionToClosed(): void {
    this.state = CBState.CLOSED;
    this.failureCount = 0;
    this.successCount = 0;
    this.failures = [];
    this.nextAttemptTime = undefined;

    this.emit('circuitClosed', { 
      circuitBreaker: this.name 
    });
  }

  private getRecentFailureCount(): number {
    const cutoffTime = Date.now() - this.config.monitoringWindow;
    return this.failures.filter(f => f.timestamp > cutoffTime).length;
  }

  private cleanupOldFailures(): void {
    const cutoffTime = Date.now() - this.config.monitoringWindow;
    this.failures = this.failures.filter(f => f.timestamp > cutoffTime);
  }

  private isHealthy(): boolean {
    if (this.state === CBState.OPEN) {
      return false;
    }
    
    const recentFailures = this.getRecentFailureCount();
    const healthThreshold = Math.max(1, this.config.failureThreshold * 0.5);
    
    return recentFailures < healthThreshold;
  }

  private startHealthChecking(): void {
    if (!this.config.healthCheckFunction) {
      return;
    }

    const interval = 30000; // Check every 30 seconds
    
    this.healthCheckInterval = setInterval(async () => {
      try {
        const isHealthy = await this.config.healthCheckFunction!();
        
        if (!isHealthy && this.state === CBState.CLOSED) {
          // If health check fails, increase sensitivity
          this.emit('healthCheckFailed', { 
            circuitBreaker: this.name 
          });
        } else if (isHealthy && this.state === CBState.OPEN) {
          // If health check passes and we're open, consider recovery
          const timeSinceLastFailure = Date.now() - (this.lastFailureTime || 0);
          if (timeSinceLastFailure > this.config.recoveryTimeout) {
            this.transitionToHalfOpen();
          }
        }
      } catch (error) {
        console.error('CircuitBreaker.healthCheck error:', error);
      }
    }, interval);
  }
}

/**
 * Circuit breaker factory for managing multiple circuit breakers
 */
export class CircuitBreakerFactory {
  private static instance: CircuitBreakerFactory;
  private circuitBreakers: Map<string, CircuitBreaker> = new Map();

  private constructor() {}

  public static getInstance(): CircuitBreakerFactory {
    if (!CircuitBreakerFactory.instance) {
      CircuitBreakerFactory.instance = new CircuitBreakerFactory();
    }
    return CircuitBreakerFactory.instance;
  }

  public createCircuitBreaker(name: string, config: CircuitBreakerConfig): CircuitBreaker {
    if (this.circuitBreakers.has(name)) {
      throw new Error(`Circuit breaker '${name}' already exists`);
    }

    const circuitBreaker = new CircuitBreaker(name, config);
    this.circuitBreakers.set(name, circuitBreaker);

    // Forward events with circuit breaker name
    circuitBreaker.on('circuitOpened', (data) => {
      this.emit('circuitOpened', data);
    });

    circuitBreaker.on('circuitClosed', (data) => {
      this.emit('circuitClosed', data);
    });

    circuitBreaker.on('circuitHalfOpen', (data) => {
      this.emit('circuitHalfOpen', data);
    });

    return circuitBreaker;
  }

  public getCircuitBreaker(name: string): CircuitBreaker | undefined {
    return this.circuitBreakers.get(name);
  }

  public getAllCircuitBreakers(): Map<string, CircuitBreaker> {
    return new Map(this.circuitBreakers);
  }

  public removeCircuitBreaker(name: string): boolean {
    const circuitBreaker = this.circuitBreakers.get(name);
    if (circuitBreaker) {
      circuitBreaker.destroy();
      return this.circuitBreakers.delete(name);
    }
    return false;
  }

  public getGlobalMetrics(): {
    totalCircuitBreakers: number;
    openCircuitBreakers: number;
    halfOpenCircuitBreakers: number;
    closedCircuitBreakers: number;
    totalFailures: number;
    totalSuccesses: number;
  } {
    let openCount = 0;
    let halfOpenCount = 0;
    let closedCount = 0;
    let totalFailures = 0;
    let totalSuccesses = 0;

    for (const circuitBreaker of this.circuitBreakers.values()) {
      const state = circuitBreaker.getState();
      const metrics = circuitBreaker.getMetrics();

      switch (state.state) {
        case CBState.OPEN:
          openCount++;
          break;
        case CBState.HALF_OPEN:
          halfOpenCount++;
          break;
        case CBState.CLOSED:
          closedCount++;
          break;
      }

      totalFailures += metrics.failedRequests;
      totalSuccesses += metrics.successfulRequests;
    }

    return {
      totalCircuitBreakers: this.circuitBreakers.size,
      openCircuitBreakers: openCount,
      halfOpenCircuitBreakers: halfOpenCount,
      closedCircuitBreakers: closedCount,
      totalFailures,
      totalSuccesses
    };
  }

  public resetAll(): void {
    for (const circuitBreaker of this.circuitBreakers.values()) {
      circuitBreaker.reset();
    }
  }

  public destroyAll(): void {
    for (const circuitBreaker of this.circuitBreakers.values()) {
      circuitBreaker.destroy();
    }
    this.circuitBreakers.clear();
  }

  // EventEmitter methods
  private emit(_event: string, _data: any): void {
    // Simple event emission for factory-level events
    // In a full implementation, this would extend EventEmitter
  }
}

/**
 * Utility functions for circuit breaker configuration
 */
export class CircuitBreakerUtils {
  /**
   * Create a circuit breaker config for API endpoints
   */
  public static createApiConfig(options: {
    failureThreshold?: number;
    recoveryTimeout?: number;
    successThreshold?: number;
    monitoringWindow?: number;
  } = {}): CircuitBreakerConfig {
    return {
      failureThreshold: options.failureThreshold || 5,
      recoveryTimeout: options.recoveryTimeout || 60000, // 1 minute
      successThreshold: options.successThreshold || 3,
      monitoringWindow: options.monitoringWindow || 300000, // 5 minutes
      healthCheckFunction: async () => {
        // Simple health check - can be customized
        return true;
      }
    };
  }

  /**
   * Create a circuit breaker config for database operations
   */
  public static createDatabaseConfig(options: {
    failureThreshold?: number;
    recoveryTimeout?: number;
  } = {}): CircuitBreakerConfig {
    return {
      failureThreshold: options.failureThreshold || 3,
      recoveryTimeout: options.recoveryTimeout || 30000, // 30 seconds
      successThreshold: 2,
      monitoringWindow: 120000, // 2 minutes
      healthCheckFunction: async () => {
        // Database health check - can be customized
        return true;
      }
    };
  }

  /**
   * Create a circuit breaker config for external services
   */
  public static createExternalServiceConfig(options: {
    failureThreshold?: number;
    recoveryTimeout?: number;
    fallbackFunction?: (error: ErrorContext) => Promise<any>;
  } = {}): CircuitBreakerConfig {
    return {
      failureThreshold: options.failureThreshold || 10,
      recoveryTimeout: options.recoveryTimeout || 120000, // 2 minutes
      successThreshold: 5,
      monitoringWindow: 600000, // 10 minutes
      fallbackFunction: options.fallbackFunction,
      healthCheckFunction: async () => {
        // External service health check - can be customized
        return true;
      }
    };
  }

  /**
   * Analyze circuit breaker performance and suggest optimizations
   */
  public static analyzePerformance(circuitBreaker: CircuitBreaker): {
    recommendations: string[];
    metrics: any;
    healthScore: number;
  } {
    const state = circuitBreaker.getState();
    const metrics = circuitBreaker.getMetrics();
    const recommendations: string[] = [];
    let healthScore = 100;

    // Analyze failure rate
    if (metrics.failureRate > 0.1) { // More than 10% failure rate
      recommendations.push('High failure rate detected. Consider increasing failure threshold or adding fallback.');
      healthScore -= 30;
    }

    // Analyze state transitions
    if (state.state === CircuitBreakerState.OPEN) {
      recommendations.push('Circuit breaker is currently open. Check underlying service health.');
      healthScore -= 50;
    }

    // Analyze recent activity
    const timeSinceLastFailure = state.lastFailureTime ? Date.now() - state.lastFailureTime : Infinity;
    if (timeSinceLastFailure < 60000) { // Failure in last minute
      recommendations.push('Recent failures detected. Monitor for patterns.');
      healthScore -= 20;
    }

    // Success rate analysis
    if (metrics.totalRequests > 10 && metrics.failureRate < 0.01) {
      recommendations.push('Very low failure rate. Consider relaxing thresholds for better performance.');
    }

    return {
      recommendations,
      metrics,
      healthScore: Math.max(0, healthScore)
    };
  }
}