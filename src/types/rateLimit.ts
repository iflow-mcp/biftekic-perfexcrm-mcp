/**
 * Rate limiting and connection pooling type definitions for PerfexCRM MCP Server
 * Provides interfaces for request throttling and connection management
 */

/**
 * Rate limit configuration options
 */
export interface RateLimitConfig {
  enabled: boolean;
  requestsPerSecond: number;
  requestsPerMinute: number;
  requestsPerHour: number;
  burstLimit: number; // Maximum requests allowed in a burst
  queueSize: number; // Maximum queued requests
  timeoutMs: number; // Request timeout in milliseconds
}

/**
 * Connection pool configuration
 */
export interface ConnectionPoolConfig {
  enabled: boolean;
  maxConnections: number;
  maxConnectionsPerHost: number;
  keepAlive: boolean;
  keepAliveTimeout: number; // milliseconds
  timeout: number; // milliseconds
  retryDelay: number; // milliseconds between retries
}

/**
 * Rate limit statistics
 */
export interface RateLimitStats {
  totalRequests: number;
  rejectedRequests: number;
  queuedRequests: number;
  averageWaitTime: number;
  currentQueueSize: number;
  requestsInLastSecond: number;
  requestsInLastMinute: number;
  requestsInLastHour: number;
  resetTime: Date;
}

/**
 * Request queue entry
 */
export interface QueuedRequest {
  id: string;
  method: string;
  url: string;
  timestamp: number;
  priority: 'low' | 'normal' | 'high';
  resolve: (value: any) => void;
  reject: (error: any) => void;
  timeoutId?: NodeJS.Timeout;
}

/**
 * Rate limit result
 */
export interface RateLimitResult {
  allowed: boolean;
  retryAfter?: number; // milliseconds to wait before retry
  queuePosition?: number;
  estimatedWaitTime?: number;
}

/**
 * Rate limit strategy
 */
export type RateLimitStrategy = 
  | 'token-bucket'
  | 'sliding-window'
  | 'fixed-window'
  | 'leaky-bucket';

/**
 * Request priority levels
 */
export enum RequestPriority {
  LOW = 0,
  NORMAL = 1,
  HIGH = 2
}

/**
 * Rate limit violation types
 */
export enum ViolationType {
  REQUESTS_PER_SECOND = 'requests_per_second',
  REQUESTS_PER_MINUTE = 'requests_per_minute',
  REQUESTS_PER_HOUR = 'requests_per_hour',
  BURST_LIMIT = 'burst_limit',
  QUEUE_FULL = 'queue_full'
}

/**
 * Rate limit violation event
 */
export interface RateLimitViolation {
  type: ViolationType;
  limit: number;
  current: number;
  timestamp: number;
  retryAfter: number;
}

/**
 * Default rate limit configuration
 */
export const DEFAULT_RATE_LIMIT_CONFIG: RateLimitConfig = {
  enabled: true,
  requestsPerSecond: 10,
  requestsPerMinute: 200,
  requestsPerHour: 2000,
  burstLimit: 20,
  queueSize: 100,
  timeoutMs: 30000
};

/**
 * Default connection pool configuration
 */
export const DEFAULT_CONNECTION_POOL_CONFIG: ConnectionPoolConfig = {
  enabled: true,
  maxConnections: 50,
  maxConnectionsPerHost: 10,
  keepAlive: true,
  keepAliveTimeout: 60000,
  timeout: 30000,
  retryDelay: 1000
};

/**
 * Rate limiter interface
 */
export interface IRateLimiter {
  /**
   * Check if request is allowed
   */
  checkLimit(request: { method: string; url: string; priority?: RequestPriority }): Promise<RateLimitResult>;

  /**
   * Execute request with rate limiting
   */
  executeWithLimit<T>(
    request: () => Promise<T>,
    options?: { priority?: RequestPriority; timeout?: number }
  ): Promise<T>;

  /**
   * Get current rate limit statistics
   */
  getStats(): RateLimitStats;

  /**
   * Reset rate limiter state
   */
  reset(): void;

  /**
   * Configure rate limiter
   */
  configure(config: Partial<RateLimitConfig>): void;

  /**
   * Event emitter methods
   */
  on(event: string, listener: (...args: any[]) => void): this;
  off(event: string, listener: (...args: any[]) => void): this;
  emit(event: string, ...args: any[]): boolean;
}

/**
 * Connection pool interface
 */
export interface IConnectionPool {
  /**
   * Get available connection count
   */
  getAvailableConnections(): number;

  /**
   * Get pool statistics
   */
  getPoolStats(): {
    totalConnections: number;
    activeConnections: number;
    idleConnections: number;
    queuedRequests: number;
  };

  /**
   * Configure connection pool
   */
  configure(config: Partial<ConnectionPoolConfig>): void;

  /**
   * Destroy pool and close all connections
   */
  destroy(): Promise<void>;

  /**
   * Event emitter methods
   */
  on(event: string, listener: (...args: any[]) => void): this;
  off(event: string, listener: (...args: any[]) => void): this;
  emit(event: string, ...args: any[]): boolean;
}

/**
 * Rate limited HTTP client interface
 */
export interface IRateLimitedHttpClient {
  /**
   * Execute HTTP request with rate limiting
   */
  request<T>(options: {
    method: string;
    url: string;
    data?: any;
    params?: any;
    headers?: any;
    priority?: RequestPriority;
    timeout?: number;
  }): Promise<import('../types/http.js').PerfexResponse<T>>;

  /**
   * Get rate limiter instance
   */
  getRateLimiter(): IRateLimiter;

  /**
   * Get connection pool instance
   */
  getConnectionPool(): IConnectionPool;

  /**
   * Get combined statistics
   */
  getStats(): {
    rateLimit: RateLimitStats;
    connectionPool: ReturnType<IConnectionPool['getPoolStats']>;
  };
}

/**
 * Rate limit event types
 */
export type RateLimitEventType = 
  | 'request_queued'
  | 'request_executed'
  | 'request_rejected'
  | 'queue_full'
  | 'limit_exceeded'
  | 'config_updated';

/**
 * Rate limit event data
 */
export interface RateLimitEvent {
  type: RateLimitEventType;
  timestamp: number;
  requestId: string;
  details?: any;
}