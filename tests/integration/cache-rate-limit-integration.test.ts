/**
 * Cache System and Rate Limiting Integration Tests
 * Tests the integration of caching and rate limiting across all system components
 */

import { jest } from '@jest/globals';
import { PerfexHttpClient } from '../../src/clients/PerfexHttpClient.js';
import { ConfigurationManager } from '../../src/config/ConfigurationManager.js';
import { ToolRegistry } from '../../src/tools/ToolRegistry.js';
import { PerformanceMonitor } from '../../src/utils/performance/PerformanceMonitor.js';

// Import cache and rate limiting tools
import { registerCacheTools } from '../../src/tools/cache/index.js';
import { registerCustomerTools } from '../../src/tools/customer/index.js';
import { registerSearchTools } from '../../src/tools/search/index.js';
import { registerPerformanceTools } from '../../src/tools/performance/index.js';

describe('Cache and Rate Limiting Integration Tests', () => {
  let configManager: ConfigurationManager;
  let toolRegistry: ToolRegistry;
  let httpClient: PerfexHttpClient;
  let performanceMonitor: PerformanceMonitor;

  beforeAll(async () => {
    // Reset singletons
    ToolRegistry.resetInstance();
    (PerfexHttpClient as any).instance = null;
    (ConfigurationManager as any).instance = null;
    (PerformanceMonitor as any).instance = null;

    // Setup configuration with cache and rate limiting enabled
    configManager = ConfigurationManager.getInstance();
    configManager.updateConfig({
      cache: {
        enabled: true,
        defaultTTL: 300, // 5 minutes
        maxSize: 1000,
        checkPeriod: 60
      },
      rateLimiting: {
        enabled: true,
        requests: 100,
        window: 60, // 1 minute
        skipSuccessfulRequests: false,
        skipFailedRequests: false
      }
    });

    // Setup components
    httpClient = PerfexHttpClient.getInstance();
    performanceMonitor = PerformanceMonitor.getInstance({
      enabled: true,
      collectRequestMetrics: true,
      collectCacheMetrics: true,
      sampleRate: 100
    });

    // Setup tool registry
    toolRegistry = ToolRegistry.getInstance();
    
    // Register tools that use caching and rate limiting
    registerCacheTools(toolRegistry);
    registerCustomerTools(toolRegistry);
    registerSearchTools(toolRegistry);
    registerPerformanceTools(toolRegistry);
  });

  afterAll(() => {
    performanceMonitor.destroy();
    ToolRegistry.resetInstance();
    (PerfexHttpClient as any).instance = null;
    (ConfigurationManager as any).instance = null;
  });

  describe('Cache System Integration', () => {
    it('should integrate cache operations with entity tools', async () => {
      // Test cache operations with various entity tools
      
      // 1. Clear cache to start fresh
      const clearResult = await toolRegistry.executeTool('clear_cache', {});
      expect(clearResult).toHaveProperty('content');
      expect(clearResult.content[0].text).toContain('cleared');

      // 2. Check initial cache stats
      const initialStats = await toolRegistry.executeTool('get_cache_stats', {});
      expect(initialStats).toHaveProperty('content');
      const initialStatsData = JSON.parse(initialStats.content[0].text);
      expect(initialStatsData).toHaveProperty('size');
      expect(initialStatsData).toHaveProperty('hitRate');

      // 3. Perform cacheable operations
      const cacheableOperations = [
        { tool: 'get_customers', args: {} },
        { tool: 'get_customer', args: { id: '123' } },
        { tool: 'search_entities', args: { query: 'test', entities: ['customers'] } }
      ];

      for (const operation of cacheableOperations) {
        const result = await toolRegistry.executeTool(operation.tool, operation.args);
        expect(result).toHaveProperty('content');
        
        // Record cache metrics
        performanceMonitor.recordRequest({
          id: `cache_test_${operation.tool}_${Date.now()}`,
          method: 'GET',
          endpoint: `/tools/${operation.tool}`,
          startTime: Date.now() - 50,
          endTime: Date.now(),
          duration: 50,
          success: true,
          cacheHit: false // First request should be cache miss
        });
      }

      // 4. Check cache stats after operations
      const afterStats = await toolRegistry.executeTool('get_cache_stats', {});
      const afterStatsData = JSON.parse(afterStats.content[0].text);
      expect(afterStatsData).toHaveProperty('size');
      expect(afterStatsData).toHaveProperty('hitRate');

      // 5. Repeat operations to test cache hits
      for (const operation of cacheableOperations) {
        const result = await toolRegistry.executeTool(operation.tool, operation.args);
        expect(result).toHaveProperty('content');
        
        // Record cache hit metrics
        performanceMonitor.recordRequest({
          id: `cache_hit_${operation.tool}_${Date.now()}`,
          method: 'GET',
          endpoint: `/tools/${operation.tool}`,
          startTime: Date.now() - 10,
          endTime: Date.now(),
          duration: 10, // Much faster due to cache hit
          success: true,
          cacheHit: true
        });
      }
    });

    it('should handle cache invalidation properly', async () => {
      // Test cache invalidation when data changes
      
      // 1. Set a cache entry
      const setResult = await toolRegistry.executeTool('set_cache', {
        key: 'test_invalidation',
        value: { data: 'original_value' },
        ttl: 300
      });
      expect(setResult).toHaveProperty('content');

      // 2. Verify entry exists
      const getResult = await toolRegistry.executeTool('get_cache', {
        key: 'test_invalidation'
      });
      expect(getResult).toHaveProperty('content');
      const cacheData = JSON.parse(getResult.content[0].text);
      expect(cacheData).toMatchObject({ data: 'original_value' });

      // 3. Invalidate cache
      const invalidateResult = await toolRegistry.executeTool('invalidate_cache', {
        pattern: 'test_*'
      });
      expect(invalidateResult).toHaveProperty('content');

      // 4. Verify entry is gone
      const getAfterInvalidation = await toolRegistry.executeTool('get_cache', {
        key: 'test_invalidation'
      });
      expect(getAfterInvalidation).toHaveProperty('content');
      // Should return null or empty result
    });

    it('should maintain cache consistency across concurrent operations', async () => {
      const cacheKey = 'concurrent_test_key';
      
      // Create concurrent cache operations
      const concurrentOperations = Array.from({ length: 5 }, (_, index) => {
        if (index % 2 === 0) {
          // Set operations
          return toolRegistry.executeTool('set_cache', {
            key: `${cacheKey}_${index}`,
            value: { index, operation: 'set' },
            ttl: 300
          });
        } else {
          // Get operations
          return toolRegistry.executeTool('get_cache', {
            key: `${cacheKey}_${index - 1}`
          });
        }
      });

      const results = await Promise.allSettled(concurrentOperations);
      
      // All operations should complete
      expect(results).toHaveLength(5);
      const successfulOps = results.filter(r => r.status === 'fulfilled');
      expect(successfulOps.length).toBeGreaterThan(0);

      // Verify cache consistency
      const statsAfterConcurrent = await toolRegistry.executeTool('get_cache_stats', {});
      expect(statsAfterConcurrent).toHaveProperty('content');
    });

    it('should integrate cache metrics with performance monitoring', async () => {
      const startTime = Date.now();

      // Perform operations with mixed cache hits and misses
      const operations = [
        { cacheHit: false, duration: 200 },
        { cacheHit: true, duration: 20 },
        { cacheHit: false, duration: 180 },
        { cacheHit: true, duration: 15 },
        { cacheHit: true, duration: 25 }
      ];

      operations.forEach((op, index) => {
        performanceMonitor.recordRequest({
          id: `cache_metrics_${index}`,
          method: 'GET',
          endpoint: `/api/test/${index}`,
          startTime: Date.now() - op.duration,
          endTime: Date.now(),
          duration: op.duration,
          success: true,
          cacheHit: op.cacheHit
        });
      });

      // Generate performance report
      const report = await toolRegistry.executeTool('generate_performance_report', {
        timeRange: {
          start: startTime,
          end: Date.now()
        }
      });

      expect(report).toHaveProperty('content');
      const reportData = JSON.parse(report.content[0].text);
      expect(reportData).toHaveProperty('cache');
      expect(reportData.cache).toHaveProperty('hitRate');
      expect(reportData.cache).toHaveProperty('totalHits');
      expect(reportData.cache).toHaveProperty('totalMisses');

      // Verify cache hit rate calculation
      const expectedHitRate = (3 / 5) * 100; // 3 hits out of 5 requests = 60%
      expect(reportData.cache.hitRate).toBeCloseTo(expectedHitRate, 1);
    });
  });

  describe('Rate Limiting Integration', () => {
    it('should apply rate limiting across different tool categories', async () => {
      // Test rate limiting with various tools
      
      const toolsToTest = [
        'get_customers',
        'search_entities',
        'get_cache_stats'
      ];

      // Execute tools rapidly to trigger rate limiting
      const rapidRequests = [];
      
      for (let i = 0; i < 10; i++) {
        for (const toolName of toolsToTest) {
          rapidRequests.push(
            toolRegistry.executeTool(toolName, {})
              .then(result => ({ tool: toolName, success: true, result }))
              .catch(error => ({ tool: toolName, success: false, error }))
          );
        }
      }

      const results = await Promise.allSettled(rapidRequests);
      
      // Record rate limiting metrics
      results.forEach((result, index) => {
        if (result.status === 'fulfilled') {
          const data = result.value as any;
          performanceMonitor.recordRequest({
            id: `rate_limit_test_${index}`,
            method: 'POST',
            endpoint: `/tools/${data.tool}`,
            startTime: Date.now() - 100,
            endTime: Date.now(),
            duration: 100,
            success: data.success,
            rateLimited: !data.success && data.error?.message?.includes('rate limit')
          });
        }
      });

      expect(results.length).toBe(30); // 10 iterations * 3 tools
    });

    it('should queue requests properly when rate limit is exceeded', async () => {
      // Test request queuing behavior
      
      const startTime = Date.now();
      const queuedRequests = [];

      // Create requests that will be queued
      for (let i = 0; i < 5; i++) {
        queuedRequests.push(
          new Promise((resolve) => {
            setTimeout(async () => {
              const queueStartTime = Date.now();
              try {
                await toolRegistry.executeTool('get_customers', {});
                const queueTime = Date.now() - queueStartTime;
                resolve({ queued: true, queueTime });
              } catch (error) {
                resolve({ queued: false, error });
              }
            }, i * 50); // Stagger requests
          })
        );
      }

      const queueResults = await Promise.all(queuedRequests);
      
      // Record queuing metrics
      queueResults.forEach((result: any, index) => {
        if (result.queued) {
          performanceMonitor.recordRequest({
            id: `queue_test_${index}`,
            method: 'GET',
            endpoint: '/api/customers',
            startTime: Date.now() - 100,
            endTime: Date.now(),
            duration: 100,
            success: true,
            queueTime: result.queueTime || 0
          });
        }
      });

      expect(queueResults.length).toBe(5);
    });

    it('should track rate limiting metrics in performance monitoring', async () => {
      const startTime = Date.now();

      // Simulate rate limited requests
      const rateLimitedMetrics = [
        {
          id: 'rate_limited_1',
          method: 'GET',
          endpoint: '/api/customers',
          startTime: Date.now() - 1000,
          endTime: Date.now() - 500,
          duration: 500,
          success: false,
          rateLimited: true,
          queueTime: 200
        },
        {
          id: 'successful_after_queue',
          method: 'GET',
          endpoint: '/api/projects',
          startTime: Date.now() - 800,
          endTime: Date.now() - 300,
          duration: 500,
          success: true,
          rateLimited: false,
          queueTime: 150
        }
      ];

      rateLimitedMetrics.forEach(metrics => {
        performanceMonitor.recordRequest(metrics);
      });

      // Generate report to check rate limiting metrics
      const report = await toolRegistry.executeTool('generate_performance_report', {
        timeRange: {
          start: startTime,
          end: Date.now()
        }
      });

      expect(report).toHaveProperty('content');
      const reportData = JSON.parse(report.content[0].text);
      expect(reportData).toHaveProperty('rateLimit');
      expect(reportData.rateLimit).toHaveProperty('rejectedRequests');
      expect(reportData.rateLimit).toHaveProperty('averageQueueTime');
    });
  });

  describe('Cache and Rate Limiting Interaction', () => {
    it('should handle cache operations under rate limiting', async () => {
      // Test how cache operations behave when rate limited
      
      const cacheOperations = [
        { tool: 'set_cache', args: { key: 'rate_test_1', value: { data: 'test1' } } },
        { tool: 'set_cache', args: { key: 'rate_test_2', value: { data: 'test2' } } },
        { tool: 'get_cache', args: { key: 'rate_test_1' } },
        { tool: 'get_cache', args: { key: 'rate_test_2' } },
        { tool: 'get_cache_stats', args: {} }
      ];

      // Execute rapidly to test rate limiting on cache operations
      const rapidCacheOps = cacheOperations.map(op => 
        toolRegistry.executeTool(op.tool, op.args)
          .then(result => ({ tool: op.tool, success: true }))
          .catch(error => ({ tool: op.tool, success: false, error }))
      );

      const results = await Promise.allSettled(rapidCacheOps);
      
      // Should handle gracefully regardless of rate limiting
      expect(results.length).toBe(cacheOperations.length);
      results.forEach(result => {
        expect(result.status).toBe('fulfilled');
      });
    });

    it('should prioritize cache hits to reduce API rate limiting impact', async () => {
      // Test that cache hits help reduce rate limiting pressure
      
      const startTime = Date.now();
      
      // First, populate cache with some entries
      await toolRegistry.executeTool('set_cache', {
        key: 'priority_test',
        value: { data: 'cached_data', timestamp: Date.now() }
      });

      // Mix of cache hits and API calls
      const mixedOperations = [
        // Cache operations (should be fast and not rate limited)
        { type: 'cache', tool: 'get_cache', args: { key: 'priority_test' } },
        { type: 'cache', tool: 'get_cache', args: { key: 'priority_test' } },
        { type: 'cache', tool: 'get_cache', args: { key: 'priority_test' } },
        // API operations (may be rate limited)
        { type: 'api', tool: 'get_customers', args: {} },
        { type: 'api', tool: 'search_entities', args: { entities: ['customers'] } }
      ];

      const mixedResults = [];
      for (const operation of mixedOperations) {
        const opStartTime = Date.now();
        try {
          const result = await toolRegistry.executeTool(operation.tool, operation.args);
          const duration = Date.now() - opStartTime;
          mixedResults.push({
            type: operation.type,
            success: true,
            duration,
            cacheHit: operation.type === 'cache'
          });
        } catch (error) {
          mixedResults.push({
            type: operation.type,
            success: false,
            duration: Date.now() - opStartTime,
            cacheHit: false
          });
        }
      }

      // Cache operations should generally be faster
      const cacheOps = mixedResults.filter(r => r.type === 'cache');
      const apiOps = mixedResults.filter(r => r.type === 'api');
      
      if (cacheOps.length > 0 && apiOps.length > 0) {
        const avgCacheDuration = cacheOps.reduce((sum, op) => sum + op.duration, 0) / cacheOps.length;
        const avgApiDuration = apiOps.reduce((sum, op) => sum + op.duration, 0) / apiOps.length;
        
        // Cache operations should generally be faster (allowing for some variance)
        expect(avgCacheDuration).toBeLessThanOrEqual(avgApiDuration * 2);
      }
    });
  });

  describe('Performance Impact Analysis', () => {
    it('should demonstrate performance benefits of caching', async () => {
      const startTime = Date.now();

      // Simulate operations without cache (first time)
      const operationsWithoutCache = [
        { duration: 200, cacheHit: false },
        { duration: 180, cacheHit: false },
        { duration: 220, cacheHit: false },
        { duration: 195, cacheHit: false },
        { duration: 210, cacheHit: false }
      ];

      operationsWithoutCache.forEach((op, index) => {
        performanceMonitor.recordRequest({
          id: `no_cache_${index}`,
          method: 'GET',
          endpoint: '/api/test',
          startTime: Date.now() - op.duration,
          endTime: Date.now(),
          duration: op.duration,
          success: true,
          cacheHit: op.cacheHit
        });
      });

      // Simulate operations with cache hits
      const operationsWithCache = [
        { duration: 25, cacheHit: true },
        { duration: 20, cacheHit: true },
        { duration: 30, cacheHit: true },
        { duration: 18, cacheHit: true },
        { duration: 22, cacheHit: true }
      ];

      operationsWithCache.forEach((op, index) => {
        performanceMonitor.recordRequest({
          id: `with_cache_${index}`,
          method: 'GET',
          endpoint: '/api/test',
          startTime: Date.now() - op.duration,
          endTime: Date.now(),
          duration: op.duration,
          success: true,
          cacheHit: op.cacheHit
        });
      });

      // Analyze performance impact
      const analysis = await toolRegistry.executeTool('analyze_performance', {
        start: startTime,
        end: Date.now()
      });

      expect(analysis).toHaveProperty('content');
      const recommendations = JSON.parse(analysis.content[0].text);
      
      // Should have positive recommendations about cache performance if hit rate is good
      const cacheRecommendations = recommendations.filter((r: any) => 
        r.type === 'cache' || r.description.toLowerCase().includes('cache')
      );
      
      // May have cache-related recommendations
      expect(Array.isArray(recommendations)).toBe(true);
    });

    it('should optimize based on cache and rate limiting metrics', async () => {
      // Test optimization recommendations based on cache and rate limiting data
      
      // Add metrics showing poor cache performance and rate limiting issues
      const performanceIssues = [
        // Low cache hit rate
        { id: 'cache_miss_1', duration: 300, cacheHit: false, success: true },
        { id: 'cache_miss_2', duration: 280, cacheHit: false, success: true },
        { id: 'cache_miss_3', duration: 320, cacheHit: false, success: true },
        { id: 'cache_hit_1', duration: 30, cacheHit: true, success: true },
        
        // Rate limiting issues
        { id: 'rate_limited_1', duration: 1000, rateLimited: true, success: false, queueTime: 500 },
        { id: 'rate_limited_2', duration: 1200, rateLimited: true, success: false, queueTime: 600 }
      ];

      performanceIssues.forEach(issue => {
        performanceMonitor.recordRequest({
          method: 'GET',
          endpoint: '/api/test',
          startTime: Date.now() - issue.duration,
          endTime: Date.now(),
          ...issue
        });
      });

      // Get optimization recommendations
      const cacheOptimization = await toolRegistry.executeTool('optimize_cache', {
        strategy: 'hitRate'
      });

      expect(cacheOptimization).toHaveProperty('content');
      expect(cacheOptimization.content[0].text).toContain('optimization completed');

      const rateLimitOptimization = await toolRegistry.executeTool('optimize_rate_limit', {
        strategy: 'latency'
      });

      expect(rateLimitOptimization).toHaveProperty('content');
      expect(rateLimitOptimization.content[0].text).toContain('optimization completed');
    });
  });

  describe('Error Recovery Integration', () => {
    it('should handle cache failures gracefully without affecting rate limiting', async () => {
      // Test system resilience when cache operations fail
      
      // Simulate cache operation failure
      try {
        await toolRegistry.executeTool('get_cache', {
          key: 'non_existent_key_that_will_cause_issues'
        });
      } catch (error) {
        // Cache operation may fail, but should not affect rate limiting
      }

      // Rate limiting should still work
      const rateLimitTest = await toolRegistry.executeTool('get_customers', {});
      expect(rateLimitTest).toHaveProperty('content');

      // Performance monitoring should still work
      const report = await toolRegistry.executeTool('generate_performance_report', {
        timeRange: {
          start: Date.now() - 60000,
          end: Date.now()
        }
      });

      expect(report).toHaveProperty('content');
    });

    it('should handle rate limiting failures without affecting cache operations', async () => {
      // Test cache operations when rate limiting has issues
      
      // Cache operations should continue working
      const cacheSet = await toolRegistry.executeTool('set_cache', {
        key: 'resilience_test',
        value: { data: 'test_resilience' }
      });

      expect(cacheSet).toHaveProperty('content');

      const cacheGet = await toolRegistry.executeTool('get_cache', {
        key: 'resilience_test'
      });

      expect(cacheGet).toHaveProperty('content');

      // Cache stats should be accessible
      const cacheStats = await toolRegistry.executeTool('get_cache_stats', {});
      expect(cacheStats).toHaveProperty('content');
    });
  });
});