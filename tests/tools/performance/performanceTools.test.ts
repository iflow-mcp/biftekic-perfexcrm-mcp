/**
 * Tests for Performance Tools
 */

import { jest } from '@jest/globals';
import { handlePerformanceTool, performanceExamples } from '../../../src/tools/performance/performanceTools.js';
import { PerformanceMonitor } from '../../../src/utils/performance/PerformanceMonitor.js';
import { PerformanceOptimizer } from '../../../src/utils/performance/PerformanceOptimizer.js';
import { DEFAULT_PERFORMANCE_CONFIG } from '../../../src/types/performance.js';

describe('Performance Tools', () => {
  let monitor: PerformanceMonitor;
  let optimizer: PerformanceOptimizer;

  beforeEach(() => {
    // Reset singletons
    (PerformanceMonitor as any).instance = null;
    (PerformanceOptimizer as any).instance = null;
    
    monitor = PerformanceMonitor.getInstance(DEFAULT_PERFORMANCE_CONFIG);
    optimizer = PerformanceOptimizer.getInstance();
  });

  afterEach(() => {
    monitor.destroy();
  });

  describe('generate_performance_report', () => {
    it('should generate performance report', async () => {
      const args = {
        timeRange: {
          start: Date.now() - 60 * 60 * 1000, // Last hour
          end: Date.now()
        },
        includeRecommendations: false
      };

      const result = await handlePerformanceTool('generate_performance_report', args);

      expect(result).toHaveProperty('content');
      expect(Array.isArray(result.content)).toBe(true);
      expect(result.content[0]).toHaveProperty('type', 'text');
      expect(result.content[0]).toHaveProperty('text');

      const report = JSON.parse(result.content[0].text);
      expect(report).toHaveProperty('period');
      expect(report).toHaveProperty('requests');
      expect(report).toHaveProperty('responseTime');
      expect(report).toHaveProperty('errors');
      expect(report).toHaveProperty('cache');
      expect(report).toHaveProperty('rateLimit');
      expect(report).toHaveProperty('resource');
      expect(report).toHaveProperty('alerts');
    });

    it('should include recommendations when requested', async () => {
      const args = {
        timeRange: {
          start: Date.now() - 60 * 60 * 1000,
          end: Date.now()
        },
        includeRecommendations: true
      };

      const result = await handlePerformanceTool('generate_performance_report', args);
      const report = JSON.parse(result.content[0].text);

      expect(report).toHaveProperty('recommendations');
      expect(Array.isArray(report.recommendations)).toBe(true);
    });
  });

  describe('record_request_metrics', () => {
    it('should record request metrics', async () => {
      const args = {
        method: 'GET',
        endpoint: '/api/customers',
        duration: 245,
        success: true,
        statusCode: 200,
        cacheHit: true,
        tags: { user_type: 'admin' }
      };

      const result = await handlePerformanceTool('record_request_metrics', args);

      expect(result).toHaveProperty('content');
      expect(result.content[0]).toHaveProperty('type', 'text');
      expect(result.content[0].text).toContain('Request metrics recorded successfully');
      expect(result.content[0].text).toContain('GET /api/customers');
    });

    it('should record failed request metrics', async () => {
      const args = {
        method: 'POST',
        endpoint: '/api/projects',
        duration: 1250,
        success: false,
        statusCode: 500,
        errorType: 'DATABASE_ERROR',
        errorMessage: 'Connection timeout'
      };

      const result = await handlePerformanceTool('record_request_metrics', args);

      expect(result.content[0].text).toContain('Request metrics recorded successfully');
      expect(result.content[0].text).toContain('POST /api/projects');
    });
  });

  describe('query_metrics', () => {
    it('should query response time metrics', async () => {
      // First record some metrics
      const recordArgs = {
        method: 'GET',
        endpoint: '/api/test',
        duration: 150,
        success: true
      };
      await handlePerformanceTool('record_request_metrics', recordArgs);

      const queryArgs = {
        metric: 'response_time',
        aggregation: 'avg',
        timeRange: {
          start: Date.now() - 60 * 1000,
          end: Date.now()
        }
      };

      const result = await handlePerformanceTool('query_metrics', queryArgs);

      expect(result).toHaveProperty('content');
      const queryResult = JSON.parse(result.content[0].text);
      
      expect(queryResult).toHaveProperty('query');
      expect(queryResult).toHaveProperty('data');
      expect(queryResult).toHaveProperty('summary');
      expect(queryResult.query).toMatchObject(queryArgs);
    });

    it('should query error rate metrics', async () => {
      // Record mixed success/failure metrics
      await handlePerformanceTool('record_request_metrics', {
        method: 'GET', endpoint: '/api/test', duration: 100, success: true
      });
      await handlePerformanceTool('record_request_metrics', {
        method: 'GET', endpoint: '/api/test', duration: 200, success: false
      });

      const queryArgs = {
        metric: 'error_rate',
        aggregation: 'avg',
        timeRange: {
          start: Date.now() - 60 * 1000,
          end: Date.now()
        },
        interval: 60000
      };

      const result = await handlePerformanceTool('query_metrics', queryArgs);
      const queryResult = JSON.parse(result.content[0].text);

      expect(queryResult.data.length).toBeGreaterThan(0);
      expect(queryResult.summary).toHaveProperty('count');
    });
  });

  describe('get_resource_metrics', () => {
    it('should get resource metrics for time range', async () => {
      const args = {
        start: Date.now() - 60 * 1000,
        end: Date.now()
      };

      const result = await handlePerformanceTool('get_resource_metrics', args);

      expect(result).toHaveProperty('content');
      const metrics = JSON.parse(result.content[0].text);
      expect(Array.isArray(metrics)).toBe(true);
    });
  });

  describe('start_profiling and stop_profiling', () => {
    it('should start and stop profiling session', async () => {
      const startArgs = {
        name: 'test-operation',
        duration: 1000 // Auto-stop after 1 second
      };

      const startResult = await handlePerformanceTool('start_profiling', startArgs);
      const startData = JSON.parse(startResult.content[0].text);

      expect(startData).toHaveProperty('profilerId');
      expect(startData).toHaveProperty('name', 'test-operation');
      expect(startData).toHaveProperty('autoStop', true);

      // Wait a bit, then stop
      await new Promise(resolve => setTimeout(resolve, 50));

      const stopArgs = { id: startData.profilerId };
      const stopResult = await handlePerformanceTool('stop_profiling', stopArgs);
      const stopData = JSON.parse(stopResult.content[0].text);

      expect(stopData).toHaveProperty('id', startData.profilerId);
      expect(stopData).toHaveProperty('name', 'test-operation');
      expect(stopData).toHaveProperty('startTime');
      expect(stopData).toHaveProperty('endTime');
      expect(stopData).toHaveProperty('duration');
      expect(stopData.duration).toBeGreaterThan(0);
    });

    it('should handle stopping non-existent profiler', async () => {
      const args = { id: 'non-existent-id' };

      const result = await handlePerformanceTool('stop_profiling', args);

      // Should return error response
      expect(result.content[0].text).toContain('error');
    });
  });

  describe('get_profiling_data', () => {
    it('should get profiling data for time range', async () => {
      const args = {
        start: Date.now() - 60 * 1000,
        end: Date.now()
      };

      const result = await handlePerformanceTool('get_profiling_data', args);

      expect(result).toHaveProperty('content');
      const data = JSON.parse(result.content[0].text);
      expect(Array.isArray(data)).toBe(true);
    });
  });

  describe('check_alerts', () => {
    it('should check for triggered alerts', async () => {
      const result = await handlePerformanceTool('check_alerts', {});

      expect(result).toHaveProperty('content');
      const alerts = JSON.parse(result.content[0].text);
      expect(Array.isArray(alerts)).toBe(true);
    });
  });

  describe('get_performance_config', () => {
    it('should get performance configuration', async () => {
      const result = await handlePerformanceTool('get_performance_config', {});

      expect(result).toHaveProperty('content');
      const config = JSON.parse(result.content[0].text);
      expect(config).toHaveProperty('enabled');
      expect(config).toHaveProperty('collectRequestMetrics');
      expect(config).toHaveProperty('thresholds');
    });
  });

  describe('analyze_performance', () => {
    it('should analyze performance and provide recommendations', async () => {
      const args = {
        start: Date.now() - 60 * 60 * 1000,
        end: Date.now()
      };

      const result = await handlePerformanceTool('analyze_performance', args);

      expect(result).toHaveProperty('content');
      const recommendations = JSON.parse(result.content[0].text);
      expect(Array.isArray(recommendations)).toBe(true);
    });
  });

  describe('optimize_cache', () => {
    it('should optimize cache with size strategy', async () => {
      const args = { strategy: 'size' };

      const result = await handlePerformanceTool('optimize_cache', args);

      expect(result.content[0].text).toContain('Cache optimization completed');
      expect(result.content[0].text).toContain('size');
    });

    it('should optimize cache with hitRate strategy', async () => {
      const args = { strategy: 'hitRate' };

      const result = await handlePerformanceTool('optimize_cache', args);

      expect(result.content[0].text).toContain('Cache optimization completed');
      expect(result.content[0].text).toContain('hitRate');
    });

    it('should optimize cache with ttl strategy', async () => {
      const args = { strategy: 'ttl' };

      const result = await handlePerformanceTool('optimize_cache', args);

      expect(result.content[0].text).toContain('Cache optimization completed');
      expect(result.content[0].text).toContain('ttl');
    });
  });

  describe('optimize_rate_limit', () => {
    it('should optimize rate limit with throughput strategy', async () => {
      const args = { strategy: 'throughput' };

      const result = await handlePerformanceTool('optimize_rate_limit', args);

      expect(result.content[0].text).toContain('Rate limit optimization completed');
      expect(result.content[0].text).toContain('throughput');
    });

    it('should optimize rate limit with latency strategy', async () => {
      const args = { strategy: 'latency' };

      const result = await handlePerformanceTool('optimize_rate_limit', args);

      expect(result.content[0].text).toContain('Rate limit optimization completed');
      expect(result.content[0].text).toContain('latency');
    });

    it('should optimize rate limit with fairness strategy', async () => {
      const args = { strategy: 'fairness' };

      const result = await handlePerformanceTool('optimize_rate_limit', args);

      expect(result.content[0].text).toContain('Rate limit optimization completed');
      expect(result.content[0].text).toContain('fairness');
    });
  });

  describe('optimize_connections', () => {
    it('should optimize connections', async () => {
      const result = await handlePerformanceTool('optimize_connections', {});

      expect(result.content[0].text).toContain('Connection pool optimization completed');
    });
  });

  describe('run_load_test', () => {
    it('should run basic load test', async () => {
      const args = {
        name: 'Basic Load Test',
        target: {
          baseUrl: 'https://api.test.com',
          endpoints: [
            { path: '/api/test', method: 'GET', weight: 100 }
          ]
        },
        load: {
          users: 2,
          duration: 1, // 1 second for quick test
          rampUpTime: 0,
          thinkTime: 0.1
        },
        assertions: [
          { metric: 'error_rate', operator: 'lt', value: 10 }
        ]
      };

      const result = await handlePerformanceTool('run_load_test', args);

      expect(result).toHaveProperty('content');
      const loadTestResult = JSON.parse(result.content[0].text);

      expect(loadTestResult).toHaveProperty('config');
      expect(loadTestResult).toHaveProperty('execution');
      expect(loadTestResult).toHaveProperty('metrics');
      expect(loadTestResult).toHaveProperty('assertions');
      expect(loadTestResult).toHaveProperty('timeline');

      expect(loadTestResult.execution.status).toBe('completed');
      expect(loadTestResult.metrics.requests.total).toBeGreaterThan(0);
      expect(loadTestResult.assertions.length).toBe(1);
    });

    it('should run load test with multiple endpoints', async () => {
      const args = {
        name: 'Multi-Endpoint Test',
        target: {
          baseUrl: 'https://api.test.com',
          endpoints: [
            { path: '/api/customers', method: 'GET', weight: 60 },
            { path: '/api/projects', method: 'GET', weight: 40 }
          ]
        },
        load: {
          users: 2,
          duration: 1,
          rampUpTime: 0,
          thinkTime: 0.1
        }
      };

      const result = await handlePerformanceTool('run_load_test', args);
      const loadTestResult = JSON.parse(result.content[0].text);

      expect(loadTestResult.execution.status).toBe('completed');
      expect(loadTestResult.config.target.endpoints.length).toBe(2);
    });
  });

  describe('cleanup_metrics', () => {
    it('should cleanup old metrics', async () => {
      const args = { olderThanDays: 7 };

      const result = await handlePerformanceTool('cleanup_metrics', args);

      expect(result.content[0].text).toContain('Cleanup completed');
      expect(result.content[0].text).toContain('7 days');
    });
  });

  describe('Error Handling', () => {
    it('should handle unknown tool names', async () => {
      const result = await handlePerformanceTool('unknown_tool', {});

      expect(result.content[0].text).toContain('error');
      expect(result.content[0].text).toContain('Unknown performance tool');
    });

    it('should handle invalid arguments gracefully', async () => {
      const result = await handlePerformanceTool('generate_performance_report', {
        invalidArg: 'invalid'
      });

      // Should still return some response, even if it's an error
      expect(result).toHaveProperty('content');
      expect(result.content[0]).toHaveProperty('text');
    });
  });

  describe('Performance Examples', () => {
    it('should have valid example configurations', () => {
      expect(performanceExamples).toHaveProperty('generateReport');
      expect(performanceExamples).toHaveProperty('recordRequest');
      expect(performanceExamples).toHaveProperty('queryResponseTime');
      expect(performanceExamples).toHaveProperty('startProfilingSession');
      expect(performanceExamples).toHaveProperty('loadTest');
      expect(performanceExamples).toHaveProperty('optimizeCache');
      expect(performanceExamples).toHaveProperty('timeRanges');

      // Validate load test example
      const loadTestExample = performanceExamples.loadTest;
      expect(loadTestExample).toHaveProperty('name');
      expect(loadTestExample).toHaveProperty('target');
      expect(loadTestExample).toHaveProperty('load');
      expect(loadTestExample.target).toHaveProperty('baseUrl');
      expect(loadTestExample.target).toHaveProperty('endpoints');
      expect(Array.isArray(loadTestExample.target.endpoints)).toBe(true);

      // Validate time range examples
      const timeRanges = performanceExamples.timeRanges;
      expect(timeRanges).toHaveProperty('lastHour');
      expect(timeRanges).toHaveProperty('last24Hours');
      expect(timeRanges).toHaveProperty('lastWeek');
      
      Object.values(timeRanges).forEach(range => {
        expect(range).toHaveProperty('start');
        expect(range).toHaveProperty('end');
        expect(typeof range.start).toBe('number');
        expect(typeof range.end).toBe('number');
        expect(range.end).toBeGreaterThan(range.start);
      });
    });
  });

  describe('Integration', () => {
    it('should work with complete workflow', async () => {
      // 1. Record some request metrics
      await handlePerformanceTool('record_request_metrics', {
        method: 'GET',
        endpoint: '/api/customers',
        duration: 150,
        success: true,
        statusCode: 200
      });

      await handlePerformanceTool('record_request_metrics', {
        method: 'POST',
        endpoint: '/api/projects',
        duration: 2500, // Slow request
        success: true,
        statusCode: 201
      });

      await handlePerformanceTool('record_request_metrics', {
        method: 'GET',
        endpoint: '/api/tasks',
        duration: 75,
        success: false,
        statusCode: 500,
        errorType: 'DATABASE_ERROR'
      });

      // 2. Generate performance report
      const reportResult = await handlePerformanceTool('generate_performance_report', {
        timeRange: {
          start: Date.now() - 60 * 1000,
          end: Date.now()
        },
        includeRecommendations: true
      });

      const report = JSON.parse(reportResult.content[0].text);
      expect(report.requests.total).toBe(3);
      expect(report.requests.successful).toBe(2);
      expect(report.requests.failed).toBe(1);

      // 3. Analyze performance
      const analysisResult = await handlePerformanceTool('analyze_performance', {
        start: Date.now() - 60 * 1000,
        end: Date.now()
      });

      const recommendations = JSON.parse(analysisResult.content[0].text);
      expect(Array.isArray(recommendations)).toBe(true);

      // Should have recommendations due to slow request and error
      expect(recommendations.length).toBeGreaterThan(0);

      // 4. Query specific metrics
      const queryResult = await handlePerformanceTool('query_metrics', {
        metric: 'response_time',
        aggregation: 'avg',
        timeRange: {
          start: Date.now() - 60 * 1000,
          end: Date.now()
        }
      });

      const queryData = JSON.parse(queryResult.content[0].text);
      expect(queryData.data.length).toBeGreaterThan(0);
    });
  });
});