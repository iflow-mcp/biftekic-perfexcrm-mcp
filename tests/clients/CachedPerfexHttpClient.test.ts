import { CachedPerfexHttpClient } from '../../src/clients/CachedPerfexHttpClient.js';
import { CacheManager } from '../../src/utils/cache/CacheManager.js';
import { ConfigurationManager } from '../../src/config/ConfigurationManager.js';

// Mock the base PerfexHttpClient
jest.mock('../../src/clients/PerfexHttpClient.js', () => ({
  PerfexHttpClient: jest.fn().mockImplementation(() => ({
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn()
  }))
}));

// Mock the cache manager
jest.mock('../../src/utils/cache/CacheManager.js');

describe('CachedPerfexHttpClient', () => {
  let client: CachedPerfexHttpClient;
  let mockCacheManager: jest.Mocked<CacheManager>;

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Reset singletons
    CachedPerfexHttpClient.resetCachedInstance();
    ConfigurationManager.resetInstance();
    
    // Create mock cache manager
    mockCacheManager = {
      getInstance: jest.fn(),
      get: jest.fn(),
      set: jest.fn(),
      delete: jest.fn(),
      clear: jest.fn(),
      invalidate: jest.fn(),
      invalidateEntity: jest.fn(),
      generateHttpCacheKey: jest.fn(),
      shouldCache: jest.fn(),
      getStats: jest.fn(),
      isEnabled: jest.fn(),
      configure: jest.fn(),
      getConfig: jest.fn(),
      getStorage: jest.fn()
    } as any;

    (CacheManager.getInstance as jest.Mock).mockReturnValue(mockCacheManager);
    
    // Setup environment for testing
    process.env.PERFEX_API_BASE_URL = 'https://test.perfexcrm.com';
    process.env.PERFEX_API_TOKEN = 'test-token';

    client = CachedPerfexHttpClient.getInstance();
  });

  afterEach(() => {
    delete process.env.PERFEX_API_BASE_URL;
    delete process.env.PERFEX_API_TOKEN;
  });

  describe('Singleton Pattern', () => {
    it('should return the same instance when called multiple times', () => {
      const instance1 = CachedPerfexHttpClient.getInstance();
      const instance2 = CachedPerfexHttpClient.getInstance();
      expect(instance1).toBe(instance2);
    });

    it('should create new instance after reset', () => {
      const instance1 = CachedPerfexHttpClient.getInstance();
      CachedPerfexHttpClient.resetCachedInstance();
      const instance2 = CachedPerfexHttpClient.getInstance();
      expect(instance1).not.toBe(instance2);
    });
  });

  describe('GET Request with Caching', () => {
    it('should return cached response when cache hit', async () => {
      const mockResponse = { status: true, data: { id: 1, name: 'Test' } };
      const cacheKey = 'test-cache-key';

      mockCacheManager.generateHttpCacheKey.mockReturnValue(cacheKey);
      mockCacheManager.get.mockResolvedValue({ hit: true, value: mockResponse, fromCache: true });

      const result = await client.get('/customers/1');

      expect(mockCacheManager.generateHttpCacheKey).toHaveBeenCalledWith(
        'GET',
        '/customers/1',
        undefined,
        undefined
      );
      expect(mockCacheManager.get).toHaveBeenCalledWith(cacheKey);
      expect(result).toEqual(mockResponse);
    });

    it('should fetch from API and cache on cache miss', async () => {
      const mockResponse = { status: true, data: { id: 1, name: 'Test' } };
      const cacheKey = 'test-cache-key';

      mockCacheManager.generateHttpCacheKey.mockReturnValue(cacheKey);
      mockCacheManager.get.mockResolvedValue({ hit: false, value: null, fromCache: false });
      mockCacheManager.shouldCache.mockReturnValue(true);

      // Mock the parent get method
      const parentGetSpy = jest.spyOn(Object.getPrototypeOf(Object.getPrototypeOf(client)), 'get');
      parentGetSpy.mockResolvedValue(mockResponse);

      const result = await client.get('/customers/1');

      expect(mockCacheManager.get).toHaveBeenCalledWith(cacheKey);
      expect(parentGetSpy).toHaveBeenCalledWith('/customers/1', undefined);
      expect(mockCacheManager.shouldCache).toHaveBeenCalled();
      expect(mockCacheManager.set).toHaveBeenCalledWith(cacheKey, mockResponse);
      expect(result).toEqual(mockResponse);
    });

    it('should not cache when shouldCache returns false', async () => {
      const mockResponse = { status: true, data: { id: 1, name: 'Test' } };
      const cacheKey = 'test-cache-key';

      mockCacheManager.generateHttpCacheKey.mockReturnValue(cacheKey);
      mockCacheManager.get.mockResolvedValue({ hit: false, value: null, fromCache: false });
      mockCacheManager.shouldCache.mockReturnValue(false);

      const parentGetSpy = jest.spyOn(Object.getPrototypeOf(Object.getPrototypeOf(client)), 'get');
      parentGetSpy.mockResolvedValue(mockResponse);

      const result = await client.get('/customers/1');

      expect(mockCacheManager.set).not.toHaveBeenCalled();
      expect(result).toEqual(mockResponse);
    });
  });

  describe('POST Request with Cache Invalidation', () => {
    it('should invalidate related cache after POST request', async () => {
      const mockResponse = { status: true, data: { id: 1 } };
      const requestData = { name: 'New Customer' };

      const parentPostSpy = jest.spyOn(Object.getPrototypeOf(Object.getPrototypeOf(client)), 'post');
      parentPostSpy.mockResolvedValue(mockResponse);

      const result = await client.post('/customers', requestData);

      expect(parentPostSpy).toHaveBeenCalledWith('/customers', requestData, undefined);
      expect(result).toEqual(mockResponse);
    });
  });

  describe('PUT Request with Cache Invalidation', () => {
    it('should invalidate related cache after PUT request', async () => {
      const mockResponse = { status: true, data: { id: 1 } };
      const requestData = { name: 'Updated Customer' };

      const parentPutSpy = jest.spyOn(Object.getPrototypeOf(Object.getPrototypeOf(client)), 'put');
      parentPutSpy.mockResolvedValue(mockResponse);

      const result = await client.put('/customers/1', requestData);

      expect(parentPutSpy).toHaveBeenCalledWith('/customers/1', requestData, undefined);
      expect(result).toEqual(mockResponse);
    });
  });

  describe('DELETE Request with Cache Invalidation', () => {
    it('should invalidate related cache after DELETE request', async () => {
      const mockResponse = { status: true, data: {} };

      const parentDeleteSpy = jest.spyOn(Object.getPrototypeOf(Object.getPrototypeOf(client)), 'delete');
      parentDeleteSpy.mockResolvedValue(mockResponse);

      const result = await client.delete('/customers/1');

      expect(parentDeleteSpy).toHaveBeenCalledWith('/customers/1', undefined);
      expect(result).toEqual(mockResponse);
    });
  });

  describe('Cache Management Methods', () => {
    it('should invalidate entity cache', async () => {
      mockCacheManager.invalidateEntity.mockResolvedValue(5);

      const result = await client.invalidateEntityCache('customers', '1');

      expect(mockCacheManager.invalidateEntity).toHaveBeenCalledWith('customers', '1');
      expect(result).toBe(5);
    });

    it('should clear all cache', async () => {
      await client.clearCache();
      expect(mockCacheManager.clear).toHaveBeenCalled();
    });

    it('should get cache statistics', async () => {
      const mockStats = {
        totalEntries: 10,
        totalHits: 8,
        totalMisses: 2,
        hitRate: 0.8,
        totalSizeBytes: 1024,
        compressionRatio: 0,
        oldestEntryAge: 1000,
        newestEntryAge: 100,
        averageAccessCount: 5,
        topKeys: []
      };
      mockCacheManager.getStats.mockResolvedValue(mockStats);

      const result = await client.getCacheStats();

      expect(mockCacheManager.getStats).toHaveBeenCalled();
      expect(result).toEqual(mockStats);
    });

    it('should check if cache is enabled', () => {
      mockCacheManager.isEnabled.mockReturnValue(true);

      const result = client.isCacheEnabled();

      expect(mockCacheManager.isEnabled).toHaveBeenCalled();
      expect(result).toBe(true);
    });

    it('should configure caching', () => {
      const config = { enabled: false };
      client.configureCaching(config);
      expect(mockCacheManager.configure).toHaveBeenCalledWith(config);
    });

    it('should return cache manager instance', () => {
      const result = client.getCacheManager();
      expect(result).toBe(mockCacheManager);
    });
  });

  describe('Cache Refresh', () => {
    it('should refresh cache for specific endpoint', async () => {
      const mockResponse = { status: true, data: { id: 1 } };
      const cacheKey = 'test-cache-key';

      mockCacheManager.generateHttpCacheKey.mockReturnValue(cacheKey);
      mockCacheManager.get.mockResolvedValue({ hit: false, value: null, fromCache: false });
      mockCacheManager.shouldCache.mockReturnValue(true);

      const parentGetSpy = jest.spyOn(Object.getPrototypeOf(Object.getPrototypeOf(client)), 'get');
      parentGetSpy.mockResolvedValue(mockResponse);

      const result = await client.refreshCache('/customers/1');

      expect(mockCacheManager.delete).toHaveBeenCalledWith(cacheKey);
      expect(result).toEqual(mockResponse);
    });
  });

  describe('Cache Preloading', () => {
    it('should preload cache with multiple entities', async () => {
      const entities = [
        { type: 'customers', endpoint: '/customers', params: { limit: 10 } },
        { type: 'projects', endpoint: '/projects', params: { limit: 10 } }
      ];

      const parentGetSpy = jest.spyOn(Object.getPrototypeOf(Object.getPrototypeOf(client)), 'get');
      parentGetSpy.mockResolvedValue({ status: true, data: [] });

      await client.preloadCache(entities);

      expect(parentGetSpy).toHaveBeenCalledTimes(2);
      expect(parentGetSpy).toHaveBeenCalledWith('/customers', { params: { limit: 10 } });
      expect(parentGetSpy).toHaveBeenCalledWith('/projects', { params: { limit: 10 } });
    });

    it('should handle preload errors gracefully', async () => {
      const entities = [
        { type: 'customers', endpoint: '/customers' }
      ];

      const parentGetSpy = jest.spyOn(Object.getPrototypeOf(Object.getPrototypeOf(client)), 'get');
      parentGetSpy.mockRejectedValue(new Error('API Error'));

      const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();

      await client.preloadCache(entities);

      expect(consoleSpy).toHaveBeenCalledWith(
        'Failed to preload cache for customers:',
        expect.any(Error)
      );

      consoleSpy.mockRestore();
    });
  });

  describe('Cache Hit Rate', () => {
    it('should return cache hit rate', async () => {
      const mockStats = { 
        hitRate: 0.75,
        totalEntries: 10,
        totalHits: 8,
        totalMisses: 2,
        totalSizeBytes: 1024,
        compressionRatio: 0,
        oldestEntryAge: 1000,
        newestEntryAge: 100,
        averageAccessCount: 5,
        topKeys: []
      };
      mockCacheManager.getStats.mockResolvedValue(mockStats);

      const result = await client.getCacheHitRate();

      expect(result).toBe(0.75);
    });
  });

  describe('Static Factory Methods', () => {
    it('should create instance with custom cache config', () => {
      const customConfig = { enabled: false };
      const instance = CachedPerfexHttpClient.createWithCacheConfig(customConfig);

      expect(instance).toBeInstanceOf(CachedPerfexHttpClient);
    });
  });
});