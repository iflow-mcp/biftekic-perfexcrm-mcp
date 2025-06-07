/**
 * Caching system type definitions for PerfexCRM MCP Server
 * Provides interfaces for in-memory caching with TTL support
 */

/**
 * Cache configuration options
 */
export interface CacheConfig {
  enabled: boolean;
  defaultTtlMs: number;
  maxEntries: number;
  cleanupIntervalMs: number;
  compressionEnabled: boolean;
  compressionThreshold: number; // bytes
}

/**
 * Cache entry metadata
 */
export interface CacheEntry<T = any> {
  key: string;
  value: T;
  createdAt: number;
  expiresAt: number;
  accessCount: number;
  lastAccessedAt: number;
  sizeBytes: number;
  compressed: boolean;
}

/**
 * Cache statistics
 */
export interface CacheStats {
  totalEntries: number;
  totalHits: number;
  totalMisses: number;
  hitRate: number;
  totalSizeBytes: number;
  compressionRatio: number;
  oldestEntryAge: number;
  newestEntryAge: number;
  averageAccessCount: number;
  topKeys: {
    key: string;
    accessCount: number;
    sizeBytes: number;
  }[];
}

/**
 * Cache operation result
 */
export interface CacheResult<T = any> {
  hit: boolean;
  value?: T;
  entry?: CacheEntry<T>;
  fromCache: boolean;
  retrievalTimeMs?: number;
}

/**
 * Cache key components for HTTP requests
 */
export interface CacheKeyComponents {
  method: string;
  endpoint: string;
  queryParams?: Record<string, any>;
  headers?: Record<string, string>;
  body?: any;
}

/**
 * Cache policy for different types of data
 */
export interface CachePolicy {
  entityType: string;
  ttlMs: number;
  maxEntries?: number;
  invalidateOnMutation: boolean;
  cacheConditions?: {
    methods: string[];
    statusCodes: number[];
    responseSize?: {
      min?: number;
      max?: number;
    };
  };
}

/**
 * Cache invalidation patterns
 */
export interface InvalidationPattern {
  pattern: string; // regex or glob pattern
  reason: string;
  strategy: 'exact' | 'prefix' | 'regex' | 'tags';
}

/**
 * Cache event types
 */
export enum CacheEventType {
  HIT = 'hit',
  MISS = 'miss',
  SET = 'set',
  DELETE = 'delete',
  EXPIRE = 'expire',
  EVICT = 'evict',
  CLEAR = 'clear'
}

/**
 * Cache event data
 */
export interface CacheEvent {
  type: CacheEventType;
  key: string;
  timestamp: number;
  metadata?: {
    ttlMs?: number;
    sizeBytes?: number;
    reason?: string;
    previousValue?: any;
  };
}

/**
 * Cache storage interface
 */
export interface ICacheStorage {
  get<T>(key: string): Promise<CacheEntry<T> | null>;
  set<T>(key: string, value: T, ttlMs: number): Promise<void>;
  delete(key: string): Promise<boolean>;
  clear(): Promise<void>;
  keys(): Promise<string[]>;
  size(): Promise<number>;
  cleanup(): Promise<number>; // returns number of expired entries removed
}

/**
 * Cache manager interface
 */
export interface ICacheManager {
  get<T>(key: string): Promise<CacheResult<T>>;
  set<T>(key: string, value: T, ttlMs?: number): Promise<void>;
  delete(key: string): Promise<boolean>;
  invalidate(pattern: InvalidationPattern): Promise<number>;
  clear(): Promise<void>;
  getStats(): Promise<CacheStats>;
  isEnabled(): boolean;
  configure(config: Partial<CacheConfig>): void;
}

/**
 * Predefined cache policies for PerfexCRM entities
 */
export const PERFEX_CACHE_POLICIES: Record<string, CachePolicy> = {
  // Static/rarely changing data - long TTL
  customers: {
    entityType: 'customers',
    ttlMs: 5 * 60 * 1000, // 5 minutes
    maxEntries: 1000,
    invalidateOnMutation: true,
    cacheConditions: {
      methods: ['GET'],
      statusCodes: [200],
      responseSize: { max: 100 * 1024 } // 100KB max
    }
  },
  
  projects: {
    entityType: 'projects',
    ttlMs: 3 * 60 * 1000, // 3 minutes
    maxEntries: 500,
    invalidateOnMutation: true,
    cacheConditions: {
      methods: ['GET'],
      statusCodes: [200]
    }
  },
  
  // More dynamic data - shorter TTL
  tasks: {
    entityType: 'tasks',
    ttlMs: 2 * 60 * 1000, // 2 minutes
    maxEntries: 1000,
    invalidateOnMutation: true,
    cacheConditions: {
      methods: ['GET'],
      statusCodes: [200]
    }
  },
  
  milestones: {
    entityType: 'milestones',
    ttlMs: 5 * 60 * 1000, // 5 minutes
    maxEntries: 200,
    invalidateOnMutation: true,
    cacheConditions: {
      methods: ['GET'],
      statusCodes: [200]
    }
  },
  
  contacts: {
    entityType: 'contacts',
    ttlMs: 5 * 60 * 1000, // 5 minutes
    maxEntries: 1000,
    invalidateOnMutation: true,
    cacheConditions: {
      methods: ['GET'],
      statusCodes: [200]
    }
  },
  
  // Very static data - long TTL
  custom_field_definitions: {
    entityType: 'custom_field_definitions',
    ttlMs: 30 * 60 * 1000, // 30 minutes
    maxEntries: 100,
    invalidateOnMutation: false, // definitions rarely change
    cacheConditions: {
      methods: ['GET'],
      statusCodes: [200]
    }
  },
  
  // Search results - short TTL due to dynamic nature
  search: {
    entityType: 'search',
    ttlMs: 30 * 1000, // 30 seconds
    maxEntries: 100,
    invalidateOnMutation: false,
    cacheConditions: {
      methods: ['GET'],
      statusCodes: [200],
      responseSize: { max: 50 * 1024 } // 50KB max for search results
    }
  },
  
  // Relationship data - medium TTL
  relationships: {
    entityType: 'relationships',
    ttlMs: 2 * 60 * 1000, // 2 minutes
    maxEntries: 500,
    invalidateOnMutation: true,
    cacheConditions: {
      methods: ['GET'],
      statusCodes: [200]
    }
  }
};

/**
 * Default cache configuration
 */
export const DEFAULT_CACHE_CONFIG: CacheConfig = {
  enabled: true,
  defaultTtlMs: 5 * 60 * 1000, // 5 minutes
  maxEntries: 10000,
  cleanupIntervalMs: 60 * 1000, // 1 minute
  compressionEnabled: true,
  compressionThreshold: 1024 // 1KB
};

/**
 * Cache key prefixes for different data types
 */
export const CACHE_KEY_PREFIXES = {
  HTTP_RESPONSE: 'http:',
  ENTITY: 'entity:',
  SEARCH: 'search:',
  RELATIONSHIP: 'rel:',
  CUSTOM_FIELD: 'cf:',
  METADATA: 'meta:'
} as const;

/**
 * Cache invalidation reasons
 */
export const INVALIDATION_REASONS = {
  EXPIRED: 'TTL expired',
  MUTATION: 'Data mutation detected',
  MANUAL: 'Manual invalidation',
  EVICTION: 'Cache size limit reached',
  CONFIG_CHANGE: 'Cache configuration changed',
  ERROR: 'Error in cached data'
} as const;