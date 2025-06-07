/**
 * Tests for PerformanceMonitor
 */

import { jest } from '@jest/globals';
import { PerformanceMonitor } from '../../../src/utils/performance/PerformanceMonitor.js';
import {
  RequestMetrics,
  PerformanceConfig,
  AlertLevel,
  DEFAULT_PERFORMANCE_CONFIG
} from '../../../src/types/performance.js';

describe('PerformanceMonitor', () => {
  let monitor: PerformanceMonitor;
  let mockConfig: PerformanceConfig;

  beforeEach(() => {
    // Reset singleton
    (PerformanceMonitor as any).instance = null;
    
    mockConfig = {
      ...DEFAULT_PERFORMANCE_CONFIG,
      enabled: true,
      collectRequestMetrics: true,
      collectResourceMetrics: true,
      enableProfiling: true,
      enableAlerts: true,
      sampleRate: 100 // 100% for testing
    };
    
    monitor = PerformanceMonitor.getInstance(mockConfig);
  });

  afterEach(() => {
    monitor.destroy();
  });

  describe('Singleton Pattern', () => {
    it('should return the same instance', () => {
      const monitor1 = PerformanceMonitor.getInstance();
      const monitor2 = PerformanceMonitor.getInstance();
      expect(monitor1).toBe(monitor2);
    });

    it('should use provided config only on first instantiation', () => {
      const customConfig = { ...mockConfig, sampleRate: 50 };
      const monitor1 = PerformanceMonitor.getInstance(customConfig);
      const monitor2 = PerformanceMonitor.getInstance({ ...mockConfig, sampleRate: 75 });
      expect(monitor1).toBe(monitor2);
    });
  });

  describe('Request Metrics Recording', () => {
    it('should record request metrics when enabled', () => {
      const metrics: RequestMetrics = {
        id: 'test-1',
        method: 'GET',
        endpoint: '/api/customers',
        startTime: Date.now() - 100,
        endTime: Date.now(),
        duration: 100,
        success: true,
        statusCode: 200
      };

      monitor.recordRequest(metrics);

      // Verify metrics are recorded by checking if we can retrieve them
      const timeRange = { start: Date.now() - 1000, end: Date.now() + 1000 };
      monitor.getRequestMetrics(timeRange).then(retrievedMetrics => {
        expect(retrievedMetrics).toHaveLength(1);
        expect(retrievedMetrics[0]).toMatchObject(metrics);
      });
    });

    it('should not record metrics when disabled', () => {
      const disabledConfig = { ...mockConfig, collectRequestMetrics: false };
      monitor.destroy();
      (PerformanceMonitor as any).instance = null;
      monitor = PerformanceMonitor.getInstance(disabledConfig);

      const metrics: RequestMetrics = {
        id: 'test-1',
        method: 'GET',
        endpoint: '/api/customers',
        startTime: Date.now() - 100,
        endTime: Date.now(),
        duration: 100,
        success: true
      };

      monitor.recordRequest(metrics);

      const timeRange = { start: Date.now() - 1000, end: Date.now() + 1000 };
      monitor.getRequestMetrics(timeRange).then(retrievedMetrics => {
        expect(retrievedMetrics).toHaveLength(0);
      });
    });

    it('should apply sampling rate', () => {
      const sampledConfig = { ...mockConfig, sampleRate: 0 }; // 0% sampling
      monitor.destroy();
      (PerformanceMonitor as any).instance = null;
      monitor = PerformanceMonitor.getInstance(sampledConfig);

      const metrics: RequestMetrics = {
        id: 'test-1',
        method: 'GET',
        endpoint: '/api/customers',
        startTime: Date.now() - 100,
        endTime: Date.now(),
        duration: 100,
        success: true
      };

      monitor.recordRequest(metrics);

      const timeRange = { start: Date.now() - 1000, end: Date.now() + 1000 };
      monitor.getRequestMetrics(timeRange).then(retrievedMetrics => {
        expect(retrievedMetrics).toHaveLength(0);
      });
    });

    it('should emit requestRecorded event', (done) => {
      const metrics: RequestMetrics = {
        id: 'test-1',
        method: 'GET',
        endpoint: '/api/customers',
        startTime: Date.now() - 100,
        endTime: Date.now(),
        duration: 100,
        success: true
      };

      monitor.on('requestRecorded', (recordedMetrics) => {
        expect(recordedMetrics).toMatchObject(metrics);
        done();
      });

      monitor.recordRequest(metrics);
    });
  });

  describe('Resource Metrics Collection', () => {
    it('should collect resource metrics when enabled', async () => {
      // Wait a bit for resource metrics to be collected
      await new Promise(resolve => setTimeout(resolve, 100));

      const timeRange = { start: Date.now() - 1000, end: Date.now() + 1000 };
      const resourceMetrics = await monitor.getResourceMetrics(timeRange);

      if (resourceMetrics.length > 0) {
        const metric = resourceMetrics[0];
        expect(metric).toHaveProperty('timestamp');
        expect(metric).toHaveProperty('memory');
        expect(metric).toHaveProperty('cpu');
        expect(metric.memory).toHaveProperty('used');
        expect(metric.memory).toHaveProperty('total');
        expect(metric.cpu).toHaveProperty('usage');
      }
    });
  });

  describe('Profiling', () => {
    it('should start and stop profiling sessions', () => {
      const profilerId = monitor.startProfiling('test-operation');
      expect(profilerId).toBeDefined();
      expect(typeof profilerId).toBe('string');

      const result = monitor.stopProfiling(profilerId);
      expect(result).toHaveProperty('id', profilerId);
      expect(result).toHaveProperty('name', 'test-operation');
      expect(result).toHaveProperty('startTime');
      expect(result).toHaveProperty('endTime');
      expect(result).toHaveProperty('duration');
      expect(result.duration).toBeGreaterThan(0);
    });

    it('should throw error when profiling is disabled', () => {
      const disabledConfig = { ...mockConfig, enableProfiling: false };
      monitor.destroy();
      (PerformanceMonitor as any).instance = null;
      monitor = PerformanceMonitor.getInstance(disabledConfig);

      expect(() => {
        monitor.startProfiling('test-operation');
      }).toThrow('Profiling is disabled');
    });

    it('should throw error when stopping non-existent profiler', () => {
      expect(() => {
        monitor.stopProfiling('non-existent-id');
      }).toThrow('Profiler not found: non-existent-id');
    });

    it('should emit profiling events', (done) => {
      let startEmitted = false;
      
      monitor.on('profilingStarted', (data) => {
        expect(data).toHaveProperty('id');
        expect(data).toHaveProperty('name', 'test-operation');
        startEmitted = true;
      });

      monitor.on('profilingStopped', (entry) => {
        expect(startEmitted).toBe(true);
        expect(entry).toHaveProperty('name', 'test-operation');
        expect(entry).toHaveProperty('duration');
        done();
      });

      const profilerId = monitor.startProfiling('test-operation');
      setTimeout(() => {
        monitor.stopProfiling(profilerId);
      }, 10);
    });
  });

  describe('Performance Report Generation', () => {
    it('should generate performance report', async () => {
      // Add some test data
      const metrics: RequestMetrics = {
        id: 'test-1',
        method: 'GET',
        endpoint: '/api/customers',
        startTime: Date.now() - 1000,
        endTime: Date.now() - 900,
        duration: 100,
        success: true,
        statusCode: 200
      };
      monitor.recordRequest(metrics);

      const timeRange = { start: Date.now() - 2000, end: Date.now() };
      const report = await monitor.generateReport(timeRange);

      expect(report).toHaveProperty('period');
      expect(report).toHaveProperty('requests');
      expect(report).toHaveProperty('responseTime');
      expect(report).toHaveProperty('errors');
      expect(report).toHaveProperty('cache');
      expect(report).toHaveProperty('rateLimit');
      expect(report).toHaveProperty('resource');
      expect(report).toHaveProperty('alerts');
      expect(report).toHaveProperty('recommendations');

      expect(report.period.start).toBe(timeRange.start);
      expect(report.period.end).toBe(timeRange.end);
      expect(report.requests.total).toBe(1);
      expect(report.requests.successful).toBe(1);
      expect(report.requests.failed).toBe(0);
    });

    it('should calculate response time percentiles correctly', async () => {
      // Add multiple requests with different durations
      const durations = [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000];
      
      durations.forEach((duration, index) => {
        const metrics: RequestMetrics = {
          id: `test-${index}`,
          method: 'GET',
          endpoint: '/api/test',
          startTime: Date.now() - 2000 + index,
          endTime: Date.now() - 2000 + index + duration,
          duration,
          success: true
        };
        monitor.recordRequest(metrics);
      });

      const timeRange = { start: Date.now() - 3000, end: Date.now() };
      const report = await monitor.generateReport(timeRange);

      expect(report.responseTime.count).toBe(10);
      expect(report.responseTime.min).toBe(100);
      expect(report.responseTime.max).toBe(1000);
      expect(report.responseTime.mean).toBe(550);
      expect(report.responseTime.p50).toBe(500); // Median
      expect(report.responseTime.p95).toBe(1000); // 95th percentile
    });
  });

  describe('Alert System', () => {
    it('should check alerts and return triggered ones', async () => {
      // Add an alert to the config
      const alertConfig = {
        ...mockConfig,
        alerts: [{
          id: 'test-alert',
          name: 'High Response Time',
          description: 'Response time is too high',
          level: AlertLevel.WARNING,
          metric: 'response_time',
          threshold: 50, // Very low threshold for testing
          operator: 'gt' as const,
          duration: 0, // Immediate trigger
          enabled: true,
          triggers: [{ type: 'console' as const, config: {} }],
          triggerCount: 0
        }]
      };

      monitor.destroy();
      (PerformanceMonitor as any).instance = null;
      monitor = PerformanceMonitor.getInstance(alertConfig);

      // Add a slow request
      const metrics: RequestMetrics = {
        id: 'test-slow',
        method: 'GET',
        endpoint: '/api/slow',
        startTime: Date.now() - 1000,
        endTime: Date.now() - 900,
        duration: 100, // Above threshold
        success: true
      };
      monitor.recordRequest(metrics);

      const triggeredAlerts = await monitor.checkAlerts();
      expect(triggeredAlerts.length).toBeGreaterThan(0);
      
      const alert = triggeredAlerts.find(a => a.id === 'test-alert');
      expect(alert).toBeDefined();
      expect(alert?.triggerCount).toBeGreaterThan(0);
    });
  });

  describe('Metric Querying', () => {
    it('should query response time metrics', async () => {
      // Add test data
      const metrics: RequestMetrics = {
        id: 'test-1',
        method: 'GET',
        endpoint: '/api/customers',
        startTime: Date.now() - 1000,
        endTime: Date.now() - 900,
        duration: 250,
        success: true
      };
      monitor.recordRequest(metrics);

      const query = {
        metric: 'response_time',
        aggregation: 'avg' as const,
        timeRange: { start: Date.now() - 2000, end: Date.now() }
      };

      const result = await monitor.queryMetrics(query);
      expect(result).toHaveProperty('query');
      expect(result).toHaveProperty('data');
      expect(result).toHaveProperty('summary');
      expect(result.data.length).toBeGreaterThan(0);
      expect(result.summary.count).toBeGreaterThan(0);
    });

    it('should query error rate metrics', async () => {
      // Add successful and failed requests
      const successMetrics: RequestMetrics = {
        id: 'success-1',
        method: 'GET',
        endpoint: '/api/test',
        startTime: Date.now() - 1000,
        endTime: Date.now() - 900,
        duration: 100,
        success: true
      };

      const failMetrics: RequestMetrics = {
        id: 'fail-1',
        method: 'GET',
        endpoint: '/api/test',
        startTime: Date.now() - 800,
        endTime: Date.now() - 700,
        duration: 50,
        success: false
      };

      monitor.recordRequest(successMetrics);
      monitor.recordRequest(failMetrics);

      const query = {
        metric: 'error_rate',
        aggregation: 'avg' as const,
        timeRange: { start: Date.now() - 2000, end: Date.now() },
        interval: 60000 // 1 minute intervals
      };

      const result = await monitor.queryMetrics(query);
      expect(result.data.length).toBeGreaterThan(0);
      
      // Should calculate error rate as percentage
      const errorRate = result.data[0].value;
      expect(errorRate).toBe(50); // 1 error out of 2 requests = 50%
    });
  });

  describe('Cleanup', () => {
    it('should clean up old metrics', async () => {
      // Add old metrics
      const oldMetrics: RequestMetrics = {
        id: 'old-1',
        method: 'GET',
        endpoint: '/api/old',
        startTime: Date.now() - 10000, // 10 seconds ago
        endTime: Date.now() - 9900,
        duration: 100,
        success: true
      };

      const newMetrics: RequestMetrics = {
        id: 'new-1',
        method: 'GET',
        endpoint: '/api/new',
        startTime: Date.now() - 1000, // 1 second ago
        endTime: Date.now() - 900,
        duration: 100,
        success: true
      };

      monitor.recordRequest(oldMetrics);
      monitor.recordRequest(newMetrics);

      // Clean up metrics older than 5 seconds
      await monitor.cleanup(5000);

      const timeRange = { start: Date.now() - 15000, end: Date.now() };
      const remainingMetrics = await monitor.getRequestMetrics(timeRange);

      // Should only have the new metrics
      expect(remainingMetrics.length).toBe(1);
      expect(remainingMetrics[0].id).toBe('new-1');
    });

    it('should emit cleanup completed event', (done) => {
      monitor.on('cleanupCompleted', (data) => {
        expect(data).toHaveProperty('cutoffTime');
        expect(data).toHaveProperty('remaining');
        done();
      });

      monitor.cleanup(1000);
    });
  });

  describe('Configuration', () => {
    it('should respect disabled configuration', () => {
      const disabledConfig = { ...mockConfig, enabled: false };
      monitor.destroy();
      (PerformanceMonitor as any).instance = null;
      monitor = PerformanceMonitor.getInstance(disabledConfig);

      const metrics: RequestMetrics = {
        id: 'test-1',
        method: 'GET',
        endpoint: '/api/test',
        startTime: Date.now() - 100,
        endTime: Date.now(),
        duration: 100,
        success: true
      };

      // Should not record anything when disabled
      monitor.recordRequest(metrics);

      const timeRange = { start: Date.now() - 1000, end: Date.now() + 1000 };
      monitor.getRequestMetrics(timeRange).then(retrievedMetrics => {
        expect(retrievedMetrics).toHaveLength(0);
      });
    });
  });

  describe('Error Handling', () => {
    it('should handle errors gracefully in resource metrics collection', () => {
      // Mock process.memoryUsage to throw an error
      const originalMemoryUsage = process.memoryUsage;
      process.memoryUsage = jest.fn().mockImplementation(() => {
        throw new Error('Memory usage error');
      });

      // This should not crash the monitor
      expect(() => {
        (monitor as any).collectResourceMetrics();
      }).not.toThrow();

      // Restore original function
      process.memoryUsage = originalMemoryUsage;
    });

    it('should handle errors in alert evaluation', async () => {
      const alertConfig = {
        ...mockConfig,
        alerts: [{
          id: 'test-alert',
          name: 'Test Alert',
          description: 'Test alert',
          level: AlertLevel.WARNING,
          metric: 'invalid_metric', // Invalid metric
          threshold: 100,
          operator: 'gt' as const,
          duration: 0,
          enabled: true,
          triggers: [],
          triggerCount: 0
        }]
      };

      monitor.destroy();
      (PerformanceMonitor as any).instance = null;
      monitor = PerformanceMonitor.getInstance(alertConfig);

      // Should not crash even with invalid metric
      const alerts = await monitor.checkAlerts();
      expect(Array.isArray(alerts)).toBe(true);
    });
  });
});