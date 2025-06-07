import { CacheTools } from '../../../src/tools/cache/cacheTools.js';
import { CacheManager } from '../../../src/utils/cache/CacheManager.js';
import { CachedPerfexHttpClient } from '../../../src/clients/CachedPerfexHttpClient.js';

// Mock dependencies
jest.mock('../../../src/utils/cache/CacheManager.js');
jest.mock('../../../src/clients/CachedPerfexHttpClient.js');

describe('CacheTools', () => {
  let mockCacheManager: jest.Mocked<CacheManager>;
  let mockHttpClient: jest.Mocked<CachedPerfexHttpClient>;

  beforeEach(() => {
    jest.clearAllMocks();

    // Mock CacheManager
    mockCacheManager = {
      getStats: jest.fn(),
      clear: jest.fn(),
      delete: jest.fn(),
      invalidate: jest.fn(),
      getConfig: jest.fn(),
      configure: jest.fn(),
      isEnabled: jest.fn(),
      getStorage: jest.fn()
    } as any;

    (CacheManager.getInstance as jest.Mock).mockReturnValue(mockCacheManager);

    // Mock CachedPerfexHttpClient
    mockHttpClient = {
      invalidateEntityCache: jest.fn(),
      preloadCache: jest.fn(),
      refreshCache: jest.fn(),
      getInstance: jest.fn()
    } as any;

    (CachedPerfexHttpClient.getInstance as jest.Mock).mockReturnValue(mockHttpClient);
  });

  describe('Tool Registration', () => {
    it('should return all cache tools', () => {
      const tools = CacheTools.getTools();
      
      expect(tools).toHaveLength(10);
      expect(tools.map(tool => tool.name)).toEqual([
        'perfex_get_cache_stats',
        'perfex_clear_cache',
        'perfex_invalidate_cache_key',
        'perfex_invalidate_cache_pattern',
        'perfex_invalidate_entity_cache',
        'perfex_configure_cache',
        'perfex_preload_cache',
        'perfex_get_cache_config',
        'perfex_refresh_cache_endpoint',
        'perfex_list_cache_keys'
      ]);
    });

    it('should have proper tool schemas', () => {
      const tools = CacheTools.getTools();
      
      tools.forEach(tool => {
        expect(tool.name).toBeDefined();
        expect(tool.description).toBeDefined();
        expect(tool.inputSchema).toBeDefined();
        expect(tool.handler).toBeDefined();
        expect(typeof tool.handler).toBe('function');
      });
    });
  });

  describe('Get Cache Stats Tool', () => {
    it('should return cache statistics', async () => {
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
      mockCacheManager.isEnabled.mockReturnValue(true);

      const tool = CacheTools.getTools().find(t => t.name === 'perfex_get_cache_stats')!;
      const result = await tool.handler({});

      expect(result.status).toBe(true);
      expect(result.data.statistics).toEqual(mockStats);
      expect(result.data.cache_enabled).toBe(true);
      expect(result.data.performance.hit_rate_percentage).toBe(80);
    });

    it('should handle errors gracefully', async () => {
      mockCacheManager.getStats.mockRejectedValue(new Error('Stats error'));

      const tool = CacheTools.getTools().find(t => t.name === 'perfex_get_cache_stats')!;
      const result = await tool.handler({});

      expect(result.status).toBe(false);
      expect(result.error).toBe('Stats error');
    });
  });

  describe('Clear Cache Tool', () => {
    it('should clear cache when confirmed', async () => {
      const mockStats = { 
        totalEntries: 5, 
        totalSizeBytes: 512,
        totalHits: 0,
        totalMisses: 0,
        hitRate: 0,
        compressionRatio: 0,
        oldestEntryAge: 0,
        newestEntryAge: 0,
        averageAccessCount: 0,
        topKeys: []
      };
      mockCacheManager.getStats.mockResolvedValue(mockStats);

      const tool = CacheTools.getTools().find(t => t.name === 'perfex_clear_cache')!;
      const result = await tool.handler({ confirm: true });

      expect(mockCacheManager.clear).toHaveBeenCalled();
      expect(result.status).toBe(true);
      expect(result.data.entries_cleared).toBe(5);
    });

    it('should refuse to clear without confirmation', async () => {
      const tool = CacheTools.getTools().find(t => t.name === 'perfex_clear_cache')!;
      const result = await tool.handler({ confirm: false });

      expect(mockCacheManager.clear).not.toHaveBeenCalled();
      expect(result.status).toBe(false);
      expect(result.error).toContain('confirmation flag');
    });
  });

  describe('Invalidate Cache Key Tool', () => {
    it('should invalidate specific cache key', async () => {
      mockCacheManager.delete.mockResolvedValue(true);

      const tool = CacheTools.getTools().find(t => t.name === 'perfex_invalidate_cache_key')!;
      const result = await tool.handler({ cache_key: 'test-key' });

      expect(mockCacheManager.delete).toHaveBeenCalledWith('test-key');
      expect(result.status).toBe(true);
      expect(result.data.was_cached).toBe(true);
    });

    it('should handle non-existent keys', async () => {
      mockCacheManager.delete.mockResolvedValue(false);

      const tool = CacheTools.getTools().find(t => t.name === 'perfex_invalidate_cache_key')!;
      const result = await tool.handler({ cache_key: 'non-existent' });

      expect(result.status).toBe(true);
      expect(result.data.was_cached).toBe(false);
      expect(result.data.action).toBe('not_found');
    });
  });

  describe('Invalidate Cache Pattern Tool', () => {
    it('should invalidate cache by pattern', async () => {
      mockCacheManager.invalidate.mockResolvedValue(3);

      const tool = CacheTools.getTools().find(t => t.name === 'perfex_invalidate_cache_pattern')!;
      const result = await tool.handler({ 
        pattern: 'customers:',
        strategy: 'prefix',
        reason: 'Test invalidation'
      });

      expect(mockCacheManager.invalidate).toHaveBeenCalledWith({
        pattern: 'customers:',
        strategy: 'prefix',
        reason: 'Test invalidation'
      });
      expect(result.status).toBe(true);
      expect(result.data.invalidated_count).toBe(3);
    });

    it('should use default strategy and reason', async () => {
      mockCacheManager.invalidate.mockResolvedValue(1);

      const tool = CacheTools.getTools().find(t => t.name === 'perfex_invalidate_cache_pattern')!;
      await tool.handler({ pattern: 'test-pattern' });

      expect(mockCacheManager.invalidate).toHaveBeenCalledWith({
        pattern: 'test-pattern',
        strategy: 'prefix',
        reason: 'Manual pattern invalidation'
      });
    });
  });

  describe('Invalidate Entity Cache Tool', () => {
    it('should invalidate entity cache', async () => {
      mockHttpClient.invalidateEntityCache.mockResolvedValue(5);

      const tool = CacheTools.getTools().find(t => t.name === 'perfex_invalidate_entity_cache')!;
      const result = await tool.handler({ 
        entity_type: 'customers',
        entity_id: '123'
      });

      expect(mockHttpClient.invalidateEntityCache).toHaveBeenCalledWith('customers', '123');
      expect(result.status).toBe(true);
      expect(result.data.invalidated_count).toBe(5);
    });
  });

  describe('Configure Cache Tool', () => {
    it('should update cache configuration', async () => {
      const oldConfig = { 
        enabled: true, 
        defaultTtlMs: 300000,
        maxEntries: 1000,
        cleanupIntervalMs: 60000,
        compressionEnabled: false,
        compressionThreshold: 10240
      };
      const newConfig = { 
        enabled: false, 
        defaultTtlMs: 600000,
        maxEntries: 1000,
        cleanupIntervalMs: 60000,
        compressionEnabled: false,
        compressionThreshold: 10240
      };

      mockCacheManager.getConfig
        .mockReturnValueOnce(oldConfig)
        .mockReturnValueOnce(newConfig);

      const tool = CacheTools.getTools().find(t => t.name === 'perfex_configure_cache')!;
      const result = await tool.handler({ 
        enabled: false,
        default_ttl_ms: 600000
      });

      expect(mockCacheManager.configure).toHaveBeenCalledWith({
        enabled: false,
        defaultTtlMs: 600000,
        maxEntries: undefined,
        cleanupIntervalMs: undefined
      });
      expect(result.status).toBe(true);
      expect(result.data.old_config).toEqual(oldConfig);
      expect(result.data.new_config).toEqual(newConfig);
    });
  });

  describe('Preload Cache Tool', () => {
    it('should preload cache with default entities', async () => {
      const tool = CacheTools.getTools().find(t => t.name === 'perfex_preload_cache')!;
      await tool.handler({});

      expect(mockHttpClient.preloadCache).toHaveBeenCalledWith([
        { type: 'customers', endpoint: '/api/customers', params: { limit: 100 } },
        { type: 'projects', endpoint: '/api/projects', params: { limit: 100 } }
      ]);
      expect(result.status).toBe(true);
    });

    it('should preload cache with custom entities and limit', async () => {
      const tool = CacheTools.getTools().find(t => t.name === 'perfex_preload_cache')!;
      const result = await tool.handler({
        entities: ['customers', 'tasks'],
        limit: 50
      });

      expect(mockHttpClient.preloadCache).toHaveBeenCalledWith([
        { type: 'customers', endpoint: '/api/customers', params: { limit: 50 } },
        { type: 'tasks', endpoint: '/api/tasks', params: { limit: 50 } }
      ]);
    });
  });

  describe('Get Cache Config Tool', () => {
    it('should return cache configuration', async () => {
      const mockConfig = {
        enabled: true,
        defaultTtlMs: 300000,
        maxEntries: 1000,
        cleanupIntervalMs: 60000,
        compressionEnabled: false,
        compressionThreshold: 10240
      };

      mockCacheManager.getConfig.mockReturnValue(mockConfig);

      const tool = CacheTools.getTools().find(t => t.name === 'perfex_get_cache_config')!;
      const result = await tool.handler({});

      expect(result.status).toBe(true);
      expect(result.data.configuration).toEqual(mockConfig);
      expect(result.data.status.enabled).toBe(true);
    });
  });

  describe('Refresh Cache Endpoint Tool', () => {
    it('should refresh cache for specific endpoint', async () => {
      const mockResponse = { status: true, data: [] };
      mockHttpClient.refreshCache.mockResolvedValue(mockResponse);

      const tool = CacheTools.getTools().find(t => t.name === 'perfex_refresh_cache_endpoint')!;
      const result = await tool.handler({
        endpoint: '/api/customers',
        params: { limit: 10 }
      });

      expect(mockHttpClient.refreshCache).toHaveBeenCalledWith('/api/customers', {
        params: { limit: 10 }
      });
      expect(result.status).toBe(true);
      expect(result.data.endpoint).toBe('/api/customers');
    });
  });

  describe('List Cache Keys Tool', () => {
    it('should list all cache keys', async () => {
      const mockKeys = [
        'http:get:customers:123',
        'entity:customers:123',
        'http:get:projects:456',
        'search:customers:abc'
      ];

      const mockStorage = {
        keys: jest.fn().mockResolvedValue(mockKeys)
      };

      mockCacheManager.getStorage.mockReturnValue(mockStorage as any);

      const tool = CacheTools.getTools().find(t => t.name === 'perfex_list_cache_keys')!;
      const result = await tool.handler({});

      expect(result.status).toBe(true);
      expect(result.data.total_keys).toBe(4);
      expect(result.data.keys).toEqual(mockKeys);
      expect(result.data.categorized_counts.http_cache).toBe(2);
      expect(result.data.categorized_counts.entity_cache).toBe(1);
      expect(result.data.categorized_counts.search_cache).toBe(1);
    });

    it('should filter keys by prefix', async () => {
      const allKeys = [
        'http:get:customers:123',
        'entity:customers:123',
        'http:get:projects:456'
      ];

      const mockStorage = {
        keys: jest.fn().mockResolvedValue(allKeys)
      };

      mockCacheManager.getStorage.mockReturnValue(mockStorage as any);

      const tool = CacheTools.getTools().find(t => t.name === 'perfex_list_cache_keys')!;
      const result = await tool.handler({ prefix_filter: 'http:' });

      expect(result.status).toBe(true);
      expect(result.data.total_keys).toBe(2); // Filtered count
      expect(result.data.keys).toEqual(['http:get:customers:123', 'http:get:projects:456']);
    });

    it('should limit number of returned keys', async () => {
      const mockKeys = Array.from({ length: 150 }, (_, i) => `key:${i}`);

      const mockStorage = {
        keys: jest.fn().mockResolvedValue(mockKeys)
      };

      mockCacheManager.getStorage.mockReturnValue(mockStorage as any);

      const tool = CacheTools.getTools().find(t => t.name === 'perfex_list_cache_keys')!;
      const result = await tool.handler({ limit: 50 });

      expect(result.status).toBe(true);
      expect(result.data.total_keys).toBe(150);
      expect(result.data.displayed_keys).toBe(50);
      expect(result.data.keys).toHaveLength(50);
    });
  });

  describe('Error Handling', () => {
    it('should handle cache manager errors', async () => {
      mockCacheManager.getStats.mockRejectedValue(new Error('Cache error'));

      const tool = CacheTools.getTools().find(t => t.name === 'perfex_get_cache_stats')!;
      const result = await tool.handler({});

      expect(result.status).toBe(false);
      expect(result.error).toBe('Cache error');
    });

    it('should handle HTTP client errors', async () => {
      mockHttpClient.invalidateEntityCache.mockRejectedValue(new Error('HTTP error'));

      const tool = CacheTools.getTools().find(t => t.name === 'perfex_invalidate_entity_cache')!;
      const result = await tool.handler({ entity_type: 'customers', entity_id: '123' });

      expect(result.status).toBe(false);
      expect(result.error).toBe('HTTP error');
    });

    it('should handle unknown errors', async () => {
      mockCacheManager.clear.mockRejectedValue('Unknown error');

      const tool = CacheTools.getTools().find(t => t.name === 'perfex_clear_cache')!;
      const result = await tool.handler({ confirm: true });

      expect(result.status).toBe(false);
      expect(result.error).toBe('Failed to clear cache');
    });
  });
});