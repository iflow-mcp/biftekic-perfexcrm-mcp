/**
 * Rate-limited HTTP client that integrates rate limiting and connection pooling
 * Extends the cached HTTP client with request throttling capabilities
 */

import { CachedPerfexHttpClient } from './CachedPerfexHttpClient.js';
import { TokenBucketRateLimiter } from '../utils/rateLimit/TokenBucketRateLimiter.js';
import { ConnectionPool } from '../utils/rateLimit/ConnectionPool.js';
import { ConfigurationManager } from '../config/ConfigurationManager.js';
import { 
  IRateLimitedHttpClient,
  IRateLimiter,
  IConnectionPool,
  RateLimitConfig,
  ConnectionPoolConfig,
  RequestPriority,
  RateLimitStats
} from '../types/rateLimit.js';
import { PerfexResponse, RequestConfig } from '../types/http.js';

export class RateLimitedPerfexHttpClient extends CachedPerfexHttpClient implements IRateLimitedHttpClient {
  private static rateLimitedInstance: RateLimitedPerfexHttpClient;
  private rateLimiter!: IRateLimiter;
  private connectionPool!: IConnectionPool;
  private configManager: ConfigurationManager;

  private constructor() {
    super();
    this.configManager = ConfigurationManager.getInstance();
    
    // Initialize rate limiter and connection pool
    this.initializeRateLimiting();
    this.initializeConnectionPooling();
  }

  public static getInstance(): RateLimitedPerfexHttpClient {
    if (!RateLimitedPerfexHttpClient.rateLimitedInstance) {
      RateLimitedPerfexHttpClient.rateLimitedInstance = new RateLimitedPerfexHttpClient();
    }
    return RateLimitedPerfexHttpClient.rateLimitedInstance;
  }

  /**
   * Initialize rate limiting
   */
  private initializeRateLimiting(): void {
    const rateLimitConfig = this.configManager.getRateLimitConfig();
    this.rateLimiter = new TokenBucketRateLimiter(rateLimitConfig);

    // Set up rate limit event listeners
    this.rateLimiter.on('request_queued', (event) => {
      const logLevel = this.configManager.getLogLevel();
      if (logLevel === 'debug') {
        console.error(`[PerfexMCP] Request queued: ${event.requestId}, position: ${event.queuePosition}`);
      }
    });

    this.rateLimiter.on('request_rejected', (event) => {
      const logLevel = this.configManager.getLogLevel();
      if (logLevel === 'debug' || logLevel === 'info') {
        console.error(`[PerfexMCP] Request rejected due to rate limiting: ${event.requestId}`);
      }
    });

    this.rateLimiter.on('queue_full', (event) => {
      console.error(`[PerfexMCP] Rate limit queue is full (${event.queueSize} requests)`);
    });
  }

  /**
   * Initialize connection pooling
   */
  private initializeConnectionPooling(): void {
    const connectionPoolConfig = this.configManager.getConnectionPoolConfig();
    this.connectionPool = new ConnectionPool(connectionPoolConfig);

    // Set up connection pool event listeners
    this.connectionPool.on('connection_created', (event) => {
      const logLevel = this.configManager.getLogLevel();
      if (logLevel === 'debug') {
        console.error(`[PerfexMCP] Connection created: ${event.connectionId} for ${event.host}`);
      }
    });

    this.connectionPool.on('connection_error', (event) => {
      console.error(`[PerfexMCP] Connection error: ${event.error} for ${event.host}`);
    });
  }

  /**
   * HTTP request with rate limiting and connection pooling
   */
  public async request<T>(options: {
    method: string;
    url: string;
    data?: any;
    params?: any;
    headers?: any;
    priority?: RequestPriority;
    timeout?: number;
  }): Promise<PerfexResponse<T>> {
    const { method, url, data, params, headers, priority, timeout } = options;

    // Execute request with rate limiting
    return this.rateLimiter.executeWithLimit(async () => {
      const config: RequestConfig = {
        params,
        headers,
        timeout
      };

      // Use the appropriate HTTP method from parent class
      switch (method.toUpperCase()) {
        case 'GET':
          return this.get<T>(url, config);
        case 'POST':
          return this.post<T>(url, data || {}, config);
        case 'PUT':
          return this.put<T>(url, data || {}, config);
        case 'DELETE':
          return this.delete<T>(url, config);
        default:
          throw new Error(`Unsupported HTTP method: ${method}`);
      }
    }, { priority, timeout });
  }

  /**
   * GET request with rate limiting
   */
  public async get<T = any>(
    endpoint: string, 
    config?: RequestConfig
  ): Promise<PerfexResponse<T>> {
    return this.rateLimiter.executeWithLimit(async () => {
      return super.get<T>(endpoint, config);
    }, { priority: RequestPriority.NORMAL });
  }

  /**
   * POST request with rate limiting
   */
  public async post<T = any>(
    endpoint: string,
    data: Record<string, any>,
    config?: RequestConfig
  ): Promise<PerfexResponse<T>> {
    return this.rateLimiter.executeWithLimit(async () => {
      return super.post<T>(endpoint, data, config);
    }, { priority: RequestPriority.HIGH }); // Mutations get higher priority
  }

  /**
   * PUT request with rate limiting
   */
  public async put<T = any>(
    endpoint: string,
    data: Record<string, any>,
    config?: RequestConfig
  ): Promise<PerfexResponse<T>> {
    return this.rateLimiter.executeWithLimit(async () => {
      return super.put<T>(endpoint, data, config);
    }, { priority: RequestPriority.HIGH }); // Mutations get higher priority
  }

  /**
   * DELETE request with rate limiting
   */
  public async delete<T = any>(
    endpoint: string,
    config?: RequestConfig
  ): Promise<PerfexResponse<T>> {
    return this.rateLimiter.executeWithLimit(async () => {
      return super.delete<T>(endpoint, config);
    }, { priority: RequestPriority.HIGH }); // Mutations get higher priority
  }

  /**
   * Get rate limiter instance
   */
  public getRateLimiter(): IRateLimiter {
    return this.rateLimiter;
  }

  /**
   * Get connection pool instance
   */
  public getConnectionPool(): IConnectionPool {
    return this.connectionPool;
  }

  /**
   * Get combined statistics
   */
  public getStats(): {
    rateLimit: RateLimitStats;
    connectionPool: ReturnType<IConnectionPool['getPoolStats']>;
  } {
    return {
      rateLimit: this.rateLimiter.getStats(),
      connectionPool: this.connectionPool.getPoolStats()
    };
  }

  /**
   * Configure rate limiting
   */
  public configureRateLimit(config: Partial<RateLimitConfig>): void {
    this.rateLimiter.configure(config);
  }

  /**
   * Configure connection pooling
   */
  public configureConnectionPool(config: Partial<ConnectionPoolConfig>): void {
    this.connectionPool.configure(config);
  }

  /**
   * Get HTTP agents for manual configuration
   */
  public getHttpAgents(): {
    http: any;
    https: any;
  } {
    const pool = this.connectionPool as ConnectionPool;
    return {
      http: pool.getHttpAgent(),
      https: pool.getHttpsAgent()
    };
  }

  /**
   * Wait for rate limit availability
   */
  public async waitForRateLimit(options: {
    method: string;
    url: string;
    priority?: RequestPriority;
  }): Promise<boolean> {
    const result = await this.rateLimiter.checkLimit(options);
    return result.allowed;
  }

  /**
   * Get detailed performance information
   */
  public getPerformanceInfo(): {
    rateLimit: RateLimitStats;
    connectionPool: any;
    cache: any;
  } {
    const pool = this.connectionPool as ConnectionPool;
    
    return {
      rateLimit: this.rateLimiter.getStats(),
      connectionPool: pool.getDetailedPoolInfo(),
      cache: this.getCacheStats()
    };
  }

  /**
   * Preload with rate limiting
   */
  public async preloadCacheWithRateLimit(entities: Array<{
    type: string;
    endpoint: string;
    params?: any;
  }>): Promise<void> {
    const preloadPromises = entities.map(async (entity) => {
      try {
        // Use low priority for preload requests
        await this.rateLimiter.executeWithLimit(async () => {
          await this.get(entity.endpoint, { params: entity.params });
        }, { priority: RequestPriority.LOW });
      } catch (error) {
        console.warn(`Failed to preload cache for ${entity.type}:`, error);
      }
    });

    await Promise.allSettled(preloadPromises);
  }

  /**
   * Execute bulk operations with rate limiting
   */
  public async executeBulkOperations<T>(
    operations: Array<() => Promise<T>>,
    options: {
      batchSize?: number;
      priority?: RequestPriority;
      delayBetweenBatches?: number;
    } = {}
  ): Promise<T[]> {
    const {
      batchSize = 5,
      priority = RequestPriority.NORMAL,
      delayBetweenBatches = 100
    } = options;

    const results: T[] = [];
    
    for (let i = 0; i < operations.length; i += batchSize) {
      const batch = operations.slice(i, i + batchSize);
      
      const batchPromises = batch.map(operation => 
        this.rateLimiter.executeWithLimit(operation, { priority })
      );
      
      const batchResults = await Promise.allSettled(batchPromises);
      
      batchResults.forEach(result => {
        if (result.status === 'fulfilled') {
          results.push(result.value);
        } else {
          console.error('Bulk operation failed:', result.reason);
        }
      });

      // Add delay between batches to prevent overwhelming the API
      if (i + batchSize < operations.length && delayBetweenBatches > 0) {
        await new Promise(resolve => setTimeout(resolve, delayBetweenBatches));
      }
    }

    return results;
  }

  /**
   * Reset rate limiter and clear queues
   */
  public resetRateLimit(): void {
    this.rateLimiter.reset();
  }

  /**
   * Destroy connection pool
   */
  public async destroyConnectionPool(): Promise<void> {
    await this.connectionPool.destroy();
  }

  /**
   * Reset singleton instances for testing
   */
  public static resetRateLimitedInstance(): void {
    RateLimitedPerfexHttpClient.rateLimitedInstance = null as any;
  }

  /**
   * Create instance with custom configuration
   */
  public static createWithConfig(config: {
    rateLimit?: Partial<RateLimitConfig>;
    connectionPool?: Partial<ConnectionPoolConfig>;
  }): RateLimitedPerfexHttpClient {
    const instance = new RateLimitedPerfexHttpClient();
    
    if (config.rateLimit) {
      instance.configureRateLimit(config.rateLimit);
    }
    
    if (config.connectionPool) {
      instance.configureConnectionPool(config.connectionPool);
    }
    
    return instance;
  }
}