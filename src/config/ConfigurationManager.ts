import { ConfigurationError } from '../errors/PerfexError.js';
import { CacheConfig, DEFAULT_CACHE_CONFIG } from '../types/cache.js';
import { RateLimitConfig, ConnectionPoolConfig, DEFAULT_RATE_LIMIT_CONFIG, DEFAULT_CONNECTION_POOL_CONFIG } from '../types/rateLimit.js';

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export interface PerfexConfig {
  baseUrl: string;
  authToken: string;
  timeout: number;
  retryAttempts: number;
  retryDelay: number;
  logLevel: LogLevel;
  cache: CacheConfig;
  rateLimit: RateLimitConfig;
  connectionPool: ConnectionPoolConfig;
}

export class ConfigurationManager {
  private static instance: ConfigurationManager;
  private config: PerfexConfig;

  private constructor() {
    this.config = this.loadConfiguration();
  }

  public static getInstance(): ConfigurationManager {
    if (!ConfigurationManager.instance) {
      ConfigurationManager.instance = new ConfigurationManager();
    }
    return ConfigurationManager.instance;
  }

  private loadConfiguration(): PerfexConfig {
    const baseUrl = process.env.PERFEX_API_BASE_URL || process.env.PERFEX_BASE_URL;
    const authToken = process.env.PERFEX_API_TOKEN || process.env.PERFEX_API_KEY;

    if (!baseUrl) {
      throw new ConfigurationError('PERFEX_API_BASE_URL or PERFEX_BASE_URL environment variable is required');
    }

    if (!authToken) {
      throw new ConfigurationError('PERFEX_API_TOKEN or PERFEX_API_KEY environment variable is required');
    }

    // Validate base URL format
    try {
      new URL(baseUrl);
    } catch {
      throw new ConfigurationError('PERFEX_API_BASE_URL must be a valid URL', baseUrl);
    }

    // Ensure base URL ends with /api if not already present
    const normalizedBaseUrl = baseUrl.endsWith('/api') 
      ? baseUrl 
      : baseUrl.endsWith('/') 
        ? `${baseUrl}api` 
        : `${baseUrl}/api`;

    const timeout = this.parsePositiveInteger('PERFEX_API_TIMEOUT', process.env.PERFEX_API_TIMEOUT, 30000);
    const retryAttempts = this.parsePositiveInteger('PERFEX_API_RETRY_ATTEMPTS', process.env.PERFEX_API_RETRY_ATTEMPTS, 3);
    const retryDelay = this.parsePositiveInteger('PERFEX_API_RETRY_DELAY', process.env.PERFEX_API_RETRY_DELAY, 1000);

    const logLevel = this.validateLogLevel(process.env.PERFEX_LOG_LEVEL || 'info');
    const cacheConfig = this.loadCacheConfiguration();
    const rateLimitConfig = this.loadRateLimitConfiguration();
    const connectionPoolConfig = this.loadConnectionPoolConfiguration();

    return {
      baseUrl: normalizedBaseUrl,
      authToken,
      timeout,
      retryAttempts,
      retryDelay,
      logLevel,
      cache: cacheConfig,
      rateLimit: rateLimitConfig,
      connectionPool: connectionPoolConfig,
    };
  }

  private parsePositiveInteger(envVar: string, value: string | undefined, defaultValue: number): number {
    if (!value) {
      return defaultValue;
    }

    const parsed = parseInt(value, 10);
    if (isNaN(parsed) || parsed <= 0) {
      throw new ConfigurationError(`${envVar} must be a positive integer`, value);
    }

    return parsed;
  }

  private validateLogLevel(level: string): LogLevel {
    const validLevels: LogLevel[] = ['error', 'warn', 'info', 'debug'];
    if (!validLevels.includes(level as LogLevel)) {
      throw new ConfigurationError('PERFEX_LOG_LEVEL must be one of: error, warn, info, debug', level);
    }
    return level as LogLevel;
  }

  private loadCacheConfiguration(): CacheConfig {
    const enabled = this.parseBoolean('PERFEX_CACHE_ENABLED', process.env.PERFEX_CACHE_ENABLED, DEFAULT_CACHE_CONFIG.enabled);
    const defaultTtlMs = this.parsePositiveInteger('PERFEX_CACHE_DEFAULT_TTL_MS', process.env.PERFEX_CACHE_DEFAULT_TTL_MS, DEFAULT_CACHE_CONFIG.defaultTtlMs);
    const maxEntries = this.parsePositiveInteger('PERFEX_CACHE_MAX_ENTRIES', process.env.PERFEX_CACHE_MAX_ENTRIES, DEFAULT_CACHE_CONFIG.maxEntries);
    const cleanupIntervalMs = this.parsePositiveInteger('PERFEX_CACHE_CLEANUP_INTERVAL_MS', process.env.PERFEX_CACHE_CLEANUP_INTERVAL_MS, DEFAULT_CACHE_CONFIG.cleanupIntervalMs);
    const compressionEnabled = this.parseBoolean('PERFEX_CACHE_COMPRESSION_ENABLED', process.env.PERFEX_CACHE_COMPRESSION_ENABLED, DEFAULT_CACHE_CONFIG.compressionEnabled);
    const compressionThreshold = this.parsePositiveInteger('PERFEX_CACHE_COMPRESSION_THRESHOLD', process.env.PERFEX_CACHE_COMPRESSION_THRESHOLD, DEFAULT_CACHE_CONFIG.compressionThreshold);

    return {
      enabled,
      defaultTtlMs,
      maxEntries,
      cleanupIntervalMs,
      compressionEnabled,
      compressionThreshold
    };
  }

  private loadRateLimitConfiguration(): RateLimitConfig {
    const enabled = this.parseBoolean('PERFEX_RATE_LIMIT_ENABLED', process.env.PERFEX_RATE_LIMIT_ENABLED, DEFAULT_RATE_LIMIT_CONFIG.enabled);
    const requestsPerSecond = this.parsePositiveInteger('PERFEX_RATE_LIMIT_REQUESTS_PER_SECOND', process.env.PERFEX_RATE_LIMIT_REQUESTS_PER_SECOND, DEFAULT_RATE_LIMIT_CONFIG.requestsPerSecond);
    const requestsPerMinute = this.parsePositiveInteger('PERFEX_RATE_LIMIT_REQUESTS_PER_MINUTE', process.env.PERFEX_RATE_LIMIT_REQUESTS_PER_MINUTE, DEFAULT_RATE_LIMIT_CONFIG.requestsPerMinute);
    const requestsPerHour = this.parsePositiveInteger('PERFEX_RATE_LIMIT_REQUESTS_PER_HOUR', process.env.PERFEX_RATE_LIMIT_REQUESTS_PER_HOUR, DEFAULT_RATE_LIMIT_CONFIG.requestsPerHour);
    const burstLimit = this.parsePositiveInteger('PERFEX_RATE_LIMIT_BURST_LIMIT', process.env.PERFEX_RATE_LIMIT_BURST_LIMIT, DEFAULT_RATE_LIMIT_CONFIG.burstLimit);
    const queueSize = this.parsePositiveInteger('PERFEX_RATE_LIMIT_QUEUE_SIZE', process.env.PERFEX_RATE_LIMIT_QUEUE_SIZE, DEFAULT_RATE_LIMIT_CONFIG.queueSize);
    const timeoutMs = this.parsePositiveInteger('PERFEX_RATE_LIMIT_TIMEOUT_MS', process.env.PERFEX_RATE_LIMIT_TIMEOUT_MS, DEFAULT_RATE_LIMIT_CONFIG.timeoutMs);

    return {
      enabled,
      requestsPerSecond,
      requestsPerMinute,
      requestsPerHour,
      burstLimit,
      queueSize,
      timeoutMs
    };
  }

  private loadConnectionPoolConfiguration(): ConnectionPoolConfig {
    const enabled = this.parseBoolean('PERFEX_CONNECTION_POOL_ENABLED', process.env.PERFEX_CONNECTION_POOL_ENABLED, DEFAULT_CONNECTION_POOL_CONFIG.enabled);
    const maxConnections = this.parsePositiveInteger('PERFEX_CONNECTION_POOL_MAX_CONNECTIONS', process.env.PERFEX_CONNECTION_POOL_MAX_CONNECTIONS, DEFAULT_CONNECTION_POOL_CONFIG.maxConnections);
    const maxConnectionsPerHost = this.parsePositiveInteger('PERFEX_CONNECTION_POOL_MAX_CONNECTIONS_PER_HOST', process.env.PERFEX_CONNECTION_POOL_MAX_CONNECTIONS_PER_HOST, DEFAULT_CONNECTION_POOL_CONFIG.maxConnectionsPerHost);
    const keepAlive = this.parseBoolean('PERFEX_CONNECTION_POOL_KEEP_ALIVE', process.env.PERFEX_CONNECTION_POOL_KEEP_ALIVE, DEFAULT_CONNECTION_POOL_CONFIG.keepAlive);
    const keepAliveTimeout = this.parsePositiveInteger('PERFEX_CONNECTION_POOL_KEEP_ALIVE_TIMEOUT', process.env.PERFEX_CONNECTION_POOL_KEEP_ALIVE_TIMEOUT, DEFAULT_CONNECTION_POOL_CONFIG.keepAliveTimeout);
    const timeout = this.parsePositiveInteger('PERFEX_CONNECTION_POOL_TIMEOUT', process.env.PERFEX_CONNECTION_POOL_TIMEOUT, DEFAULT_CONNECTION_POOL_CONFIG.timeout);
    const retryDelay = this.parsePositiveInteger('PERFEX_CONNECTION_POOL_RETRY_DELAY', process.env.PERFEX_CONNECTION_POOL_RETRY_DELAY, DEFAULT_CONNECTION_POOL_CONFIG.retryDelay);

    return {
      enabled,
      maxConnections,
      maxConnectionsPerHost,
      keepAlive,
      keepAliveTimeout,
      timeout,
      retryDelay
    };
  }

  private parseBoolean(envVar: string, value: string | undefined, defaultValue: boolean): boolean {
    if (!value) {
      return defaultValue;
    }

    const normalizedValue = value.toLowerCase().trim();
    if (normalizedValue === 'true' || normalizedValue === '1' || normalizedValue === 'yes') {
      return true;
    } else if (normalizedValue === 'false' || normalizedValue === '0' || normalizedValue === 'no') {
      return false;
    } else {
      throw new ConfigurationError(`${envVar} must be a boolean value (true/false, 1/0, yes/no)`, value);
    }
  }

  public getConfig(): PerfexConfig {
    return { ...this.config };
  }

  public getBaseUrl(): string {
    return this.config.baseUrl;
  }

  public getAuthToken(): string {
    return this.config.authToken;
  }

  public getTimeout(): number {
    return this.config.timeout;
  }

  public getRetryAttempts(): number {
    return this.config.retryAttempts;
  }

  public getLogLevel(): PerfexConfig['logLevel'] {
    return this.config.logLevel;
  }

  public getCacheConfig(): CacheConfig {
    return this.config.cache;
  }

  public getRateLimitConfig(): RateLimitConfig {
    return this.config.rateLimit;
  }

  public getConnectionPoolConfig(): ConnectionPoolConfig {
    return this.config.connectionPool;
  }

  // Allow updating configuration for testing
  public updateConfig(updates: Partial<PerfexConfig>): void {
    this.config = { ...this.config, ...updates };
  }

  // Reset singleton for testing
  public static resetInstance(): void {
    ConfigurationManager.instance = null as any;
  }
}