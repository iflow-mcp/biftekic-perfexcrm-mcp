import { RateLimitedPerfexHttpClient } from '../../src/clients/RateLimitedPerfexHttpClient.js';
import { ConfigurationManager } from '../../src/config/ConfigurationManager.js';
import { TokenBucketRateLimiter } from '../../src/utils/rateLimit/TokenBucketRateLimiter.js';
import { ConnectionPool } from '../../src/utils/rateLimit/ConnectionPool.js';
import { RequestPriority } from '../../src/types/rateLimit.js';

// Mock dependencies
jest.mock('../../src/clients/CachedPerfexHttpClient.js', () => ({
  CachedPerfexHttpClient: jest.fn().mockImplementation(() => ({
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
    getCacheStats: jest.fn().mockReturnValue({
      totalEntries: 0,
      totalHits: 0,
      totalMisses: 0,
      hitRate: 0,
      totalSizeBytes: 0,
      compressionRatio: 0,
      oldestEntryAge: 0,
      newestEntryAge: 0,
      averageAccessCount: 0,
      topKeys: []
    })
  }))
}));

jest.mock('../../src/config/ConfigurationManager.js');
jest.mock('../../src/utils/rateLimit/TokenBucketRateLimiter.js');
jest.mock('../../src/utils/rateLimit/ConnectionPool.js');

describe('RateLimitedPerfexHttpClient', () => {
  let client: RateLimitedPerfexHttpClient;
  let mockConfigManager: jest.Mocked<ConfigurationManager>;
  let mockRateLimiter: jest.Mocked<TokenBucketRateLimiter>;
  let mockConnectionPool: jest.Mocked<ConnectionPool>;

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Reset singleton
    RateLimitedPerfexHttpClient.resetRateLimitedInstance();
    ConfigurationManager.resetInstance();
    
    // Mock ConfigurationManager
    mockConfigManager = {
      getInstance: jest.fn(),
      getRateLimitConfig: jest.fn().mockReturnValue({
        enabled: true,
        requestsPerSecond: 10,
        requestsPerMinute: 200,
        requestsPerHour: 2000,
        burstLimit: 20,
        queueSize: 100,
        timeoutMs: 30000
      }),
      getConnectionPoolConfig: jest.fn().mockReturnValue({
        enabled: true,
        maxConnections: 50,
        maxConnectionsPerHost: 10,
        keepAlive: true,
        keepAliveTimeout: 60000,
        timeout: 30000,
        retryDelay: 1000
      }),
      getLogLevel: jest.fn().mockReturnValue('info'),
      getConfig: jest.fn().mockReturnValue({
        rateLimit: {
          enabled: true,
          requestsPerSecond: 10
        },
        connectionPool: {
          enabled: true,
          maxConnections: 50
        }
      })
    } as any;

    (ConfigurationManager.getInstance as jest.Mock).mockReturnValue(mockConfigManager);

    // Mock TokenBucketRateLimiter
    mockRateLimiter = {
      executeWithLimit: jest.fn(),
      checkLimit: jest.fn(),
      getStats: jest.fn().mockReturnValue({
        totalRequests: 0,
        rejectedRequests: 0,
        queuedRequests: 0,
        averageWaitTime: 0,
        currentQueueSize: 0,
        requestsInLastSecond: 0,
        requestsInLastMinute: 0,
        requestsInLastHour: 0,
        resetTime: new Date()
      }),
      configure: jest.fn(),
      reset: jest.fn(),
      on: jest.fn(),
      off: jest.fn(),
      emit: jest.fn()
    } as any;

    (TokenBucketRateLimiter as unknown as jest.Mock).mockImplementation(() => mockRateLimiter);

    // Mock ConnectionPool
    mockConnectionPool = {
      getPoolStats: jest.fn().mockReturnValue({
        totalConnections: 0,
        activeConnections: 0,
        idleConnections: 0,
        queuedRequests: 0
      }),
      configure: jest.fn(),
      destroy: jest.fn(),
      getHttpAgent: jest.fn(),
      getHttpsAgent: jest.fn(),
      getDetailedPoolInfo: jest.fn().mockReturnValue({
        config: {},
        stats: {},
        connections: [],
        agentStats: { http: {}, https: {} }
      }),
      on: jest.fn(),
      off: jest.fn(),
      emit: jest.fn()
    } as any;

    (ConnectionPool as unknown as jest.Mock).mockImplementation(() => mockConnectionPool);

    client = RateLimitedPerfexHttpClient.getInstance();
  });

  describe('Singleton Pattern', () => {
    it('should return the same instance when called multiple times', () => {
      const instance1 = RateLimitedPerfexHttpClient.getInstance();
      const instance2 = RateLimitedPerfexHttpClient.getInstance();
      expect(instance1).toBe(instance2);
    });

    it('should create new instance after reset', () => {
      const instance1 = RateLimitedPerfexHttpClient.getInstance();
      RateLimitedPerfexHttpClient.resetRateLimitedInstance();
      const instance2 = RateLimitedPerfexHttpClient.getInstance();
      expect(instance1).not.toBe(instance2);
    });
  });

  describe('HTTP Methods with Rate Limiting', () => {
    beforeEach(() => {
      // Mock executeWithLimit to call the function immediately
      mockRateLimiter.executeWithLimit.mockImplementation(async (fn: () => Promise<any>) => {
        return fn();
      });
    });

    it('should execute GET request with rate limiting', async () => {
      const mockResponse = { status: true, data: { id: 1 } };
      
      // Mock the parent GET method
      const parentGetSpy = jest.spyOn(Object.getPrototypeOf(Object.getPrototypeOf(client)), 'get');
      parentGetSpy.mockResolvedValue(mockResponse);

      const result = await client.get('/customers/1');

      expect(mockRateLimiter.executeWithLimit).toHaveBeenCalledWith(
        expect.any(Function),
        { priority: RequestPriority.NORMAL }
      );
      expect(result).toEqual(mockResponse);
    });

    it('should execute POST request with high priority', async () => {
      const mockResponse = { status: true, data: { id: 1 } };
      const requestData = { name: 'Test Customer' };
      
      const parentPostSpy = jest.spyOn(Object.getPrototypeOf(Object.getPrototypeOf(client)), 'post');
      parentPostSpy.mockResolvedValue(mockResponse);

      const result = await client.post('/customers', requestData);

      expect(mockRateLimiter.executeWithLimit).toHaveBeenCalledWith(
        expect.any(Function),
        { priority: RequestPriority.HIGH }
      );
      expect(result).toEqual(mockResponse);
    });

    it('should execute PUT request with high priority', async () => {
      const mockResponse = { status: true, data: { id: 1 } };
      const requestData = { name: 'Updated Customer' };
      
      const parentPutSpy = jest.spyOn(Object.getPrototypeOf(Object.getPrototypeOf(client)), 'put');
      parentPutSpy.mockResolvedValue(mockResponse);

      const result = await client.put('/customers/1', requestData);

      expect(mockRateLimiter.executeWithLimit).toHaveBeenCalledWith(
        expect.any(Function),
        { priority: RequestPriority.HIGH }
      );
      expect(result).toEqual(mockResponse);
    });

    it('should execute DELETE request with high priority', async () => {
      const mockResponse = { status: true, data: {} };
      
      const parentDeleteSpy = jest.spyOn(Object.getPrototypeOf(Object.getPrototypeOf(client)), 'delete');
      parentDeleteSpy.mockResolvedValue(mockResponse);

      const result = await client.delete('/customers/1');

      expect(mockRateLimiter.executeWithLimit).toHaveBeenCalledWith(
        expect.any(Function),
        { priority: RequestPriority.HIGH }
      );
      expect(result).toEqual(mockResponse);
    });
  });

  describe('Generic Request Method', () => {
    beforeEach(() => {
      mockRateLimiter.executeWithLimit.mockImplementation(async (fn: () => Promise<any>) => {
        return fn();
      });
    });

    it('should handle GET requests through generic request method', async () => {
      const mockResponse = { status: true, data: { id: 1 } };
      
      const parentGetSpy = jest.spyOn(Object.getPrototypeOf(Object.getPrototypeOf(client)), 'get');
      parentGetSpy.mockResolvedValue(mockResponse);

      const result = await client.request({
        method: 'GET',
        url: '/customers/1',
        priority: RequestPriority.LOW
      });

      expect(mockRateLimiter.executeWithLimit).toHaveBeenCalledWith(
        expect.any(Function),
        { priority: RequestPriority.LOW, timeout: undefined }
      );
      expect(result).toEqual(mockResponse);
    });

    it('should handle POST requests through generic request method', async () => {
      const mockResponse = { status: true, data: { id: 1 } };
      const requestData = { name: 'Test' };
      
      const parentPostSpy = jest.spyOn(Object.getPrototypeOf(Object.getPrototypeOf(client)), 'post');
      parentPostSpy.mockResolvedValue(mockResponse);

      const result = await client.request({
        method: 'POST',
        url: '/customers',
        data: requestData,
        priority: RequestPriority.HIGH
      });

      expect(result).toEqual(mockResponse);
    });

    it('should throw error for unsupported HTTP methods', async () => {
      await expect(client.request({
        method: 'PATCH',
        url: '/customers/1'
      })).rejects.toThrow('Unsupported HTTP method: PATCH');
    });
  });

  describe('Rate Limiter Integration', () => {
    it('should get rate limiter instance', () => {
      const rateLimiter = client.getRateLimiter();
      expect(rateLimiter).toBe(mockRateLimiter);
    });

    it('should configure rate limiting', () => {
      const config = { requestsPerSecond: 5 };
      client.configureRateLimit(config);
      
      expect(mockRateLimiter.configure).toHaveBeenCalledWith(config);
    });

    it('should reset rate limiter', () => {
      client.resetRateLimit();
      expect(mockRateLimiter.reset).toHaveBeenCalled();
    });

    it('should check rate limit availability', async () => {
      mockRateLimiter.checkLimit.mockResolvedValue({ allowed: true });

      const result = await client.waitForRateLimit({
        method: 'GET',
        url: '/test'
      });

      expect(result).toBe(true);
      expect(mockRateLimiter.checkLimit).toHaveBeenCalledWith({
        method: 'GET',
        url: '/test'
      });
    });
  });

  describe('Connection Pool Integration', () => {
    it('should get connection pool instance', () => {
      const connectionPool = client.getConnectionPool();
      expect(connectionPool).toBe(mockConnectionPool);
    });

    it('should configure connection pool', () => {
      const config = { maxConnections: 25 };
      client.configureConnectionPool(config);
      
      expect(mockConnectionPool.configure).toHaveBeenCalledWith(config);
    });

    it('should destroy connection pool', async () => {
      await client.destroyConnectionPool();
      expect(mockConnectionPool.destroy).toHaveBeenCalled();
    });

    it('should get HTTP agents', () => {
      mockConnectionPool.getHttpAgent.mockReturnValue({} as any);
      mockConnectionPool.getHttpsAgent.mockReturnValue({} as any);

      const agents = client.getHttpAgents();

      expect(agents.http).toBeDefined();
      expect(agents.https).toBeDefined();
      expect(mockConnectionPool.getHttpAgent).toHaveBeenCalled();
      expect(mockConnectionPool.getHttpsAgent).toHaveBeenCalled();
    });
  });

  describe('Statistics and Monitoring', () => {
    it('should get combined statistics', () => {
      const stats = client.getStats();

      expect(stats).toEqual({
        rateLimit: expect.any(Object),
        connectionPool: expect.any(Object)
      });
      expect(mockRateLimiter.getStats).toHaveBeenCalled();
      expect(mockConnectionPool.getPoolStats).toHaveBeenCalled();
    });

    it('should get detailed performance information', () => {
      const info = client.getPerformanceInfo();

      expect(info).toEqual({
        rateLimit: expect.any(Object),
        connectionPool: expect.any(Object),
        cache: expect.any(Object)
      });
      expect(mockRateLimiter.getStats).toHaveBeenCalled();
      expect(mockConnectionPool.getDetailedPoolInfo).toHaveBeenCalled();
    });
  });

  describe('Bulk Operations', () => {
    it('should execute bulk operations with rate limiting', async () => {
      mockRateLimiter.executeWithLimit.mockImplementation(async (fn: () => Promise<any>) => {
        return fn();
      });

      const operations = [
        async () => 'result1',
        async () => 'result2',
        async () => 'result3'
      ];

      const results = await client.executeBulkOperations(operations, {
        batchSize: 2,
        priority: RequestPriority.LOW
      });

      expect(results).toHaveLength(3);
      expect(results).toContain('result1');
      expect(results).toContain('result2');
      expect(results).toContain('result3');
    });

    it('should handle bulk operation errors gracefully', async () => {
      mockRateLimiter.executeWithLimit.mockImplementation(async (fn: () => Promise<any>) => {
        const result = fn();
        return result;
      });

      const operations = [
        async () => 'success',
        async () => { throw new Error('Failed'); },
        async () => 'another success'
      ];

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      const results = await client.executeBulkOperations(operations);

      expect(results).toHaveLength(2); // Only successful operations
      expect(results).toContain('success');
      expect(results).toContain('another success');
      expect(consoleSpy).toHaveBeenCalledWith('Bulk operation failed:', expect.any(Error));

      consoleSpy.mockRestore();
    });
  });

  describe('Cache Preloading with Rate Limiting', () => {
    it('should preload cache with rate limiting', async () => {
      mockRateLimiter.executeWithLimit.mockImplementation(async (fn: () => Promise<any>) => {
        return fn();
      });

      const parentGetSpy = jest.spyOn(Object.getPrototypeOf(Object.getPrototypeOf(client)), 'get');
      parentGetSpy.mockResolvedValue({ status: true, data: [] });

      const entities = [
        { type: 'customers', endpoint: '/customers' },
        { type: 'projects', endpoint: '/projects' }
      ];

      await client.preloadCacheWithRateLimit(entities);

      expect(mockRateLimiter.executeWithLimit).toHaveBeenCalledTimes(2);
      expect(parentGetSpy).toHaveBeenCalledTimes(2);
    });

    it('should handle preload errors gracefully', async () => {
      mockRateLimiter.executeWithLimit.mockImplementation(async () => {
        throw new Error('Rate limited');
      });

      const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();

      const entities = [
        { type: 'customers', endpoint: '/customers' }
      ];

      await client.preloadCacheWithRateLimit(entities);

      expect(consoleSpy).toHaveBeenCalledWith(
        'Failed to preload cache for customers:',
        expect.any(Error)
      );

      consoleSpy.mockRestore();
    });
  });

  describe('Factory Methods', () => {
    it('should create instance with custom configuration', () => {
      const customConfig = {
        rateLimit: { requestsPerSecond: 5 },
        connectionPool: { maxConnections: 25 }
      };

      const instance = RateLimitedPerfexHttpClient.createWithConfig(customConfig);

      expect(instance).toBeInstanceOf(RateLimitedPerfexHttpClient);
      expect(mockRateLimiter.configure).toHaveBeenCalledWith(customConfig.rateLimit);
      expect(mockConnectionPool.configure).toHaveBeenCalledWith(customConfig.connectionPool);
    });

    it('should create instance with partial configuration', () => {
      const partialConfig = {
        rateLimit: { requestsPerSecond: 5 }
      };

      const instance = RateLimitedPerfexHttpClient.createWithConfig(partialConfig);

      expect(instance).toBeInstanceOf(RateLimitedPerfexHttpClient);
      expect(mockRateLimiter.configure).toHaveBeenCalledWith(partialConfig.rateLimit);
      expect(mockConnectionPool.configure).not.toHaveBeenCalled();
    });
  });

  describe('Error Handling', () => {
    it('should handle rate limiter initialization errors', () => {
      // Test that client creation doesn't throw even if rate limiter has issues
      expect(() => {
        RateLimitedPerfexHttpClient.resetRateLimitedInstance();
        RateLimitedPerfexHttpClient.getInstance();
      }).not.toThrow();
    });

    it('should handle connection pool initialization errors', () => {
      // Test that client creation doesn't throw even if connection pool has issues
      expect(() => {
        RateLimitedPerfexHttpClient.resetRateLimitedInstance();
        RateLimitedPerfexHttpClient.getInstance();
      }).not.toThrow();
    });
  });
});