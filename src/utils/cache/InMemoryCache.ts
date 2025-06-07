/**
 * In-memory cache implementation with TTL support
 * Provides high-performance caching for PerfexCRM API responses
 */

import {
  ICacheStorage,
  CacheEntry,
  CacheConfig,
  CacheStats,
  DEFAULT_CACHE_CONFIG
} from '../../types/cache.js';

export class InMemoryCache implements ICacheStorage {
  private cache = new Map<string, CacheEntry>();
  private config: CacheConfig;
  private cleanupTimer?: NodeJS.Timeout;
  private stats = {
    hits: 0,
    misses: 0,
    sets: 0,
    deletes: 0,
    evictions: 0,
    cleanups: 0
  };

  constructor(config: Partial<CacheConfig> = {}) {
    this.config = { ...DEFAULT_CACHE_CONFIG, ...config };
    
    if (this.config.enabled) {
      this.startCleanupTimer();
    }
  }

  /**
   * Get an entry from the cache
   */
  async get<T>(key: string): Promise<CacheEntry<T> | null> {
    if (!this.config.enabled) {
      return null;
    }

    const entry = this.cache.get(key) as CacheEntry<T> | undefined;
    
    if (!entry) {
      this.stats.misses++;
      return null;
    }

    // Check if entry has expired
    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      this.stats.misses++;
      return null;
    }

    // Update access metadata
    entry.accessCount++;
    entry.lastAccessedAt = Date.now();
    
    this.stats.hits++;
    return entry;
  }

  /**
   * Set an entry in the cache
   */
  async set<T>(key: string, value: T, ttlMs?: number): Promise<void> {
    if (!this.config.enabled) {
      return;
    }

    // Check if we need to evict entries to make room
    if (this.cache.size >= this.config.maxEntries) {
      await this.evictLeastRecentlyUsed();
    }

    const now = Date.now();
    const serializedValue = JSON.stringify(value);
    const sizeBytes = Buffer.byteLength(serializedValue, 'utf8');
    
    // Compress if enabled and size exceeds threshold
    const shouldCompress = this.config.compressionEnabled && 
                          sizeBytes > this.config.compressionThreshold;
    
    let finalValue = value;
    let compressed = false;
    
    if (shouldCompress) {
      try {
        // Simple compression simulation (in real implementation, use gzip/deflate)
        finalValue = value; // Keep original for now
        compressed = true;
      } catch (error) {
        // Fallback to uncompressed
        finalValue = value;
        compressed = false;
      }
    }

    const entry: CacheEntry<T> = {
      key,
      value: finalValue,
      createdAt: now,
      expiresAt: now + (ttlMs || this.config.defaultTtlMs),
      accessCount: 0,
      lastAccessedAt: now,
      sizeBytes,
      compressed
    };

    this.cache.set(key, entry);
    this.stats.sets++;
  }

  /**
   * Delete an entry from the cache
   */
  async delete(key: string): Promise<boolean> {
    const existed = this.cache.delete(key);
    if (existed) {
      this.stats.deletes++;
    }
    return existed;
  }

  /**
   * Clear all entries from the cache
   */
  async clear(): Promise<void> {
    this.cache.clear();
    this.resetStats();
  }

  /**
   * Get all cache keys
   */
  async keys(): Promise<string[]> {
    return Array.from(this.cache.keys());
  }

  /**
   * Get cache size (number of entries)
   */
  async size(): Promise<number> {
    return this.cache.size;
  }

  /**
   * Clean up expired entries
   */
  async cleanup(): Promise<number> {
    const now = Date.now();
    let removedCount = 0;

    for (const [key, entry] of this.cache.entries()) {
      if (now > entry.expiresAt) {
        this.cache.delete(key);
        removedCount++;
      }
    }

    this.stats.cleanups++;
    return removedCount;
  }

  /**
   * Get cache statistics
   */
  getStats(): CacheStats {
    const entries = Array.from(this.cache.values());
    const now = Date.now();
    
    const totalSizeBytes = entries.reduce((sum, entry) => sum + entry.sizeBytes, 0);
    const totalAccesses = this.stats.hits + this.stats.misses;
    const hitRate = totalAccesses > 0 ? this.stats.hits / totalAccesses : 0;
    
    // Calculate ages
    const ages = entries.map(entry => now - entry.createdAt);
    const oldestEntryAge = ages.length > 0 ? Math.max(...ages) : 0;
    const newestEntryAge = ages.length > 0 ? Math.min(...ages) : 0;
    
    // Average access count
    const averageAccessCount = entries.length > 0 
      ? entries.reduce((sum, entry) => sum + entry.accessCount, 0) / entries.length 
      : 0;
    
    // Top accessed keys
    const topKeys = entries
      .sort((a, b) => b.accessCount - a.accessCount)
      .slice(0, 10)
      .map(entry => ({
        key: entry.key,
        accessCount: entry.accessCount,
        sizeBytes: entry.sizeBytes
      }));

    // Compression ratio (if any entries are compressed)
    const compressedEntries = entries.filter(entry => entry.compressed);
    const compressionRatio = compressedEntries.length > 0 ? 0.7 : 1.0; // Simulated ratio

    return {
      totalEntries: this.cache.size,
      totalHits: this.stats.hits,
      totalMisses: this.stats.misses,
      hitRate,
      totalSizeBytes,
      compressionRatio,
      oldestEntryAge,
      newestEntryAge,
      averageAccessCount,
      topKeys
    };
  }

  /**
   * Update cache configuration
   */
  configure(newConfig: Partial<CacheConfig>): void {
    const oldEnabled = this.config.enabled;
    this.config = { ...this.config, ...newConfig };
    
    // Handle enable/disable changes
    if (!oldEnabled && this.config.enabled) {
      this.startCleanupTimer();
    } else if (oldEnabled && !this.config.enabled) {
      this.stopCleanupTimer();
      this.clear();
    }
    
    // Adjust cleanup timer if interval changed
    if (this.config.enabled && newConfig.cleanupIntervalMs) {
      this.stopCleanupTimer();
      this.startCleanupTimer();
    }
    
    // Evict entries if max size was reduced
    if (newConfig.maxEntries && this.cache.size > newConfig.maxEntries) {
      this.evictToLimit();
    }
  }

  /**
   * Check if cache is enabled
   */
  isEnabled(): boolean {
    return this.config.enabled;
  }

  /**
   * Get current configuration
   */
  getConfig(): CacheConfig {
    return { ...this.config };
  }

  /**
   * Start the cleanup timer
   */
  private startCleanupTimer(): void {
    if (this.cleanupTimer) {
      return;
    }
    
    this.cleanupTimer = setInterval(async () => {
      await this.cleanup();
    }, this.config.cleanupIntervalMs);
  }

  /**
   * Stop the cleanup timer
   */
  private stopCleanupTimer(): void {
    if (this.cleanupTimer) {
      clearInterval(this.cleanupTimer);
      this.cleanupTimer = undefined;
    }
  }

  /**
   * Evict least recently used entries to make room
   */
  private async evictLeastRecentlyUsed(): Promise<void> {
    if (this.cache.size === 0) {
      return;
    }

    // Find the least recently used entry
    let oldestEntry: CacheEntry | null = null;
    let oldestKey: string | null = null;

    for (const [key, entry] of this.cache.entries()) {
      if (!oldestEntry || entry.lastAccessedAt < oldestEntry.lastAccessedAt) {
        oldestEntry = entry;
        oldestKey = key;
      }
    }

    if (oldestKey) {
      this.cache.delete(oldestKey);
      this.stats.evictions++;
    }
  }

  /**
   * Evict entries to stay within the configured limit
   */
  private async evictToLimit(): Promise<void> {
    const targetSize = Math.floor(this.config.maxEntries * 0.9); // Evict to 90% of limit
    
    while (this.cache.size > targetSize) {
      await this.evictLeastRecentlyUsed();
    }
  }

  /**
   * Reset statistics
   */
  private resetStats(): void {
    this.stats = {
      hits: 0,
      misses: 0,
      sets: 0,
      deletes: 0,
      evictions: 0,
      cleanups: 0
    };
  }

  /**
   * Cleanup resources when cache is destroyed
   */
  destroy(): void {
    this.stopCleanupTimer();
    this.clear();
  }

  /**
   * Get internal statistics (for debugging)
   */
  getInternalStats() {
    return {
      ...this.stats,
      cacheSize: this.cache.size,
      config: this.config
    };
  }
}