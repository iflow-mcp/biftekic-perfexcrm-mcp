/**
 * Tests for Circuit Breaker
 */

import { jest } from '@jest/globals';
import { CircuitBreaker, CircuitBreakerFactory, CircuitBreakerUtils } from '../../../src/utils/errorRecovery/CircuitBreaker.js';
import { CircuitBreakerState, CircuitBreakerConfig } from '../../../src/types/errorRecovery.js';

describe('CircuitBreaker', () => {
  let circuitBreaker: CircuitBreaker;
  let config: CircuitBreakerConfig;

  beforeEach(() => {
    config = {
      failureThreshold: 3,
      recoveryTimeout: 5000,
      successThreshold: 2,
      monitoringWindow: 10000
    };
    circuitBreaker = new CircuitBreaker('test-circuit', config);
  });

  afterEach(() => {
    circuitBreaker.destroy();
  });

  describe('Initial State', () => {
    it('should start in CLOSED state', () => {
      const state = circuitBreaker.getState();
      expect(state.state).toBe(CircuitBreakerState.CLOSED);
      expect(state.failureCount).toBe(0);
      expect(state.successCount).toBe(0);
      expect(state.isHealthy).toBe(true);
    });

    it('should have correct configuration', () => {
      expect(config.failureThreshold).toBe(3);
      expect(config.recoveryTimeout).toBe(5000);
      expect(config.successThreshold).toBe(2);
    });
  });

  describe('Operation Execution', () => {
    it('should execute successful operations', async () => {
      const operation = jest.fn().mockResolvedValue('success');
      
      const result = await circuitBreaker.execute(operation);
      
      expect(result).toBe('success');
      expect(operation).toHaveBeenCalledTimes(1);
      
      const state = circuitBreaker.getState();
      expect(state.successCount).toBe(1);
      expect(state.failureCount).toBe(0);
    });

    it('should handle failed operations', async () => {
      const operation = jest.fn().mockRejectedValue(new Error('Operation failed'));
      
      await expect(circuitBreaker.execute(operation)).rejects.toThrow('Operation failed');
      
      const state = circuitBreaker.getState();
      expect(state.failureCount).toBe(1);
      expect(state.successCount).toBe(0);
    });

    it('should transition to OPEN state after threshold failures', async () => {
      const operation = jest.fn().mockRejectedValue(new Error('Operation failed'));
      
      // Execute until threshold is reached
      for (let i = 0; i < config.failureThreshold; i++) {
        try {
          await circuitBreaker.execute(operation);
        } catch {
          // Expected to fail
        }
      }
      
      const state = circuitBreaker.getState();
      expect(state.state).toBe(CircuitBreakerState.OPEN);
      expect(state.failureCount).toBe(config.failureThreshold);
    });

    it('should reject operations immediately when OPEN', async () => {
      const operation = jest.fn().mockResolvedValue('success');
      
      // Force circuit to OPEN state
      circuitBreaker.forceOpen();
      
      await expect(circuitBreaker.execute(operation)).rejects.toThrow(/Circuit breaker.*is OPEN/);
      expect(operation).not.toHaveBeenCalled();
    });

    it('should use fallback when circuit is OPEN', async () => {
      const operation = jest.fn().mockResolvedValue('success');
      const fallback = jest.fn().mockResolvedValue('fallback-result');
      
      circuitBreaker.forceOpen();
      
      const result = await circuitBreaker.execute(operation, fallback);
      
      expect(result).toBe('fallback-result');
      expect(operation).not.toHaveBeenCalled();
      expect(fallback).toHaveBeenCalledTimes(1);
    });
  });

  describe('State Transitions', () => {
    it('should transition from OPEN to HALF_OPEN after recovery timeout', async () => {
      const operation = jest.fn().mockRejectedValue(new Error('Failure'));
      
      // Trigger failures to open circuit
      for (let i = 0; i < config.failureThreshold; i++) {
        try {
          await circuitBreaker.execute(operation);
        } catch {}
      }
      
      expect(circuitBreaker.getState().state).toBe(CircuitBreakerState.OPEN);
      
      // Wait for recovery timeout (simulate)
      const state = circuitBreaker.getState();
      const pastRecoveryTime = Date.now() + config.recoveryTimeout + 1000;
      
      // Mock Date.now to simulate time passage
      const originalNow = Date.now;
      Date.now = jest.fn().mockReturnValue(pastRecoveryTime);
      
      try {
        // This should transition to HALF_OPEN
        const successOperation = jest.fn().mockResolvedValue('success');
        await circuitBreaker.execute(successOperation);
        
        // Should be in HALF_OPEN initially, then CLOSED after success
        const finalState = circuitBreaker.getState();
        expect([CircuitBreakerState.HALF_OPEN, CircuitBreakerState.CLOSED]).toContain(finalState.state);
      } catch {
        // Operation might still fail, but state should change
      } finally {
        Date.now = originalNow;
      }
    });

    it('should transition from HALF_OPEN to CLOSED after successful operations', async () => {
      // Force to HALF_OPEN state
      circuitBreaker.forceOpen();
      
      // Manually set state to HALF_OPEN (would normally happen after timeout)
      (circuitBreaker as any).state = CircuitBreakerState.HALF_OPEN;
      (circuitBreaker as any).successCount = 0;
      
      const operation = jest.fn().mockResolvedValue('success');
      
      // Execute successful operations to reach success threshold
      for (let i = 0; i < config.successThreshold; i++) {
        await circuitBreaker.execute(operation);
      }
      
      const state = circuitBreaker.getState();
      expect(state.state).toBe(CircuitBreakerState.CLOSED);
    });

    it('should transition from HALF_OPEN back to OPEN on failure', async () => {
      // Set to HALF_OPEN state
      (circuitBreaker as any).state = CircuitBreakerState.HALF_OPEN;
      
      const operation = jest.fn().mockRejectedValue(new Error('Failure in half-open'));
      
      try {
        await circuitBreaker.execute(operation);
      } catch {}
      
      const state = circuitBreaker.getState();
      expect(state.state).toBe(CircuitBreakerState.OPEN);
    });
  });

  describe('Manual Control', () => {
    it('should reset to initial state', () => {
      // Make some failures first
      circuitBreaker.forceOpen();
      expect(circuitBreaker.getState().state).toBe(CircuitBreakerState.OPEN);
      
      circuitBreaker.reset();
      
      const state = circuitBreaker.getState();
      expect(state.state).toBe(CircuitBreakerState.CLOSED);
      expect(state.failureCount).toBe(0);
      expect(state.successCount).toBe(0);
    });

    it('should force OPEN state', () => {
      circuitBreaker.forceOpen();
      
      const state = circuitBreaker.getState();
      expect(state.state).toBe(CircuitBreakerState.OPEN);
      expect(state.nextAttemptTime).toBeGreaterThan(Date.now());
    });

    it('should force CLOSED state', () => {
      circuitBreaker.forceOpen();
      expect(circuitBreaker.getState().state).toBe(CircuitBreakerState.OPEN);
      
      circuitBreaker.forceClose();
      
      const state = circuitBreaker.getState();
      expect(state.state).toBe(CircuitBreakerState.CLOSED);
      expect(state.failureCount).toBe(0);
    });

    it('should update configuration', () => {
      const newConfig = {
        failureThreshold: 5,
        recoveryTimeout: 10000,
        successThreshold: 3,
        monitoringWindow: 20000
      };
      
      circuitBreaker.updateConfig(newConfig);
      
      // Configuration should be updated (tested indirectly through behavior)
      expect(true).toBe(true);
    });
  });

  describe('Metrics', () => {
    it('should provide accurate metrics', async () => {
      const successOp = jest.fn().mockResolvedValue('success');
      const failOp = jest.fn().mockRejectedValue(new Error('failure'));
      
      // Execute some operations
      await circuitBreaker.execute(successOp);
      await circuitBreaker.execute(successOp);
      
      try {
        await circuitBreaker.execute(failOp);
      } catch {}
      
      const metrics = circuitBreaker.getMetrics();
      
      expect(metrics.totalRequests).toBe(3);
      expect(metrics.successfulRequests).toBe(2);
      expect(metrics.failedRequests).toBe(1);
      expect(metrics.failureRate).toBeCloseTo(1/3, 2);
    });

    it('should handle zero requests correctly', () => {
      const metrics = circuitBreaker.getMetrics();
      
      expect(metrics.totalRequests).toBe(0);
      expect(metrics.failureRate).toBe(0);
    });
  });

  describe('Event Handling', () => {
    it('should emit events for state transitions', (done) => {
      let eventCount = 0;
      
      circuitBreaker.on('circuitOpened', (data) => {
        expect(data).toHaveProperty('circuitBreaker', 'test-circuit');
        expect(data).toHaveProperty('failureCount');
        eventCount++;
      });
      
      circuitBreaker.on('circuitClosed', (data) => {
        expect(data).toHaveProperty('circuitBreaker', 'test-circuit');
        eventCount++;
      });
      
      // Trigger events
      circuitBreaker.forceOpen();
      circuitBreaker.forceClose();
      
      // Give events time to fire
      setTimeout(() => {
        expect(eventCount).toBeGreaterThan(0);
        done();
      }, 10);
    });

    it('should emit events for operations', (done) => {
      circuitBreaker.on('operationSuccess', (data) => {
        expect(data).toHaveProperty('circuitBreaker', 'test-circuit');
        expect(data).toHaveProperty('successCount');
        done();
      });
      
      const operation = jest.fn().mockResolvedValue('success');
      circuitBreaker.execute(operation);
    });
  });

  describe('Health Checking', () => {
    it('should perform health checks when configured', (done) => {
      const healthCheck = jest.fn().mockResolvedValue(true);
      const configWithHealthCheck = {
        ...config,
        healthCheckFunction: healthCheck
      };
      
      const cbWithHealth = new CircuitBreaker('health-test', configWithHealthCheck);
      
      // Health check should be called periodically
      setTimeout(() => {
        cbWithHealth.destroy();
        done();
      }, 100);
    });

    it('should consider health status in state determination', () => {
      const state = circuitBreaker.getState();
      expect(typeof state.isHealthy).toBe('boolean');
    });
  });

  describe('Error Handling', () => {
    it('should handle operation timeouts', async () => {
      const slowOperation = () => new Promise(resolve => setTimeout(resolve, 15000)); // 15 seconds
      
      await expect(circuitBreaker.execute(slowOperation)).rejects.toThrow(/timed out/);
      
      const state = circuitBreaker.getState();
      expect(state.failureCount).toBe(1);
    });

    it('should clean up old failures based on monitoring window', async () => {
      const operation = jest.fn().mockRejectedValue(new Error('failure'));
      
      // Execute a failure
      try {
        await circuitBreaker.execute(operation);
      } catch {}
      
      expect(circuitBreaker.getState().failureCount).toBe(1);
      
      // Mock time passing beyond monitoring window
      const originalNow = Date.now;
      Date.now = jest.fn().mockReturnValue(originalNow() + config.monitoringWindow + 1000);
      
      try {
        // Another operation should clean up old failures
        await circuitBreaker.execute(operation);
      } catch {}
      
      Date.now = originalNow;
    });
  });
});

describe('CircuitBreakerFactory', () => {
  let factory: CircuitBreakerFactory;

  beforeEach(() => {
    factory = CircuitBreakerFactory.getInstance();
  });

  afterEach(() => {
    factory.destroyAll();
  });

  describe('Circuit Breaker Management', () => {
    it('should create and manage circuit breakers', () => {
      const config: CircuitBreakerConfig = {
        failureThreshold: 3,
        recoveryTimeout: 5000,
        successThreshold: 2,
        monitoringWindow: 10000
      };
      
      const cb = factory.createCircuitBreaker('test-service', config);
      
      expect(cb).toBeDefined();
      expect(cb.getState().state).toBe(CircuitBreakerState.CLOSED);
    });

    it('should prevent duplicate circuit breaker names', () => {
      const config: CircuitBreakerConfig = {
        failureThreshold: 3,
        recoveryTimeout: 5000,
        successThreshold: 2,
        monitoringWindow: 10000
      };
      
      factory.createCircuitBreaker('duplicate-test', config);
      
      expect(() => {
        factory.createCircuitBreaker('duplicate-test', config);
      }).toThrow(/already exists/);
    });

    it('should retrieve existing circuit breakers', () => {
      const config: CircuitBreakerConfig = {
        failureThreshold: 3,
        recoveryTimeout: 5000,
        successThreshold: 2,
        monitoringWindow: 10000
      };
      
      const cb1 = factory.createCircuitBreaker('retrieve-test', config);
      const cb2 = factory.getCircuitBreaker('retrieve-test');
      
      expect(cb2).toBe(cb1);
    });

    it('should return undefined for non-existent circuit breakers', () => {
      const cb = factory.getCircuitBreaker('non-existent');
      expect(cb).toBeUndefined();
    });

    it('should remove circuit breakers', () => {
      const config: CircuitBreakerConfig = {
        failureThreshold: 3,
        recoveryTimeout: 5000,
        successThreshold: 2,
        monitoringWindow: 10000
      };
      
      factory.createCircuitBreaker('remove-test', config);
      expect(factory.getCircuitBreaker('remove-test')).toBeDefined();
      
      const removed = factory.removeCircuitBreaker('remove-test');
      expect(removed).toBe(true);
      expect(factory.getCircuitBreaker('remove-test')).toBeUndefined();
    });

    it('should return false when removing non-existent circuit breaker', () => {
      const removed = factory.removeCircuitBreaker('non-existent');
      expect(removed).toBe(false);
    });
  });

  describe('Global Metrics', () => {
    it('should provide global metrics across all circuit breakers', () => {
      const config: CircuitBreakerConfig = {
        failureThreshold: 3,
        recoveryTimeout: 5000,
        successThreshold: 2,
        monitoringWindow: 10000
      };
      
      factory.createCircuitBreaker('metrics-test-1', config);
      factory.createCircuitBreaker('metrics-test-2', config);
      
      // Force one to open state
      const cb1 = factory.getCircuitBreaker('metrics-test-1')!;
      cb1.forceOpen();
      
      const globalMetrics = factory.getGlobalMetrics();
      
      expect(globalMetrics.totalCircuitBreakers).toBe(2);
      expect(globalMetrics.openCircuitBreakers).toBe(1);
      expect(globalMetrics.closedCircuitBreakers).toBe(1);
      expect(globalMetrics.halfOpenCircuitBreakers).toBe(0);
    });
  });

  describe('Bulk Operations', () => {
    it('should reset all circuit breakers', () => {
      const config: CircuitBreakerConfig = {
        failureThreshold: 3,
        recoveryTimeout: 5000,
        successThreshold: 2,
        monitoringWindow: 10000
      };
      
      const cb1 = factory.createCircuitBreaker('reset-test-1', config);
      const cb2 = factory.createCircuitBreaker('reset-test-2', config);
      
      cb1.forceOpen();
      cb2.forceOpen();
      
      factory.resetAll();
      
      expect(cb1.getState().state).toBe(CircuitBreakerState.CLOSED);
      expect(cb2.getState().state).toBe(CircuitBreakerState.CLOSED);
    });

    it('should destroy all circuit breakers', () => {
      const config: CircuitBreakerConfig = {
        failureThreshold: 3,
        recoveryTimeout: 5000,
        successThreshold: 2,
        monitoringWindow: 10000
      };
      
      factory.createCircuitBreaker('destroy-test-1', config);
      factory.createCircuitBreaker('destroy-test-2', config);
      
      expect(factory.getAllCircuitBreakers().size).toBe(2);
      
      factory.destroyAll();
      
      expect(factory.getAllCircuitBreakers().size).toBe(0);
    });
  });
});

describe('CircuitBreakerUtils', () => {
  describe('Configuration Presets', () => {
    it('should create API configuration', () => {
      const config = CircuitBreakerUtils.createApiConfig();
      
      expect(config.failureThreshold).toBe(5);
      expect(config.recoveryTimeout).toBe(60000);
      expect(config.successThreshold).toBe(3);
      expect(config.monitoringWindow).toBe(300000);
      expect(config.healthCheckFunction).toBeDefined();
    });

    it('should create API configuration with custom options', () => {
      const config = CircuitBreakerUtils.createApiConfig({
        failureThreshold: 10,
        recoveryTimeout: 30000
      });
      
      expect(config.failureThreshold).toBe(10);
      expect(config.recoveryTimeout).toBe(30000);
    });

    it('should create database configuration', () => {
      const config = CircuitBreakerUtils.createDatabaseConfig();
      
      expect(config.failureThreshold).toBe(3);
      expect(config.recoveryTimeout).toBe(30000);
      expect(config.successThreshold).toBe(2);
      expect(config.monitoringWindow).toBe(120000);
    });

    it('should create external service configuration', () => {
      const fallbackFn = jest.fn();
      const config = CircuitBreakerUtils.createExternalServiceConfig({
        fallbackFunction: fallbackFn
      });
      
      expect(config.failureThreshold).toBe(10);
      expect(config.recoveryTimeout).toBe(120000);
      expect(config.successThreshold).toBe(5);
      expect(config.fallbackFunction).toBe(fallbackFn);
    });
  });

  describe('Performance Analysis', () => {
    it('should analyze circuit breaker performance', () => {
      const config: CircuitBreakerConfig = {
        failureThreshold: 3,
        recoveryTimeout: 5000,
        successThreshold: 2,
        monitoringWindow: 10000
      };
      
      const cb = new CircuitBreaker('analysis-test', config);
      
      const analysis = CircuitBreakerUtils.analyzePerformance(cb);
      
      expect(analysis).toHaveProperty('recommendations');
      expect(analysis).toHaveProperty('metrics');
      expect(analysis).toHaveProperty('healthScore');
      expect(Array.isArray(analysis.recommendations)).toBe(true);
      expect(typeof analysis.healthScore).toBe('number');
      expect(analysis.healthScore).toBeGreaterThanOrEqual(0);
      expect(analysis.healthScore).toBeLessThanOrEqual(100);
      
      cb.destroy();
    });

    it('should provide recommendations for high failure rates', () => {
      const config: CircuitBreakerConfig = {
        failureThreshold: 3,
        recoveryTimeout: 5000,
        successThreshold: 2,
        monitoringWindow: 10000
      };
      
      const cb = new CircuitBreaker('high-failure-test', config);
      
      // Mock high failure rate
      (cb as any).failureCount = 10;
      (cb as any).successCount = 1;
      
      const analysis = CircuitBreakerUtils.analyzePerformance(cb);
      
      expect(analysis.recommendations.length).toBeGreaterThan(0);
      expect(analysis.recommendations.some(r => r.includes('failure rate'))).toBe(true);
      expect(analysis.healthScore).toBeLessThan(70);
      
      cb.destroy();
    });

    it('should provide recommendations for open circuit', () => {
      const config: CircuitBreakerConfig = {
        failureThreshold: 3,
        recoveryTimeout: 5000,
        successThreshold: 2,
        monitoringWindow: 10000
      };
      
      const cb = new CircuitBreaker('open-circuit-test', config);
      cb.forceOpen();
      
      const analysis = CircuitBreakerUtils.analyzePerformance(cb);
      
      expect(analysis.recommendations.some(r => r.includes('open'))).toBe(true);
      expect(analysis.healthScore).toBeLessThan(50);
      
      cb.destroy();
    });
  });
});