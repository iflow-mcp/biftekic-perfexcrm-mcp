import { InMemoryCache } from '../../../src/utils/cache/InMemoryCache.js';
import { DEFAULT_CACHE_CONFIG } from '../../../src/types/cache.js';

describe('InMemoryCache', () => {
  let cache: InMemoryCache;

  beforeEach(() => {
    jest.clearAllTimers();
    jest.useFakeTimers();
    cache = new InMemoryCache(DEFAULT_CACHE_CONFIG);
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  describe('Basic Operations', () => {
    it('should set and get a value', async () => {
      const key = 'test-key';
      const value = { data: 'test' };

      await cache.set(key, value);
      const result = await cache.get(key);

      expect(result).toEqual(value);
    });

    it('should return null for non-existent key', async () => {
      const result = await cache.get('non-existent');
      expect(result).toBeNull();
    });

    it('should delete a value', async () => {
      const key = 'test-key';
      const value = { data: 'test' };

      await cache.set(key, value);
      const deleted = await cache.delete(key);
      const result = await cache.get(key);

      expect(deleted).toBe(true);
      expect(result).toBeNull();
    });

    it('should return false when deleting non-existent key', async () => {
      const deleted = await cache.delete('non-existent');
      expect(deleted).toBe(false);
    });

    it('should clear all entries', async () => {
      await cache.set('key1', 'value1');
      await cache.set('key2', 'value2');

      await cache.clear();

      expect(await cache.get('key1')).toBeNull();
      expect(await cache.get('key2')).toBeNull();
    });

    it('should return all keys', async () => {
      await cache.set('key1', 'value1');
      await cache.set('key2', 'value2');

      const keys = await cache.keys();

      expect(keys).toContain('key1');
      expect(keys).toContain('key2');
      expect(keys).toHaveLength(2);
    });

    it('should return cache size', async () => {
      expect(await cache.size()).toBe(0);

      await cache.set('key1', 'value1');
      expect(await cache.size()).toBe(1);

      await cache.set('key2', 'value2');
      expect(await cache.size()).toBe(2);
    });
  });

  describe('TTL (Time-To-Live)', () => {
    it('should expire entries after TTL', async () => {
      const key = 'test-key';
      const value = { data: 'test' };
      const ttlMs = 1000; // 1 second

      await cache.set(key, value, ttlMs);
      
      // Should be available immediately
      expect(await cache.get(key)).toEqual(value);

      // Fast-forward time past TTL
      jest.advanceTimersByTime(ttlMs + 1);

      // Should be expired
      expect(await cache.get(key)).toBeNull();
    });

    it('should use default TTL when not specified', async () => {
      const key = 'test-key';
      const value = { data: 'test' };

      await cache.set(key, value);

      // Should use default TTL from config
      const stats = await cache.getStats();
      expect(stats.totalEntries).toBe(1);
    });

    it('should check if entry is expired', async () => {
      const key = 'test-key';
      const value = { data: 'test' };
      const ttlMs = 1000;

      await cache.set(key, value, ttlMs);

      expect(cache.isExpired(key)).toBe(false);

      jest.advanceTimersByTime(ttlMs + 1);

      expect(cache.isExpired(key)).toBe(true);
    });
  });

  describe('LRU Eviction', () => {
    it('should evict least recently used entries when reaching max capacity', async () => {
      const smallCache = new InMemoryCache({ ...DEFAULT_CACHE_CONFIG, maxEntries: 2 });

      await smallCache.set('key1', 'value1');
      await smallCache.set('key2', 'value2');
      await smallCache.set('key3', 'value3'); // Should evict key1

      expect(await smallCache.get('key1')).toBeNull();
      expect(await smallCache.get('key2')).toBe('value2');
      expect(await smallCache.get('key3')).toBe('value3');
    });

    it('should update access order on get', async () => {
      const smallCache = new InMemoryCache({ ...DEFAULT_CACHE_CONFIG, maxEntries: 2 });

      await smallCache.set('key1', 'value1');
      await smallCache.set('key2', 'value2');
      
      // Access key1 to make it recently used
      await smallCache.get('key1');
      
      await smallCache.set('key3', 'value3'); // Should evict key2

      expect(await smallCache.get('key1')).toBe('value1');
      expect(await smallCache.get('key2')).toBeNull();
      expect(await smallCache.get('key3')).toBe('value3');
    });
  });

  describe('Statistics', () => {
    it('should track hit and miss statistics', async () => {
      const key = 'test-key';
      const value = { data: 'test' };

      await cache.set(key, value);

      // Cache hit
      await cache.get(key);
      
      // Cache miss
      await cache.get('non-existent');

      const stats = await cache.getStats();

      expect(stats.totalHits).toBe(1);
      expect(stats.totalMisses).toBe(1);
      expect(stats.hitRate).toBe(0.5);
      expect(stats.totalEntries).toBe(1);
    });

    it('should calculate total size in bytes', async () => {
      const key = 'test-key';
      const value = { data: 'test data' };

      await cache.set(key, value);

      const stats = await cache.getStats();
      expect(stats.totalSizeBytes).toBeGreaterThan(0);
    });

    it('should handle empty cache statistics', async () => {
      const stats = await cache.getStats();

      expect(stats.totalEntries).toBe(0);
      expect(stats.totalHits).toBe(0);
      expect(stats.totalMisses).toBe(0);
      expect(stats.hitRate).toBe(0);
      expect(stats.totalSizeBytes).toBe(0);
    });
  });

  describe('Cleanup Timer', () => {
    it('should start cleanup timer', () => {
      expect(setInterval).toHaveBeenCalledWith(
        expect.any(Function),
        DEFAULT_CACHE_CONFIG.cleanupIntervalMs
      );
    });

    it('should clean up expired entries periodically', async () => {
      const key = 'test-key';
      const value = { data: 'test' };
      const ttlMs = 1000;

      await cache.set(key, value, ttlMs);

      // Fast-forward past TTL
      jest.advanceTimersByTime(ttlMs + 1);
      
      // Trigger cleanup
      jest.advanceTimersByTime(DEFAULT_CACHE_CONFIG.cleanupIntervalMs);

      const stats = await cache.getStats();
      expect(stats.totalEntries).toBe(0);
    });
  });

  describe('Configuration', () => {
    it('should update configuration', () => {
      const newConfig = { 
        ...DEFAULT_CACHE_CONFIG, 
        maxEntries: 500, 
        defaultTtlMs: 60000 
      };

      cache.configure(newConfig);

      const config = cache.getConfig();
      expect(config.maxEntries).toBe(500);
      expect(config.defaultTtlMs).toBe(60000);
    });

    it('should return current configuration', () => {
      const config = cache.getConfig();
      expect(config).toEqual(DEFAULT_CACHE_CONFIG);
    });
  });

  describe('Compression', () => {
    it('should handle compression when enabled', async () => {
      const compressionConfig = {
        ...DEFAULT_CACHE_CONFIG,
        compressionEnabled: true,
        compressionThreshold: 100 // Very low threshold for testing
      };
      
      const compressedCache = new InMemoryCache(compressionConfig);
      const key = 'test-key';
      const largeValue = { data: 'x'.repeat(200) }; // Large enough to trigger compression

      await compressedCache.set(key, largeValue);
      const result = await compressedCache.get(key);

      expect(result).toEqual(largeValue);
    });

    it('should not compress small values', async () => {
      const compressionConfig = {
        ...DEFAULT_CACHE_CONFIG,
        compressionEnabled: true,
        compressionThreshold: 1000 // High threshold
      };
      
      const compressedCache = new InMemoryCache(compressionConfig);
      const key = 'test-key';
      const smallValue = { data: 'small' };

      await compressedCache.set(key, smallValue);
      const result = await compressedCache.get(key);

      expect(result).toEqual(smallValue);
    });
  });

  describe('Error Handling', () => {
    it('should handle JSON serialization errors gracefully', async () => {
      const key = 'test-key';
      const circularValue = {};
      (circularValue as any).self = circularValue; // Create circular reference

      // Should not throw
      await expect(cache.set(key, circularValue)).resolves.not.toThrow();
      
      const result = await cache.get(key);
      expect(result).toBeNull();
    });

    it('should handle get operation errors gracefully', async () => {
      // Manually corrupt cache data
      (cache as any).cache.set('corrupted', { 
        value: 'invalid-json', 
        expiresAt: Date.now() + 10000,
        compressed: false 
      });

      const result = await cache.get('corrupted');
      expect(result).toBeNull();
    });
  });

  describe('Edge Cases', () => {
    it('should handle setting null/undefined values', async () => {
      await cache.set('null-key', null);
      await cache.set('undefined-key', undefined);

      expect(await cache.get('null-key')).toBeNull();
      expect(await cache.get('undefined-key')).toBeNull();
    });

    it('should handle empty string keys', async () => {
      await cache.set('', 'empty-key-value');
      expect(await cache.get('')).toBe('empty-key-value');
    });

    it('should handle very large values', async () => {
      const largeValue = { data: 'x'.repeat(10000) };
      await cache.set('large-key', largeValue);
      
      const result = await cache.get('large-key');
      expect(result).toEqual(largeValue);
    });
  });
});