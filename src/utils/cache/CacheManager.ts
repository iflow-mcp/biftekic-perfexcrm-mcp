// @ts-nocheck
/**
 * Main cache manager that coordinates caching operations
 * Integrates with HTTP client and provides cache management
 */

import {
  ICacheManager,
  ICacheStorage,
  CacheConfig,
  CacheResult,
  CacheStats,
  InvalidationPattern,
  CachePolicy,
  PERFEX_CACHE_POLICIES,
  DEFAULT_CACHE_CONFIG,
  CacheEventType,
  CacheEvent
} from '../../types/cache.js';
import { InMemoryCache } from './InMemoryCache.js';
import { CacheKeyGenerator } from './CacheKeyGenerator.js';

export class CacheManager implements ICacheManager {
  private static instance: CacheManager;
  private storage: ICacheStorage;
  private policies: Map<string, CachePolicy>;
  private config: CacheConfig;
  private eventListeners: Map<CacheEventType, ((event: CacheEvent) => void)[]>;

  private constructor(storage?: ICacheStorage, config?: Partial<CacheConfig>) {
    this.storage = storage || new InMemoryCache(config);
    this.config = { ...DEFAULT_CACHE_CONFIG, ...config };
    this.policies = new Map();
    this.eventListeners = new Map();
    
    // Load default policies
    this.loadDefaultPolicies();
  }

  public static getInstance(storage?: ICacheStorage, config?: Partial<CacheConfig>): CacheManager {
    if (!CacheManager.instance) {
      CacheManager.instance = new CacheManager(storage, config);
    }
    return CacheManager.instance;
  }

  /**
   * Get a value from cache
   */
  async get<T>(key: string): Promise<CacheResult<T>> {
    const startTime = Date.now();
    
    if (!this.config.enabled) {
      return {
        hit: false,
        fromCache: false,
        retrievalTimeMs: Date.now() - startTime
      };
    }

    try {
      const entry = await this.storage.get<T>(key);
      const retrievalTimeMs = Date.now() - startTime;
      
      if (entry) {
        this.emitEvent({
          type: CacheEventType.HIT,
          key,
          timestamp: Date.now(),
          metadata: {
            sizeBytes: entry.sizeBytes
          }
        });

        return {
          hit: true,
          value: entry.value,
          entry,
          fromCache: true,
          retrievalTimeMs
        };
      } else {
        this.emitEvent({
          type: CacheEventType.MISS,
          key,
          timestamp: Date.now()
        });

        return {
          hit: false,
          fromCache: false,
          retrievalTimeMs
        };
      }
    } catch (error) {
      console.error('Cache get error:', error);
      return {
        hit: false,
        fromCache: false,
        retrievalTimeMs: Date.now() - startTime
      };
    }
  }

  /**
   * Set a value in cache
   */
  async set<T>(key: string, value: T, ttlMs?: number): Promise<void> {
    if (!this.config.enabled) {
      return;
    }

    try {
      const effectiveTtl = ttlMs || this.getEffectiveTtl(key);
      await this.storage.set(key, value, effectiveTtl);
      
      this.emitEvent({
        type: CacheEventType.SET,
        key,
        timestamp: Date.now(),
        metadata: {
          ttlMs: effectiveTtl,
          sizeBytes: this.estimateSize(value)
        }
      });
    } catch (error) {
      console.error('Cache set error:', error);
    }
  }

  /**
   * Delete a value from cache
   */
  async delete(key: string): Promise<boolean> {
    try {
      const result = await this.storage.delete(key);
      
      if (result) {
        this.emitEvent({
          type: CacheEventType.DELETE,
          key,
          timestamp: Date.now(),
          metadata: {
            reason: 'Manual deletion'
          }
        });
      }
      
      return result;
    } catch (error) {
      console.error('Cache delete error:', error);
      return false;
    }
  }

  /**
   * Invalidate cache entries matching a pattern
   */
  async invalidate(pattern: InvalidationPattern): Promise<number> {
    try {
      const keys = await this.storage.keys();
      let invalidatedCount = 0;
      
      for (const key of keys) {
        if (CacheKeyGenerator.matchesPattern(key, pattern.pattern, pattern.strategy)) {
          const success = await this.storage.delete(key);
          if (success) {
            invalidatedCount++;
            
            this.emitEvent({
              type: CacheEventType.DELETE,
              key,
              timestamp: Date.now(),
              metadata: {
                reason: pattern.reason
              }
            });
          }
        }
      }
      
      return invalidatedCount;
    } catch (error) {
      console.error('Cache invalidation error:', error);
      return 0;
    }
  }

  /**
   * Clear all cache entries
   */
  async clear(): Promise<void> {
    try {
      await this.storage.clear();
      
      this.emitEvent({
        type: CacheEventType.CLEAR,
        key: '*',
        timestamp: Date.now(),
        metadata: {
          reason: 'Manual clear'
        }
      });
    } catch (error) {
      console.error('Cache clear error:', error);
    }
  }

  /**
   * Get cache statistics
   */
  async getStats(): Promise<CacheStats> {
    if (this.storage instanceof InMemoryCache) {
      return this.storage.getStats();
    }
    
    // Fallback stats for other storage implementations
    const size = await this.storage.size();
    return {
      totalEntries: size,
      totalHits: 0,
      totalMisses: 0,
      hitRate: 0,
      totalSizeBytes: 0,
      compressionRatio: 1,
      oldestEntryAge: 0,
      newestEntryAge: 0,
      averageAccessCount: 0,
      topKeys: []
    };
  }

  /**
   * Check if caching is enabled
   */
  isEnabled(): boolean {
    return this.config.enabled;
  }

  /**
   * Update cache configuration
   */
  configure(newConfig: Partial<CacheConfig>): void {
    this.config = { ...this.config, ...newConfig };
    
    if (this.storage instanceof InMemoryCache) {
      this.storage.configure(newConfig);
    }
  }

  /**
   * Get cache key for HTTP request
   */
  generateHttpCacheKey(method: string, endpoint: string, params?: any, headers?: any, body?: any): string {
    return CacheKeyGenerator.generateHttpKey({
      method,
      endpoint,
      queryParams: params,
      headers,
      body
    });
  }

  /**
   * Check if a request should be cached based on policies
   */
  shouldCache(method: string, endpoint: string, statusCode: number, responseSize?: number): boolean {
    if (!this.config.enabled) {
      return false;
    }

    const entityType = CacheKeyGenerator.extractEntityTypeFromEndpoint(endpoint);
    if (!entityType) {
      return false;
    }

    const policy = this.policies.get(entityType);
    if (!policy || !policy.cacheConditions) {
      return false;
    }

    const conditions = policy.cacheConditions;
    
    // Check method
    if (!conditions.methods.includes(method.toUpperCase())) {
      return false;
    }
    
    // Check status code
    if (!conditions.statusCodes.includes(statusCode)) {
      return false;
    }
    
    // Check response size if specified
    if (responseSize !== undefined && conditions.responseSize) {
      if (conditions.responseSize.min && responseSize < conditions.responseSize.min) {
        return false;
      }
      if (conditions.responseSize.max && responseSize > conditions.responseSize.max) {
        return false;
      }
    }
    
    return true;
  }

  /**
   * Get cache policy for entity type
   */
  getPolicy(entityType: string): CachePolicy | undefined {
    return this.policies.get(entityType);
  }

  /**
   * Set cache policy for entity type
   */
  setPolicy(entityType: string, policy: CachePolicy): void {
    this.policies.set(entityType, policy);
  }

  /**
   * Invalidate cache for entity mutations
   */
  async invalidateEntity(entityType: string, entityId: string): Promise<number> {
    const patterns = CacheKeyGenerator.generateInvalidationPatterns(entityType, entityId);
    let totalInvalidated = 0;
    
    for (const pattern of patterns) {
      const count = await this.invalidate({
        pattern,
        reason: 'Entity mutation',
        strategy: 'prefix'
      });
      totalInvalidated += count;
    }
    
    return totalInvalidated;
  }

  /**
   * Add event listener
   */
  addEventListener(eventType: CacheEventType, listener: (event: CacheEvent) => void): void {
    if (!this.eventListeners.has(eventType)) {
      this.eventListeners.set(eventType, []);
    }
    this.eventListeners.get(eventType)!.push(listener);
  }

  /**
   * Remove event listener
   */
  removeEventListener(eventType: CacheEventType, listener: (event: CacheEvent) => void): void {
    const listeners = this.eventListeners.get(eventType);
    if (listeners) {
      const index = listeners.indexOf(listener);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    }
  }

  /**
   * Get current configuration
   */
  getConfig(): CacheConfig {
    return { ...this.config };
  }

  /**
   * Get storage instance (for advanced operations)
   */
  getStorage(): ICacheStorage {
    return this.storage;
  }

  /**
   * Load default cache policies
   */
  private loadDefaultPolicies(): void {
    for (const [entityType, policy] of Object.entries(PERFEX_CACHE_POLICIES)) {
      this.policies.set(entityType, policy);
    }
  }

  /**
   * Get effective TTL for a cache key
   */
  private getEffectiveTtl(key: string): number {
    const parsed = CacheKeyGenerator.parseKey(key);
    if (parsed) {
      const policy = this.policies.get(parsed.type);
      if (policy) {
        return policy.ttlMs;
      }
    }
    
    return this.config.defaultTtlMs;
  }

  /**
   * Estimate size of a value in bytes
   */
  private estimateSize(value: any): number {
    try {
      return Buffer.byteLength(JSON.stringify(value), 'utf8');
    } catch {
      return 0;
    }
  }

  /**
   * Emit cache event to listeners
   */
  private emitEvent(event: CacheEvent): void {
    const listeners = this.eventListeners.get(event.type);
    if (listeners) {
      for (const listener of listeners) {
        try {
          listener(event);
        } catch (error) {
          console.error('Cache event listener error:', error);
        }
      }
    }
  }

  /**
   * Cleanup resources
   */
  destroy(): void {
    if (this.storage instanceof InMemoryCache) {
      this.storage.destroy();
    }
    this.eventListeners.clear();
  }
}