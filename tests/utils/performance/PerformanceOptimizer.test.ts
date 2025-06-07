/**
 * Tests for PerformanceOptimizer
 */

import { jest } from '@jest/globals';
import { PerformanceOptimizer } from '../../../src/utils/performance/PerformanceOptimizer.js';
import { PerformanceMonitor } from '../../../src/utils/performance/PerformanceMonitor.js';
import {
  RequestMetrics,
  ResourceMetrics,
  LoadTestConfig,
  DEFAULT_PERFORMANCE_CONFIG
} from '../../../src/types/performance.js';

describe('PerformanceOptimizer', () => {
  let optimizer: PerformanceOptimizer;
  let monitor: PerformanceMonitor;

  beforeEach(() => {
    // Reset singletons
    (PerformanceOptimizer as any).instance = null;
    (PerformanceMonitor as any).instance = null;
    
    monitor = PerformanceMonitor.getInstance(DEFAULT_PERFORMANCE_CONFIG);
    optimizer = PerformanceOptimizer.getInstance();
  });

  afterEach(() => {
    monitor.destroy();
  });

  describe('Singleton Pattern', () => {
    it('should return the same instance', () => {
      const optimizer1 = PerformanceOptimizer.getInstance();
      const optimizer2 = PerformanceOptimizer.getInstance();
      expect(optimizer1).toBe(optimizer2);
    });
  });

  describe('Performance Analysis', () => {
    it('should analyze response times and provide recommendations', async () => {
      // Add slow requests
      const slowMetrics: RequestMetrics[] = [
        {
          id: 'slow-1',
          method: 'GET',
          endpoint: '/api/customers',
          startTime: Date.now() - 3000,
          endTime: Date.now() - 500,
          duration: 2500, // Slow request
          success: true
        },
        {
          id: 'slow-2',
          method: 'GET',
          endpoint: '/api/projects',
          startTime: Date.now() - 2000,
          endTime: Date.now() - 1000,
          duration: 3500, // Very slow request
          success: true
        }
      ];

      slowMetrics.forEach(metrics => monitor.recordRequest(metrics));

      const timeRange = { start: Date.now() - 5000, end: Date.now() };
      const recommendations = await optimizer.analyzePerformance(timeRange);

      expect(Array.isArray(recommendations)).toBe(true);
      
      // Should have recommendations for high response times
      const responseTimeRec = recommendations.find(r => 
        r.title.includes('Response Time') || r.type === 'query'
      );
      expect(responseTimeRec).toBeDefined();
      expect(responseTimeRec?.priority).toMatch(/high|critical/);
    });

    it('should analyze error rates and provide recommendations', async () => {
      // Add requests with errors
      const errorMetrics: RequestMetrics[] = [
        {
          id: 'success-1',
          method: 'GET',
          endpoint: '/api/test',
          startTime: Date.now() - 1000,
          endTime: Date.now() - 900,
          duration: 100,
          success: true
        },
        {
          id: 'error-1',
          method: 'GET',
          endpoint: '/api/test',
          startTime: Date.now() - 800,
          endTime: Date.now() - 700,
          duration: 50,
          success: false,
          errorType: 'VALIDATION_ERROR'
        },
        {
          id: 'error-2',
          method: 'POST',
          endpoint: '/api/test',
          startTime: Date.now() - 600,
          endTime: Date.now() - 500,
          duration: 75,
          success: false,
          errorType: 'DATABASE_ERROR'
        }
      ];

      errorMetrics.forEach(metrics => monitor.recordRequest(metrics));

      const timeRange = { start: Date.now() - 2000, end: Date.now() };
      const recommendations = await optimizer.analyzePerformance(timeRange);

      // Should have recommendations for high error rates (66% error rate)
      const errorRateRec = recommendations.find(r => 
        r.title.includes('Error Rate') || r.description.includes('error')
      );
      expect(errorRateRec).toBeDefined();
      expect(errorRateRec?.priority).toMatch(/high|critical/);
    });

    it('should analyze cache performance', async () => {
      // Add requests with poor cache hit rate
      const cacheMetrics: RequestMetrics[] = [
        {
          id: 'cache-miss-1',
          method: 'GET',
          endpoint: '/api/customers',
          startTime: Date.now() - 1000,
          endTime: Date.now() - 900,
          duration: 200,
          success: true,
          cacheHit: false
        },
        {
          id: 'cache-miss-2',
          method: 'GET',
          endpoint: '/api/customers',
          startTime: Date.now() - 800,
          endTime: Date.now() - 700,
          duration: 180,
          success: true,
          cacheHit: false
        },
        {
          id: 'cache-hit-1',
          method: 'GET',
          endpoint: '/api/customers',
          startTime: Date.now() - 600,
          endTime: Date.now() - 580,
          duration: 20,
          success: true,
          cacheHit: true
        }
      ];

      cacheMetrics.forEach(metrics => monitor.recordRequest(metrics));

      const timeRange = { start: Date.now() - 2000, end: Date.now() };
      const recommendations = await optimizer.analyzePerformance(timeRange);

      // Should have recommendations for low cache hit rate (33%)
      const cacheRec = recommendations.find(r => 
        r.type === 'cache' || r.title.includes('Cache')
      );
      expect(cacheRec).toBeDefined();
    });

    it('should sort recommendations by priority and impact', async () => {
      // Add data that would generate multiple recommendations
      const mixedMetrics: RequestMetrics[] = [
        // Slow request
        {
          id: 'slow-1',
          method: 'GET',
          endpoint: '/api/slow',
          startTime: Date.now() - 1000,
          endTime: Date.now() - 500,
          duration: 3000,
          success: true
        },
        // Failed request
        {
          id: 'error-1',
          method: 'POST',
          endpoint: '/api/error',
          startTime: Date.now() - 800,
          endTime: Date.now() - 700,
          duration: 100,
          success: false,
          errorType: 'SERVER_ERROR'
        }
      ];

      mixedMetrics.forEach(metrics => monitor.recordRequest(metrics));

      const timeRange = { start: Date.now() - 2000, end: Date.now() };
      const recommendations = await optimizer.analyzePerformance(timeRange);

      expect(recommendations.length).toBeGreaterThan(0);

      // Should be sorted by priority (critical > high > medium > low)
      for (let i = 0; i < recommendations.length - 1; i++) {
        const current = recommendations[i];
        const next = recommendations[i + 1];
        
        const priorityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
        const currentPriority = priorityOrder[current.priority];
        const nextPriority = priorityOrder[next.priority];
        
        if (currentPriority === nextPriority) {
          // If same priority, should be sorted by estimated improvement
          expect(current.estimatedImprovement).toBeGreaterThanOrEqual(next.estimatedImprovement);
        } else {
          expect(currentPriority).toBeGreaterThanOrEqual(nextPriority);
        }
      }
    });
  });

  describe('Cache Optimization', () => {
    it('should optimize cache by size strategy', async () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      
      await optimizer.optimizeCache('size');
      
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('Optimizing cache with strategy: size')
      );
      
      consoleSpy.mockRestore();
    });

    it('should optimize cache by hit rate strategy', async () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      
      await optimizer.optimizeCache('hitRate');
      
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('Optimizing cache with strategy: hitRate')
      );
      
      consoleSpy.mockRestore();
    });

    it('should optimize cache by TTL strategy', async () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      
      await optimizer.optimizeCache('ttl');
      
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('Optimizing cache with strategy: ttl')
      );
      
      consoleSpy.mockRestore();
    });
  });

  describe('Rate Limit Optimization', () => {
    it('should optimize rate limiting by throughput strategy', async () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      
      await optimizer.optimizeRateLimit('throughput');
      
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('Optimizing rate limiting with strategy: throughput')
      );
      
      consoleSpy.mockRestore();
    });

    it('should optimize rate limiting by latency strategy', async () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      
      await optimizer.optimizeRateLimit('latency');
      
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('Optimizing rate limiting with strategy: latency')
      );
      
      consoleSpy.mockRestore();
    });

    it('should optimize rate limiting by fairness strategy', async () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      
      await optimizer.optimizeRateLimit('fairness');
      
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('Optimizing rate limiting with strategy: fairness')
      );
      
      consoleSpy.mockRestore();
    });
  });

  describe('Connection Optimization', () => {
    it('should optimize connection pool settings', async () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      
      await optimizer.optimizeConnections();
      
      expect(consoleSpy).toHaveBeenCalled();
      
      consoleSpy.mockRestore();
    });
  });

  describe('Load Testing', () => {
    it('should run a basic load test', async () => {
      const config: LoadTestConfig = {
        name: 'Basic Load Test',
        description: 'Test basic functionality',
        target: {
          baseUrl: 'https://api.test.com',
          endpoints: [
            { path: '/api/test', method: 'GET', weight: 100 }
          ]
        },
        load: {
          users: 2,
          duration: 1, // 1 second
          rampUpTime: 0, // No ramp-up for quick test
          thinkTime: 0.1 // 100ms think time
        },
        assertions: [
          { metric: 'error_rate', operator: 'lt', value: 10 }
        ]
      };

      const result = await optimizer.runLoadTest(config);

      expect(result).toHaveProperty('config');
      expect(result).toHaveProperty('execution');
      expect(result).toHaveProperty('metrics');
      expect(result).toHaveProperty('assertions');
      expect(result).toHaveProperty('timeline');

      expect(result.config).toEqual(config);
      expect(result.execution.status).toBe('completed');
      expect(result.execution.duration).toBeGreaterThan(0);
      
      expect(result.metrics.requests.total).toBeGreaterThan(0);
      expect(result.metrics.rps).toBeGreaterThan(0);
      
      expect(result.assertions.length).toBe(1);
      expect(result.assertions[0]).toHaveProperty('name');
      expect(result.assertions[0]).toHaveProperty('passed');
      expect(result.assertions[0]).toHaveProperty('actual');
      expect(result.assertions[0]).toHaveProperty('expected');

      expect(result.timeline.length).toBeGreaterThan(0);
      result.timeline.forEach(point => {
        expect(point).toHaveProperty('timestamp');
        expect(point).toHaveProperty('activeUsers');
        expect(point).toHaveProperty('rps');
        expect(point).toHaveProperty('avgResponseTime');
        expect(point).toHaveProperty('errorRate');
      });
    });

    it('should run load test with multiple endpoints', async () => {
      const config: LoadTestConfig = {
        name: 'Multi-Endpoint Load Test',
        target: {
          baseUrl: 'https://api.test.com',
          endpoints: [
            { path: '/api/customers', method: 'GET', weight: 60 },
            { path: '/api/projects', method: 'GET', weight: 30 },
            { path: '/api/tasks', method: 'POST', weight: 10 }
          ]
        },
        load: {
          users: 3,
          duration: 1,
          rampUpTime: 0,
          thinkTime: 0.1
        }
      };

      const result = await optimizer.runLoadTest(config);

      expect(result.execution.status).toBe('completed');
      expect(result.metrics.requests.total).toBeGreaterThan(0);
      
      // Should have distributed requests across endpoints
      // (This is a simulation, so we just check that requests were made)
      expect(result.metrics.requests.successful).toBeGreaterThan(0);
    });

    it('should evaluate load test assertions', async () => {
      const config: LoadTestConfig = {
        name: 'Assertion Test',
        target: {
          baseUrl: 'https://api.test.com',
          endpoints: [
            { path: '/api/test', method: 'GET', weight: 100 }
          ]
        },
        load: {
          users: 2,
          duration: 1,
          rampUpTime: 0,
          thinkTime: 0.1
        },
        assertions: [
          { metric: 'error_rate', operator: 'lt', value: 10 }, // Should pass
          { metric: 'response_time_p95', operator: 'lt', value: 1 } // Should fail (too strict)
        ]
      };

      const result = await optimizer.runLoadTest(config);

      expect(result.assertions.length).toBe(2);
      
      const errorRateAssertion = result.assertions.find(a => a.name.includes('error_rate'));
      const responseTimeAssertion = result.assertions.find(a => a.name.includes('response_time_p95'));
      
      expect(errorRateAssertion).toBeDefined();
      expect(responseTimeAssertion).toBeDefined();
      
      // Error rate should pass (simulated 5% error rate < 10%)
      expect(errorRateAssertion?.passed).toBe(true);
      
      // Response time assertion should fail (simulated response times > 1ms)
      expect(responseTimeAssertion?.passed).toBe(false);
    });

    it('should handle load test with ramp-up period', async () => {
      const config: LoadTestConfig = {
        name: 'Ramp-Up Test',
        target: {
          baseUrl: 'https://api.test.com',
          endpoints: [
            { path: '/api/test', method: 'GET', weight: 100 }
          ]
        },
        load: {
          users: 4,
          duration: 2, // 2 seconds total
          rampUpTime: 1, // 1 second ramp-up
          thinkTime: 0.1
        }
      };

      const startTime = Date.now();
      const result = await optimizer.runLoadTest(config);
      const actualDuration = Date.now() - startTime;

      expect(result.execution.status).toBe('completed');
      expect(actualDuration).toBeGreaterThanOrEqual(2000); // Should take at least 2 seconds
      
      // Timeline should show gradual increase in users during ramp-up
      const firstPoint = result.timeline[0];
      const lastPoint = result.timeline[result.timeline.length - 1];
      
      expect(firstPoint.activeUsers).toBeLessThan(lastPoint.activeUsers);
      expect(lastPoint.activeUsers).toBe(4); // Should reach full user count
    });
  });

  describe('Error Handling', () => {
    it('should handle errors in performance analysis gracefully', async () => {
      // Mock monitor to throw error
      const originalGetRequestMetrics = monitor.getRequestMetrics;
      monitor.getRequestMetrics = jest.fn().mockRejectedValue(new Error('Database error'));

      const timeRange = { start: Date.now() - 1000, end: Date.now() };
      const recommendations = await optimizer.analyzePerformance(timeRange);

      // Should return empty array instead of throwing
      expect(Array.isArray(recommendations)).toBe(true);
      expect(recommendations.length).toBe(0);

      // Restore original method
      monitor.getRequestMetrics = originalGetRequestMetrics;
    });

    it('should handle errors in cache optimization gracefully', async () => {
      // This should not throw even if internal operations fail
      await expect(optimizer.optimizeCache('size')).resolves.not.toThrow();
      await expect(optimizer.optimizeCache('hitRate')).resolves.not.toThrow();
      await expect(optimizer.optimizeCache('ttl')).resolves.not.toThrow();
    });

    it('should handle errors in rate limit optimization gracefully', async () => {
      // This should not throw even if internal operations fail
      await expect(optimizer.optimizeRateLimit('throughput')).resolves.not.toThrow();
      await expect(optimizer.optimizeRateLimit('latency')).resolves.not.toThrow();
      await expect(optimizer.optimizeRateLimit('fairness')).resolves.not.toThrow();
    });

    it('should handle errors in connection optimization gracefully', async () => {
      // This should not throw even if internal operations fail
      await expect(optimizer.optimizeConnections()).resolves.not.toThrow();
    });
  });

  describe('Memory Usage Analysis', () => {
    it('should analyze memory usage from resource metrics', async () => {
      // Mock high memory usage
      const highMemoryMetrics: ResourceMetrics = {
        timestamp: Date.now(),
        memory: {
          used: 900 * 1024 * 1024, // 900MB used
          free: 100 * 1024 * 1024, // 100MB free
          total: 1000 * 1024 * 1024, // 1GB total (90% usage)
          heapUsed: 800 * 1024 * 1024,
          heapTotal: 900 * 1024 * 1024,
          external: 50 * 1024 * 1024,
          arrayBuffers: 10 * 1024 * 1024
        },
        cpu: { usage: 50, loadAverage: [1, 1, 1], uptime: 3600 },
        cache: { hits: 100, misses: 50, hitRate: 66.7, totalSize: 1024, entryCount: 50 },
        rateLimit: { totalRequests: 1000, rejectedRequests: 10, queuedRequests: 5, averageWaitTime: 10 },
        connections: { active: 10, idle: 5, total: 15 }
      };

      // Inject high memory metrics into monitor
      (monitor as any).resourceMetrics = [highMemoryMetrics];

      const timeRange = { start: Date.now() - 1000, end: Date.now() };
      const recommendations = await optimizer.analyzePerformance(timeRange);

      const memoryRec = recommendations.find(r => 
        r.type === 'memory' || r.title.includes('Memory')
      );
      expect(memoryRec).toBeDefined();
      expect(memoryRec?.priority).toMatch(/high|critical/);
    });
  });
});