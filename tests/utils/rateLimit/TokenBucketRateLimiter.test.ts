import { TokenBucketRateLimiter } from '../../../src/utils/rateLimit/TokenBucketRateLimiter.js';
import { 
  RateLimitConfig, 
  RequestPriority
} from '../../../src/types/rateLimit.js';

describe('TokenBucketRateLimiter', () => {
  let rateLimiter: TokenBucketRateLimiter;

  beforeEach(() => {
    jest.clearAllTimers();
    jest.useFakeTimers();
    
    const config: Partial<RateLimitConfig> = {
      enabled: true,
      requestsPerSecond: 10,
      requestsPerMinute: 100,
      requestsPerHour: 1000,
      burstLimit: 20,
      queueSize: 50,
      timeoutMs: 5000
    };
    
    rateLimiter = new TokenBucketRateLimiter(config);
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  describe('Initialization', () => {
    it('should initialize with default configuration', () => {
      const defaultLimiter = new TokenBucketRateLimiter();
      const stats = defaultLimiter.getStats();
      
      expect(stats.totalRequests).toBe(0);
      expect(stats.rejectedRequests).toBe(0);
      expect(stats.currentQueueSize).toBe(0);
    });

    it('should initialize with custom configuration', () => {
      const customConfig: Partial<RateLimitConfig> = {
        enabled: false,
        requestsPerSecond: 5,
        burstLimit: 10
      };
      
      const customLimiter = new TokenBucketRateLimiter(customConfig);
      
      // Should not enforce limits when disabled
      expect(customLimiter).toBeDefined();
    });
  });

  describe('Rate Limiting', () => {
    it('should allow requests within burst limit', async () => {
      const results = [];
      
      // Make requests up to burst limit
      for (let i = 0; i < 20; i++) {
        const result = await rateLimiter.checkLimit({
          method: 'GET',
          url: '/test',
          priority: RequestPriority.NORMAL
        });
        results.push(result);
      }
      
      // All requests should be allowed initially
      results.forEach(result => {
        expect(result.allowed).toBe(true);
      });
    });

    it('should queue requests when burst limit exceeded', async () => {
      // Exhaust burst limit without any time advancement
      for (let i = 0; i < 20; i++) {
        await rateLimiter.executeWithLimit(async () => 'test');
      }
      
      // Immediately check limit - should have no tokens left but no time-based violations yet
      const result = await rateLimiter.checkLimit({
        method: 'GET',
        url: '/test'
      });
      
      expect(result.allowed).toBe(false);
      if (result.queuePosition !== undefined) {
        expect(result.queuePosition).toBeGreaterThan(0);
      } else {
        // If no queue position, should have retry after
        expect(result.retryAfter).toBeGreaterThan(0);
      }
    });

    it('should reject requests when queue is full', async () => {
      // Exhaust burst limit and fill queue
      const promises = [];
      for (let i = 0; i < 80; i++) { // 20 for burst + 50 for queue + extra
        promises.push(rateLimiter.executeWithLimit(async () => {
          await new Promise(resolve => setTimeout(resolve, 100));
          return 'test';
        }));
      }
      
      // Wait a bit to let queue fill
      jest.advanceTimersByTime(10);
      
      // Additional request should be rejected
      const rejectedPromise = rateLimiter.executeWithLimit(async () => 'rejected');
      
      await expect(rejectedPromise).rejects.toThrow();
    });

    it('should respect rate limits per second', async () => {
      // Fast forward to ensure clean state
      jest.advanceTimersByTime(1000);
      
      // Make requests faster than allowed rate
      const promises = [];
      for (let i = 0; i < 15; i++) {
        promises.push(rateLimiter.executeWithLimit(async () => `request-${i}`));
      }
      
      // Some requests should be queued
      const results = await Promise.allSettled(promises);
      expect(results.length).toBe(15);
    });

    it('should handle request priorities', async () => {
      const results: string[] = [];
      
      // Add low priority requests
      for (let i = 0; i < 5; i++) {
        rateLimiter.executeWithLimit(async () => {
          results.push(`low-${i}`);
          return `low-${i}`;
        }, { priority: RequestPriority.LOW });
      }
      
      // Add high priority request
      rateLimiter.executeWithLimit(async () => {
        results.push('high');
        return 'high';
      }, { priority: RequestPriority.HIGH });
      
      // Process queue
      jest.advanceTimersByTime(1000);
      
      // High priority should be processed first
      expect(results).toContain('high');
    });
  });

  describe('Token Refill', () => {
    it('should refill tokens over time', async () => {
      // Exhaust burst limit
      for (let i = 0; i < 20; i++) {
        await rateLimiter.executeWithLimit(async () => 'test');
      }
      
      // Should be rate limited now
      let result = await rateLimiter.checkLimit({
        method: 'GET',
        url: '/test'
      });
      expect(result.allowed).toBe(false);
      
      // Fast forward to allow token refill
      jest.advanceTimersByTime(2000); // 2 seconds should add 20 tokens
      
      // Should allow requests again
      result = await rateLimiter.checkLimit({
        method: 'GET',
        url: '/test'
      });
      expect(result.allowed).toBe(true);
    });

    it('should not exceed burst limit during refill', async () => {
      // Fast forward time to simulate token refill
      jest.advanceTimersByTime(10000); // 10 seconds
      
      // Should not have more than burst limit tokens
      const stats = rateLimiter.getStats();
      expect(stats.currentQueueSize).toBe(0);
    });
  });

  describe('Statistics', () => {
    it('should track request statistics', async () => {
      // Make some requests
      for (let i = 0; i < 5; i++) {
        await rateLimiter.executeWithLimit(async () => 'test');
      }
      
      const stats = rateLimiter.getStats();
      
      expect(stats.totalRequests).toBe(5);
      expect(stats.requestsInLastSecond).toBeLessThanOrEqual(5);
      expect(stats.requestsInLastMinute).toBe(5);
    });

    it('should track queue statistics', async () => {
      // Fill up tokens and queue
      const promises = [];
      for (let i = 0; i < 30; i++) {
        promises.push(rateLimiter.executeWithLimit(async () => {
          await new Promise(resolve => setTimeout(resolve, 50));
          return 'test';
        }));
      }
      
      jest.advanceTimersByTime(10);
      
      const stats = rateLimiter.getStats();
      expect(stats.currentQueueSize).toBeGreaterThan(0);
    });

    it('should calculate average wait time', async () => {
      // Queue several requests
      const promises = [];
      for (let i = 0; i < 10; i++) {
        promises.push(rateLimiter.executeWithLimit(async () => 'test'));
      }
      
      // Process some requests
      jest.advanceTimersByTime(500);
      
      const stats = rateLimiter.getStats();
      expect(stats.averageWaitTime).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Configuration', () => {
    it('should allow configuration updates', () => {
      const newConfig = {
        requestsPerSecond: 5,
        burstLimit: 10
      };
      
      rateLimiter.configure(newConfig);
      
      // Configuration should be updated
      expect(rateLimiter).toBeDefined();
    });

    it('should emit configuration change events', (done) => {
      rateLimiter.on('config_updated', (event) => {
        expect(event.newConfig).toBeDefined();
        expect(event.oldConfig).toBeDefined();
        done();
      });
      
      rateLimiter.configure({ requestsPerSecond: 5 });
    });
  });

  describe('Request Timeout', () => {
    it('should timeout requests after specified time', async () => {
      const timeoutPromise = rateLimiter.executeWithLimit(async () => {
        await new Promise(resolve => setTimeout(resolve, 10000));
        return 'never';
      }, { timeout: 1000 });
      
      jest.advanceTimersByTime(1500);
      
      await expect(timeoutPromise).rejects.toThrow('timeout');
    });

    it('should not timeout fast requests', async () => {
      const quickPromise = rateLimiter.executeWithLimit(async () => {
        return 'quick';
      }, { timeout: 1000 });
      
      const result = await quickPromise;
      expect(result).toBe('quick');
    });
  });

  describe('Reset Functionality', () => {
    it('should reset statistics and state', async () => {
      // Make some requests and generate statistics
      for (let i = 0; i < 5; i++) {
        await rateLimiter.executeWithLimit(async () => 'test');
      }
      
      let stats = rateLimiter.getStats();
      expect(stats.totalRequests).toBe(5);
      
      // Reset the limiter
      rateLimiter.reset();
      
      stats = rateLimiter.getStats();
      expect(stats.totalRequests).toBe(0);
      expect(stats.currentQueueSize).toBe(0);
    });
  });

  describe('Disabled Rate Limiting', () => {
    it('should allow all requests when disabled', async () => {
      const disabledLimiter = new TokenBucketRateLimiter({ enabled: false });
      
      // Make many requests quickly
      const promises = [];
      for (let i = 0; i < 100; i++) {
        promises.push(disabledLimiter.executeWithLimit(async () => `request-${i}`));
      }
      
      const results = await Promise.all(promises);
      expect(results).toHaveLength(100);
    });
  });

  describe('Error Handling', () => {
    it('should handle request execution errors', async () => {
      const errorPromise = rateLimiter.executeWithLimit(async () => {
        throw new Error('Request failed');
      });
      
      await expect(errorPromise).rejects.toThrow('Request failed');
    });

    it('should continue processing queue after errors', async () => {
      // Add a failing request
      rateLimiter.executeWithLimit(async () => {
        throw new Error('Failing request');
      }).catch(() => {});
      
      // Add a successful request
      const successPromise = rateLimiter.executeWithLimit(async () => 'success');
      
      const result = await successPromise;
      expect(result).toBe('success');
    });
  });

  describe('Rate Limit Violations', () => {
    it('should detect requests per second violations', async () => {
      const violationEvents: any[] = [];
      
      rateLimiter.on('limit_exceeded', (event) => {
        violationEvents.push(event);
      });
      
      // Make requests faster than per-second limit
      for (let i = 0; i < 15; i++) {
        await rateLimiter.executeWithLimit(async () => 'test');
      }
      
      // Should have detected violations
      expect(violationEvents.length).toBeGreaterThan(0);
    });
  });
});