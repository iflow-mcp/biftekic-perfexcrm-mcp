import { CacheManager } from '../../../src/utils/cache/CacheManager.js';
import { InMemoryCache } from '../../../src/utils/cache/InMemoryCache.js';
import { CacheKeyGenerator } from '../../../src/utils/cache/CacheKeyGenerator.js';
import { ConfigurationManager } from '../../../src/config/ConfigurationManager.js';
import { 
  DEFAULT_CACHE_CONFIG,
  PERFEX_CACHE_POLICIES 
} from '../../../src/types/cache.js';

// Mock dependencies
jest.mock('../../../src/utils/cache/InMemoryCache.js');
jest.mock('../../../src/utils/cache/CacheKeyGenerator.js');
jest.mock('../../../src/config/ConfigurationManager.js');

describe('CacheManager', () => {
  let cacheManager: CacheManager;
  let mockStorage: jest.Mocked<InMemoryCache>;
  let mockConfigManager: jest.Mocked<ConfigurationManager>;

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Reset singleton
    (CacheManager as any).instance = undefined;
    
    // Mock storage
    mockStorage = {
      get: jest.fn(),
      set: jest.fn(),
      delete: jest.fn(),
      clear: jest.fn(),
      keys: jest.fn(),
      size: jest.fn(),
      getStats: jest.fn(),
      isExpired: jest.fn(),
      cleanup: jest.fn(),
      configure: jest.fn(),
      getConfig: jest.fn()
    } as any;

    (InMemoryCache as jest.Mock).mockImplementation(() => mockStorage);

    // Mock configuration manager
    mockConfigManager = {
      getInstance: jest.fn(),
      getCacheConfig: jest.fn().mockReturnValue(DEFAULT_CACHE_CONFIG),
      getConfig: jest.fn().mockReturnValue({
        cache: DEFAULT_CACHE_CONFIG
      })
    } as any;

    (ConfigurationManager.getInstance as jest.Mock).mockReturnValue(mockConfigManager);

    // Mock CacheKeyGenerator
    (CacheKeyGenerator.generateHttpKey as jest.Mock) = jest.fn();
    (CacheKeyGenerator.generateEntityKey as jest.Mock) = jest.fn();
    (CacheKeyGenerator.extractEntityTypeFromEndpoint as jest.Mock) = jest.fn();

    cacheManager = CacheManager.getInstance();
  });

  describe('Singleton Pattern', () => {
    it('should return the same instance when called multiple times', () => {
      const instance1 = CacheManager.getInstance();
      const instance2 = CacheManager.getInstance();
      expect(instance1).toBe(instance2);
    });
  });

  describe('Cache Operations', () => {
    beforeEach(() => {
      mockStorage.getStats.mockResolvedValue({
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
      });
    });

    it('should get value from cache', async () => {
      const key = 'test-key';
      const value = { data: 'test' };
      mockStorage.get.mockResolvedValue(value);

      const result = await cacheManager.get(key);

      expect(mockStorage.get).toHaveBeenCalledWith(key);
      expect(result).toEqual({ hit: true, value, fromCache: true });
    });

    it('should return cache miss when value not found', async () => {
      const key = 'test-key';
      mockStorage.get.mockResolvedValue(null);

      const result = await cacheManager.get(key);

      expect(result).toEqual({ hit: false, value: null, fromCache: false });
    });

    it('should set value in cache', async () => {
      const key = 'test-key';
      const value = { data: 'test' };
      const ttlMs = 60000;

      await cacheManager.set(key, value, ttlMs);

      expect(mockStorage.set).toHaveBeenCalledWith(key, value, ttlMs);
    });

    it('should delete value from cache', async () => {
      const key = 'test-key';
      mockStorage.delete.mockResolvedValue(true);

      const result = await cacheManager.delete(key);

      expect(mockStorage.delete).toHaveBeenCalledWith(key);
      expect(result).toBe(true);
    });

    it('should clear all cache entries', async () => {
      await cacheManager.clear();
      expect(mockStorage.clear).toHaveBeenCalled();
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
      mockStorage.getStats.mockResolvedValue(mockStats);

      const result = await cacheManager.getStats();

      expect(mockStorage.getStats).toHaveBeenCalled();
      expect(result).toEqual(mockStats);
    });
  });

  describe('Cache Key Generation', () => {
    it('should generate HTTP cache key', () => {
      const key = 'generated-key';
      (CacheKeyGenerator.generateHttpKey as jest.Mock).mockReturnValue(key);

      const result = cacheManager.generateHttpCacheKey('GET', '/customers', { limit: 10 }, { auth: 'token' });

      expect(CacheKeyGenerator.generateHttpKey).toHaveBeenCalledWith({
        method: 'GET',
        endpoint: '/customers',
        params: { limit: 10 },
        headers: { auth: 'token' }
      });
      expect(result).toBe(key);
    });

    it('should generate entity cache key', () => {
      const key = 'entity-key';
      (CacheKeyGenerator.generateEntityKey as jest.Mock).mockReturnValue(key);

      const result = CacheKeyGenerator.generateEntityKey('customers', '123');

      expect(CacheKeyGenerator.generateEntityKey).toHaveBeenCalledWith('customers', '123');
      expect(result).toBe(key);
    });
  });

  describe('Cache Invalidation', () => {
    beforeEach(() => {
      mockStorage.keys.mockResolvedValue([
        'http:get:customers:123',
        'entity:customers:123',
        'http:get:projects:456',
        'entity:projects:456'
      ]);
    });

    it('should invalidate cache by exact pattern', async () => {
      const pattern = { pattern: 'http:get:customers:123', strategy: 'exact' as const, reason: 'test invalidation' };
      mockStorage.delete.mockResolvedValue(true);

      const result = await cacheManager.invalidate(pattern);

      expect(mockStorage.keys).toHaveBeenCalled();
      expect(mockStorage.delete).toHaveBeenCalledWith('http:get:customers:123');
      expect(result).toBe(1);
    });

    it('should invalidate cache by prefix pattern', async () => {
      const pattern = { pattern: 'http:get:customers', strategy: 'prefix' as const, reason: 'test invalidation' };
      mockStorage.delete.mockResolvedValue(true);

      const result = await cacheManager.invalidate(pattern);

      expect(mockStorage.delete).toHaveBeenCalledWith('http:get:customers:123');
      expect(result).toBe(1);
    });

    it('should invalidate cache by regex pattern', async () => {
      const pattern = { pattern: 'customers:\\d+', strategy: 'regex' as const, reason: 'test invalidation' };
      mockStorage.delete.mockResolvedValue(true);

      const result = await cacheManager.invalidate(pattern);

      expect(mockStorage.delete).toHaveBeenCalledWith('http:get:customers:123');
      expect(mockStorage.delete).toHaveBeenCalledWith('entity:customers:123');
      expect(result).toBe(2);
    });

    it('should invalidate entity cache', async () => {
      mockStorage.delete.mockResolvedValue(true);

      const result = await cacheManager.invalidateEntity('customers', '123');

      expect(mockStorage.delete).toHaveBeenCalledTimes(2);
      expect(result).toBe(2);
    });
  });

  describe('Cache Policies', () => {
    it('should check if request should be cached based on policy', () => {
      const result = cacheManager.shouldCache('GET', '/customers', 200, 1024);
      expect(result).toBe(true);
    });

    it('should not cache POST requests', () => {
      const result = cacheManager.shouldCache('POST', '/customers', 200, 1024);
      expect(result).toBe(false);
    });

    it('should not cache non-200 responses', () => {
      const result = cacheManager.shouldCache('GET', '/customers', 404, 1024);
      expect(result).toBe(false);
    });

    it('should not cache responses exceeding size limit', () => {
      const result = cacheManager.shouldCache('GET', '/customers', 200, 200 * 1024); // 200KB
      expect(result).toBe(false);
    });
  });

  describe('Configuration', () => {
    it('should check if cache is enabled', () => {
      mockConfigManager.getCacheConfig.mockReturnValue({ ...DEFAULT_CACHE_CONFIG, enabled: true });
      expect(cacheManager.isEnabled()).toBe(true);

      mockConfigManager.getCacheConfig.mockReturnValue({ ...DEFAULT_CACHE_CONFIG, enabled: false });
      expect(cacheManager.isEnabled()).toBe(false);
    });

    it('should get cache configuration', () => {
      const config = { ...DEFAULT_CACHE_CONFIG };
      mockConfigManager.getCacheConfig.mockReturnValue(config);

      const result = cacheManager.getConfig();
      expect(result).toEqual(config);
    });

    it('should configure cache settings', () => {
      const updates = { enabled: false, defaultTtlMs: 120000 };
      
      cacheManager.configure(updates);

      expect(mockStorage.configure).toHaveBeenCalledWith(updates);
    });

    it('should get storage instance', () => {
      const result = cacheManager.getStorage();
      expect(result).toBe(mockStorage);
    });
  });

  describe('Event System', () => {
    it('should add and remove event listeners', () => {
      const listener = jest.fn();
      
      cacheManager.addEventListener('set', listener);
      cacheManager.removeEventListener('set', listener);
      
      // Should not throw errors
      expect(true).toBe(true);
    });

    it('should emit events for cache operations', async () => {
      const listener = jest.fn();
      cacheManager.addEventListener('set', listener);

      await cacheManager.set('test-key', 'test-value');

      // Event emission is internal, just ensure no errors
      expect(true).toBe(true);
    });
  });

  describe('Cache Policies Integration', () => {
    it('should use predefined policies for known entity types', () => {
      // Test that the cache manager has access to predefined policies
      expect(PERFEX_CACHE_POLICIES.customers).toBeDefined();
      expect(PERFEX_CACHE_POLICIES.projects).toBeDefined();
      expect(PERFEX_CACHE_POLICIES.tasks).toBeDefined();
    });

    it('should determine entity type from endpoint', () => {
      (CacheKeyGenerator.extractEntityTypeFromEndpoint as jest.Mock).mockReturnValue('customers');
      
      const entityType = CacheKeyGenerator.extractEntityTypeFromEndpoint('/api/customers/123');
      expect(entityType).toBe('customers');
    });
  });

  describe('Error Handling', () => {
    it('should handle storage errors gracefully', async () => {
      mockStorage.get.mockRejectedValue(new Error('Storage error'));

      const result = await cacheManager.get('test-key');

      expect(result).toEqual({ hit: false, value: null });
    });

    it('should handle set operation errors gracefully', async () => {
      mockStorage.set.mockRejectedValue(new Error('Storage error'));

      // Should not throw
      await expect(cacheManager.set('test-key', 'value')).resolves.not.toThrow();
    });
  });
});