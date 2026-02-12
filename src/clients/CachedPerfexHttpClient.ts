// @ts-nocheck
/**
 * Cached HTTP client that integrates caching with PerfexCRM API requests
 * Extends the base PerfexHttpClient with intelligent caching capabilities
 */

import { PerfexHttpClient } from './PerfexHttpClient.js';
import { CacheManager } from '../utils/cache/CacheManager.js';
import { CacheKeyGenerator } from '../utils/cache/CacheKeyGenerator.js';
import { 
  PerfexResponse,
  RequestConfig
} from '../types/http.js';

export class CachedPerfexHttpClient extends PerfexHttpClient {
  private static cachedInstance: CachedPerfexHttpClient;
  private cacheManager: CacheManager;

  protected constructor() {
    super();
    this.cacheManager = CacheManager.getInstance();
  }

  public static getInstance(): CachedPerfexHttpClient {
    if (!CachedPerfexHttpClient.cachedInstance) {
      CachedPerfexHttpClient.cachedInstance = new CachedPerfexHttpClient();
    }
    return CachedPerfexHttpClient.cachedInstance;
  }

  /**
   * GET request with caching support
   */
  public async get<T = any>(
    endpoint: string, 
    config?: RequestConfig
  ): Promise<PerfexResponse<T>> {
    // Generate cache key
    const cacheKey = this.cacheManager.generateHttpCacheKey(
      'GET',
      endpoint,
      config?.params,
      config?.headers
    );

    // Try to get from cache first
    const cacheResult = await this.cacheManager.get<PerfexResponse<T>>(cacheKey);
    if (cacheResult.hit && cacheResult.value) {
      return cacheResult.value;
    }

    // Cache miss - fetch from API
    const startTime = Date.now();
    const response = await super.get<T>(endpoint, config);
    const responseTime = Date.now() - startTime;

    // Cache the response if it meets caching criteria
    const responseSize = this.estimateResponseSize(response);
    const shouldCache = this.cacheManager.shouldCache(
      'GET',
      endpoint,
      200, // Assume 200 for successful responses
      responseSize
    );

    if (shouldCache) {
      await this.cacheManager.set(cacheKey, response);
    }

    return response;
  }

  /**
   * POST request with cache invalidation
   */
  public async post<T = any>(
    endpoint: string,
    data: Record<string, any>,
    config?: RequestConfig
  ): Promise<PerfexResponse<T>> {
    // Execute the POST request
    const response = await super.post<T>(endpoint, data, config);

    // Invalidate related cache entries
    await this.invalidateRelatedCache('POST', endpoint, data);

    return response;
  }

  /**
   * PUT request with cache invalidation
   */
  public async put<T = any>(
    endpoint: string,
    data: Record<string, any>,
    config?: RequestConfig
  ): Promise<PerfexResponse<T>> {
    // Execute the PUT request
    const response = await super.put<T>(endpoint, data, config);

    // Invalidate related cache entries
    await this.invalidateRelatedCache('PUT', endpoint, data);

    return response;
  }

  /**
   * DELETE request with cache invalidation
   */
  public async delete<T = any>(
    endpoint: string,
    config?: RequestConfig
  ): Promise<PerfexResponse<T>> {
    // Execute the DELETE request
    const response = await super.delete<T>(endpoint, config);

    // Invalidate related cache entries
    await this.invalidateRelatedCache('DELETE', endpoint);

    return response;
  }

  /**
   * Manually invalidate cache for an entity
   */
  public async invalidateEntityCache(entityType: string, entityId: string): Promise<number> {
    return this.cacheManager.invalidateEntity(entityType, entityId);
  }

  /**
   * Clear all cache entries
   */
  public async clearCache(): Promise<void> {
    await this.cacheManager.clear();
  }

  /**
   * Get cache statistics
   */
  public async getCacheStats() {
    return this.cacheManager.getStats();
  }

  /**
   * Check if caching is enabled
   */
  public isCacheEnabled(): boolean {
    return this.cacheManager.isEnabled();
  }

  /**
   * Configure cache settings
   */
  public configureCaching(config: any): void {
    this.cacheManager.configure(config);
  }

  /**
   * Get cache manager instance for advanced operations
   */
  public getCacheManager(): CacheManager {
    return this.cacheManager;
  }

  /**
   * Invalidate cache entries related to a mutation operation
   */
  private async invalidateRelatedCache(
    method: string,
    endpoint: string,
    data?: Record<string, any>
  ): Promise<void> {
    try {
      // Extract entity type and ID from endpoint
      const entityType = CacheKeyGenerator.extractEntityTypeFromEndpoint(endpoint);
      if (!entityType) {
        return;
      }

      // Extract entity ID from endpoint or data
      const entityId = this.extractEntityId(endpoint, data);
      if (!entityId) {
        // If no specific ID, invalidate all entries for this entity type
        await this.cacheManager.invalidate({
          pattern: `entity:${entityType.toLowerCase()}:`,
          reason: `${method} operation on ${entityType}`,
          strategy: 'prefix'
        });
        
        // Also invalidate HTTP cache for this entity type
        await this.cacheManager.invalidate({
          pattern: `http:get:${entityType.toLowerCase()}`,
          reason: `${method} operation on ${entityType}`,
          strategy: 'prefix'
        });
        
        return;
      }

      // Invalidate specific entity and related caches
      await this.cacheManager.invalidateEntity(entityType, entityId);
    } catch (error) {
      console.error('Cache invalidation error:', error);
    }
  }

  /**
   * Extract entity ID from endpoint or request data
   */
  private extractEntityId(endpoint: string, data?: Record<string, any>): string | null {
    // Try to extract ID from endpoint path (e.g., /api/customers/123)
    const pathMatch = endpoint.match(/\/(\d+)(?:\/|$)/);
    if (pathMatch) {
      return pathMatch[1];
    }

    // Try to extract ID from data (for updates)
    if (data && (data.id || data.ID)) {
      return String(data.id || data.ID);
    }

    return null;
  }

  /**
   * Estimate response size in bytes
   */
  private estimateResponseSize(response: any): number {
    try {
      return Buffer.byteLength(JSON.stringify(response), 'utf8');
    } catch {
      return 0;
    }
  }

  /**
   * Reset cached instance for testing
   */
  public static resetCachedInstance(): void {
    CachedPerfexHttpClient.cachedInstance = null as any;
  }

  /**
   * Create a new instance with custom cache configuration
   */
  public static createWithCacheConfig(cacheConfig: any): CachedPerfexHttpClient {
    const instance = new CachedPerfexHttpClient();
    instance.configureCaching(cacheConfig);
    return instance;
  }

  /**
   * Preload cache with common data
   */
  public async preloadCache(entities: Array<{
    type: string;
    endpoint: string;
    params?: any;
  }>): Promise<void> {
    const preloadPromises = entities.map(async (entity) => {
      try {
        await this.get(entity.endpoint, { params: entity.params });
      } catch (error) {
        console.warn(`Failed to preload cache for ${entity.type}:`, error);
      }
    });

    await Promise.allSettled(preloadPromises);
  }

  /**
   * Get cache hit rate for monitoring
   */
  public async getCacheHitRate(): Promise<number> {
    const stats = await this.getCacheStats();
    return stats.hitRate;
  }

  /**
   * Force refresh cache for a specific endpoint
   */
  public async refreshCache<T = any>(
    endpoint: string,
    config?: RequestConfig
  ): Promise<PerfexResponse<T>> {
    // Generate cache key
    const cacheKey = this.cacheManager.generateHttpCacheKey(
      'GET',
      endpoint,
      config?.params,
      config?.headers
    );

    // Remove from cache
    await this.cacheManager.delete(cacheKey);

    // Fetch fresh data
    return this.get<T>(endpoint, config);
  }
}